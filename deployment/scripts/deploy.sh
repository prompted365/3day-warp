#!/bin/bash

# CRM Blueprint Production Deployment Script
# Kilo Team - Tuesday Launch Ready

set -euo pipefail

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
ENVIRONMENT=${1:-production}
DEPLOYMENT_ID=$(date +%Y%m%d%H%M%S)
BACKUP_DIR="./deployment/backups/${DEPLOYMENT_ID}"

echo -e "${GREEN}Starting CRM Blueprint Deployment - ${ENVIRONMENT}${NC}"
echo "Deployment ID: ${DEPLOYMENT_ID}"

# Function to check prerequisites
check_prerequisites() {
    echo -e "${YELLOW}Checking prerequisites...${NC}"
    
    # Check required tools
    command -v docker >/dev/null 2>&1 || { echo -e "${RED}Docker is required but not installed.${NC}" >&2; exit 1; }
    command -v railway >/dev/null 2>&1 || { echo -e "${RED}Railway CLI is required but not installed.${NC}" >&2; exit 1; }
    command -v vercel >/dev/null 2>&1 || { echo -e "${RED}Vercel CLI is required but not installed.${NC}" >&2; exit 1; }
    
    # Check environment variables
    required_vars=(
        "RAILWAY_TOKEN"
        "RENDER_API_KEY"
        "VERCEL_TOKEN"
        "DATABASE_URL"
        "REDIS_URL"
    )
    
    for var in "${required_vars[@]}"; do
        if [ -z "${!var:-}" ]; then
            echo -e "${RED}Required environment variable $var is not set${NC}"
            exit 1
        fi
    done
    
    echo -e "${GREEN}Prerequisites check passed${NC}"
}

# Function to create backup
create_backup() {
    echo -e "${YELLOW}Creating backup...${NC}"
    mkdir -p "$BACKUP_DIR"
    
    # Backup current deployment configs
    cp -r deployment/configs "$BACKUP_DIR/"
    
    # Backup database schema
    pg_dump "$DATABASE_URL" --schema-only > "$BACKUP_DIR/schema.sql"
    
    # Store deployment metadata
    cat > "$BACKUP_DIR/metadata.json" <<EOF
{
    "deployment_id": "${DEPLOYMENT_ID}",
    "environment": "${ENVIRONMENT}",
    "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
    "git_commit": "$(git rev-parse HEAD)",
    "git_branch": "$(git rev-parse --abbrev-ref HEAD)"
}
EOF
    
    echo -e "${GREEN}Backup created at ${BACKUP_DIR}${NC}"
}

# Function to run tests
run_tests() {
    echo -e "${YELLOW}Running test suite...${NC}"
    
    # Backend tests
    cd blueprint_builder
    python -m pytest tests/ --cov=. --cov-report=term-missing
    cd ..
    
    # GHL wrapper tests
    cd ghl-wrapper
    npm test
    cd ..
    
    # Admin dashboard tests
    cd admin-dashboard
    npm run test -- --run
    npm run build
    cd ..
    
    echo -e "${GREEN}All tests passed${NC}"
}

# Function to deploy backend
deploy_backend() {
    echo -e "${YELLOW}Deploying backend to Railway...${NC}"
    
    railway up --service backend --environment "$ENVIRONMENT"
    
    # Wait for health check
    echo "Waiting for backend to be healthy..."
    for i in {1..30}; do
        if curl -f https://api.crmblueprint.com/health >/dev/null 2>&1; then
            echo -e "${GREEN}Backend deployed successfully${NC}"
            return 0
        fi
        sleep 10
    done
    
    echo -e "${RED}Backend health check failed${NC}"
    return 1
}

