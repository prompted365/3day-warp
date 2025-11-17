#!/bin/bash

# CRM Blueprint Deployment Status Monitor
# Kilo Team - Production Status Check

set -euo pipefail

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
TIMEOUT=10
CHECK_INTERVAL=5
MAX_RETRIES=3

echo -e "${BLUE}╔════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║                CRM BLUEPRINT DEPLOYMENT STATUS                 ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════════╝${NC}"
echo

# Function to check service health
check_service() {
    local service_name=$1
    local url=$2
    local expected_status=${3:-200}
    
    echo -n "Checking $service_name... "
    
    for i in $(seq 1 $MAX_RETRIES); do
        if response=$(curl -s -w "%{http_code}" --max-time $TIMEOUT "$url" 2>/dev/null); then
            status_code="${response: -3}"
            if [ "$status_code" = "$expected_status" ]; then
                echo -e "${GREEN}✓ HEALTHY${NC}"
                return 0
            fi
        fi
        
        if [ $i -lt $MAX_RETRIES ]; then
            echo -n "retrying... "
            sleep $CHECK_INTERVAL
        fi
    done
    
    echo -e "${RED}✗ UNHEALTHY${NC}"
    return 1
}

# Function to check database connectivity
check_database() {
    echo -n "Checking database... "
    
    if [ -z "${DATABASE_URL:-}" ]; then
        echo -e "${YELLOW}⚠ DATABASE_URL not set${NC}"
        return 1
    fi
    
    if psql "$DATABASE_URL" -c "SELECT 1" >/dev/null 2>&1; then
        echo -e "${GREEN}✓ CONNECTED${NC}"
        return 0
    else
        echo -e "${RED}✗ CONNECTION FAILED${NC}"
        return 1
    fi
}

# Function to check Redis connectivity
check_redis() {
    echo -n "Checking Redis... "
    
    if [ -z "${REDIS_URL:-}" ]; then
        echo -e "${YELLOW}⚠ REDIS_URL not set${NC}"
        return 1
    fi
    
    if redis-cli -u "$REDIS_URL" ping >/dev/null 2>&1; then
        echo -e "${GREEN}✓ CONNECTED${NC}"
        return 0
    else
        echo -e "${RED}✗ CONNECTION FAILED${NC}"
        return 1
    fi
}

# Function to check deployment status
check_deployment_status() {
    echo -e "${BLUE}=== DEPLOYMENT STATUS ===${NC}"
    
    # Check if deployment is in progress
    if [ -f "/tmp/deployment.lock" ]; then
        echo -e "${YELLOW}⚠ DEPLOYMENT IN PROGRESS${NC}"
        return 1
    fi
    
    # Check last deployment info
    if [ -f "./deployment/backups/latest/metadata.json" ]; then
        echo -e "${GREEN}Last deployment:${NC}"
        cat "./deployment/backups/latest/metadata.json" | jq -r '
            "  ID: " + .deployment_id + 
            "\n  Time: " + .timestamp + 
            "\n  Environment: " + .environment + 
            "\n  Commit: " + .git_commit[0:7]
        '
    else
        echo -e "${YELLOW}⚠ No deployment history found${NC}"
    fi
    
    echo
}

# Function to check infrastructure
check_infrastructure() {
    echo -e "${BLUE}=== INFRASTRUCTURE STATUS ===${NC}"
    
    local failed_services=0
    
    # Check core services
    if ! check_service "Backend API" "https://api.crmblueprint.com/health"; then
        ((failed_services++))
    fi
    
    if ! check_service "GHL Wrapper" "https://ghl.crmblueprint.com/health"; then
        ((failed_services++))
    fi
    
    if ! check_service "Admin Dashboard" "https://app.crmblueprint.com" "200"; then
        ((failed_services++))
    fi
    
    # Check databases
    if ! check_database; then
        ((failed_services++))
    fi
    
    if ! check_redis; then
        ((failed_services++))
    fi
    
    echo
    
    if [ $failed_services -eq 0 ]; then
        echo -e "${GREEN}✓ ALL SERVICES HEALTHY${NC}"
        return 0
    else
        echo -e "${RED}✗ $failed_services SERVICES UNHEALTHY${NC}"
        return 1
    fi
}

