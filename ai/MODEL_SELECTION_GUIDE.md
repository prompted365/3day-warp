# Model Selection Guide

Intelligent model selection for different autonomous agent tasks based on approved Requesty.ai policy.

## Approved Models

| Model | Price (Input/Output) | Context | Capabilities | Best For |
|-------|---------------------|---------|--------------|----------|
| **anthropic/claude-sonnet-4-5** | $3/$15 per 1M | 1M tokens | Vision, Tools, Caching | Deep reasoning, analysis, tool use |
| **openai-responses/gpt-5-pro** | $15/$120 per 1M | 400K tokens | Vision | Premium complex tasks |
| **openai/gpt-4o-2024-11-20** | $2.50/$10 per 1M | 128K tokens | Vision, Caching | Balanced general purpose |
| **google/gemini-2.5-flash** | $0.30/$2.50 per 1M | 1M+ tokens | Vision, Caching | Fast, cheap, large context |
| **openai-responses/gpt-5-codex** | $1.25/$10 per 1M | 400K tokens | Vision, Caching | Code generation/analysis |
| **perplexity/sonar-pro** | $3/$15 per 1M | 204K tokens | - | Real-time web research |
| **groq/openai/gpt-oss-120b** | $0.15/$0.75 per 1M | 131K tokens | - | Ultra-low-cost tasks |

## Task-Specific Selection

### By Agent Type

#### Blueprint Builder Agent
```python
# Website analysis and business insights
task_type="analysis"  # → anthropic/claude-sonnet-4-5
# Cost: ~$0.03-0.15 per analysis
# Reasoning: Deep analysis with tool support for structured output
```

#### Campaign Agent  
```python
# Fast campaign generation
task_type="fast"  # → google/gemini-2.5-flash
# Cost: ~$0.001-0.01 per campaign
# Reasoning: Simple templating, high volume, cost-sensitive
```

#### Onboarding Agent
```python
# Step-by-step guidance with reasoning
task_type="reasoning"  # → anthropic/claude-sonnet-4-5
# Cost: ~$0.05-0.20 per session
# Reasoning: Complex decision trees, tool use for GHL/Assistable setup
```

#### Monitoring Agent
```python
# Log analysis and anomaly detection
task_type="cost_optimized"  # → groq/openai/gpt-oss-120b
# Cost: ~$0.0002-0.001 per check
# Reasoning: High frequency, pattern matching, budget-conscious
```

### By Task Complexity

#### Simple Tasks (Templates, Classification)
```python
select_model_for_task("fast")
# → google/gemini-2.5-flash
# Use for: Email templates, lead scoring, basic categorization
```

#### Moderate Tasks (Content Generation, Summarization)
```python
select_model_for_task("default")
# → openai/gpt-4o-2024-11-20
# Use for: Blog posts, social media, SMS campaigns, summaries
```

#### Complex Tasks (Strategy, Multi-step Reasoning)
```python
select_model_for_task("reasoning")
# → anthropic/claude-sonnet-4-5
# Use for: Business strategy, workflow design, complex analysis
```

#### Code Tasks (Workflow Generation, Integration Logic)
```python
select_model_for_task("coding")
# → openai-responses/gpt-5-codex
# Use for: GHL workflow JSON, API integration code, scripts
```

#### Research Tasks (Market Analysis, Competitive Intelligence)
```python
select_model_for_task("research")
# → perplexity/sonar-pro
# Use for: Real-time web search, current events, market data
```

### By Context Size

#### Small Context (<10K tokens)
```python
# Use default or fast models
select_model_for_task("fast")
```

#### Medium Context (10K-100K tokens)
```python
# Use balanced model
select_model_for_task("default")
```

#### Large Context (>100K tokens)
```python
# Auto-selects gemini-2.5-flash (1M+ context)
select_model_for_task("default", context_length=150000)
```

### By Cost Sensitivity

#### Ultra-Low-Cost Operations
```python
# Monitoring, health checks, simple classification
select_model_for_task("cost_optimized")
# groq/openai/gpt-oss-120b: $0.15/$0.75 per 1M
```

#### Standard Operations
```python
# Most agent operations
select_model_for_task("fast")
# google/gemini-2.5-flash: $0.30/$2.50 per 1M
```

#### Premium Operations
```python
# Critical business decisions, complex reasoning
select_model_for_task("reasoning")
# anthropic/claude-sonnet-4-5: $3/$15 per 1M
```

