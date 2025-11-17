# Review Manager AI Deployment Guide

**Time Required**: 45 minutes
**Prerequisites**: GHL Account, Google My Business Access, Review Platform Accounts

## 30-Second Overview

The Review Manager AI automatically:
- Requests reviews 24-48 hours post-service
- Intercepts unhappy customers before they post publicly
- Responds to all reviews within hours
- Distributes reviews across platforms
- Tracks ROI and technician performance
- Increases review volume by 45% average

**Expected Results**: 2-star rating increase, 45% more reviews, 3X conversion from review viewers

## Phase 1: Platform Setup (10 minutes)

### Step 1: Verify Review Platform Access (3 minutes)
Ensure you have admin access to:
- [ ] Google My Business (critical)
- [ ] Facebook Page (important)
- [ ] Yelp Business Account (optional)
- [ ] Industry-specific platforms (HomeAdvisor, Angi, etc.)

Get your platform IDs:
```
Google Place ID: Found in GMB dashboard URL
Facebook Page ID: Settings > Page Info
Yelp Business ID: In your Yelp for Business URL
```

### Step 2: Generate Review Links (4 minutes)
Create direct review links for each platform:

**Google Review Link**:
1. Go to Google Maps
2. Search your business
3. Click "Write a review"
4. Copy the URL (should contain `/review`)
5. Shorten with bit.ly for tracking

**Facebook Review Link**:
`https://facebook.com/YOUR-PAGE-NAME/reviews`

**Platform-Specific Tracking**:
Add UTM parameters:
```
?utm_source=sms&utm_medium=review_request&utm_campaign=post_service
```

### Step 3: Set Up Review Monitoring (3 minutes)
Options for monitoring new reviews:
1. **Native APIs** (recommended):
   - Google My Business API
   - Facebook Graph API
   - Costs: Usually free

2. **Third-Party Tools**:
   - BirdEye ($100+/month)
   - Grade.us ($50+/month)
   - Reputation.com ($150+/month)

3. **Manual Webhooks**:
   - Set up Zapier/Make.com
   - Connect to GHL webhooks

## Phase 2: GHL Configuration (15 minutes)

### Step 1: Import Workflows (5 minutes)
1. Go to Automations > Workflows
2. Import these workflows:
   - `Post-Service Review Request`
   - `Review Request Sequence`
   - `Service Recovery Flow`
   - `Review Monitoring & Response`
   - `Review Performance Analytics`

### Step 2: Create Custom Fields (5 minutes)
Add to Contacts:
- `review_status` (Dropdown: Not Requested, Requested, Submitted, Declined)
- `review_platform_preference` (Text)
- `satisfaction_score` (Number 1-10)
- `last_review_date` (Date)
- `last_review_rating` (Number)
- `review_request_count` (Number)
- `average_rating` (Number)

Add to Opportunities:
- `review_requested` (Yes/No)
- `review_submitted` (Yes/No)
- `review_platform` (Dropdown)

### Step 3: Configure Timing Rules (5 minutes)
Set delays in workflow:
```
Standard Service: 24 hours after completion
Emergency Service: 48 hours after completion
Large Projects: 24 hours after final payment
Commercial: 72 hours after invoice paid
```

Avoid sending:
- Weekends (unless B2C emergency)
- Holidays
- Before 8 AM or after 8 PM
- Within 90 days of last request

## Phase 3: Message Customization (10 minutes)

### Step 1: Personalize Templates (4 minutes)
Edit SMS templates with your info:
1. Business name
2. Owner/manager name
3. Charity for donation campaigns
4. Local references
5. Brand voice adjustments

Key personalization fields:
- `{{first_name}}`
- `{{service_type}}`
- `{{technician_name}}`
- `{{review_link}}`

### Step 2: Create Email Templates (3 minutes)
1. Upload HTML templates to GHL
2. Customize with your:
   - Logo
   - Brand colors
   - Contact information
   - Social media links

3. Test merge fields work correctly

### Step 3: Set Up Satisfaction Check (3 minutes)
Configure pre-review satisfaction check:
```
Message: "Hi {{first_name}}! On a scale of 1-10, how satisfied were you with our {{service_type}} service? Reply with a number."

Routing:
9-10 → Send review request
7-8 → Ask for feedback first
1-6 → Service recovery flow
```

## Phase 4: Response Automation (10 minutes)

### Step 1: Connect Review Monitoring (4 minutes)
Using native APIs:
1. Google My Business API:
   - Enable in Google Cloud Console
   - Create service account
   - Add credentials to GHL

