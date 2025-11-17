"""
State Store Implementation with SQLAlchemy

Supports both SQLite (dev) and PostgreSQL (prod) with automatic
schema management and connection pooling.
"""

import json
import logging
from datetime import datetime
from typing import Optional, List, Dict, Any
from contextlib import contextmanager
import uuid

from sqlalchemy import create_engine, Column, String, DateTime, Integer, Float, Text, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship, Session
from sqlalchemy.pool import QueuePool

from config.settings import get_settings

logger = logging.getLogger(__name__)

Base = declarative_base()


# ORM Models
class AgentSession(Base):
    __tablename__ = 'agent_sessions'
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    agent_type = Column(String, nullable=False)
    start_time = Column(DateTime, default=datetime.utcnow, nullable=False)
    end_time = Column(DateTime)
    status = Column(String, default='running', nullable=False)
    context = Column(Text)  # JSON
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    tasks = relationship("AgentTask", back_populates="session", cascade="all, delete-orphan")
    memories = relationship("AgentMemory", back_populates="session", cascade="all, delete-orphan")
    
    def to_dict(self):
        return {
            'id': self.id,
            'agent_type': self.agent_type,
            'start_time': self.start_time.isoformat() if self.start_time else None,
            'end_time': self.end_time.isoformat() if self.end_time else None,
            'status': self.status,
            'context': json.loads(self.context) if self.context else None
        }


class AgentTask(Base):
    __tablename__ = 'agent_tasks'
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String, ForeignKey('agent_sessions.id'), nullable=False)
    task_type = Column(String, nullable=False)
    input = Column(Text, nullable=False)  # JSON
    output = Column(Text)  # JSON
    status = Column(String, default='pending', nullable=False)
    priority = Column(Integer, default=5)
    retry_count = Column(Integer, default=0)
    max_retries = Column(Integer, default=3)
    scheduled_at = Column(DateTime)
    started_at = Column(DateTime)
    completed_at = Column(DateTime)
    error = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    session = relationship("AgentSession", back_populates="tasks")
    
    def to_dict(self):
        return {
            'id': self.id,
            'session_id': self.session_id,
            'task_type': self.task_type,
            'input': json.loads(self.input) if self.input else None,
            'output': json.loads(self.output) if self.output else None,
            'status': self.status,
            'priority': self.priority,
            'retry_count': self.retry_count,
            'error': self.error
        }


class AgentMemory(Base):
    __tablename__ = 'agent_memory'
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String, ForeignKey('agent_sessions.id'), nullable=False)
    memory_type = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    embedding = Column(Text)  # JSON array
    metadata = Column(Text)  # JSON
    importance_score = Column(Float, default=0.5)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)
    expires_at = Column(DateTime)
    
    session = relationship("AgentSession", back_populates="memories")
    
    def to_dict(self):
        return {
            'id': self.id,
            'session_id': self.session_id,
            'memory_type': self.memory_type,
            'content': self.content,
            'metadata': json.loads(self.metadata) if self.metadata else None,
            'importance_score': self.importance_score,
            'timestamp': self.timestamp.isoformat() if self.timestamp else None
        }


class ExecutionLog(Base):
    __tablename__ = 'execution_log'
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    task_id = Column(String, ForeignKey('agent_tasks.id'))
    session_id = Column(String, ForeignKey('agent_sessions.id'))
    action = Column(String, nullable=False)
    status = Column(String, nullable=False)
    error = Column(Text)
    metadata = Column(Text)  # JSON
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)


class TokenUsage(Base):
    __tablename__ = 'token_usage'
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String, ForeignKey('agent_sessions.id'))
    task_id = Column(String, ForeignKey('agent_tasks.id'))
    model = Column(String, nullable=False)
    input_tokens = Column(Integer, nullable=False)
    output_tokens = Column(Integer, nullable=False)
    cost_cents = Column(Integer, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)


class CampaignState(Base):
    __tablename__ = 'campaign_state'
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    type = Column(String, nullable=False)
    status = Column(String, default='draft', nullable=False)
    config = Column(Text, nullable=False)  # JSON
    metrics = Column(Text)  # JSON
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    last_run_at = Column(DateTime)


class ClientState(Base):
    __tablename__ = 'client_state'
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    domain = Column(String)
    ghl_location_id = Column(String)
    assistable_config = Column(Text)  # JSON
    blueprint_analysis = Column(Text)  # JSON
    deployment_status = Column(String, default='pending', nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)


