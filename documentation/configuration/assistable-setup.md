# Assistable Voice AI - Complete Setup Guide

Step-by-step guide to configure Assistable Voice AI for the 3-Day AI Agency platform. This covers everything from account creation to advanced AI employee deployment.

## Overview

### What You'll Configure
- Assistable account and billing
- GoHighLevel integration
- Voice AI personalities
- Conversation flows
- Advanced automation

### Time Required
- **Initial setup**: 1-2 hours
- **Per AI employee**: 15-30 minutes
- **Optimization**: 30 minutes/week

## Phase 1: Account Setup

### Step 1: Create Assistable Account

#### Sign Up Process
1. Navigate to https://assistable.ai/signup
2. Choose **Agency Plan** ($297/month recommended)
3. Complete business information:
   ```
   Business Name: [Your Agency Name]
   Business Type: Digital Marketing Agency
   Industry: Home Services
   Expected Volume: 1000+ calls/month
   ```
4. Verify email address
5. Complete phone verification

#### Select Pricing Plan
```
Starter ($97/month):
- 1 AI employee
- 500 minutes/month
- Basic features
- Single location

Professional ($297/month):
- 3 AI employees
- 2000 minutes/month
- Advanced features
- Multiple locations
- White-label options

Enterprise ($497/month):
- Unlimited AI employees
- 5000 minutes/month
- Custom features
- Advanced analytics
- Priority support
```

### Step 2: Billing Configuration

#### Payment Setup
1. Navigate to **Billing** in dashboard
2. Add primary payment method
3. Set up backup payment method
4. Configure automatic billing
5. Set usage alerts at 80% capacity

#### Monitor Usage
```
Track monthly:
- Minutes used vs allocated
- Cost per minute
- Revenue per minute
- ROI calculations
```

## Phase 2: GoHighLevel Integration

### Step 1: OAuth Connection

#### Initial Connection
1. In Assistable dashboard, click **Integrations**
2. Find **GoHighLevel** integration
3. Click **Connect**
4. Choose connection type:
   - **Agency Level**: Access all sub-accounts
   - **Sub-Account Level**: Single location only
5. Click **Authorize GoHighLevel**

#### Authorization Flow
```
1. Redirected to GHL OAuth screen
2. Grant permissions:
   - Read/Write Contacts
   - Read/Write Appointments
   - Read/Write Opportunities
   - Send SMS/Email
   - Access Calendar
3. Click "Authorize"
4. Return to Assistable dashboard
```

### Step 2: Sync Configuration

#### Sub-Account Sync
1. Navigate to **Sub-Accounts** tab
2. Click **Sync Sub-Accounts**
3. Select accounts to sync:
   ```
   For each sub-account:
   - Business Name
   - Phone Numbers
   - Calendar Access
   - Contact Database
   - Automation Rules
   ```
4. Click **Sync Selected**

#### Custom Menu Integration
```
1. Copy custom menu link from Assistable
2. In GHL Agency: Settings → White Label → Custom Menu
3. Add menu item:
   - Name: "AI Employees"
   - URL: [Assistable custom link]
   - Icon: robot
   - Position: Top menu
4. Save changes
```

## Phase 3: Voice AI Configuration

### Step 1: Voice Selection

#### Available Voice Options
```
Professional Female Voices:
- Ashley: Warm, friendly (highest conversion)
- Sarah: Professional, efficient
- Emily: Energetic, young
- Rachel: Mature, authoritative

Professional Male Voices:
- David: Confident, trustworthy
- Michael: Warm, approachable
- James: Professional, direct
- Robert: Mature, experienced
```

#### Voice Optimization Settings
```
Speed: 1.0x (natural pace)
Pitch: 0 (neutral)
Volume: 75% (clear but not loud)
Pause Length: 0.5 seconds
Interruption Handling: Enabled
Background Sound: Subtle office ambiance
```

### Step 2: Personality Configuration

#### AI Personality Traits
```
For Home Services:
- Empathetic (understands urgency)
- Professional (builds trust)
- Knowledgeable (about services)
- Efficient (respects time)
- Reassuring (calms anxiety)
- Patient (with older customers)
```

#### Conversation Style
```
Greeting Style: Warm but professional
Information Gathering: Systematic but natural
Objection Handling: Empathetic but persistent
Closing: Confident but not pushy
Emergency Response: Immediate and calming
```

## Phase 4: AI Employee Creation

### Step 1: AI Receptionist Setup

#### Create New AI Employee
1. Click **AI Employees** → **Create New**
2. Select **Receptionist** template
3. Configure basic info:
   ```
   Name: [Client Business] AI Receptionist
   Role: 24/7 Phone Answering
   Primary Goal: Book appointments & handle emergencies
   Voice: Ashley (recommended)
   ```

