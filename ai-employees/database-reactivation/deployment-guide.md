# Database Reactivation Specialist Deployment Guide

**Time Required**: 45 minutes
**Prerequisites**: GHL Admin Access, Weather API Key, Customer Database

## 30-Second Overview

The Database Reactivation Specialist automatically re-engages dormant customers using:
- Seasonal campaign automation (HVAC tune-ups, maintenance reminders)
- Weather-triggered outreach (heat waves, cold snaps)
- Smart segmentation based on service history
- 35% revenue share model for reactivated customers
- Multi-channel deployment (SMS/Email)

**Expected Results**: 15-30% reactivation rate, $10,000-50,000 monthly revenue

## Phase 1: Database Preparation (10 minutes)

### Step 1: Audit Your Database (3 minutes)
Run these reports in GHL:
1. Contacts with no service in 6+ months
2. Total database size
3. Contact info completeness (phone/email)
4. Service history availability

Required minimums:
- 500+ total contacts
- 70%+ have mobile numbers
- 50%+ have service history

### Step 2: Create Custom Fields (4 minutes)
Add these to Contacts:
- `last_service_date` (date)
- `service_type_history` (multi-select: HVAC, Plumbing, Electrical, Roofing)
- `lifetime_value` (currency)
- `preferred_contact_method` (dropdown: SMS, Email, Phone)
- `weather_zone` (text - for weather alerts)
- `reactivation_revenue` (currency - for tracking)
- `last_campaign_sent` (date)
- `engagement_score` (number 0-100)

### Step 3: Import Historical Data (3 minutes)
If migrating from another system:
1. Export service history CSV
2. Map fields to GHL custom fields
3. Import with "Update Existing" selected
4. Verify data accuracy on 10 random contacts

## Phase 2: Campaign Setup (15 minutes)

### Step 1: Import Workflow Templates (5 minutes)
1. Navigate to Automations > Workflows
2. Import each workflow from `workflows/ghl-automation.json`:
   - Seasonal Campaign Trigger
   - Weather-Triggered Campaign
   - Response Handler
   - ROI Tracking
   - Multi-Channel Follow-Up
   - Segmentation Refresh

### Step 2: Configure Campaign Templates (5 minutes)
1. Go to Marketing > Templates
2. Create SMS templates:
   - Spring AC Tune-Up
   - Fall Heating Check
   - Weather Alert
   - Win-Back Offer
   - Maintenance Reminder
3. Create Email templates:
   - Upload HTML templates from `templates/email/`
   - Customize with your branding
   - Test merge fields

### Step 3: Set Up Tracking (5 minutes)
1. Create "Reactivation Campaigns" pipeline:
   - Stages: Sent → Opened → Responded → Booked → Completed
   - Add monetary value field
   - Enable conversion tracking
2. Create campaign tags:
   - `reactivation_active`
   - `weather_campaign`
   - `seasonal_campaign`
   - `high_value_reactivation`

## Phase 3: Integration Setup (10 minutes)

### Step 1: Weather API Integration (5 minutes)
1. Sign up for weather API:
   - Option A: OpenWeatherMap (free tier available)
   - Option B: Weather.gov API (free, US only)
2. Create webhook endpoint in GHL:
   - URL: `[your-domain]/webhooks/weather`
   - Method: POST
   - Authentication: API Key
3. Set up monitoring for:
   - Temperature extremes
   - Storm warnings
   - Seasonal changes

### Step 2: Revenue Tracking Setup (3 minutes)
1. Create "Revenue Share" report:
   - Filter: Opportunities with `reactivation_revenue` > 0
   - Group by: Campaign name
   - Calculate: 35% of total
2. Set up monthly reconciliation:
   - Automated report on 1st of month
   - Include all reactivated revenue
   - Export to accounting

### Step 3: Response Automation (2 minutes)
1. Configure SMS keywords:
   - Positive: YES, BOOK, SCHEDULE
   - Info: INFO, MORE, DETAILS  
   - Negative: STOP, REMOVE
2. Set up auto-responses:
   - Booking link delivery
   - Additional info sending
   - Opt-out confirmation