# Database Engine and Session Management
class StateStore:
    """
    Centralized state store with connection pooling
    """
    
    def __init__(self):
        settings = get_settings()
        
        # Create engine with connection pooling
        self.engine = create_engine(
            settings.database.url,
            poolclass=QueuePool,
            pool_size=settings.database.pool_size,
            max_overflow=settings.database.max_overflow,
            echo=settings.database.echo
        )
        
        # Create session factory
        self.SessionLocal = sessionmaker(bind=self.engine)
        
        logger.info(f"Initialized state store: {settings.database.url}")
    
    def init_schema(self):
        """Create all tables if they don't exist"""
        Base.metadata.create_all(self.engine)
        logger.info("Database schema initialized")
    
    @contextmanager
    def session(self) -> Session:
        """Provide a transactional scope"""
        session = self.SessionLocal()
        try:
            yield session
            session.commit()
        except Exception as e:
            session.rollback()
            logger.error(f"Session error: {e}")
            raise
        finally:
            session.close()
    
    # Session operations
    def create_session(self, agent_type: str, context: Optional[Dict] = None) -> AgentSession:
        """Create new agent session"""
        with self.session() as db:
            session = AgentSession(
                agent_type=agent_type,
                context=json.dumps(context) if context else None
            )
            db.add(session)
            db.flush()
            db.refresh(session)
            return session
    
    def get_session(self, session_id: str) -> Optional[AgentSession]:
        """Get session by ID"""
        with self.session() as db:
            return db.query(AgentSession).filter(AgentSession.id == session_id).first()
    
    def update_session(self, session_id: str, **kwargs):
        """Update session fields"""
        with self.session() as db:
            db.query(AgentSession).filter(AgentSession.id == session_id).update(kwargs)
    
    def list_active_sessions(self) -> List[AgentSession]:
        """List all running sessions"""
        with self.session() as db:
            return db.query(AgentSession).filter(AgentSession.status == 'running').all()
    
    # Task operations
    def create_task(
        self,
        session_id: str,
        task_type: str,
        input_data: Dict,
        priority: int = 5,
        scheduled_at: Optional[datetime] = None
    ) -> AgentTask:
        """Create new task"""
        with self.session() as db:
            task = AgentTask(
                session_id=session_id,
                task_type=task_type,
                input=json.dumps(input_data),
                priority=priority,
                scheduled_at=scheduled_at
            )
            db.add(task)
            db.flush()
            db.refresh(task)
            return task
    
    def get_task(self, task_id: str) -> Optional[AgentTask]:
        """Get task by ID"""
        with self.session() as db:
            return db.query(AgentTask).filter(AgentTask.id == task_id).first()
    
    def update_task(self, task_id: str, **kwargs):
        """Update task fields"""
        with self.session() as db:
            # Handle JSON serialization for output
            if 'output' in kwargs and isinstance(kwargs['output'], dict):
                kwargs['output'] = json.dumps(kwargs['output'])
            db.query(AgentTask).filter(AgentTask.id == task_id).update(kwargs)
    
    def get_pending_tasks(self, limit: int = 10) -> List[AgentTask]:
        """Get pending tasks ordered by priority"""
        with self.session() as db:
            return db.query(AgentTask)\
                .filter(AgentTask.status == 'pending')\
                .order_by(AgentTask.priority.desc(), AgentTask.created_at)\
                .limit(limit)\
                .all()
    
    # Memory operations
    def add_memory(
        self,
        session_id: str,
        memory_type: str,
        content: str,
        metadata: Optional[Dict] = None,
        importance_score: float = 0.5
    ) -> AgentMemory:
        """Add memory to session"""
        with self.session() as db:
            memory = AgentMemory(
                session_id=session_id,
                memory_type=memory_type,
                content=content,
                metadata=json.dumps(metadata) if metadata else None,
                importance_score=importance_score
            )
            db.add(memory)
            db.flush()
            db.refresh(memory)
            return memory
    
    def get_session_memories(
        self,
        session_id: str,
        memory_type: Optional[str] = None,
        limit: int = 50
    ) -> List[AgentMemory]:
        """Get session memories"""
        with self.session() as db:
            query = db.query(AgentMemory)\
                .filter(AgentMemory.session_id == session_id)
            
            if memory_type:
                query = query.filter(AgentMemory.memory_type == memory_type)
            
            return query.order_by(AgentMemory.timestamp.desc()).limit(limit).all()
    
    # Log operations
    def log_execution(
        self,
        action: str,
        status: str,
        session_id: Optional[str] = None,
        task_id: Optional[str] = None,
        error: Optional[str] = None,
        metadata: Optional[Dict] = None
    ):
        """Log execution event"""
        with self.session() as db:
            log = ExecutionLog(
                task_id=task_id,
                session_id=session_id,
                action=action,
                status=status,
                error=error,
                metadata=json.dumps(metadata) if metadata else None
            )
            db.add(log)


# Global singleton
_store: Optional[StateStore] = None


def get_store() -> StateStore:
    """Get global state store instance"""
    global _store
    if _store is None:
        _store = StateStore()
        _store.init_schema()
    return _store