# Function to check performance metrics
check_performance() {
    echo -e "${BLUE}=== PERFORMANCE METRICS ===${NC}"
    
    # Check response times
    echo -n "API Response Time... "
    if api_time=$(curl -s -w "%{time_total}" -o /dev/null "https://api.crmblueprint.com/health" 2>/dev/null); then
        api_time_ms=$(echo "$api_time * 1000" | bc)
        if (( $(echo "$api_time < 1.0" | bc -l) )); then
            echo -e "${GREEN}${api_time_ms}ms ✓${NC}"
        else
            echo -e "${YELLOW}${api_time_ms}ms ⚠${NC}"
        fi
    else
        echo -e "${RED}FAILED ✗${NC}"
    fi
    
    # Check GHL wrapper response time
    echo -n "GHL Wrapper Response Time... "
    if ghl_time=$(curl -s -w "%{time_total}" -o /dev/null "https://ghl.crmblueprint.com/health" 2>/dev/null); then
        ghl_time_ms=$(echo "$ghl_time * 1000" | bc)
        if (( $(echo "$ghl_time < 1.0" | bc -l) )); then
            echo -e "${GREEN}${ghl_time_ms}ms ✓${NC}"
        else
            echo -e "${YELLOW}${ghl_time_ms}ms ⚠${NC}"
        fi
    else
        echo -e "${RED}FAILED ✗${NC}"
    fi
    
    echo
}

# Function to check SSL certificates
check_ssl_certificates() {
    echo -e "${BLUE}=== SSL CERTIFICATES ===${NC}"
    
    domains=("api.crmblueprint.com" "ghl.crmblueprint.com" "app.crmblueprint.com")
    
    for domain in "${domains[@]}"; do
        echo -n "Checking $domain... "
        
        if expiry=$(echo | openssl s_client -connect "$domain:443" -servername "$domain" 2>/dev/null | openssl x509 -noout -dates 2>/dev/null | grep "notAfter" | cut -d= -f2); then
            expiry_epoch=$(date -d "$expiry" +%s)
            current_epoch=$(date +%s)
            days_left=$(( (expiry_epoch - current_epoch) / 86400 ))
            
            if [ $days_left -gt 30 ]; then
                echo -e "${GREEN}✓ Valid ($days_left days left)${NC}"
            elif [ $days_left -gt 7 ]; then
                echo -e "${YELLOW}⚠ Expires in $days_left days${NC}"
            else
                echo -e "${RED}✗ Expires in $days_left days${NC}"
            fi
        else
            echo -e "${RED}✗ FAILED TO CHECK${NC}"
        fi
    done
    
    echo
}

# Function to check monitoring
check_monitoring() {
    echo -e "${BLUE}=== MONITORING STATUS ===${NC}"
    
    # Check Datadog
    if [ -n "${DATADOG_API_KEY:-}" ]; then
        echo -n "Datadog connectivity... "
        if curl -s -f "https://api.datadoghq.com/api/v1/validate" -H "DD-API-KEY: $DATADOG_API_KEY" >/dev/null 2>&1; then
            echo -e "${GREEN}✓ CONNECTED${NC}"
        else
            echo -e "${RED}✗ FAILED${NC}"
        fi
    else
        echo -e "${YELLOW}⚠ Datadog not configured${NC}"
    fi
    
    # Check Sentry
    if [ -n "${SENTRY_DSN:-}" ]; then
        echo -n "Sentry connectivity... "
        if curl -s -f "${SENTRY_DSN%/*}/api/0/projects/" >/dev/null 2>&1; then
            echo -e "${GREEN}✓ CONNECTED${NC}"
        else
            echo -e "${RED}✗ FAILED${NC}"
        fi
    else
        echo -e "${YELLOW}⚠ Sentry not configured${NC}"
    fi
    
    echo
}

