# GoHighLevel Manual Configuration Walkthrough

Complete step-by-step guide to configure GoHighLevel for the 3-Day AI Agency platform. This covers all manual setup tasks that cannot be automated via API.

## Overview

### What You'll Configure
- API access and authentication
- Phone numbers and SMS settings
- Workflows and automations
- Custom fields and forms
- Calendar and booking systems
- Sub-account management

### Time Required
- **First setup**: 2-3 hours
- **Per client**: 30-45 minutes
- **Maintenance**: 15 minutes/week

## Phase 1: Agency-Level Setup

### Step 1: API Access Configuration

#### Navigate to API Settings
1. Log into your GoHighLevel agency account
2. Click **Settings** (gear icon) in left sidebar
3. Select **Integrations** from the menu
4. Click **API** tab

#### Generate API Credentials
```
1. Click "Generate API Key"
2. Name: "3-Day AI Agency Platform"
3. Permissions: Select all (Full Access)
4. Click "Create Key"
5. Copy key immediately (shown only once)
```

#### Store Credentials Securely
```
Agency ID: [Found in URL - agency.gohighlevel.com/[ID]]
API Key: [Generated above]
Base URL: https://rest.gohighlevel.com/v1/
```

### Step 2: Phone Number Setup

#### Purchase Numbers
1. Navigate to **Settings → Phone Numbers**
2. Click **Buy Number**
3. Select area code matching client locations
4. Choose **Local** or **Toll-Free**
5. Complete purchase

#### Configure SMS Settings
```
1. Click on purchased number
2. Enable "SMS Enabled"
3. Set "SMS Pool Size": 10
4. Configure "Auto-Reply": Off (handled by AI)
5. Set "Tracking": Enabled
6. Save changes
```

### Step 3: Webhook Configuration

#### Create Webhook Endpoints
1. Go to **Settings → Integrations → Webhooks**
2. Click **Add Webhook**
3. Configure for each event:

```
Contact Created:
- URL: https://your-platform.com/webhooks/contact-created
- Events: contact.created
- Status: Active

Appointment Booked:
- URL: https://your-platform.com/webhooks/appointment-booked
- Events: appointment.created
- Status: Active

Opportunity Updated:
- URL: https://your-platform.com/webhooks/opportunity-updated
- Events: opportunity.updated
- Status: Active
```

### Step 4: Custom Fields Setup

#### Create Universal Custom Fields
Navigate to **Settings → Custom Fields** and create:

```
Lead Scoring Fields:
- ai_lead_score (Number, 0-100)
- qualification_status (Dropdown: Hot/Warm/Cold)
- budget_range (Dropdown: <$500/$500-1K/$1K-5K/$5K+)
- urgency_level (Dropdown: Emergency/This Week/This Month/Flexible)

AI Employee Tracking:
- ai_receptionist_handled (Yes/No)
- ai_qualifier_score (Number)
- review_requested (Date)
- last_reactivation_campaign (Date)

Revenue Tracking:
- original_lead_source (Text)
- ai_attribution (Text)
- revenue_generated (Currency)
- reactivation_revenue (Currency)
```

## Phase 2: Sub-Account Configuration

### Step 1: Create Sub-Account Template

#### Basic Sub-Account Setup
1. Navigate to **Sub-Accounts**
2. Click **Add Sub-Account**
3. Configure template:

```
Basic Info:
- Name: [Client Business Name]
- Domain: [client-name].gohighlevel.com
- Timezone: [Client timezone]
- Business Type: Home Services

Phone Numbers:
- Assign dedicated number
- Enable SMS and Voice
- Set up call forwarding

Integrations:
- Enable API access
- Configure webhook endpoints
- Set up calendar sync
```

### Step 2: Workflow Templates

#### AI Receptionist Workflow
Create in **Automation → Workflows**:

```
Trigger: Contact Created (Phone Call)
Actions:
1. Add tag: "AI-Receptionist-Handled"
2. If Emergency Keywords → SMS to on-call tech
3. If Normal Hours → Book appointment
4. If After Hours → Add to callback list
5. Update lead score based on conversation
```

#### Lead Qualification Workflow
```
Trigger: Form Submitted OR Contact Created
Actions:
1. Run lead scoring algorithm
2. If score > 70 → SMS to top tech
3. If score 40-69 → Standard queue
4. If score < 40 → Nurture sequence
5. Update custom fields with scores
```

#### Review Request Workflow
```
Trigger: Job Status = "Completed"
Actions:
1. Wait 24 hours
2. Send review request SMS
3. If no response after 7 days → Send email
4. If positive response → Thank you message
5. If negative response → Alert manager
```

#### Database Reactivation Workflow
```
Trigger: Monthly (1st of month)
Actions:
1. Find contacts with last service > 12 months
2. Segment by season/weather
3. Send appropriate campaign
4. Track responses and bookings
5. Calculate revenue attribution
```

### Step 3: Calendar Configuration

#### Set Up Service Calendars
1. Navigate to **Calendar → Calendars**
2. Create service-specific calendars:

```
Emergency Services:
- Available: 24/7
- Buffer: 30 minutes
- Max per day: 8
- Auto-confirm: Yes

Standard Services:
- Available: Business hours
- Buffer: 60 minutes
- Max per day: 6
- Auto-confirm: No (requires approval)

Maintenance:
- Available: Tue-Thu 9-3
- Buffer: 30 minutes
- Max per day: 4
- Auto-confirm: Yes
```

### Step 4: Forms and Funnels

#### Create Lead Capture Forms
Go to **Sites → Funnels → Forms**:

