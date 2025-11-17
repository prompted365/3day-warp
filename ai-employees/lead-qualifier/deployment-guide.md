# Lead Qualifier AI Deployment Guide

**Time Required**: 45 minutes
**Prerequisites**: GHL Admin Access, Existing Lead Flow, Historical Data (optional)

## 30-Second Overview

The Lead Qualifier AI automatically:
- Scores leads from 0-100 based on multiple factors
- Detects budget tier (Premium/Standard/Budget)
- Identifies emergency vs routine needs
- Routes to appropriate team members
- Filters out tire-kickers
- Improves conversion rates by 3X

**Expected Results**: 75% time savings, 3X conversion improvement, 90% routing accuracy

## Phase 1: Foundation Setup (10 minutes)

### Step 1: Create Custom Fields (4 minutes)
In GHL Contacts, add these fields:
1. **Lead Scoring Fields**:
   - `lead_score` (Number, 0-100)
   - `budget_tier` (Dropdown: Premium, Standard, Budget, Unknown)
   - `urgency_level` (Dropdown: Emergency, High, Medium, Low)
   - `lead_temperature` (Dropdown: Hot, Warm, Cool, Cold)
   - `tire_kicker_probability` (Number, 0-100)

2. **Qualification Fields**:
   - `qualification_notes` (Long text)
   - `decision_authority` (Dropdown: Decision Maker, Influencer, Researcher)
   - `property_type` (Dropdown: Residential, Commercial, Multi-Property)
   - `best_contact_time` (Text)

3. **Tracking Fields**:
   - `qualification_date` (Date)
   - `assigned_rep` (User field)
   - `routing_reason` (Text)
   - `conversion_likelihood` (Percentage)

### Step 2: Configure Lead Sources (3 minutes)
1. Go to Settings > Lead Sources
2. Ensure each source has tracking:
   - Website forms
   - Phone calls
   - Chat widget
   - Paid ads
   - Referrals
3. Assign point values:
   - Referrals: +10 points
   - Website: +7 points
   - Paid ads: +5 points
   - Cold: +2 points

### Step 3: Set Up Teams (3 minutes)
Create assignment groups:
1. **Senior Sales Team** (Top performers)
   - For: Hot leads, Premium budget
   - SLA: 15 minutes
2. **Standard Sales Team**
   - For: Warm leads, Standard budget
   - SLA: 2 hours
3. **Inside Sales**
   - For: Cool leads, qualification needed
   - SLA: 24 hours
4. **Commercial Team**
   - For: Business accounts
   - SLA: 2 hours

## Phase 2: Workflow Implementation (15 minutes)

### Step 1: Import Core Workflows (5 minutes)
1. Go to Automation > Workflows
2. Import these workflows:
   - `Lead Intake & Initial Scoring`
   - `AI Qualification Conversation`
   - `Dynamic Lead Scoring Engine`
   - `Intelligent Routing System`
   - `Tire Kicker Filter`

### Step 2: Configure AI Qualifier (5 minutes)
1. Set up AI conversation bot:
   - Name: "Lead Qualifier"
   - Goal: Gather qualification data
   - Required fields: Budget, Timeline, Authority, Need
2. Upload qualification scripts from `scripts/qualification-scripts.md`
3. Set conversation timeout: 10 minutes
4. Enable sentiment analysis

### Step 3: Customize Routing Rules (5 minutes)
Edit routing workflow for your team:
```
Hot Leads (80-100 score) → Senior Rep → 15 min SLA
Warm Leads (50-79 score) → Sales Team → 2 hour SLA
Cool Leads (20-49 score) → Nurture Campaign → Auto
Cold Leads (0-19 score) → Education Only → Auto
```

Adjust based on:
- Team size
- Business hours
- Service areas
- Specializations

## Phase 3: Scoring Configuration (10 minutes)

### Step 1: Set Scoring Weights (3 minutes)
Default weights (adjust based on your business):
- Budget Fit: 30%
- Urgency: 25%
- Decision Authority: 20%
- Engagement: 15%
- Lead Source: 10%

### Step 2: Define Score Values (4 minutes)
Configure point assignments:

**Budget Scoring**:
- Premium ($5000+): 30 points
- Standard ($500-5000): 20 points
- Budget (<$500): 5 points
- Unknown: 10 points

**Urgency Scoring**:
- Emergency: 25 points
- High (24-48hr): 20 points
- Medium (1 week): 10 points
- Low (planning): 5 points

**Authority Scoring**:
- Decision Maker: 20 points
- Joint Decision: 15 points
- Influencer: 5 points
- Researcher: 3 points