# Function to deploy GHL wrapper
deploy_ghl_wrapper() {
    echo -e "${YELLOW}Deploying GHL wrapper to Render...${NC}"
    
    curl -X POST \
        -H "Authorization: Bearer $RENDER_API_KEY" \
        -H "Content-Type: application/json" \
        -d '{"clearCache": true}' \
        "https://api.render.com/v1/services/$RENDER_GHL_SERVICE_ID/deploys"
    
    # Wait for deployment
    echo "Waiting for GHL wrapper to be healthy..."
    for i in {1..30}; do
        if curl -f https://ghl.crmblueprint.com/health >/dev/null 2>&1; then
            echo -e "${GREEN}GHL wrapper deployed successfully${NC}"
            return 0
        fi
        sleep 10
    done
    
    echo -e "${RED}GHL wrapper health check failed${NC}"
    return 1
}

# Function to deploy admin dashboard
deploy_admin() {
    echo -e "${YELLOW}Deploying admin dashboard to Vercel...${NC}"
    
    cd admin-dashboard
    vercel --prod --token "$VERCEL_TOKEN"
    cd ..
    
    echo -e "${GREEN}Admin dashboard deployed successfully${NC}"
}

# Function to run database migrations
run_migrations() {
    echo -e "${YELLOW}Running database migrations...${NC}"
    
    cd blueprint_builder
    alembic upgrade head
    cd ..
    
    echo -e "${GREEN}Database migrations completed${NC}"
}

# Function to update monitoring
update_monitoring() {
    echo -e "${YELLOW}Updating monitoring configuration...${NC}"
    
    # Update Datadog
    if [ -n "${DATADOG_API_KEY:-}" ]; then
        curl -X POST "https://api.datadoghq.com/api/v1/events" \
            -H "DD-API-KEY: $DATADOG_API_KEY" \
            -H "Content-Type: application/json" \
            -d "{
                \"title\": \"CRM Blueprint Deployment\",
                \"text\": \"Deployment ${DEPLOYMENT_ID} to ${ENVIRONMENT} completed\",
                \"tags\": [\"environment:${ENVIRONMENT}\", \"deployment_id:${DEPLOYMENT_ID}\"]
            }"
    fi
    
    echo -e "${GREEN}Monitoring updated${NC}"
}

# Main deployment flow
main() {
    check_prerequisites
    create_backup
    run_tests
    
    # Deploy services in parallel
    deploy_backend &
    BACKEND_PID=$!
    
    deploy_ghl_wrapper &
    GHL_PID=$!
    
    deploy_admin &
    ADMIN_PID=$!
    
    # Wait for all deployments
    wait $BACKEND_PID
    BACKEND_STATUS=$?
    
    wait $GHL_PID
    GHL_STATUS=$?
    
    wait $ADMIN_PID
    ADMIN_STATUS=$?
    
    # Check deployment status
    if [ $BACKEND_STATUS -ne 0 ] || [ $GHL_STATUS -ne 0 ] || [ $ADMIN_STATUS -ne 0 ]; then
        echo -e "${RED}Deployment failed! Initiating rollback...${NC}"
        ./deployment/scripts/rollback.sh "$DEPLOYMENT_ID"
        exit 1
    fi
    
    # Run post-deployment tasks
    run_migrations
    update_monitoring
    
    echo -e "${GREEN}==================================${NC}"
    echo -e "${GREEN}Deployment completed successfully!${NC}"
    echo -e "${GREEN}Deployment ID: ${DEPLOYMENT_ID}${NC}"
    echo -e "${GREEN}Environment: ${ENVIRONMENT}${NC}"
    echo -e "${GREEN}==================================${NC}"
    
    # Send success notification
    if [ -n "${SLACK_WEBHOOK:-}" ]; then
        curl -X POST "$SLACK_WEBHOOK" \
            -H "Content-Type: application/json" \
            -d "{
                \"text\": \"🚀 CRM Blueprint deployed successfully!\",
                \"attachments\": [{
                    \"color\": \"good\",
                    \"fields\": [
                        {\"title\": \"Environment\", \"value\": \"${ENVIRONMENT}\", \"short\": true},
                        {\"title\": \"Deployment ID\", \"value\": \"${DEPLOYMENT_ID}\", \"short\": true}
                    ]
                }]
            }"
    fi
}

# Run main function
main "$@"