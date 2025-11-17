# Quick Start Guide - 30 Minutes to Your First AI Employee

Get your first AI employee live and generating revenue in just 30 minutes. This guide focuses on the fastest path to results.

## 30-Minute Sprint Overview

**Minutes 1-5**: Run Blueprint Builder  
**Minutes 6-10**: Connect platforms  
**Minutes 11-20**: Deploy AI Receptionist  
**Minutes 21-25**: Test and verify  
**Minutes 26-30**: Go live  

## Minute-by-Minute Guide

### Minutes 1-5: Blueprint Builder Magic

#### Step 1: Install and Run
```bash
# Clone the repository
git clone https://github.com/3dayai/blueprint-builder.git
cd blueprint-builder

# Install dependencies
pip install -r requirements.txt

# Run your first analysis
python main.py --url "https://clientwebsite.com" --fast
```

#### Step 2: Review Results
Within 30 seconds, you'll see:
- Business information extracted
- Service types identified  
- Pricing ranges detected
- Emergency keywords found
- Conversation flows generated

**Save the output** - you'll need it in 2 minutes.

### Minutes 6-10: Platform Connection

#### Step 1: GoHighLevel Setup
1. Log into your GHL account
2. Navigate to **Settings → Integrations → API**
3. Click **Generate API Key**
4. Copy and save the key

#### Step 2: Assistable Connection
1. Open https://assistable.ai/quickstart
2. Click **Connect GoHighLevel**
3. Paste your API key
4. Select **Agency Level** connection
5. Click **Authorize**

**Success indicator**: Green checkmark showing "Connected"

### Minutes 11-20: AI Receptionist Deployment

#### Step 1: Import Template (2 minutes)
```javascript
// In Assistable dashboard
1. Click "AI Employees" → "Templates"
2. Select "24/7 Receptionist - Home Services"
3. Click "Import to Account"
4. Name it: "[Client Name] Receptionist"
```

#### Step 2: Customize with Blueprint Data (5 minutes)
Using your Blueprint Builder output:

1. **Business Info**:
   ```
   Business Name: [From Blueprint]
   Services: [Paste service list]
   Hours: [Detected hours]
   Coverage Area: [Service territories]
   ```

2. **Emergency Handling**:
   ```
   Keywords: flood, leak, no heat, burst pipe, emergency
   Action: Immediate SMS to on-call tech
   Message: "EMERGENCY: {customer_name} at {address} - {issue}"
   ```

3. **Pricing Responses**:
   ```
   Script: "Our [service] typically ranges from $[min] to $[max]. 
   I can schedule a technician to provide an exact quote."
   ```

#### Step 3: Voice Configuration (3 minutes)
1. Select voice: **"Ashley"** (highest conversion)
2. Set speed: **1.0x** (natural pace)
3. Enable: **Interruption handling**
4. Set: **Ambient office sounds**

### Minutes 21-25: Testing Protocol

#### Critical Test Scenarios
Make these test calls:

1. **Normal Hours Booking**:
   - "I need a plumber tomorrow"
   - Verify: Books appointment

2. **Emergency Test**:
   - "My basement is flooding!"
   - Verify: SMS sent immediately

3. **Pricing Inquiry**:
   - "How much for AC repair?"
   - Verify: Gives range, offers booking

4. **After Hours**:
   - Call after 5 PM
   - Verify: Captures info, promises callback

#### Success Metrics
- [ ] All calls answered < 2 rings
- [ ] Appointments show in GHL calendar
- [ ] Emergency SMS delivered
- [ ] Natural conversation flow

### Minutes 26-30: Go Live

#### Step 1: Phone Number Setup
1. In GHL: **Settings → Phone Numbers**
2. Click your test number
3. Set **Forward to**: Assistable number
4. Enable **Call Recording**
5. Save changes

#### Step 2: Final Activation
1. In Assistable: Toggle **"Active"**
2. Set **Business Hours**: Match client
3. Enable **Emergency Override**: Always on
4. Click **"Launch AI Employee"**

#### Step 3: Monitor First Call
- Watch live transcription
- Monitor sentiment analysis
- Check booking success
- Verify data in GHL

## Troubleshooting Quick Fixes

### AI Not Answering
```
1. Check: Assistable shows "Active"
2. Verify: GHL forwarding correct number
3. Test: Direct Assistable number first
```

### Booking Not Working
```
1. Check: GHL calendar connected
2. Verify: Available time slots
3. Test: Manual booking in GHL works
```

### Emergency SMS Failed
```
1. Check: Valid phone number format
2. Verify: SMS credits available
3. Test: Manual SMS from GHL
```

## Your First Revenue

### What Happens Next
Within 24 hours, expect:
- 3-5 after-hours calls captured
- 1-2 emergency responses
- 60% booking rate on inquiries
- $500-2000 in captured revenue

### Optimization Tips
After 10 calls:
- Review transcripts
- Identify confusion points
- Adjust scripts
- Add missing services

## Scaling to Clients

### Client #1 Checklist
- [ ] Run Blueprint Builder on their site
- [ ] Clone your template
- [ ] Customize with their data
- [ ] Port their phone number
- [ ] Schedule training call

### Time per Client
- First client: 30 minutes (you just did it!)
- Second client: 20 minutes
- Third+ clients: 15 minutes each

## Advanced Features to Add Later

Once live, enhance with:
1. **Spanish language** support
2. **SMS follow-ups** for missed calls
3. **CRM tagging** for lead scoring
4. **Review requests** post-service
5. **Upsell prompts** for maintenance plans

## Success Metrics Dashboard

Monitor these KPIs:
```
Daily:
- Calls handled: ___
- Bookings made: ___
- Emergencies routed: ___
- Revenue captured: $___

Weekly:
- Answer rate: ___% (target: 95%+)
- Booking rate: ___% (target: 60%+)
- Customer satisfaction: ___% (target: 90%+)
```

## Get Help

### Real-Time Support
- **Live Chat**: In-app support bubble
- **Slack Channel**: #quickstart-help
- **Emergency**: (555) 123-4567
- **Video Library**: quickstart.3dayai.com

### Next Steps
1. ✅ First AI Employee Live
2. → [Deploy Lead Qualifier](./first-ai-employee.md#lead-qualifier)
3. → [Launch Review Manager](./first-ai-employee.md#review-manager)
4. → [Activate Campaigns](../business-guides/campaign-best-practices.md)

## Congratulations! 🎉

You've just deployed your first AI employee in 30 minutes. This single AI Receptionist will:
- Handle unlimited calls 24/7
- Never miss an emergency
- Book appointments automatically
- Generate $5,000-15,000/month

**Your agency transformation has begun.**

---

*"The journey of a thousand miles begins with a single step. You just took yours."*