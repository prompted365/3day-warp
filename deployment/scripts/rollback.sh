#!/bin/bash

# CRM Blueprint Rollback Script
# Emergency Recovery Procedure

set -euo pipefail

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
DEPLOYMENT_ID=${1:-}
BACKUP_DIR="./deployment/backups/${DEPLOYMENT_ID}"

if [ -z "$DEPLOYMENT_ID" ]; then
    echo -e "${RED}Usage: ./rollback.sh <deployment_id>${NC}"
    echo "Available backups:"
    ls -1 ./deployment/backups/ 2>/dev/null || echo "No backups found"
    exit 1
fi

if [ ! -d "$BACKUP_DIR" ]; then
    echo -e "${RED}Backup for deployment ${DEPLOYMENT_ID} not found${NC}"
    exit 1
fi

echo -e "${YELLOW}Starting rollback for deployment ${DEPLOYMENT_ID}${NC}"

# Load metadata
METADATA=$(cat "$BACKUP_DIR/metadata.json")
GIT_COMMIT=$(echo "$METADATA" | jq -r '.git_commit')
ENVIRONMENT=$(echo "$METADATA" | jq -r '.environment')

echo "Rolling back to commit: $GIT_COMMIT"
echo "Environment: $ENVIRONMENT"

# Function to rollback Railway
rollback_railway() {
    echo -e "${YELLOW}Rolling back Railway deployment...${NC}"
    
    # Get previous deployment
    PREVIOUS_DEPLOYMENT=$(railway deployments list --json | jq -r '.[1].id')
    
    if [ -n "$PREVIOUS_DEPLOYMENT" ]; then
        railway deployments rollback "$PREVIOUS_DEPLOYMENT"
        echo -e "${GREEN}Railway rolled back successfully${NC}"
    else
        echo -e "${RED}No previous Railway deployment found${NC}"
        return 1
    fi
}

# Function to rollback Render
rollback_render() {
    echo -e "${YELLOW}Rolling back Render deployment...${NC}"
    
    # Trigger redeploy from previous commit
    curl -X POST \
        -H "Authorization: Bearer $RENDER_API_KEY" \
        -H "Content-Type: application/json" \
        -d "{\"clearCache\": false, \"commit\": \"$GIT_COMMIT\"}" \
        "https://api.render.com/v1/services/$RENDER_GHL_SERVICE_ID/deploys"
    
    echo -e "${GREEN}Render rollback initiated${NC}"
}

# Function to rollback Vercel
rollback_vercel() {
    echo -e "${YELLOW}Rolling back Vercel deployment...${NC}"
    
    cd admin-dashboard
    
    # Get previous production deployment
    PREVIOUS_DEPLOYMENT=$(vercel ls --prod --json | jq -r '.[1].url')
    
    if [ -n "$PREVIOUS_DEPLOYMENT" ]; then
        vercel promote "$PREVIOUS_DEPLOYMENT" --token "$VERCEL_TOKEN"
        echo -e "${GREEN}Vercel rolled back successfully${NC}"
    else
        echo -e "${RED}No previous Vercel deployment found${NC}"
        return 1
    fi
    
    cd ..
}

# Function to rollback database
rollback_database() {
    echo -e "${YELLOW}Rolling back database migrations...${NC}"
    
    if [ -f "$BACKUP_DIR/schema.sql" ]; then
        read -p "This will restore the database schema. Are you sure? (y/N) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            # Create backup of current state
            pg_dump "$DATABASE_URL" > "$BACKUP_DIR/current_state_$(date +%s).sql"
            
            # Restore previous schema
            psql "$DATABASE_URL" < "$BACKUP_DIR/schema.sql"
            
            echo -e "${GREEN}Database schema restored${NC}"
        else
            echo -e "${YELLOW}Database rollback skipped${NC}"
        fi
    else
        echo -e "${RED}No database backup found${NC}"
    fi
}