## Usage Examples

### Blueprint Builder
```python
from ai.requesty_client import chat, select_model_for_task

# Analyze business website
recommendations = chat(
    messages=[
        {"role": "system", "content": "You are a business automation expert..."},
        {"role": "user", "content": f"Analyze: {business_data}"}
    ],
    task_type="analysis",  # Uses Claude Sonnet 4.5
    temperature=0.3,
    max_tokens=2048
)
```

### Campaign Generator
```python
# Generate 100 SMS campaigns quickly
for campaign in campaigns:
    result = chat(
        messages=[...],
        task_type="fast",  # Uses Gemini 2.5 Flash
        temperature=0.7,
        max_tokens=512
    )
```

### GHL Workflow Builder
```python
# Generate complex workflow JSON
workflow = chat(
    messages=[...],
    task_type="coding",  # Uses GPT-5 Codex
    temperature=0.2,
    max_tokens=2048
)
```

### Research Agent
```python
# Real-time market research
insights = chat(
    messages=[...],
    task_type="research",  # Uses Perplexity Sonar Pro
    temperature=0.5,
    max_tokens=1024
)
```

## Cost Optimization Strategies

### 1. Cascade Strategy
Use fast models first, fallback to premium on failure:
```python
# Configured automatically in fallback cascade
FALLBACK_MODELS = [
    "google/gemini-2.5-flash",      # Try cheap first
    "openai/gpt-4o-2024-11-20",     # Then balanced
    "anthropic/claude-sonnet-4-5"   # Finally premium
]
```

### 2. Batch Processing
Group similar requests to optimize context caching:
```python
# Process 10 similar analyses together
for business in batch:
    analyze(business, task_type="analysis")
    # Caching reduces cost on 2nd+ requests
```

### 3. Context Pruning
Minimize input tokens for cost-sensitive operations:
```python
# Extract only relevant data before API call
summary = extract_key_points(long_document)
result = chat(messages=[{"role": "user", "content": summary}], task_type="fast")
```

### 4. Model-Specific Features
Leverage caching for repeat patterns:
```python
# Claude and GPT-4o support caching
# Reuse system prompts across requests
SYSTEM_PROMPT = "..."  # Cached after first use
chat(messages=[
    {"role": "system", "content": SYSTEM_PROMPT},
    {"role": "user", "content": variable_input}
])
```

## Budget Management

### Daily Budgets
```python
# Set in .env
SPEND_LIMIT_DAILY_CENTS=5000  # $50/day

# Or programmatically
from ai.requesty_client import RequestyClient, TokenBudget

client = RequestyClient(budget=TokenBudget(daily_limit_cents=5000))
```

### Task-Level Budgets
```python
# Limit per-task spending
client.reset_task_budget()  # Start new task
result = client.chat(...)   # Tracked against task budget
```

### Real-Time Monitoring
```python
status = client.get_budget_status()
print(f"Daily used: ${status['daily_used']:.2f}")
print(f"Daily remaining: ${status['daily_remaining']:.2f}")
```

## Fallback Behavior

The client automatically cascades through models:

1. **Primary Model** (selected by task_type)
2. **Gemini 2.5 Flash** (fast, cheap backup)
3. **GPT-4o** (balanced backup)
4. **Claude Sonnet 4.5** (premium last resort)

Each fallback attempt:
- Checks circuit breaker status
- Retries with exponential backoff
- Records usage/failures
- Falls back gracefully

## Best Practices

1. **Use `task_type` parameter** instead of hardcoding models
2. **Start with `fast` or `default`** for new operations
3. **Profile before optimizing** - measure actual costs
4. **Enable caching** for repeated system prompts
5. **Monitor budgets** via `get_budget_status()`
6. **Test fallbacks** by simulating failures
7. **Log model selection** for debugging

## Migration Guide

### From Old Models
```python
# Old (unavailable models)
model="anthropic/claude-sonnet-4-20250514"  # ❌ Not in policy

# New (task-based selection)
task_type="reasoning"  # ✅ Uses claude-sonnet-4-5
```

### From Hardcoded Models
```python
# Before
chat(messages=[...], model="gpt-4")  # ❌ Inflexible

# After  
chat(messages=[...], task_type="default")  # ✅ Intelligent selection
```
