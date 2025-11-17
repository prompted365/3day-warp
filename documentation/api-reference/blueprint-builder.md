# Blueprint Builder API Reference

Complete API documentation for the Blueprint Builder - the 30-second website analyzer that generates complete AI employee configurations.

## Overview

The Blueprint Builder API provides instant website analysis and AI configuration generation for home service businesses. It scrapes, analyzes, and generates complete deployment packages in under 30 seconds.

### Base URL
```
https://api.blueprintbuilder.com/v1
```

### Authentication
```bash
# API Key authentication
Authorization: Bearer YOUR_API_KEY
```

## Core Endpoints

### 1. Website Analysis

#### `POST /analyze`
Analyzes a website and generates complete business intelligence.

**Request:**
```json
{
  "url": "https://example-plumbing.com",
  "analysis_type": "full", // full | quick | emergency-only
  "include_images": true,
  "industry_hint": "plumbing", // optional
  "location_hint": "San Francisco, CA" // optional
}
```

**Response:**
```json
{
  "analysis_id": "bp_7x8y9z",
  "timestamp": "2025-01-09T10:30:00Z",
  "processing_time": "28.4s",
  "confidence_score": 0.94,
  "business_info": {
    "name": "Mike's Plumbing Services",
    "industry": "plumbing",
    "location": {
      "address": "123 Main St, San Francisco, CA 94102",
      "service_areas": ["San Francisco", "Oakland", "Berkeley"],
      "coordinates": {
        "lat": 37.7749,
        "lng": -122.4194
      }
    },
    "contact": {
      "phone": "(415) 555-0123",
      "email": "info@mikesplumbing.com",
      "website": "https://mikesplumbing.com"
    },
    "hours": {
      "monday": "8:00 AM - 6:00 PM",
      "tuesday": "8:00 AM - 6:00 PM",
      "wednesday": "8:00 AM - 6:00 PM",
      "thursday": "8:00 AM - 6:00 PM",
      "friday": "8:00 AM - 6:00 PM",
      "saturday": "9:00 AM - 4:00 PM",
      "sunday": "Emergency Only"
    },
    "emergency_service": true
  },
  "services": {
    "primary_services": [
      {
        "name": "Emergency Plumbing",
        "description": "24/7 emergency repair service",
        "pricing": {
          "type": "hourly",
          "range": "$150-300/hour",
          "minimum": "$150",
          "emergency_surcharge": "$100"
        },
        "keywords": ["emergency", "urgent", "flooding", "burst pipe"]
      },
      {
        "name": "Drain Cleaning",
        "description": "Professional drain cleaning and unclogging",
        "pricing": {
          "type": "flat_rate",
          "range": "$200-500",
          "factors": ["complexity", "access", "severity"]
        },
        "keywords": ["drain", "clogged", "backup", "slow drain"]
      }
    ],
    "secondary_services": [
      {
        "name": "Water Heater Repair",
        "description": "Repair and replacement of water heaters",
        "pricing": {
          "type": "quote_based",
          "range": "$500-3000",
          "factors": ["size", "type", "installation_complexity"]
        }
      }
    ]
  },
  "emergency_protocols": {
    "keywords": [
      "flood", "flooding", "water everywhere", "burst pipe",
      "no water", "no hot water", "gas leak", "sewer backup"
    ],
    "response_protocol": {
      "immediate_questions": [
        "Where is the water shutoff valve?",
        "Is anyone in immediate danger?",
        "What's the extent of the flooding?"
      ],
      "dispatch_criteria": "Any water-related emergency",
      "eta_standard": "30-60 minutes",
      "after_hours_contact": "On-call technician"
    }
  },
  "generated_configs": {
    "ai_receptionist": {
      "greeting": "Hi, this is Sarah from Mike's Plumbing. How can I help you today?",
      "personality": "professional, empathetic, knowledgeable",
      "conversation_flows": {
        "emergency_flow": {
          "trigger": "emergency_keywords",
          "steps": [
            "immediate_info_gathering",
            "safety_assessment",
            "technician_dispatch",
            "comfort_customer"
          ]
        },
        "standard_flow": {
          "trigger": "normal_inquiry",
          "steps": [
            "understand_problem",
            "provide_pricing_range",
            "schedule_appointment",
            "confirm_details"
          ]
        }
      }
    },
    "lead_qualifier": {
      "scoring_criteria": {
        "budget_indicators": [
          "price doesn't matter",
          "need it fixed right",
          "commercial property"
        ],
        "urgency_indicators": [
          "flooding",
          "no water",
          "today",
          "emergency"
        ]
      },
      "qualification_questions": [
        "What type of plumbing issue are you experiencing?",
        "When did you first notice the problem?",
        "Is this causing any immediate problems?",
        "What's your timeline for getting this fixed?"
      ]
    }
  }
}
```

### 2. Configuration Generation

#### `POST /generate-config`
Generate specific AI employee configurations from analysis results.