# Function to generate status report
generate_status_report() {
    local overall_status=$1
    local timestamp=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
    
    cat > "./deployment/status_report.json" <<EOF
{
    "timestamp": "$timestamp",
    "overall_status": "$overall_status",
    "services": {
        "backend": "$(check_service "Backend API" "https://api.crmblueprint.com/health" >/dev/null 2>&1 && echo "healthy" || echo "unhealthy")",
        "ghl_wrapper": "$(check_service "GHL Wrapper" "https://ghl.crmblueprint.com/health" >/dev/null 2>&1 && echo "healthy" || echo "unhealthy")",
        "admin_dashboard": "$(check_service "Admin Dashboard" "https://app.crmblueprint.com" >/dev/null 2>&1 && echo "healthy" || echo "unhealthy")",
        "database": "$(check_database >/dev/null 2>&1 && echo "healthy" || echo "unhealthy")",
        "redis": "$(check_redis >/dev/null 2>&1 && echo "healthy" || echo "unhealthy")"
    },
    "deployment_id": "$(cat ./deployment/backups/latest/metadata.json 2>/dev/null | jq -r '.deployment_id' || echo 'unknown')",
    "environment": "production"
}
EOF
    
    echo -e "${GREEN}Status report generated: ./deployment/status_report.json${NC}"
}

# Function to send alerts
send_alerts() {
    local status=$1
    
    if [ "$status" = "unhealthy" ]; then
        # Send Slack notification
        if [ -n "${SLACK_WEBHOOK:-}" ]; then
            curl -X POST "$SLACK_WEBHOOK" \
                -H "Content-Type: application/json" \
                -d "{
                    \"text\": \"🚨 CRM Blueprint System Alert\",
                    \"attachments\": [{
                        \"color\": \"danger\",
                        \"title\": \"System Health Check Failed\",
                        \"text\": \"One or more services are unhealthy. Please investigate immediately.\",
                        \"fields\": [
                            {\"title\": \"Environment\", \"value\": \"Production\", \"short\": true},
                            {\"title\": \"Timestamp\", \"value\": \"$(date -u)\", \"short\": true}
                        ]
                    }]
                }"
        fi
        
        # Send PagerDuty alert
        if [ -n "${PAGERDUTY_TOKEN:-}" ]; then
            curl -X POST "https://events.pagerduty.com/v2/enqueue" \
                -H "Content-Type: application/json" \
                -d "{
                    \"routing_key\": \"$PAGERDUTY_TOKEN\",
                    \"event_action\": \"trigger\",
                    \"payload\": {
                        \"summary\": \"CRM Blueprint system health check failed\",
                        \"severity\": \"critical\",
                        \"source\": \"deployment-monitor\",
                        \"component\": \"system-health\"
                    }
                }"
        fi
    fi
}

# Main execution
main() {
    local overall_status="healthy"
    local failed_checks=0
    
    check_deployment_status
    
    if ! check_infrastructure; then
        overall_status="unhealthy"
        ((failed_checks++))
    fi
    
    check_performance
    check_ssl_certificates
    check_monitoring
    
    # Final status
    echo -e "${BLUE}=== OVERALL STATUS ===${NC}"
    
    if [ $failed_checks -eq 0 ]; then
        echo -e "${GREEN}✓ SYSTEM HEALTHY${NC}"
        overall_status="healthy"
    else
        echo -e "${RED}✗ SYSTEM UNHEALTHY ($failed_checks issues)${NC}"
        overall_status="unhealthy"
    fi
    
    generate_status_report "$overall_status"
    send_alerts "$overall_status"
    
    echo
    echo -e "${BLUE}Status check completed at $(date)${NC}"
    
    return $failed_checks
}

# Run main function
main "$@"