# BRAVO TEAM INTELLIGENCE REPORT: Assistable Voice AI Capabilities

## EXECUTIVE SUMMARY
Assistable.ai is a multi-modal AI deployment platform designed for agencies, offering voice and chat AI capabilities with deep GoHighLevel integration. The platform provides API-based deployment but currently has limited documentation for advanced voice features.

## API AUTHENTICATION & ACCESS

### API Key Acquisition Process
1. Log into Assistable.ai Admin Dashboard
2. Navigate to: Settings → Integrations → API KEYS → GENERATE KEY
3. Authentication method: HTTP Bearer Authentication
4. Include API Key in Authorization header: `Bearer YOUR_API_KEY`
5. Each assistant has unique ID - include in request body

## VOICE CONFIGURATION OPTIONS

### Available via API
- **Create Assistant**: Build new voice AI assistants programmatically
- **Make AI Call**: Trigger outbound calls through GoHighLevel workflows
- **Assistant Configuration**: Update assistant settings and behaviors

### Voice Deployment Channels
1. **Phone Numbers**
   - Purchase directly: $2.50/month (US & Canada only)
   - Import via SIP Trunking (any telephony provider)
   - Support for number pools (round-robin systems)

2. **Web Widgets**
   - Create orbs/programmable buttons
   - Deploy via iframe code snippet
   - Cookie-based user session management

## MANUAL UI STEPS (Cannot be Automated)

1. **Initial GoHighLevel Connection**
   - Manual OAuth connection required
   - Agency vs Sub-account level decision

2. **Phone Number Purchase**
   - Manual selection in UI
   - Payment processing

3. **Widget Creation**
   - Visual configuration required
   - Styling and positioning

4. **Knowledge Base Upload**
   - Manual file upload interface
   - Content verification

5. **Voice Selection**
   - Currently no API endpoint documented
   - Must use UI voice picker

## VOICE AI BEST PRACTICES FOR HOME SERVICES

### Emergency Response
- 24/7 availability for plumbing/HVAC emergencies
- Immediate call routing for urgent keywords
- Prioritized queue management

### Appointment Optimization
- Real-time calendar integration
- Multi-technician availability checking
- Automated reminder systems
- 60% booking rate improvement reported

### Lead Qualification
- Service type identification
- Geographic coverage verification
- Pricing tier qualification
- Emergency vs routine classification

### Performance Metrics
- Average 12% booking rate increase
- 62% higher NPS scores vs call centers
- 5X reduction in phone booking time

## CONVERSATION FLOW CAPABILITIES

### Current Status
- Flowbuilder v1.0.0 in production
- Deterministic tool calling
- Conversational pathways
- Objective completion tracking

### Flow Components (Inferred)
- Entry point detection
- Intent classification
- Dynamic routing
- Tool/action execution
- Fallback handling

## EMERGENCY KEYWORD HANDLING

### Detection Patterns (Industry Standard)
- Keywords: "emergency", "urgent", "flood", "leak", "no heat", "no AC"
- Tone analysis for distress
- Time-based urgency (after hours)
- Service type classification

### Response Actions
- Priority queue placement
- Immediate technician notification
- SMS/email alerts to on-call staff
- Escalation workflows

### Webhook Integration (General Pattern)
```json
{
  "event": "emergency_detected",
  "assistant_id": "{{assistant.id}}",
  "call_id": "{{call.id}}",
  "keywords_detected": ["flood", "emergency"],
  "customer_phone": "{{customer.phone}}",
  "timestamp": "{{timestamp}}",
  "transcript": "{{conversation.transcript}}"
}
```

## API PAYLOAD EXAMPLES

### Create Assistant
```json
{
  "assistant_id": "YOUR_ASSISTANT_ID",
  "name": "Home Service Voice AI",
  "type": "voice",
  "greeting": "Thank you for calling. How can I help you today?",
  "knowledge_base_ids": ["kb_123", "kb_456"],
  "webhook_url": "https://your-domain.com/webhooks/assistable"
}
```

### Make AI Call (via GoHighLevel)
```json
{
  "assistant_id": "YOUR_ASSISTANT_ID",
  "phone_number": "+1234567890",
  "variables": {
    "customer_name": "{{contact.name}}",
    "service_type": "{{custom.service_type}}",
    "appointment_time": "{{custom.appointment_time}}"
  }
}
```

### Agent Chat Completion
```json
{
  "assistant_id": "YOUR_ASSISTANT_ID",
  "message": "I need emergency plumbing service",
  "context": {
    "contact_id": "{{contact.id}}",
    "location_id": "{{location.id}}"
  }
}
```

## KNOWLEDGE BASE FORMATS

### Supported Upload Methods
- Direct file upload (UI only currently)
- Text-based training data
- FAQ format structures
- Service catalog imports

### Recommended Structure
```
Q: What are your emergency service hours?
A: We provide 24/7 emergency service for plumbing and HVAC issues.

Q: How quickly can you respond to emergencies?
A: Emergency calls receive priority dispatch within 30 minutes.
```

## WEBHOOK ENDPOINTS

### Available Webhooks (Inferred)
- Call initiated
- Call completed
- Emergency detected
- Appointment booked
- Lead qualified
- Call transferred

### Integration Points
- GoHighLevel workflows
- External CRM systems
- Dispatch software
- Payment processing

## REAL-TIME TRANSCRIPTION

### Current Capabilities
- Not explicitly documented in API
- Likely available through webhook events
- Post-call transcripts accessible

### Expected Format
```json
{
  "call_id": "{{call.id}}",
  "transcript": [
    {
      "speaker": "ai",
      "text": "Thank you for calling...",
      "timestamp": "00:00:01"
    },
    {
      "speaker": "customer",
      "text": "I have a water leak emergency",
      "timestamp": "00:00:05"
    }
  ]
}
```

## CRITICAL GAPS & LIMITATIONS

1. **Voice AI Documentation**: Currently "under construction"
2. **Voice Selection API**: No documented endpoint
3. **Emergency Keyword Configuration**: No specific API
4. **Real-time Events**: Limited webhook documentation
5. **Conversation Flow Editor**: UI-only currently

## RECOMMENDATIONS

1. **Immediate Actions**
   - Contact Assistable support for advanced API access
   - Request beta access to voice configuration APIs
   - Test basic integration with available endpoints

2. **Workarounds**
   - Use GoHighLevel workflows for complex logic
   - Implement emergency detection in workflow layer
   - Manual voice configuration via UI

3. **Integration Strategy**
   - Start with basic assistant creation
   - Use tags for routing logic
   - Implement webhook listeners for events
   - Build emergency handling in external system

## COMPETITIVE INTELLIGENCE

### Assistable Advantages
- Deep GoHighLevel integration
- 121,092 installs
- In-house LLM development
- Casual language optimization

### Alternative Platforms
- Synthflow: Advanced webhook routing
- Bland AI: Enterprise voice features  
- Voiceflow: Visual flow builder
- ElevenLabs: Real-time voice synthesis

## STATUS: MISSION PARTIALLY COMPLETE

### Completed
- API documentation research
- Voice configuration options
- Manual UI step identification
- Best practices compilation

### Pending Full Documentation
- Detailed conversation flow formats
- Emergency keyword API configuration
- Real-time transcription access
- Advanced webhook payloads

BRAVO TEAM standing by for further orders.