### Step 3: Tire-Kicker Detection (3 minutes)
Set red flag triggers:
- Only asking for price: +30%
- Mentions 5+ quotes: +25%
- Won't provide contact: +40%
- Previous no-show: +50%
- Vague about needs: +20%

Green flag offsets:
- Specific problem: -20%
- Ready to schedule: -30%
- Referral source: -25%
- Emergency need: -50%

## Phase 4: Testing & Optimization (10 minutes)

### Step 1: Test Scoring Logic (4 minutes)
Create test contacts with various profiles:

**Test 1 - Hot Lead**:
- Budget: Premium
- Urgency: High
- Authority: Decision Maker
- Expected Score: 85-95
- Expected Route: Senior Sales

**Test 2 - Tire Kicker**:
- Budget: Unknown
- Urgency: Low
- Authority: Unknown
- Only asked for price
- Expected Score: <20
- Expected Route: Automated only

**Test 3 - Warm Commercial**:
- Budget: Standard
- Urgency: Medium
- Business property
- Expected Score: 50-70
- Expected Route: Commercial Team

### Step 2: Launch Pilot (3 minutes)
1. Enable for new leads only (not retroactive)
2. Monitor first 20 leads closely
3. Check:
   - Scoring accuracy
   - Routing correctness
   - Response times
   - Team feedback

### Step 3: Calibration (3 minutes)
After first week:
1. Review conversion by score range
2. Adjust weights if needed
3. Update routing rules
4. Refine tire-kicker detection

## Go-Live Checklist

### Pre-Launch:
- [ ] All custom fields created
- [ ] Workflows imported and tested
- [ ] Teams configured with SLAs
- [ ] Scoring weights set
- [ ] Test leads processed correctly

### Launch Day:
- [ ] Enable for all new leads
- [ ] Brief sales team on new process
- [ ] Monitor routing queue
- [ ] Check notification delivery
- [ ] Verify scoring accuracy

### Week 1:
- [ ] Daily score distribution review
- [ ] Routing accuracy check
- [ ] Team feedback collection
- [ ] Tire-kicker detection rate
- [ ] Conversion tracking setup

## Performance Monitoring

### Real-Time Metrics:
Monitor dashboard for:
- Average lead score by hour
- Lead temperature distribution
- Queue depths by team
- Response time compliance
- Active conversations

### Daily Reviews:
- Leads by score range
- Conversion by temperature
- Tire-kicker detection accuracy
- Team utilization
- Missed SLAs

### Weekly Analysis:
- Score-to-conversion correlation
- ROI by lead source
- Rep performance by lead quality
- Optimization opportunities
- A/B test results

## Common Issues & Solutions

### Issue: All Leads Scoring Too Low
**Solution**: 
- Review scoring weights
- Check if data is being captured
- Verify integration with forms
- Adjust base scores upward

### Issue: Too Many Tire-Kicker False Positives
**Solution**:
- Reduce red flag weights
- Add more green flag offsets
- Review flagged conversations
- Update detection keywords

### Issue: Uneven Team Distribution
**Solution**:
- Adjust score thresholds
- Review routing rules
- Check business hours settings
- Balance team assignments

### Issue: Poor Conversion Despite High Scores
**Solution**:
- Audit scoring criteria
- Review qualification conversations
- Check lead response times
- Analyze lost reason patterns

## ROI Calculation Template

### Baseline Metrics (Before):
- Total leads/month: ___
- Qualification time/lead: ___ min
- Conversion rate: ___%
- Revenue/lead: $___

### Target Metrics (After):
- Qualification time: 2 min (75% reduction)
- Hot lead conversion: 50%+
- Overall conversion: 3X improvement
- Revenue/qualified lead: 2X increase

### Monthly ROI:
```
Time Saved: ___ hours × $50/hour = $___
Increased Conversions: ___ × $500 avg = $___
Better Lead Routing: ___% improvement = $___
Total Monthly Value: $___
ROI: ___%
```

## Advanced Optimization (Month 2+)

### Machine Learning Enhancement:
1. Enable pattern learning
2. Weekly model updates
3. Predictive scoring
4. Conversion probability

### Multi-Channel Scoring:
- Chat behavior analysis
- Email engagement tracking
- Social media signals
- Website behavior scoring

### Integration Expansion:
- CRM data enrichment
- Third-party data sources
- Industry-specific scoring
- Competitive intelligence

---

**Pro Tip**: The Lead Qualifier gets smarter over time. Feed it outcome data, and watch your conversion rates soar while your team focuses only on qualified opportunities!