2. Facebook Graph API:
   - Create Facebook App
   - Get Page Access Token
   - Add to GHL webhooks

### Step 2: Create Response Templates (3 minutes)
Set up auto-responses by rating:

**5-Star Template**:
```
Thank you so much for the 5-star review, {{reviewer_name}}! We're thrilled that {{technician_name}} could help with your {{service_type}} needs. We look forward to serving you again!
```

**4-Star Template**:
```
Thank you for the 4-star review, {{reviewer_name}}! We appreciate your feedback and are always working to improve. We'd love to earn that 5th star next time!
```

**1-3 Star Template** (requires approval):
```
{{reviewer_name}}, we sincerely apologize for falling short of expectations. Please contact our service manager at [PHONE] so we can make this right. Your satisfaction is our priority.
```

### Step 3: Set Up Notifications (3 minutes)
Configure alerts:
- **Negative Review** (1-3 stars): SMS to manager + owner
- **Technician Mention**: Notify mentioned employee
- **First Review**: Celebrate with team
- **Fake Review Suspected**: Manual review required

## Testing & Launch

### Pre-Launch Testing (5 minutes)
1. **Test Review Request Flow**:
   - Mark test job as complete
   - Verify 24-hour delay works
   - Check SMS sends correctly
   - Confirm links work

2. **Test Satisfaction Check**:
   - Reply with various scores (1-10)
   - Verify proper routing
   - Check recovery flow triggers

3. **Test Platform Distribution**:
   - Ensure rotation works
   - Verify link tracking
   - Check preference storage

### Soft Launch Strategy
Week 1: Enable for 20% of customers
- Monitor response rates
- Check review submission rate
- Gather team feedback
- Fine-tune timing

Week 2: Expand to 50%
- A/B test message variations
- Optimize send times
- Adjust platform rotation

Week 3: Full deployment
- Enable for all customers
- Launch response automation
- Start competitive monitoring

## Performance Tracking

### Daily Monitoring
- New review notifications
- Response time to negative reviews
- Satisfaction scores
- Service recovery tasks

### Weekly Analysis
- Review velocity (target: 4+ per week)
- Platform distribution
- Response rates by message type
- Technician mentions

### Monthly Reporting
Calculate ROI:
```
Reviews Generated: ___ × Avg Customer Value $___
Increased Conversion: ___% improvement
Time Saved: ___ hours × $50
Total Monthly Value: $___
```

## Best Practices

### Do's:
- ✓ Respond to ALL reviews (positive and negative)
- ✓ Make requests personal and timely
- ✓ Use platform rotation for diversity
- ✓ Track which messages work best
- ✓ Celebrate positive reviews with team
- ✓ Address negative feedback immediately

### Don'ts:
- ✗ Never buy or fake reviews
- ✗ Don't incentivize without disclosure
- ✗ Avoid sending too frequently
- ✗ Never argue in review responses
- ✗ Don't ignore platform rules (especially Yelp)

## Advanced Features (Month 2+)

### Review Intelligence
1. **Sentiment Analysis**: Track emotion trends
2. **Keyword Extraction**: Common praise/complaints
3. **Competitive Benchmarking**: Your rating vs others
4. **Predictive Alerts**: Spot issues before they trend

### Multi-Location Support
- Location-specific review links
- Regional performance comparison
- Centralized response management
- Territory-based routing

### Integration Expansion
- Sync with email marketing
- Update CRM lead scoring
- Feed website testimonials
- Social media auto-posting

## Compliance Notes

### FTC Guidelines
- Disclose any incentives
- Never pay for reviews
- Be transparent about relationships
- Keep records of campaigns

### Platform-Specific Rules
**Google**: Can request, no direct incentives
**Facebook**: More flexible with incentives  
**Yelp**: No solicitation on platform
**BBB**: Follow accreditation rules

## Troubleshooting

### Low Response Rates
- Test different timing (try 48-72 hours)
- Shorten messages
- Add urgency ("this week only")
- Try different channels

### Too Many Negative Reviews
- Implement satisfaction check first
- Improve service delivery
- Faster service recovery
- Better expectation setting

### Platform Rejections
- Review content guidelines
- Check for prohibited words
- Verify account standing
- Contact platform support

---

**Remember**: Reviews are your #1 marketing asset. This system turns happy customers into your sales force, neutralizes unhappy ones before damage occurs, and creates a constant stream of fresh social proof. Monitor, optimize, and watch your business grow!