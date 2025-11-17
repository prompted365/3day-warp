# AI Receptionist Deployment Guide

**Time Required**: 45 minutes
**Prerequisites**: GHL Admin Access, Assistable Account, Business Phone Number

## 30-Second Overview

The AI Receptionist is your 24/7 emergency handler that:
- Detects emergencies and alerts on-call technicians instantly
- Books appointments during business hours
- Captures leads after hours
- Increases booking rates by 60%
- Handles price objections professionally

## Phase 1: GHL Setup (15 minutes)

### Step 1: Import Workflow Template (3 minutes)
1. Log into GHL Agency View
2. Navigate to Automation > Workflows
3. Click "Import Workflow"
4. Upload `workflows/ghl-workflow.json`
5. Name it "AI Receptionist Emergency Response"

### Step 2: Configure Custom Fields (5 minutes)
Create these custom fields in Contacts:
- `emergency_type` (dropdown: plumbing, hvac, electrical, roofing, other)
- `service_requested` (text)
- `urgency_level` (dropdown: emergency, urgent, routine)
- `preferred_appointment_time` (text)
- `last_ai_interaction` (datetime)

### Step 3: Set Up Tags (2 minutes)
Create these tags:
- `emergency`
- `after_hours`
- `new_lead`
- `returning_customer`
- `out_of_service_area`
- `price_shopper`
- `commercial_customer`

### Step 4: Configure Team Settings (5 minutes)
In Settings > My Staff:
1. Create "On-Call Schedule" calendar
2. Add emergency contact numbers:
   - Primary On-Call: [Phone]
   - Backup On-Call: [Phone]
   - Manager: [Phone] [Email]
3. Set up SMS notifications for emergency tags

## Phase 2: Assistable Configuration (15 minutes)

### Step 1: Create New Assistant (5 minutes)
1. Log into Assistable Dashboard
2. Click "Create New Assistant"
3. Select "Voice Assistant"
4. Name: "24/7 Emergency Receptionist"
5. Upload `assistable-config.json`

### Step 2: Voice Configuration (3 minutes)
1. Select Voice: "Sarah Professional" (or equivalent)
2. Set Speed: 1.0
3. Set Stability: 0.75
4. Enable "Natural Pauses"
5. Test voice with sample script

### Step 3: Knowledge Base Setup (4 minutes)
1. Click "Knowledge Base"
2. Upload business information:
   - Services offered
   - Pricing ranges
   - Service areas (zip codes)
   - Business hours
   - Emergency protocols
3. Add FAQs from `scripts/conversation-script.md`

### Step 4: Connect to GHL (3 minutes)
1. Go to Integrations > GoHighLevel
2. Authenticate with GHL credentials
3. Select Sub-account
4. Map webhook events:
   - Emergency Detected → Emergency Workflow
   - Appointment Booked → Appointment Workflow
   - Call Completed → Follow-up Workflow

## Phase 3: Phone Number Setup (10 minutes)

### Option A: Purchase Through Assistable (5 minutes)
1. Go to Phone Numbers
2. Search available numbers
3. Select local area code
4. Purchase ($2.50/month)
5. Auto-assigns to assistant

### Option B: Port Existing Number (10 minutes)
1. Go to Phone Numbers > Port Number
2. Enter current number
3. Upload Letter of Authorization
4. Submit port request
5. 24-48 hour processing time

### Option C: SIP Trunk Integration
1. Go to Settings > SIP Configuration
2. Add SIP credentials from provider
3. Configure inbound routing
4. Test connection

## Phase 4: Testing & Validation (5 minutes)

### Quick Test Checklist:
1. **Emergency Test**: Call and say "My pipe burst!"
   - Verify SMS sent to on-call
   - Check GHL ticket created
   - Confirm emergency tag applied

2. **Booking Test**: Call and request service
   - Complete booking flow
   - Verify appointment in calendar
   - Check confirmation SMS

3. **After Hours Test**: Call outside business hours
   - Verify after-hours greeting
   - Test emergency vs non-emergency routing

4. **Integration Test**: 
   - Verify webhooks firing
   - Check GHL contact creation
   - Confirm workflow triggers

## Go-Live Checklist

### Pre-Launch (Day Before):
- [ ] All team members have login credentials
- [ ] On-call schedule populated for next 30 days
- [ ] Emergency contact list verified
- [ ] Test calls completed successfully
- [ ] Backup procedures documented

### Launch Day:
- [ ] Update main business number forwarding
- [ ] Send team notification
- [ ] Monitor first 10 calls closely
- [ ] Check emergency response time
- [ ] Verify booking accuracy

### Post-Launch (Day 1-3):
- [ ] Review all call recordings
- [ ] Check missed emergency keywords
- [ ] Analyze booking conversion rate
- [ ] Gather team feedback
- [ ] Fine-tune responses

## Common Issues & Solutions

### Issue: Not Detecting Emergencies
**Solution**: Add keywords to Assistable knowledge base:
- Additional keywords for your industry
- Regional terminology
- Update emergency_keywords in config

### Issue: Booking Wrong Time Slots
**Solution**: 
- Verify GHL calendar sync
- Check timezone settings
- Ensure technician availability updated

### Issue: Poor Voice Quality
**Solution**:
- Increase stability setting
- Reduce background noise handling
- Test different voice models

### Issue: Workflow Not Triggering
**Solution**:
- Verify webhook URL in Assistable
- Check GHL webhook logs
- Ensure custom fields mapped correctly

## Performance Optimization

### Week 1 Adjustments:
1. Review common objections
2. Add missed FAQ responses  
3. Refine emergency keyword list
4. Adjust voice speed based on feedback

### Month 1 Analysis:
1. Calculate booking conversion rate
2. Measure emergency response times
3. Analyze after-hours lead capture
4. Compute ROI

### Ongoing Optimization:
- A/B test greetings
- Refine objection handling
- Add seasonal responses
- Update pricing quarterly

## Revenue Impact Tracking

### Metrics to Monitor:
- Calls answered after hours: ___ × $300 avg ticket = $___
- Emergency calls converted: ___ × $500 avg ticket = $___  
- Reduced missed calls: ___ × $250 avg ticket = $___
- Total monthly impact: $___

### ROI Calculation:
- AI Receptionist Cost: $497/month
- Revenue Generated: $___/month
- ROI: ____%

## Support Resources

### Assistable Support:
- Email: support@assistable.ai
- Dashboard: Help Center
- Response time: 24-48 hours

### Common Requests:
1. Voice changes
2. Keyword additions
3. Webhook debugging
4. Call quality issues

### Escalation Path:
1. Check documentation
2. Test in sandbox
3. Contact support
4. Schedule consultation

## Advanced Features to Enable Later

### Month 2:
- Spanish language support
- Appointment rescheduling
- Payment collection
- Review requests

### Month 3:
- Proactive callback campaigns
- Weather-triggered outreach
- Multi-location routing
- Customer recognition

---

**Remember**: The AI Receptionist is your tireless team member. Train it well, monitor its performance, and it will consistently deliver results 24/7/365.