# CRM Blueprint Autonomous System - Operations Runbook

## System Overview

Production-ready autonomous AI system with:
- **Orchestrator**: 24/7 control loop managing all operations
- **RQ Workers**: Parallel task execution with priority queues
- **State Management**: PostgreSQL + Redis for persistent state
- **LLM Router**: Requesty.ai with fallback cascade
- **Self-Healing**: Automatic retries, circuit breakers, DLQ

## Quick Start

### Local Development

1. **Install Dependencies**
```bash
cd /Users/breydentaylor/crm-blueprint/crm-blueprint-main
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
playwright install chromium
```

2. **Configure Environment**
```bash
cp .env.example .env
# Edit .env with your API keys
```

3. **Initialize Database**
```bash
# Using SQLite (dev)
export DATABASE_URL="sqlite:///./crm_blueprint.db"
python -c "from state.store import get_store; get_store().init_schema()"

# OR PostgreSQL (prod)
createdb crm_blueprint
psql crm_blueprint < state/models.sql
```

4. **Start Services**
```bash
# Terminal 1: Redis
redis-server

# Terminal 2: Orchestrator
python -m agents.orchestrator

# Terminal 3: RQ Workers
rq worker high default low

# Terminal 4: API Server (optional)
uvicorn api.server:app --reload
```

### Docker Deployment

```bash
# Set secrets
echo "DB_PASSWORD=your_secure_password" >> .env
echo "GRAFANA_PASSWORD=your_grafana_password" >> .env

# Start all services
docker-compose up -d

# Check status
docker-compose ps
docker-compose logs -f orchestrator

# View metrics
open http://localhost:3000  # Grafana
open http://localhost:9090  # Prometheus
```

### Production Deployment (Systemd)

```bash
# 1. Setup environment
sudo useradd -r -s /bin/false crm-blueprint
sudo mkdir -p /opt/crm-blueprint
sudo cp -r . /opt/crm-blueprint/
sudo chown -R crm-blueprint:crm-blueprint /opt/crm-blueprint

# 2. Install Python environment
cd /opt/crm-blueprint
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# 3. Configure secrets
sudo cp .env.example /opt/crm-blueprint/.env
sudo nano /opt/crm-blueprint/.env  # Add API keys

# 4. Install systemd services
sudo cp infra/systemd/*.service /etc/systemd/system/
sudo systemctl daemon-reload

# 5. Start services
sudo systemctl enable crm-blueprint-orchestrator
sudo systemctl enable crm-blueprint-worker@{1..3}
sudo systemctl start crm-blueprint-orchestrator
sudo systemctl start crm-blueprint-worker@{1..3}

# 6. Check status
sudo systemctl status crm-blueprint-orchestrator
sudo journalctl -u crm-blueprint-orchestrator -f
```

## Common Operations

### Submit Task to Queue

```python
from queued.task_queue import get_queue

queue = get_queue()

# Analyze website
job = queue.enqueue(
    "tools.blueprint_tools.analyze_blueprint_handler",
    {"url": "https://example.com"},
    priority=1
)

print(f"Job ID: {job.id}")
print(f"Status: {job.get_status()}")
```

### Query State

```python
from state.store import get_store

store = get_store()

# List active sessions
sessions = store.list_active_sessions()
for s in sessions:
    print(f"Session {s.id}: {s.agent_type} - {s.status}")

# Get pending tasks
tasks = store.get_pending_tasks(limit=10)
for t in tasks:
    print(f"Task {t.id}: {t.task_type} - Priority {t.priority}")
```

### Check LLM Budget

```python
from ai.requesty_client import get_client

client = get_client()
budget = client.get_budget_status()

print(f"Daily: ${budget['daily_used']:.2f} / ${budget['daily_limit']:.2f}")
print(f"Remaining: ${budget['daily_remaining']:.2f}")
```

### View Queue Stats

```python
from queued.task_queue import get_queue

queue = get_queue()
stats = queue.get_queue_stats()

for queue_name, metrics in stats.items():
    print(f"{queue_name}: {metrics['queued']} queued, {metrics['failed']} failed")
```