**Request:**
```json
{
  "analysis_id": "bp_7x8y9z",
  "employee_type": "ai_receptionist", // ai_receptionist | lead_qualifier | review_manager | database_reactivation
  "customizations": {
    "voice_personality": "warm_professional",
    "response_style": "efficient",
    "emergency_priority": "high"
  }
}
```

**Response:**
```json
{
  "config_id": "cfg_abc123",
  "employee_type": "ai_receptionist",
  "configuration": {
    "basic_settings": {
      "name": "Mike's Plumbing AI Receptionist",
      "voice": "Ashley",
      "personality": "warm_professional",
      "active_hours": "24/7",
      "language": "en-US"
    },
    "conversation_scripts": {
      "greeting": "Hi, this is Sarah from Mike's Plumbing Services. How can I help you today?",
      "service_inquiry": "I can help you with that. Let me get some details about your plumbing issue.",
      "emergency_response": "I understand this is an emergency. Let me get your information and dispatch a technician right away.",
      "appointment_booking": "I can schedule a technician for you. What day and time works best?",
      "pricing_response": "Our service calls typically range from $150-300 depending on the complexity. Would you like to schedule an appointment for an exact quote?"
    },
    "routing_rules": {
      "emergency_keywords": ["flood", "flooding", "burst pipe", "no water", "gas leak"],
      "emergency_action": "immediate_sms_dispatch",
      "standard_routing": "appointment_booking",
      "after_hours": "capture_info_schedule_callback"
    },
    "integrations": {
      "calendar_system": "ghl_calendar",
      "sms_alerts": "enabled",
      "crm_updates": "real_time"
    }
  },
  "deployment_ready": true
}
```

### 3. Bulk Analysis

#### `POST /analyze/bulk`
Analyze multiple websites in a single request.

**Request:**
```json
{
  "websites": [
    {
      "url": "https://example-plumbing.com",
      "client_id": "client_001",
      "priority": "high"
    },
    {
      "url": "https://ace-hvac.com",
      "client_id": "client_002",
      "priority": "medium"
    }
  ],
  "analysis_type": "quick",
  "callback_url": "https://yourdomain.com/webhook/analysis-complete"
}
```

**Response:**
```json
{
  "batch_id": "batch_456",
  "total_websites": 2,
  "estimated_completion": "2025-01-09T10:32:00Z",
  "status": "processing",
  "results": {
    "completed": 0,
    "processing": 2,
    "failed": 0
  }
}
```

### 4. Analysis Status

#### `GET /analyze/{analysis_id}/status`
Check the status of a specific analysis.

**Response:**
```json
{
  "analysis_id": "bp_7x8y9z",
  "status": "completed", // queued | processing | completed | failed
  "progress": 100,
  "started_at": "2025-01-09T10:30:00Z",
  "completed_at": "2025-01-09T10:30:28Z",
  "processing_time": "28.4s",
  "error_message": null
}
```

## Advanced Features

### 1. Real-Time Analysis

#### `POST /analyze/realtime`
Stream analysis results in real-time.

**Request:**
```json
{
  "url": "https://example-plumbing.com",
  "stream": true,
  "webhook_url": "https://yourdomain.com/webhook/progress"
}
```

**Streaming Response:**
```json
// Event: progress
{
  "event": "progress",
  "data": {
    "analysis_id": "bp_7x8y9z",
    "progress": 45,
    "current_step": "extracting_services",
    "estimated_remaining": "15s"
  }
}

// Event: complete
{
  "event": "complete",
  "data": {
    "analysis_id": "bp_7x8y9z",
    "result": { /* full analysis result */ }
  }
}
```

### 2. Industry-Specific Analysis

#### `POST /analyze/industry/{industry}`
Analyze with industry-specific optimizations.

**Supported Industries:**
- `plumbing`
- `hvac`
- `electrical`
- `roofing`
- `landscaping`
- `cleaning`
- `pest-control`

**Request:**
```json
{
  "url": "https://example-hvac.com",
  "location": "Denver, CO",
  "seasonal_focus": "winter", // winter | summer | year-round
  "service_level": "premium" // basic | standard | premium
}
```

### 3. Competitive Analysis

#### `POST /analyze/competitive`
Analyze website against local competitors.

**Request:**
```json
{
  "primary_url": "https://example-plumbing.com",
  "competitor_urls": [
    "https://competitor1.com",
    "https://competitor2.com"
  ],
  "analysis_focus": ["pricing", "services", "emergency_response"]
}
```

**Response:**
```json
{
  "competitive_analysis": {
    "pricing_position": "mid-market",
    "service_gaps": ["water heater maintenance", "sewer line repair"],
    "competitive_advantages": ["24/7 emergency", "same-day service"],
    "recommendations": {
      "pricing_adjustments": "Consider premium positioning",
      "service_additions": ["sewer line repair", "water quality testing"],
      "marketing_focus": "Emphasize emergency response time"
    }
  }
}
```

