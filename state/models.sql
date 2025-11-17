-- Agent State Management Schema
-- Supports both SQLite (dev) and PostgreSQL (prod)

-- Agent Sessions
CREATE TABLE IF NOT EXISTS agent_sessions (
    id TEXT PRIMARY KEY,
    agent_type TEXT NOT NULL,
    start_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP,
    status TEXT NOT NULL DEFAULT 'running', -- running, completed, failed, cancelled
    context TEXT, -- JSON blob for session context
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_agent_sessions_status ON agent_sessions(status);
CREATE INDEX IF NOT EXISTS idx_agent_sessions_agent_type ON agent_sessions(agent_type);
CREATE INDEX IF NOT EXISTS idx_agent_sessions_start_time ON agent_sessions(start_time);

-- Agent Tasks
CREATE TABLE IF NOT EXISTS agent_tasks (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    task_type TEXT NOT NULL,
    input TEXT NOT NULL, -- JSON blob
    output TEXT,         -- JSON blob
    status TEXT NOT NULL DEFAULT 'pending', -- pending, running, completed, failed
    priority INTEGER DEFAULT 5,
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,
    scheduled_at TIMESTAMP,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    error TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES agent_sessions(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_agent_tasks_session ON agent_tasks(session_id);
CREATE INDEX IF NOT EXISTS idx_agent_tasks_status ON agent_tasks(status);
CREATE INDEX IF NOT EXISTS idx_agent_tasks_task_type ON agent_tasks(task_type);
CREATE INDEX IF NOT EXISTS idx_agent_tasks_priority ON agent_tasks(priority DESC);
CREATE INDEX IF NOT EXISTS idx_agent_tasks_scheduled ON agent_tasks(scheduled_at);

-- Agent Memory (for context management and RAG)
CREATE TABLE IF NOT EXISTS agent_memory (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    memory_type TEXT NOT NULL, -- immediate, recent, historical, summary
    content TEXT NOT NULL,
    embedding TEXT, -- JSON array for vector storage (fallback if no pgvector)
    metadata TEXT,  -- JSON blob
    importance_score REAL DEFAULT 0.5,
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES agent_sessions(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_agent_memory_session ON agent_memory(session_id);
CREATE INDEX IF NOT EXISTS idx_agent_memory_type ON agent_memory(memory_type);
CREATE INDEX IF NOT EXISTS idx_agent_memory_timestamp ON agent_memory(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_agent_memory_expires ON agent_memory(expires_at);

-- Execution Log (audit trail)
CREATE TABLE IF NOT EXISTS execution_log (
    id TEXT PRIMARY KEY,
    task_id TEXT,
    session_id TEXT,
    action TEXT NOT NULL,
    status TEXT NOT NULL,
    error TEXT,
    metadata TEXT, -- JSON blob
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (task_id) REFERENCES agent_tasks(id) ON DELETE CASCADE,
    FOREIGN KEY (session_id) REFERENCES agent_sessions(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_execution_log_task ON execution_log(task_id);
CREATE INDEX IF NOT EXISTS idx_execution_log_session ON execution_log(session_id);
CREATE INDEX IF NOT EXISTS idx_execution_log_timestamp ON execution_log(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_execution_log_status ON execution_log(status);

-- Token Usage Tracking
CREATE TABLE IF NOT EXISTS token_usage (
    id TEXT PRIMARY KEY,
    session_id TEXT,
    task_id TEXT,
    model TEXT NOT NULL,
    input_tokens INTEGER NOT NULL,
    output_tokens INTEGER NOT NULL,
    cost_cents INTEGER NOT NULL,
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES agent_sessions(id) ON DELETE SET NULL,
    FOREIGN KEY (task_id) REFERENCES agent_tasks(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_token_usage_session ON token_usage(session_id);
CREATE INDEX IF NOT EXISTS idx_token_usage_task ON token_usage(task_id);
CREATE INDEX IF NOT EXISTS idx_token_usage_timestamp ON token_usage(timestamp DESC);

-- Campaign State (for campaign engine)
CREATE TABLE IF NOT EXISTS campaign_state (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft',
    config TEXT NOT NULL, -- JSON blob
    metrics TEXT,          -- JSON blob
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_run_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_campaign_state_status ON campaign_state(status);
CREATE INDEX IF NOT EXISTS idx_campaign_state_type ON campaign_state(type);
CREATE INDEX IF NOT EXISTS idx_campaign_state_last_run ON campaign_state(last_run_at);

-- Client State (for deployment tracking)
CREATE TABLE IF NOT EXISTS client_state (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    domain TEXT,
    ghl_location_id TEXT,
    assistable_config TEXT, -- JSON blob
    blueprint_analysis TEXT, -- JSON blob
    deployment_status TEXT NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_client_state_status ON client_state(deployment_status);
CREATE INDEX IF NOT EXISTS idx_client_state_ghl_location ON client_state(ghl_location_id);

-- PostgreSQL specific: pgvector extension for embeddings
-- Uncomment if using PostgreSQL with pgvector
-- CREATE EXTENSION IF NOT EXISTS vector;
-- ALTER TABLE agent_memory ADD COLUMN IF NOT EXISTS embedding_vector vector(1536);
-- CREATE INDEX IF NOT EXISTS idx_agent_memory_embedding ON agent_memory USING ivfflat (embedding_vector vector_cosine_ops);
