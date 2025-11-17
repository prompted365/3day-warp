"""
Requesty.ai LLM Router Client with Fallbacks and Budget Management

Production-ready client for autonomous AI operations with:
- Primary/fallback model cascade
- Token budget tracking
- Circuit breaker pattern
- Exponential backoff retries
- Streaming support
"""

import os
import time
import json
import logging
from typing import Optional, List, Dict, Any, Iterator
from dataclasses import dataclass, field
from datetime import datetime, timedelta
import openai
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type

logger = logging.getLogger(__name__)

# Requesty.ai configuration - MUST use provider/model format
REQUESTY_BASE_URL = "https://router.requesty.ai/v1"

# Approved models from policy (price per 1M tokens: input/output)
APPROVED_MODELS = {
    # Premium reasoning models
    "anthropic/claude-sonnet-4-5": {"price": (3.00, 15.00), "context": 1_000_000, "caps": ["vision", "tools", "caching"]},
    "openai-responses/gpt-5-pro": {"price": (15.00, 120.00), "context": 400_000, "caps": ["vision"]},
    
    # Fast general purpose
    "openai/gpt-4o-2024-11-20": {"price": (2.50, 10.00), "context": 128_000, "caps": ["vision", "caching"]},
    "google/gemini-2.5-flash": {"price": (0.30, 2.50), "context": 1_048_576, "caps": ["vision", "caching"]},
    
    # Specialized models
    "openai-responses/gpt-5-codex": {"price": (1.25, 10.00), "context": 400_000, "caps": ["vision", "caching"]},
    "perplexity/sonar-pro": {"price": (3.00, 15.00), "context": 204_800, "caps": []},
    "groq/openai/gpt-oss-120b": {"price": (0.15, 0.75), "context": 131_072, "caps": []},
}

# Model selection strategies by task type
MODEL_STRATEGIES = {
    "reasoning": "anthropic/claude-sonnet-4-5",  # Best reasoning, tools support
    "coding": "openai-responses/gpt-5-codex",  # Specialized for code
    "analysis": "anthropic/claude-sonnet-4-5",  # Deep analysis with tools
    "fast": "google/gemini-2.5-flash",  # Fastest, cheapest for simple tasks
    "research": "perplexity/sonar-pro",  # Real-time web search capability
    "vision": "openai/gpt-4o-2024-11-20",  # Vision support
    "large_context": "google/gemini-2.5-flash",  # 1M+ context window
    "cost_optimized": "groq/openai/gpt-oss-120b",  # Ultra low cost
    "default": "openai/gpt-4o-2024-11-20",  # Balanced price/performance
}

# Primary model for general autonomous operations
PRIMARY_MODEL = MODEL_STRATEGIES["default"]

# Fallback cascade: fast → balanced → premium
FALLBACK_MODELS = [
    "google/gemini-2.5-flash",
    "openai/gpt-4o-2024-11-20",
    "anthropic/claude-sonnet-4-5"
]


@dataclass
class TokenBudget:
    """Track token usage and enforce limits"""
    daily_limit_cents: int = 5000  # $50/day default
    task_limit_cents: int = 100    # $1/task default
    daily_used_cents: int = 0
    task_used_cents: int = 0
    reset_time: datetime = field(default_factory=lambda: datetime.now() + timedelta(days=1))
    
    def check_daily_budget(self) -> bool:
        """Check if daily budget allows request"""
        if datetime.now() > self.reset_time:
            self.daily_used_cents = 0
            self.reset_time = datetime.now() + timedelta(days=1)
        return self.daily_used_cents < self.daily_limit_cents
    
    def check_task_budget(self) -> bool:
        """Check if task budget allows request"""
        return self.task_used_cents < self.task_limit_cents
    
    def record_usage(self, input_tokens: int, output_tokens: int, model: str):
        """Record token usage and estimate cost"""
        # Cost estimates (cents per 1M tokens) from approved models
        model_info = APPROVED_MODELS.get(model)
        if model_info:
            input_cost, output_cost = model_info["price"]
            input_cost *= 100  # Convert to cents
            output_cost *= 100
        else:
            # Default to mid-range pricing
            input_cost, output_cost = 250, 1000
        cost_cents = (input_tokens * input_cost + output_tokens * output_cost) / 10000
        
        self.daily_used_cents += cost_cents
        self.task_used_cents += cost_cents
        
        logger.info(f"Token usage: {input_tokens} in, {output_tokens} out. Cost: ${cost_cents/100:.4f}")
    
    def reset_task_budget(self):
        """Reset task-level budget for new task"""
        self.task_used_cents = 0