## Code Examples

### Python SDK

```python
import blueprintbuilder

# Initialize client
client = blueprintbuilder.Client(api_key="your_api_key")

# Analyze website
analysis = client.analyze(
    url="https://example-plumbing.com",
    analysis_type="full",
    industry_hint="plumbing"
)

# Generate AI employee config
config = client.generate_config(
    analysis_id=analysis.id,
    employee_type="ai_receptionist",
    customizations={
        "voice_personality": "warm_professional",
        "emergency_priority": "high"
    }
)

# Deploy to Assistable
deployment = client.deploy_to_assistable(
    config_id=config.id,
    assistable_account="your_account_id"
)
```

### JavaScript SDK

```javascript
const BlueprintBuilder = require('@blueprintbuilder/sdk');

const client = new BlueprintBuilder({
  apiKey: 'your_api_key'
});

// Analyze website
const analysis = await client.analyze({
  url: 'https://example-plumbing.com',
  analysisType: 'full',
  industryHint: 'plumbing'
});

// Generate configuration
const config = await client.generateConfig({
  analysisId: analysis.id,
  employeeType: 'ai_receptionist',
  customizations: {
    voicePersonality: 'warm_professional',
    emergencyPriority: 'high'
  }
});

// Deploy to GHL
const deployment = await client.deployToGHL({
  configId: config.id,
  ghlAccountId: 'your_ghl_account'
});
```

### cURL Examples

```bash
# Analyze website
curl -X POST "https://api.blueprintbuilder.com/v1/analyze" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example-plumbing.com",
    "analysis_type": "full",
    "industry_hint": "plumbing"
  }'

# Generate configuration
curl -X POST "https://api.blueprintbuilder.com/v1/generate-config" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "analysis_id": "bp_7x8y9z",
    "employee_type": "ai_receptionist",
    "customizations": {
      "voice_personality": "warm_professional",
      "emergency_priority": "high"
    }
  }'
```

## Error Handling

### Error Response Format

```json
{
  "error": {
    "code": "ANALYSIS_FAILED",
    "message": "Unable to analyze website",
    "details": {
      "url": "https://example.com",
      "reason": "Website not accessible",
      "suggestions": ["Check if website is live", "Verify URL format"]
    },
    "timestamp": "2025-01-09T10:30:00Z",
    "request_id": "req_abc123"
  }
}
```

### Common Error Codes

```
INVALID_URL: Website URL is not valid or accessible
ANALYSIS_TIMEOUT: Analysis took longer than 60 seconds
RATE_LIMIT_EXCEEDED: API rate limit exceeded
INSUFFICIENT_CONTENT: Not enough content to analyze
UNSUPPORTED_INDUSTRY: Industry not supported
CONFIG_GENERATION_FAILED: Unable to generate configuration
DEPLOYMENT_FAILED: Deployment to platform failed
```

## Rate Limits

### Default Limits
- **Analysis**: 10 requests per minute
- **Configuration**: 50 requests per minute
- **Status Check**: 100 requests per minute

### Enterprise Limits
- **Analysis**: 100 requests per minute
- **Configuration**: 500 requests per minute
- **Status Check**: 1000 requests per minute

## Webhooks

### Webhook Events

```json
{
  "event": "analysis.completed",
  "data": {
    "analysis_id": "bp_7x8y9z",
    "url": "https://example-plumbing.com",
    "status": "completed",
    "confidence_score": 0.94,
    "processing_time": "28.4s"
  },
  "timestamp": "2025-01-09T10:30:28Z"
}
```

### Webhook Verification

```python
import hmac
import hashlib

def verify_webhook(payload, signature, secret):
    expected_signature = hmac.new(
        secret.encode('utf-8'),
        payload.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(signature, expected_signature)
```

## Best Practices

### Performance Optimization
1. **Use Quick Analysis** for rapid deployment
2. **Batch Processing** for multiple websites
3. **Cache Results** for repeated requests
4. **Use Webhooks** for async processing

### Accuracy Improvement
1. **Provide Industry Hints** when known
2. **Include Location Data** for local optimization
3. **Use Full Analysis** for complex sites
4. **Verify Critical Information** manually

### Error Handling
1. **Implement Retry Logic** with exponential backoff
2. **Monitor Rate Limits** and throttle requests
3. **Validate URLs** before analysis
4. **Handle Timeout Gracefully**

## Support

### Documentation
- **API Reference**: https://docs.blueprintbuilder.com
- **SDK Documentation**: https://sdk.blueprintbuilder.com
- **Best Practices**: https://best-practices.blueprintbuilder.com

### Support Channels
- **Email**: api-support@blueprintbuilder.com
- **Slack**: #blueprint-builder-api
- **Status Page**: https://status.blueprintbuilder.com

---

*"30 seconds to complete analysis. Infinite possibilities for revenue generation."*