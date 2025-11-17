"""
Centralized Configuration Management

Loads all configuration from environment variables with validation.
Fails fast on missing critical configuration.
"""

import os
from dataclasses import dataclass
from typing import Optional
import logging

logger = logging.getLogger(__name__)


@dataclass
class RequestyConfig:
    """Requesty.ai API configuration"""
    api_key: str
    base_url: str = "https://router.requesty.ai/v1"
    primary_model: str = "anthropic/claude-sonnet-4-20250514"
    fallback_models: list = None
    daily_limit_cents: int = 5000  # $50/day
    task_limit_cents: int = 100    # $1/task
    
    def __post_init__(self):
        if self.fallback_models is None:
            self.fallback_models = [
                "openai/gpt-4o",
                "anthropic/claude-3-5-sonnet-20241022"
            ]


@dataclass
class DatabaseConfig:
    """Database configuration"""
    url: str
    pool_size: int = 20
    max_overflow: int = 10
    echo: bool = False


@dataclass
class RedisConfig:
    """Redis configuration"""
    url: str
    max_connections: int = 50
    socket_timeout: int = 5
    socket_connect_timeout: int = 5


@dataclass
class ServiceConfig:
    """Service runtime configuration"""
    name: str = "crm-blueprint-orchestrator"
    host: str = "0.0.0.0"
    port: int = 8080
    workers: int = 4
    log_level: str = "INFO"
    environment: str = "production"


@dataclass
class QueueConfig:
    """Task queue configuration"""
    redis_url: str
    default_timeout: int = 3600  # 1 hour
    result_ttl: int = 86400       # 24 hours
    max_retries: int = 3


@dataclass
class GHLConfig:
    """GoHighLevel API configuration"""
    client_id: Optional[str] = None
    client_secret: Optional[str] = None
    api_key: Optional[str] = None
    base_url: str = "https://services.leadconnectorhq.com"


@dataclass
class AssistableConfig:
    """Assistable voice AI configuration"""
    api_key: Optional[str] = None
    base_url: str = "https://api.assistable.ai"


@dataclass
class Settings:
    """Global application settings"""
    requesty: RequestyConfig
    database: DatabaseConfig
    redis: RedisConfig
    service: ServiceConfig
    queue: QueueConfig
    ghl: GHLConfig
    assistable: AssistableConfig
    
    @classmethod
    def from_env(cls) -> "Settings":
        """
        Load configuration from environment variables
        
        Fails fast if critical configuration is missing.
        """
        # Critical: Requesty API key
        requesty_api_key = os.getenv("REQUESTY_API_KEY")
        if not requesty_api_key:
            raise ValueError(
                "REQUESTY_API_KEY environment variable is required. "
                "Get your API key from https://app.requesty.ai"
            )
        
        # Critical: Database URL
        database_url = os.getenv("DATABASE_URL")
        if not database_url:
            # Default to SQLite for development
            database_url = "sqlite:///./crm_blueprint.db"
            logger.warning("DATABASE_URL not set, using SQLite: %s", database_url)
        
        # Critical: Redis URL
        redis_url = os.getenv("REDIS_URL")
        if not redis_url:
            redis_url = "redis://localhost:6379/0"
            logger.warning("REDIS_URL not set, using default: %s", redis_url)
        
        return cls(
            requesty=RequestyConfig(
                api_key=requesty_api_key,
                daily_limit_cents=int(os.getenv("SPEND_LIMIT_DAILY_CENTS", "5000")),
                task_limit_cents=int(os.getenv("SPEND_LIMIT_TASK_CENTS", "100"))
            ),
            database=DatabaseConfig(
                url=database_url,
                pool_size=int(os.getenv("DB_POOL_SIZE", "20")),
                echo=os.getenv("DB_ECHO", "false").lower() == "true"
            ),
            redis=RedisConfig(
                url=redis_url,
                max_connections=int(os.getenv("REDIS_MAX_CONNECTIONS", "50"))
            ),
            service=ServiceConfig(
                name=os.getenv("SERVICE_NAME", "crm-blueprint-orchestrator"),
                host=os.getenv("SERVICE_HOST", "0.0.0.0"),
                port=int(os.getenv("SERVICE_PORT", "8080")),
                workers=int(os.getenv("SERVICE_WORKERS", "4")),
                log_level=os.getenv("LOG_LEVEL", "INFO"),
                environment=os.getenv("ENVIRONMENT", "production")
            ),
            queue=QueueConfig(
                redis_url=redis_url,
                default_timeout=int(os.getenv("QUEUE_TIMEOUT", "3600")),
                max_retries=int(os.getenv("QUEUE_MAX_RETRIES", "3"))
            ),
            ghl=GHLConfig(
                client_id=os.getenv("GHL_CLIENT_ID"),
                client_secret=os.getenv("GHL_CLIENT_SECRET"),
                api_key=os.getenv("GHL_API_KEY")
            ),
            assistable=AssistableConfig(
                api_key=os.getenv("ASSISTABLE_API_KEY")
            )
        )
    
    def validate(self) -> bool:
        """Validate configuration for production"""
        issues = []
        
        if self.service.environment == "production":
            if "sqlite" in self.database.url.lower():
                issues.append("SQLite not recommended for production. Use PostgreSQL.")
            
            if not self.ghl.api_key and not self.ghl.client_id:
                issues.append("GHL credentials not configured")
            
            if self.service.log_level == "DEBUG":
                issues.append("DEBUG log level not recommended for production")
        
        if issues:
            logger.warning("Configuration validation issues: %s", issues)
            return False
        
        return True


# Global settings singleton
_settings: Optional[Settings] = None


def get_settings() -> Settings:
    """Get global settings instance"""
    global _settings
    if _settings is None:
        _settings = Settings.from_env()
    return _settings


def reload_settings():
    """Reload settings from environment"""
    global _settings
    _settings = Settings.from_env()
    return _settings