class CircuitBreaker:
    """Circuit breaker for failing models"""
    def __init__(self, threshold: int = 5, timeout: int = 60):
        self.failures: Dict[str, List[float]] = {}
        self.threshold = threshold
        self.timeout = timeout
    
    def record_failure(self, model: str):
        """Record a failure for a model"""
        now = time.time()
        if model not in self.failures:
            self.failures[model] = []
        self.failures[model].append(now)
        
        # Clean old failures
        self.failures[model] = [t for t in self.failures[model] if now - t < self.timeout]
    
    def is_available(self, model: str) -> bool:
        """Check if model is available (circuit not open)"""
        now = time.time()
        if model not in self.failures:
            return True
        
        # Clean old failures
        self.failures[model] = [t for t in self.failures[model] if now - t < self.timeout]
        
        return len(self.failures[model]) < self.threshold
    
    def reset(self, model: str):
        """Reset circuit breaker for model"""
        if model in self.failures:
            self.failures[model] = []


class RequestyClient:
    """
    Production-ready Requesty.ai client for autonomous operations
    
    Features:
    - Automatic model fallback cascade
    - Token budget enforcement
    - Circuit breaker protection
    - Retry with exponential backoff
    - Streaming support
    """
    
    def __init__(
        self,
        api_key: Optional[str] = None,
        budget: Optional[TokenBudget] = None,
        enable_circuit_breaker: bool = True
    ):
        self.api_key = api_key or os.getenv("REQUESTY_API_KEY")
        if not self.api_key:
            raise ValueError("REQUESTY_API_KEY must be set in environment or passed to constructor")
        
        self.client = openai.OpenAI(
            api_key=self.api_key,
            base_url=REQUESTY_BASE_URL
        )
        
        self.budget = budget or TokenBudget()
        self.circuit_breaker = CircuitBreaker() if enable_circuit_breaker else None
        
        logger.info(f"Initialized Requesty client. Primary: {PRIMARY_MODEL}")
    
    def chat(
        self,
        messages: List[Dict[str, str]],
        model: Optional[str] = None,
        temperature: float = 0.2,
        max_tokens: int = 2048,
        stream: bool = False,
        **kwargs
    ) -> Any:
        """
        Send chat completion request with automatic fallback
        
        Args:
            messages: List of message dicts with 'role' and 'content'
            model: Override primary model (must use provider/model format)
            temperature: Sampling temperature
            max_tokens: Maximum tokens to generate
            stream: Enable streaming
            **kwargs: Additional parameters for completion API
        
        Returns:
            Completion response or iterator if streaming
        """
        # Check budgets
        if not self.budget.check_daily_budget():
            raise ValueError(f"Daily budget exceeded: ${self.budget.daily_used_cents/100:.2f}")
        
        if not self.budget.check_task_budget():
            raise ValueError(f"Task budget exceeded: ${self.budget.task_used_cents/100:.2f}")
        
        # Build model cascade
        models = [model] if model else [PRIMARY_MODEL]
        models.extend([m for m in FALLBACK_MODELS if m not in models])
        
        last_error = None
        for attempt_model in models:
            # Check circuit breaker
            if self.circuit_breaker and not self.circuit_breaker.is_available(attempt_model):
                logger.warning(f"Circuit breaker open for {attempt_model}, skipping")
                continue
            
            try:
                logger.info(f"Attempting request with model: {attempt_model}")
                
                response = self._make_request(
                    attempt_model,
                    messages,
                    temperature,
                    max_tokens,
                    stream,
                    **kwargs
                )
                
                # Record success
                if self.circuit_breaker:
                    self.circuit_breaker.reset(attempt_model)
                
                # Track usage if not streaming
                if not stream and hasattr(response, 'usage'):
                    self.budget.record_usage(
                        response.usage.prompt_tokens,
                        response.usage.completion_tokens,
                        attempt_model
                    )
                
                return response
                
            except Exception as e:
                logger.error(f"Request failed with {attempt_model}: {e}")
                last_error = e
                
                # Record failure
                if self.circuit_breaker:
                    self.circuit_breaker.record_failure(attempt_model)
                
                # Wait briefly before trying next model
                time.sleep(0.5)
        
        # All models failed
        raise RuntimeError(f"All models failed. Last error: {last_error}")
    
    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=2, max=10),
        retry=retry_if_exception_type((openai.RateLimitError, openai.APITimeoutError))
    )
    def _make_request(
        self,
        model: str,
        messages: List[Dict[str, str]],
        temperature: float,
        max_tokens: int,
        stream: bool,
        **kwargs
    ):
        """Make actual API request with retry logic"""
        return self.client.chat.completions.create(
            model=model,
            messages=messages,
            temperature=temperature,
            max_tokens=max_tokens,
            stream=stream,
            **kwargs
        )
    
    def get_budget_status(self) -> Dict[str, Any]:
        """Get current budget status"""
        return {
            "daily_limit": self.budget.daily_limit_cents / 100,
            "daily_used": self.budget.daily_used_cents / 100,
            "daily_remaining": (self.budget.daily_limit_cents - self.budget.daily_used_cents) / 100,
            "task_limit": self.budget.task_limit_cents / 100,
            "task_used": self.budget.task_used_cents / 100,
            "task_remaining": (self.budget.task_limit_cents - self.budget.task_used_cents) / 100,
            "reset_time": self.budget.reset_time.isoformat()
        }
    
    def reset_task_budget(self):
        """Reset task budget for new task"""
        self.budget.reset_task_budget()