```
Emergency Request Form:
Fields:
- Name (required)
- Phone (required)
- Email
- Address (required)
- Issue Description (required)
- Photos (optional)

Action: Immediate SMS to on-call tech

Standard Service Form:
Fields:
- Name, Phone, Email (required)
- Service Type (dropdown)
- Preferred Date
- Budget Range
- Additional Details

Action: Lead qualification workflow
```

## Phase 3: Automation Setup

### Step 1: SMS Templates

#### Create SMS Templates
Navigate to **Conversations → Templates**:

```
Emergency Alert:
"🚨 EMERGENCY: {contact.name} at {contact.address} - {custom.issue_description}. 
Call immediately: {contact.phone}"

Appointment Confirmation:
"Hi {contact.first_name}! Your {custom.service_type} appointment with 
{user.company} is confirmed for {appointment.date} at {appointment.time}. 
Questions? Reply STOP to opt out."

Review Request:
"Hi {contact.first_name}! How was your {custom.service_type} service? 
Would you mind leaving a quick review? {custom.review_link} Thanks!"
```

### Step 2: Email Sequences

#### Create Email Campaigns
Go to **Marketing → Campaigns**:

```
New Lead Nurture (5 emails):
1. Day 0: Welcome and expectations
2. Day 2: Educational content
3. Day 5: Case study/testimonial
4. Day 10: Special offer
5. Day 15: Last chance to book

Review Follow-up (3 emails):
1. Day 1: Thank you + review request
2. Day 8: Gentle reminder
3. Day 15: Personal note from owner
```

### Step 3: Reporting Dashboards

#### Create Custom Dashboards
Navigate to **Reporting → Dashboards**:

```
AI Performance Dashboard:
- Calls handled by AI Receptionist
- Lead scores distribution
- Booking conversion rates
- Emergency response times
- Revenue attribution

Campaign Performance:
- Database reactivation rates
- Seasonal campaign performance
- SMS/Email open rates
- Review request success
- ROI by campaign type
```

## Phase 4: Integration Testing

### Step 1: API Connectivity Test

#### Test API Endpoints
```bash
# Test authentication
curl -X GET "https://rest.gohighlevel.com/v1/contacts" \
  -H "Authorization: Bearer YOUR_API_KEY"

# Test contact creation
curl -X POST "https://rest.gohighlevel.com/v1/contacts/" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "Contact",
    "email": "test@example.com",
    "phone": "+1234567890"
  }'
```

### Step 2: Webhook Testing

#### Verify Webhook Delivery
1. Create test contact
2. Book test appointment
3. Update opportunity
4. Check webhook logs in Settings → Integrations → Webhooks

### Step 3: Workflow Validation

#### Test Each Workflow
```
1. AI Receptionist: Make test call
2. Lead Qualification: Submit form
3. Review Request: Mark job complete
4. Database Reactivation: Run manual trigger
```

## Phase 5: Client Onboarding

### Step 1: Sub-Account Creation

#### Clone Template for New Client
```
1. Go to Sub-Accounts
2. Click "Add Sub-Account"
3. Select "Clone from Template"
4. Choose your configured template
5. Update client-specific details
```

### Step 2: Phone Number Migration

#### Port Existing Numbers
```
1. In sub-account: Settings → Phone Numbers
2. Click "Port Number"
3. Enter existing number details
4. Submit porting request
5. Wait for approval (3-5 business days)
```

### Step 3: Data Migration

#### Import Customer Database
```
1. Export client's existing database
2. Format CSV with required fields
3. Go to Contacts → Import
4. Map fields to custom fields
5. Run import and verify
```

## Troubleshooting Common Issues

### API Issues
```
Error: Invalid API Key
Solution: Regenerate key with full permissions

Error: Rate Limit Exceeded
Solution: Implement exponential backoff

Error: Webhook Not Receiving
Solution: Check URL and SSL certificate
```

### Phone Number Issues
```
Issue: SMS not delivering
Solution: Check number status and credits

Issue: Call forwarding not working
Solution: Verify forwarding number format

Issue: International numbers
Solution: Enable international calling
```

### Workflow Issues
```
Issue: Workflow not triggering
Solution: Check trigger conditions and filters

Issue: Actions not executing
Solution: Verify permissions and field mappings

Issue: Delays not working
Solution: Check timezone settings
```

## Maintenance Schedule

### Daily Tasks (5 minutes)
- Check webhook logs
- Verify API connectivity
- Monitor phone number status
- Review error logs

### Weekly Tasks (15 minutes)
- Analyze workflow performance
- Update templates based on results
- Check sub-account health
- Review integration metrics

### Monthly Tasks (30 minutes)
- Audit custom fields usage
- Update automation rules
- Review API usage/costs
- Plan capacity scaling

## Security Best Practices

### API Security
- Store keys in environment variables
- Use HTTPS for all webhook endpoints
- Implement API rate limiting
- Regular key rotation (monthly)

### Data Protection
- Encrypt sensitive data in transit
- Implement proper access controls
- Regular backup of configurations
- Monitor for unauthorized access

## Performance Optimization

### Speed Improvements
- Use bulk API operations
- Implement caching where possible
- Optimize webhook processing
- Monitor response times

### Scale Considerations
- Plan for concurrent users
- Implement queue systems
- Monitor API rate limits
- Scale infrastructure proactively

## Next Steps

Once GHL is configured:
1. **[Configure Assistable](./assistable-setup.md)** - Voice AI setup
2. **[Deploy First AI Employee](../getting-started/first-ai-employee.md)** - Go live
3. **[Launch Campaigns](./campaign-setup.md)** - Start generating revenue

---

*"Well configured is half done. Your GHL foundation is now ready for AI transformation."*