# CRM Blueprint Production Deployment Guide

## 🚀 Kilo Team - Tuesday Launch Ready

This guide provides comprehensive instructions for deploying the CRM Blueprint system to production.

## Prerequisites

### Required Tools
- Docker 24.0+
- Node.js 20+
- Python 3.11+
- Railway CLI
- Vercel CLI
- PostgreSQL 15+
- Redis 7+

### Environment Setup
```bash
# Install Railway CLI
curl -fsSL https://railway.app/install.sh | sh

# Install Vercel CLI
npm install -g vercel

# Verify installations
railway --version
vercel --version
docker --version
```

## Architecture Overview

### Services
1. **Backend Service** - Python/FastAPI (Railway)
2. **GHL Wrapper** - Node.js/Express (Render)
3. **Admin Dashboard** - React/Vite (Vercel)
4. **Database** - PostgreSQL (Railway)
5. **Cache** - Redis (Railway)

### Deployment Flow
```
GitHub → CI/CD → Railway/Render/Vercel → Production
```

## Quick Start

### 1. Environment Configuration
```bash
# Copy environment template
cp deployment/configs/environment.production.env .env.production

# Edit with actual values
nano .env.production
```

### 2. Deploy All Services
```bash
# Make scripts executable
chmod +x deployment/scripts/*.sh

# Deploy to production
./deployment/scripts/deploy.sh production
```

### 3. Verify Deployment
```bash
# Check all services
curl https://api.crmblueprint.com/health
curl https://ghl.crmblueprint.com/health
curl https://app.crmblueprint.com
```

## Detailed Deployment Steps

### Step 1: Database Setup

#### Railway Database
```bash
# Create database service
railway create crm-blueprint-db

# Deploy PostgreSQL
railway up --service database

# Run migrations
railway run alembic upgrade head
```

#### Database Schema
```sql
-- Key tables created by migrations
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE blueprints (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    name VARCHAR(255) NOT NULL,
    config JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE ai_employees (
    id SERIAL PRIMARY KEY,
    blueprint_id INTEGER REFERENCES blueprints(id),
    type VARCHAR(50) NOT NULL,
    config JSONB NOT NULL,
    status VARCHAR(20) DEFAULT 'active'
);
```

### Step 2: Backend Deployment (Railway)

#### Railway Configuration
```json
{
  "build": {
    "builder": "dockerfile",
    "dockerfilePath": "./deployment/docker/Dockerfile.backend"
  },
  "deploy": {
    "numReplicas": 3,
    "healthcheckPath": "/health",
    "restartPolicyType": "always"
  }
}
```

#### Deploy Backend
```bash
# Navigate to project root
cd /path/to/crm-blueprint

# Deploy to Railway
railway up --service backend

# Set environment variables
railway variables set DATABASE_URL=$DATABASE_URL
railway variables set REDIS_URL=$REDIS_URL
railway variables set OPENAI_API_KEY=$OPENAI_API_KEY
```

### Step 3: GHL Wrapper Deployment (Render)

#### Render Configuration
```yaml
services:
  - type: web
    name: ghl-wrapper-api
    runtime: docker
    dockerfilePath: ./deployment/docker/Dockerfile.ghl-wrapper
    envVars:
      - key: GHL_API_KEY
        value: your-ghl-api-key
      - key: DATABASE_URL
        fromDatabase:
          name: crm-blueprint-db
          property: connectionString
```

#### Deploy GHL Wrapper
```bash
# Deploy to Render
curl -X POST \
  -H "Authorization: Bearer $RENDER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"clearCache": true}' \
  "https://api.render.com/v1/services/$RENDER_SERVICE_ID/deploys"
```

### Step 4: Admin Dashboard Deployment (Vercel)

#### Vercel Configuration
```json
{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "env": {
    "VITE_API_URL": "https://api.crmblueprint.com",
    "VITE_GHL_API_URL": "https://ghl.crmblueprint.com"
  }
}
```