# Global singleton for reuse
_global_client: Optional[RequestyClient] = None


def get_client() -> RequestyClient:
    """Get global Requesty client instance"""
    global _global_client
    if _global_client is None:
        _global_client = RequestyClient()
    return _global_client


def select_model_for_task(task_type: str = "default", context_length: int = 0, needs_vision: bool = False) -> str:
    """
    Intelligently select the best model for a given task
    
    Args:
        task_type: Type of task (reasoning, coding, analysis, fast, research, vision, default)
        context_length: Estimated token count (selects model with sufficient context window)
        needs_vision: Whether task requires vision capabilities
    
    Returns:
        Model identifier string
    
    Examples:
        >>> select_model_for_task("coding")
        'openai-responses/gpt-5-codex'
        >>> select_model_for_task("fast", context_length=50000)
        'google/gemini-2.5-flash'
        >>> select_model_for_task(needs_vision=True)
        'openai/gpt-4o-2024-11-20'
    """
    # Vision override
    if needs_vision:
        return MODEL_STRATEGIES["vision"]
    
    # Large context override
    if context_length > 100_000:
        return MODEL_STRATEGIES["large_context"]
    
    # Task-specific selection
    return MODEL_STRATEGIES.get(task_type, MODEL_STRATEGIES["default"])


def chat(
    messages: List[Dict[str, str]],
    model: Optional[str] = None,
    temperature: float = 0.2,
    max_tokens: int = 2048,
    task_type: str = "default",
    **kwargs
) -> Any:
    """
    Convenience function for chat completion with intelligent model selection
    
    Args:
        messages: List of message dicts
        model: Override model selection (optional)
        temperature: Sampling temperature
        max_tokens: Maximum tokens to generate
        task_type: Type of task for intelligent model selection
        **kwargs: Additional API parameters
    """
    client = get_client()
    
    # Auto-select model if not specified
    if not model:
        model = select_model_for_task(task_type)
    
    return client.chat(messages, model, temperature, max_tokens, **kwargs)