## Monitoring & Alerts

### Health Check

```bash
# Quick health check
curl http://localhost:8080/health

# Database check
psql -U crm_user -d crm_blueprint -c "SELECT COUNT(*) FROM agent_sessions WHERE status='running';"

# Redis check
redis-cli PING
redis-cli INFO keyspace

# Queue check
rq info
```

### Prometheus Metrics

Available at `http://localhost:9090`:
- `task_queue_size{queue="high|default|low"}`
- `task_execution_duration_seconds`
- `llm_api_calls_total{model="..."}`
- `llm_budget_used_cents{period="daily|task"}`
- `agent_session_count{status="running|completed|failed"}`

### Grafana Dashboards

Available at `http://localhost:3000`:
1. **System Overview**: Queue depth, task throughput, error rate
2. **LLM Usage**: API calls, token usage, cost tracking
3. **Agent Performance**: Session duration, success rate, retry count
4. **Infrastructure**: CPU, memory, disk, network

## Troubleshooting

### Orchestrator Not Starting

```bash
# Check logs
sudo journalctl -u crm-blueprint-orchestrator -n 50

# Common issues:
# - Missing REQUESTY_API_KEY
# - Database connection failed
# - Redis connection failed

# Test database
python -c "from config.settings import get_settings; print(get_settings().database.url)"
psql $DATABASE_URL -c "SELECT 1"

# Test Redis
python -c "import redis; r = redis.from_url('redis://localhost:6379/0'); print(r.ping())"
```

### Tasks Not Processing

```bash
# Check worker status
rq info

# Check for stuck jobs
python -c "from queued.task_queue import get_queue; print(get_queue().get_queue_stats())"

# Requeue failed jobs
python -c "from queued.task_queue import get_queue; count = get_queue().requeue_failed_jobs(); print(f'Requeued {count} jobs')"
```

### High LLM Costs

```bash
# Check budget
python -c "from ai.requesty_client import get_client; print(get_client().get_budget_status())"

# Reduce daily limit
export SPEND_LIMIT_DAILY_CENTS=2500  # $25/day

# Restart orchestrator
sudo systemctl restart crm-blueprint-orchestrator
```

### Database Growing Too Large

```bash
# Cleanup old data
python -c "from state.store import get_store; store = get_store(); ..."

# Vacuum database
psql $DATABASE_URL -c "VACUUM ANALYZE;"

# Archive old sessions
psql $DATABASE_URL -c "DELETE FROM agent_sessions WHERE end_time < NOW() - INTERVAL '90 days';"
```

## Disaster Recovery

### Backup

```bash
# Database backup
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# Redis backup
redis-cli SAVE
cp /var/lib/redis/dump.rdb backup_redis_$(date +%Y%m%d).rdb
```

### Restore

```bash
# Database restore
psql $DATABASE_URL < backup_20240115.sql

# Redis restore
sudo systemctl stop redis
sudo cp backup_redis_20240115.rdb /var/lib/redis/dump.rdb
sudo systemctl start redis
```

## Performance Tuning

### Increase Worker Count

```bash
# Docker
docker-compose up -d --scale worker=6

# Systemd
sudo systemctl start crm-blueprint-worker@{4..6}
```

### Adjust Poll Interval

Edit `agents/orchestrator.py`:
```python
self.poll_interval = 2  # seconds (default: 5)
```

### Database Connection Pooling

Edit `.env`:
```bash
DB_POOL_SIZE=50  # default: 20
```

## Support & Escalation

1. Check this runbook first
2. Review logs: `journalctl -u crm-blueprint-orchestrator -f`
3. Check Grafana dashboards
4. Query database for stuck tasks
5. Escalate to on-call engineer if critical

## Maintenance Windows

**Recommended maintenance schedule:**
- **Weekly**: Requeue failed jobs, check DLQ
- **Monthly**: Database vacuum, log rotation
- **Quarterly**: Dependency updates, security patches