## Phase 4: Testing & Launch (10 minutes)

### Step 1: Test Campaigns (5 minutes)
1. Create test segment (5-10 contacts):
   - Use team members or test numbers
   - Include various customer types
2. Run test campaign:
   - Trigger seasonal campaign manually
   - Send test weather alert
   - Verify SMS/Email delivery
   - Test response handling

### Step 2: Soft Launch (3 minutes)
1. Start with small segment:
   - 50 high-value inactive customers
   - Single campaign type
   - Monitor closely for 48 hours
2. Check metrics:
   - Delivery rate > 95%
   - Open rate > 30%
   - Response rate > 5%
   - Opt-out rate < 2%

### Step 3: Full Launch (2 minutes)
1. Enable all workflows
2. Set automation schedules:
   - Seasonal: Check daily at 9 AM
   - Weather: Real-time monitoring
   - Follow-ups: 72-hour delays
3. Activate revenue tracking

## Campaign Calendar & Timing

### Seasonal Schedule
- **March 1-15**: Spring AC Campaign
- **June 1-15**: Summer Efficiency Campaign  
- **September 15-30**: Fall Heating Prep
- **November 15-30**: Winter Storm Prep
- **December**: Holiday Safety Campaign

### Weather Triggers
- **Heat Wave**: 3+ days above 90°F forecast
- **Cold Snap**: 20°F+ drop in 24 hours
- **Storm Warning**: Severe weather alert
- **First Freeze**: Season's first freeze warning

### Reactivation Timing
- **6 months inactive**: 20% discount offer
- **12 months inactive**: Free diagnostic offer
- **Previous emergency**: 3-month follow-up
- **High-value dormant**: VIP win-back offer

## ROI Optimization

### Week 1 Analysis
Review initial performance:
- Response rates by segment
- Best performing messages
- Optimal sending times
- Channel preferences

Adjustments to make:
- A/B test subject lines
- Refine segments
- Adjust timing
- Update offers

### Month 1 Reporting
Calculate full ROI:
```
Revenue from reactivated: $______
35% revenue share: $______
Campaign costs: $______
Net ROI: ____%
```

### Ongoing Optimization
1. **Monthly**: Review and refresh templates
2. **Quarterly**: Analyze segment performance
3. **Seasonally**: Update campaign timing
4. **Annually**: Renegotiate revenue share

## Troubleshooting Guide

### Low Response Rates
- Check delivery times (8 AM - 8 PM only)
- Verify phone numbers are mobile
- Test different offers
- Shorten message length

### High Opt-Out Rate
- Reduce frequency (max 2/month)
- Improve targeting
- Check message tone
- Add value beyond discounts

### Technical Issues
- Webhook not firing: Check URL and authentication
- Messages not sending: Verify API limits
- Tracking not working: Check custom field mapping
- Weather alerts delayed: Verify API polling frequency

## Compliance Checklist

- [ ] Opt-in consent documented
- [ ] Opt-out process works instantly
- [ ] Time restrictions enforced (8 AM - 8 PM)
- [ ] Frequency caps active (2/month max)
- [ ] TCPA compliance verified
- [ ] Privacy policy updated

## Performance Benchmarks

### Industry Standards
- SMS open rate: 98%
- SMS response rate: 45%
- Email open rate: 25%
- Email click rate: 3%
- Reactivation rate: 15-30%
- ROI: 300-500%

### Your Targets (Month 1)
- Campaigns sent: 500+
- Response rate: 10%+
- Bookings: 25+
- Revenue generated: $10,000+
- Revenue share: $3,500+

## Advanced Features (Month 2+)

### Dynamic Personalization
- Previous technician assignment
- Specific system details
- Last service issue reference
- Preferred appointment times

### Predictive Targeting
- Likelihood to need service
- Optimal contact time
- Channel preference learning
- Price sensitivity scoring

### Multi-Location Support
- Location-specific campaigns
- Regional weather monitoring
- Territory management
- Franchisee revenue sharing

---

**Remember**: The Database Reactivation Specialist runs automatically once configured. Monitor weekly, optimize monthly, and watch your dormant database transform into recurring revenue!