#### Deploy Admin Dashboard
```bash
# Navigate to admin dashboard
cd admin-dashboard

# Deploy to Vercel
vercel --prod --token $VERCEL_TOKEN
```

## Environment Variables

### Required Variables
```bash
# Core Application
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
SECRET_KEY=your-secret-key
JWT_SECRET=your-jwt-secret

# AI Services
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...

# Go High Level
GHL_API_KEY=your-ghl-api-key
GHL_CLIENT_ID=your-client-id
GHL_CLIENT_SECRET=your-client-secret

# Monitoring
SENTRY_DSN=https://...
DATADOG_API_KEY=your-datadog-key

# Cloud Services
AWS_ACCESS_KEY_ID=your-aws-key
AWS_SECRET_ACCESS_KEY=your-aws-secret
S3_BUCKET=crm-blueprint-assets
```

## Monitoring Setup

### Datadog Integration
```bash
# Install Datadog Agent
DD_API_KEY=$DATADOG_API_KEY bash -c "$(curl -L https://s3.amazonaws.com/dd-agent/scripts/install_script.sh)"

# Configure monitoring
cp deployment/monitoring/datadog.yaml /etc/datadog-agent/conf.d/
```

### Sentry Integration
```python
# Backend (Python)
import sentry_sdk
sentry_sdk.init(dsn="YOUR_SENTRY_DSN")

# Frontend (React)
import * as Sentry from '@sentry/react';
Sentry.init({dsn: "YOUR_SENTRY_DSN"});
```

## SSL/Security Setup

### SSL Certificates
```bash
# Let's Encrypt with Certbot
sudo apt-get install certbot
sudo certbot --nginx -d api.crmblueprint.com
sudo certbot --nginx -d ghl.crmblueprint.com
```

### Security Headers
```nginx
# Nginx configuration
add_header X-Frame-Options DENY;
add_header X-Content-Type-Options nosniff;
add_header X-XSS-Protection "1; mode=block";
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
```

## Auto-Scaling Configuration

### Railway Scaling
```json
{
  "scaling": {
    "minReplicas": 2,
    "maxReplicas": 10,
    "cpuThreshold": 70,
    "memoryThreshold": 80
  }
}
```

### Render Scaling
```yaml
scaling:
  minInstances: 2
  maxInstances: 10
  targetCPUPercent: 70
  targetMemoryPercent: 80
```

## Backup Procedures

### Database Backups
```bash
# Automated daily backups
0 2 * * * pg_dump $DATABASE_URL > /backups/db_$(date +%Y%m%d).sql

# S3 backup script
aws s3 cp /backups/db_$(date +%Y%m%d).sql s3://crm-blueprint-backups/
```

### Application Backups
```bash
# Code repository backup
git bundle create crm-blueprint-$(date +%Y%m%d).bundle --all

# Configuration backup
tar -czf config-$(date +%Y%m%d).tar.gz deployment/configs/
```

## Disaster Recovery

### RTO/RPO Targets
- **RTO (Recovery Time Objective)**: 15 minutes
- **RPO (Recovery Point Objective)**: 1 hour

### Recovery Procedures
```bash
# 1. Assess damage
./deployment/scripts/health-check.sh

# 2. Rollback if needed
./deployment/scripts/rollback.sh DEPLOYMENT_ID

# 3. Restore from backup
./deployment/scripts/restore.sh BACKUP_ID

# 4. Verify recovery
./deployment/scripts/verify-recovery.sh
```

## Performance Optimization

### Database Optimization
```sql
-- Index optimization
CREATE INDEX CONCURRENTLY idx_blueprints_user_id ON blueprints(user_id);
CREATE INDEX CONCURRENTLY idx_blueprints_created_at ON blueprints(created_at);

-- Query optimization
EXPLAIN ANALYZE SELECT * FROM blueprints WHERE user_id = 123;
```