#### Emergency Handling Configuration
```
Emergency Keywords:
- Primary: flood, flooding, leak, burst pipe, no heat
- Secondary: emergency, urgent, water damage, gas leak
- Electrical: no power, sparks, electrical fire
- HVAC: no heat, no cooling, system down

Emergency Response Protocol:
1. Immediately gather: name, address, phone, brief description
2. Send SMS to on-call technician
3. Provide comfort/reassurance to customer
4. Give realistic ETA
5. Stay on line until confirmed
```

#### Appointment Booking Flow
```
Standard Process:
1. Greet professionally
2. Understand service needed
3. Check availability
4. Offer 3 time slots
5. Confirm appointment details
6. Send confirmation SMS
7. Add to calendar
8. Provide next steps
```

### Step 2: Lead Qualifier Setup

#### Create Lead Qualification AI
1. Create new AI employee
2. Select **Lead Qualifier** template
3. Configure scoring criteria:
   ```
   Budget Qualification:
   - "What's your budget for this project?"
   - "Many homeowners invest $X-Y for this type of work"
   - "Are you looking for basic, standard, or premium service?"
   
   Urgency Assessment:
   - "When do you need this completed?"
   - "Is this causing any immediate problems?"
   - "What happens if this isn't fixed soon?"
   
   Decision Making:
   - "Who else is involved in this decision?"
   - "What factors are most important to you?"
   - "Have you gotten other quotes?"
   ```

#### Scoring Algorithm
```
Score Components (0-100):
- Budget adequacy: 0-30 points
- Urgency level: 0-25 points
- Decision authority: 0-20 points
- Timeline fit: 0-15 points
- Geographic match: 0-10 points

Routing Rules:
- 80-100: Hot lead (immediate contact)
- 60-79: Warm lead (same day)
- 40-59: Standard lead (24-48 hours)
- 0-39: Nurture lead (automated sequence)
```

### Step 3: Review Manager Setup

#### Create Review Management AI
1. Create new AI employee
2. Select **Review Manager** template
3. Configure review platforms:
   ```
   Primary Platforms:
   - Google My Business (priority)
   - Facebook Business Page
   - Yelp (if applicable)
   - Industry-specific platforms
   
   Review Links:
   - Google: https://g.page/[business]/review
   - Facebook: https://facebook.com/[page]/reviews
   - Yelp: https://yelp.com/biz/[business]
   ```

#### Review Request Templates
```
Initial Request (24 hours post-service):
"Hi [Name], thank you for choosing [Business] for your [service]. 
We hope you're thrilled with the results! Would you mind sharing 
your experience? It really helps other homeowners find great service. 
[Review Link]"

Follow-up (7 days later):
"Hi [Name], just wanted to check - would you have a moment to 
share your experience with [Business]? Your feedback means the 
world to us. [Review Link]"

Negative Response Handling:
"We're sorry to hear you weren't completely satisfied. We'd love 
to make this right. Could you please call us at [phone] so we can 
address your concerns immediately?"
```

### Step 4: Database Reactivation Setup

#### Create Reactivation AI
1. Create new AI employee
2. Select **Database Reactivation** template
3. Configure customer segmentation:
   ```
   VIP Customers (>$5000 lifetime value):
   - Personal outreach
   - Exclusive offers
   - Priority scheduling
   
   Regular Customers ($1000-$5000):
   - Seasonal campaigns
   - Maintenance reminders
   - Referral requests
   
   Occasional Customers (<$1000):
   - Educational content
   - Value-focused offers
   - Reactivation incentives
   ```

#### Campaign Templates
```
Spring AC Tune-up:
"Hi [Name], remember last summer's heat wave? Don't get caught 
unprepared! Our spring AC tune-up special is just $99 (reg $149) 
through March 31st. Book now: [link]"

Winter Heating Check:
"Hi [Name], with cold weather approaching, now's the perfect time 
for your heating system check. Prevent those 2 AM emergency calls! 
$89 special this month: [link]"

Post-Storm Follow-up:
"Hi [Name], we hope you weathered the storm okay. If you need any 
emergency repairs, we're here to help. Same-day service available: 
[phone]"
```

## Phase 5: Advanced Configuration

### Step 1: Conversation Flow Optimization

#### Natural Language Processing
```
Intent Recognition:
- Service requests
- Pricing inquiries
- Appointment scheduling
- Emergency situations
- Complaint handling
- Information requests

Response Templates:
- Acknowledge understanding
- Ask clarifying questions
- Provide relevant information
- Guide toward booking
- Handle objections
- Close professionally
```

#### Context Awareness
```
Customer History:
- Previous services
- Payment history
- Preferences
- Communication style
- Seasonal patterns

Real-time Context:
- Current weather
- Day of week
- Time of day
- Seasonal factors
- Local events
```

### Step 2: Integration Enhancements