# Function to verify rollback
verify_rollback() {
    echo -e "${YELLOW}Verifying rollback...${NC}"
    
    FAILED_CHECKS=0
    
    # Check backend
    if ! curl -f https://api.crmblueprint.com/health >/dev/null 2>&1; then
        echo -e "${RED}Backend health check failed${NC}"
        ((FAILED_CHECKS++))
    else
        echo -e "${GREEN}Backend is healthy${NC}"
    fi
    
    # Check GHL wrapper
    if ! curl -f https://ghl.crmblueprint.com/health >/dev/null 2>&1; then
        echo -e "${RED}GHL wrapper health check failed${NC}"
        ((FAILED_CHECKS++))
    else
        echo -e "${GREEN}GHL wrapper is healthy${NC}"
    fi
    
    # Check admin dashboard
    if ! curl -f https://app.crmblueprint.com >/dev/null 2>&1; then
        echo -e "${RED}Admin dashboard check failed${NC}"
        ((FAILED_CHECKS++))
    else
        echo -e "${GREEN}Admin dashboard is accessible${NC}"
    fi
    
    return $FAILED_CHECKS
}

# Main rollback flow
main() {
    echo -e "${RED}╔════════════════════════════════════╗${NC}"
    echo -e "${RED}║    EMERGENCY ROLLBACK INITIATED    ║${NC}"
    echo -e "${RED}╚════════════════════════════════════╝${NC}"
    
    # Confirm rollback
    read -p "Are you sure you want to rollback deployment ${DEPLOYMENT_ID}? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Rollback cancelled"
        exit 0
    fi
    
    # Execute rollback in parallel
    rollback_railway &
    RAILWAY_PID=$!
    
    rollback_render &
    RENDER_PID=$!
    
    rollback_vercel &
    VERCEL_PID=$!
    
    # Wait for rollbacks
    wait $RAILWAY_PID
    wait $RENDER_PID
    wait $VERCEL_PID
    
    # Rollback database if needed
    rollback_database
    
    # Wait for services to stabilize
    echo -e "${YELLOW}Waiting for services to stabilize...${NC}"
    sleep 30
    
    # Verify rollback
    if verify_rollback; then
        echo -e "${GREEN}╔════════════════════════════════════╗${NC}"
        echo -e "${GREEN}║   ROLLBACK COMPLETED SUCCESSFULLY  ║${NC}"
        echo -e "${GREEN}╚════════════════════════════════════╝${NC}"
        
        # Send notification
        if [ -n "${SLACK_WEBHOOK:-}" ]; then
            curl -X POST "$SLACK_WEBHOOK" \
                -H "Content-Type: application/json" \
                -d "{
                    \"text\": \"⚠️ CRM Blueprint rolled back\",
                    \"attachments\": [{
                        \"color\": \"warning\",
                        \"fields\": [
                            {\"title\": \"Deployment ID\", \"value\": \"${DEPLOYMENT_ID}\", \"short\": true},
                            {\"title\": \"Environment\", \"value\": \"${ENVIRONMENT}\", \"short\": true}
                        ]
                    }]
                }"
        fi
    else
        echo -e "${RED}╔════════════════════════════════════╗${NC}"
        echo -e "${RED}║    ROLLBACK PARTIALLY FAILED       ║${NC}"
        echo -e "${RED}║    MANUAL INTERVENTION REQUIRED    ║${NC}"
        echo -e "${RED}╚════════════════════════════════════╝${NC}"
        
        # Send emergency notification
        if [ -n "${PAGERDUTY_TOKEN:-}" ]; then
            curl -X POST "https://events.pagerduty.com/v2/enqueue" \
                -H "Content-Type: application/json" \
                -d "{
                    \"routing_key\": \"$PAGERDUTY_TOKEN\",
                    \"event_action\": \"trigger\",
                    \"payload\": {
                        \"summary\": \"CRM Blueprint rollback failed\",
                        \"severity\": \"critical\",
                        \"source\": \"deployment-system\",
                        \"custom_details\": {
                            \"deployment_id\": \"${DEPLOYMENT_ID}\",
                            \"environment\": \"${ENVIRONMENT}\"
                        }
                    }
                }"
        fi
        
        exit 1
    fi
}

# Run main function
main