### Caching Strategy
```python
# Redis caching
import redis
r = redis.Redis(host='localhost', port=6379, db=0)
r.set('blueprint:123', json.dumps(blueprint_data), ex=3600)
```

## Troubleshooting

### Common Issues

#### 1. Database Connection Issues
```bash
# Check database connectivity
psql $DATABASE_URL -c "SELECT 1"

# Check connection pool
SELECT * FROM pg_stat_activity WHERE datname = 'crmblueprint';
```

#### 2. High Memory Usage
```bash
# Check memory usage
docker stats

# Optimize memory settings
export NODE_OPTIONS="--max-old-space-size=2048"
```

#### 3. SSL Certificate Issues
```bash
# Check certificate expiry
openssl s_client -connect api.crmblueprint.com:443 -servername api.crmblueprint.com

# Renew certificate
sudo certbot renew
```

### Log Analysis
```bash
# View application logs
railway logs --service backend

# Search for errors
railway logs --service backend | grep ERROR

# Real-time monitoring
railway logs --service backend --follow
```

## Testing

### Integration Tests
```bash
# Run full test suite
cd blueprint_builder
python -m pytest tests/integration/

# API tests
cd ghl-wrapper
npm run test:integration

# E2E tests
cd admin-dashboard
npm run test:e2e
```

### Load Testing
```bash
# Artillery load test
artillery run tests/load/api-load-test.yml

# K6 performance test
k6 run tests/performance/stress-test.js
```

## Maintenance

### Regular Maintenance Tasks
```bash
# Weekly maintenance script
#!/bin/bash
# Clean up old logs
find /var/log -name "*.log" -mtime +7 -delete

# Update dependencies
npm audit fix
pip install --upgrade -r requirements.txt

# Database maintenance
psql $DATABASE_URL -c "VACUUM ANALYZE;"
```

### Health Checks
```bash
# Automated health monitoring
#!/bin/bash
services=("https://api.crmblueprint.com/health" "https://ghl.crmblueprint.com/health")
for service in "${services[@]}"; do
    if ! curl -f "$service" >/dev/null 2>&1; then
        echo "Health check failed for $service"
        # Send alert
    fi
done
```

## Support and Escalation

### Emergency Contacts
- **On-call Engineer**: +1-555-0123
- **Technical Lead**: tech-lead@crmblueprint.com
- **DevOps Team**: devops@crmblueprint.com

### Escalation Matrix
1. **Level 1**: Automated monitoring alerts
2. **Level 2**: On-call engineer notification
3. **Level 3**: Technical lead escalation
4. **Level 4**: Full team mobilization

## Deployment Checklist

### Pre-Deployment
- [ ] All tests passing
- [ ] Environment variables configured
- [ ] SSL certificates valid
- [ ] Database migrations ready
- [ ] Backup procedures tested

### During Deployment
- [ ] Services deployed in order
- [ ] Health checks passing
- [ ] Database migrations applied
- [ ] Monitoring configured
- [ ] SSL certificates applied

### Post-Deployment
- [ ] All services healthy
- [ ] Performance metrics normal
- [ ] Error rates acceptable
- [ ] User acceptance testing
- [ ] Documentation updated

## Success Metrics

### Key Performance Indicators
- **Uptime**: >99.9%
- **Response Time**: <500ms (95th percentile)
- **Error Rate**: <0.1%
- **Deployment Time**: <10 minutes
- **Recovery Time**: <15 minutes

### Monitoring Dashboards
- **Datadog**: https://app.datadoghq.com/dashboard/crm-blueprint
- **Sentry**: https://sentry.io/organizations/crm-blueprint/
- **Vercel**: https://vercel.com/dashboard/crm-blueprint

---

**Deployment Date**: Tuesday, July 9, 2025
**Team**: Kilo Squad
**Status**: READY FOR LAUNCH 🚀

For questions or issues, contact the Kilo team at kilo@crmblueprint.com