#### CRM Data Sync
```
Sync Settings:
- Real-time contact updates
- Appointment synchronization
- Opportunity tracking
- Custom field mapping
- Tag automation

Data Flow:
Assistable → GHL:
- Call transcripts
- Appointment bookings
- Lead scores
- Sentiment analysis
- Next actions

GHL → Assistable:
- Customer history
- Service records
- Preferences
- Special instructions
```

#### Third-Party Integrations
```
Calendar Systems:
- Google Calendar
- Outlook Calendar
- Apple Calendar
- Calendly integration

Communication:
- SMS platforms
- Email systems
- WhatsApp Business
- Slack notifications

Analytics:
- Google Analytics
- Facebook Pixel
- Call tracking
- Revenue attribution
```

### Step 3: Performance Monitoring

#### Key Metrics Dashboard
```
Call Performance:
- Answer rate
- Call duration
- Booking conversion
- Customer satisfaction
- Script adherence

Business Impact:
- Revenue generated
- Cost per lead
- ROI calculation
- Customer lifetime value
- Retention rates
```

#### Optimization Triggers
```
Performance Alerts:
- Booking rate drops below 60%
- Call duration exceeds 5 minutes
- Customer satisfaction below 85%
- Emergency response time > 2 minutes

Automatic Adjustments:
- Script optimization
- Voice setting changes
- Routing rule updates
- Response time improvements
```

## Phase 6: Testing & Launch

### Step 1: Comprehensive Testing

#### Test Scenarios
```
Standard Call Flow:
1. Greeting and introduction
2. Service need identification
3. Availability checking
4. Appointment booking
5. Confirmation and next steps

Emergency Scenarios:
1. Flooding/water damage
2. No heat/cooling
3. Electrical issues
4. Gas leaks
5. After-hours emergencies

Edge Cases:
1. Multiple service requests
2. Pricing negotiations
3. Scheduling conflicts
4. Unhappy customers
5. Technical difficulties
```

#### Quality Assurance
```
Voice Quality:
- Clear pronunciation
- Natural speech patterns
- Appropriate pace
- Professional tone
- Consistent personality

Conversation Quality:
- Accurate information
- Appropriate responses
- Smooth transitions
- Effective closing
- Error handling
```

### Step 2: Soft Launch

#### Limited Rollout
```
Phase 1: Internal testing (1 week)
- Team members make test calls
- Identify and fix issues
- Optimize performance
- Train backup procedures

Phase 2: Single client (1 week)
- Deploy to one friendly client
- Monitor performance closely
- Gather feedback
- Make adjustments

Phase 3: Full deployment
- Roll out to all clients
- Monitor metrics
- Continuous optimization
- Scale operations
```

## Phase 7: Optimization & Scaling

### Step 1: Performance Analysis

#### Weekly Review Process
```
Metrics to Analyze:
- Call volume trends
- Conversion rates
- Customer satisfaction
- Technical performance
- Revenue impact

Optimization Actions:
- Script refinements
- Voice adjustments
- Flow improvements
- Integration updates
- Training enhancements
```

### Step 2: Scaling Operations

#### Multi-Client Management
```
Scaling Strategies:
- Template standardization
- Automated deployments
- Centralized monitoring
- Bulk optimizations
- Performance benchmarking

Client Onboarding:
- 15-minute setup process
- Automated configuration
- Self-service options
- Training resources
- Support documentation
```

## Troubleshooting Guide

### Common Issues

#### Voice Quality Problems
```
Issue: Robotic/unnatural voice
Solution: Adjust speech rate and add pauses

Issue: Pronunciation errors
Solution: Use phonetic spelling in scripts

Issue: Inconsistent tone
Solution: Standardize voice settings across all AIs
```

#### Integration Issues
```
Issue: GHL sync failures
Solution: Check API credentials and permissions

Issue: Appointment booking errors
Solution: Verify calendar settings and availability

Issue: SMS delivery problems
Solution: Check phone number configuration
```

#### Performance Issues
```
Issue: Long call hold times
Solution: Increase concurrent call capacity

Issue: Poor booking conversion
Solution: Optimize scripts and offer more time slots

Issue: High abandonment rate
Solution: Reduce wait times and improve greeting
```

## Support Resources

### Getting Help
- **Live Chat**: In-app support bubble
- **Phone Support**: 1-800-ASSISTABLE
- **Email**: support@assistable.ai
- **Documentation**: help.assistable.ai

### Training Resources
- **Video Tutorials**: Complete setup guides
- **Webinars**: Weekly optimization sessions
- **Community**: User forum and best practices
- **Certification**: AI Employee Management course

## Next Steps

Once Assistable is configured:
1. **[Deploy First AI Employee](../getting-started/first-ai-employee.md)** - Go live
2. **[Launch Campaigns](./campaign-setup.md)** - Start generating revenue
3. **[Monitor Performance](../troubleshooting/performance.md)** - Optimize results

---

*"Your AI employees are now ready to work 24/7, never call in sick, and consistently generate revenue."*