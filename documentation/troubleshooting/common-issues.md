# Common Issues & Quick Fixes

Comprehensive troubleshooting guide for the 3-Day AI Agency platform. Most issues can be resolved in under 5 minutes with these solutions.

## Platform Issues

### GoHighLevel Integration Issues

#### Issue: API Authentication Failed
**Symptoms:**
- Error: "Invalid API key"
- 401 Unauthorized responses
- Can't connect to GHL

**Quick Fix:**
```bash
# 1. Check API key validity
curl -X GET "https://rest.gohighlevel.com/v1/contacts" \
  -H "Authorization: Bearer YOUR_API_KEY"

# 2. Regenerate API key if needed
# GHL Settings → Integrations → API → Generate New Key
```

**Root Causes:**
- API key expired or revoked
- Insufficient permissions
- Wrong API endpoint URL

**Solution:**
1. Go to GHL Settings → Integrations → API
2. Delete old API key
3. Generate new key with **Full Access** permissions
4. Update key in all integrations
5. Test connection

#### Issue: Sub-Account Access Denied
**Symptoms:**
- Can't access sub-account data
- Permission errors
- Limited functionality

**Quick Fix:**
```
1. Verify account type: Agency ($297+) required
2. Check sub-account permissions
3. Re-authorize OAuth connection
4. Contact GHL support if persistent
```

#### Issue: Webhook Not Receiving Data
**Symptoms:**
- Webhooks not firing
- Missing event data
- Delayed notifications

**Quick Fix:**
```
1. Check webhook URL is publicly accessible
2. Verify SSL certificate is valid
3. Test webhook endpoint manually
4. Check GHL webhook logs
5. Increase timeout settings
```

### Assistable Integration Issues

#### Issue: AI Not Answering Calls
**Symptoms:**
- Calls go to voicemail
- No AI response
- Connection timeout

**Quick Fix:**
```
1. Check Assistable status: Dashboard → AI Employees
2. Verify phone number forwarding in GHL
3. Test direct Assistable number
4. Check voice minutes balance
5. Restart AI employee if needed
```

#### Issue: Poor Voice Quality
**Symptoms:**
- Robotic voice
- Pronunciation errors
- Unnatural pauses

**Quick Fix:**
```
1. Adjust voice settings:
   - Speed: 1.0x (natural)
   - Pitch: 0 (neutral)
   - Pause: 0.5s between sentences
2. Use phonetic spelling for complex words
3. Test with different voice options
4. Update conversation scripts
```

#### Issue: Appointment Booking Failures
**Symptoms:**
- Bookings not appearing in calendar
- Double bookings
- Wrong time slots

**Quick Fix:**
```
1. Check calendar sync status
2. Verify available time slots
3. Test manual booking in GHL
4. Check timezone settings
5. Refresh calendar integration
```

## AI Employee Issues

### AI Receptionist Problems

#### Issue: Emergency Calls Not Routed
**Symptoms:**
- Emergency calls treated as normal
- No SMS alerts sent
- Delayed response

**Quick Fix:**
```
1. Check emergency keywords list
2. Verify SMS alert settings
3. Test emergency scenarios
4. Update on-call contact info
5. Check SMS credits balance
```

**Emergency Keywords to Add:**
```
Primary: flood, flooding, leak, burst pipe, no heat, no water
Secondary: emergency, urgent, help, asap, right now
Industry-specific: 
- Plumbing: sewer backup, water heater broken
- HVAC: no cooling, system down, gas smell
- Electrical: no power, sparks, burning smell
```

#### Issue: Low Booking Conversion
**Symptoms:**
- Calls not converting to appointments
- Customers hanging up
- Poor customer feedback

**Quick Fix:**
```
1. Review call transcripts
2. Identify drop-off points
3. Simplify booking process
4. Offer more time slots
5. Improve price transparency
```

**Optimization Checklist:**
- [ ] Greeting under 10 seconds
- [ ] 3 available time slots offered
- [ ] Price range given upfront
- [ ] Confirmation sent immediately
- [ ] Next steps clearly explained

### Lead Qualifier Issues

#### Issue: Inconsistent Lead Scoring
**Symptoms:**
- High-value leads marked low
- Poor leads getting priority
- Sales team complaints

**Quick Fix:**
```
1. Review scoring algorithm
2. Adjust weight factors
3. Test with recent examples
4. Get sales team feedback
5. Recalibrate monthly
```

**Scoring Optimization:**
```python
# Example scoring adjustment
def calculate_lead_score(lead):
    score = 0
    
    # Budget indicators (0-40 points)
    if lead.budget > 5000:
        score += 40
    elif lead.budget > 1000:
        score += 25
    elif lead.budget > 500:
        score += 15
    
    # Urgency (0-30 points)
    if "emergency" in lead.description.lower():
        score += 30
    elif "this week" in lead.description.lower():
        score += 20
    elif "this month" in lead.description.lower():
        score += 10
    
    # Property type (0-20 points)
    if lead.property_type == "commercial":
        score += 20
    elif lead.property_type == "residential_high_end":
        score += 15
    
    return min(score, 100)
```

#### Issue: Wrong Lead Routing
**Symptoms:**
- Leads going to wrong team
- Delayed follow-up
- Missed opportunities

**Quick Fix:**
```
1. Check routing rules
2. Verify team availability
3. Test routing logic
4. Update team assignments
5. Set up backup routing
```

### Review Manager Issues

#### Issue: Low Review Response Rate
**Symptoms:**
- Few customers leaving reviews
- Poor response to requests
- Declining ratings

**Quick Fix:**
```
1. Shorten delay time (try 4-6 hours)
2. Personalize message templates
3. Make request process easier
4. Offer incentives for reviews
5. Follow up with non-responders
```

**High-Converting Review Request:**
```
"Hi [Name]! Thanks for choosing [Business] for your [service]. 
We hope you're thrilled with [technician name]'s work! 

Would you mind sharing your experience? It takes just 30 seconds 
and helps other homeowners find great service.

[One-click review link]

P.S. - We're always looking to improve. Reply with any feedback!"
```

#### Issue: Negative Review Interception Failing
**Symptoms:**
- Negative reviews going public
- Customer complaints not caught
- Reputation damage

**Quick Fix:**
```
1. Improve sentiment detection
2. Faster response time (<1 hour)
3. Multiple interception attempts
4. Personal follow-up calls
5. Proactive issue resolution
```

### Database Reactivation Issues

#### Issue: Low Campaign Response Rates
**Symptoms:**
- Few customers responding
- High unsubscribe rates
- Poor ROI

**Quick Fix:**
```
1. Segment database better
2. Personalize messages more
3. Improve timing (seasonal)
4. Test different offers
5. A/B test subject lines
```

**Campaign Optimization:**
```
Segmentation Strategy:
- VIP customers: Personal touch, premium offers
- Regular customers: Maintenance reminders, seasonal prep
- Dormant customers: Win-back offers, new services
- Price-sensitive: Discounts, package deals

Timing Strategy:
- Spring: AC tune-ups, plumbing checks
- Summer: Emergency prep, cooling systems
- Fall: Heating prep, winter maintenance
- Winter: Emergency services, pipe protection
```

## Technical Issues

### Performance Problems

#### Issue: Slow Response Times
**Symptoms:**
- API calls taking >5 seconds
- Dashboard loading slowly
- Timeouts occurring

**Quick Fix:**
```
1. Check internet connection
2. Clear browser cache
3. Restart browser/app
4. Check API rate limits
5. Contact support if persistent
```

#### Issue: System Overload
**Symptoms:**
- High CPU usage
- Memory errors
- Application crashes

**Quick Fix:**
```
1. Reduce concurrent operations
2. Implement caching
3. Optimize database queries
4. Scale infrastructure
5. Monitor resource usage
```

### Data Issues

#### Issue: Contact Sync Problems
**Symptoms:**
- Missing contact data
- Duplicate contacts
- Outdated information

**Quick Fix:**
```
1. Force sync from both platforms
2. Check for data mapping errors
3. Remove duplicates manually
4. Update field mappings
5. Schedule regular sync
```

#### Issue: Missing Call Recordings
**Symptoms:**
- No call transcripts
- Missing audio files
- Incomplete records

**Quick Fix:**
```
1. Enable call recording in GHL
2. Check storage quota
3. Verify recording permissions
4. Test with new calls
5. Contact platform support
```

## Setup Issues

### Initial Configuration Problems

#### Issue: Blueprint Builder Not Working
**Symptoms:**
- Analysis timing out
- Poor results quality
- Error messages

**Quick Fix:**
```
1. Check website accessibility
2. Verify URL format
3. Try different analysis type
4. Check API limits
5. Test with different site
```

#### Issue: Phone Number Porting Delays
**Symptoms:**
- Numbers not transferring
- Service interruptions
- Lost calls

**Quick Fix:**
```
1. Contact current provider
2. Verify porting information
3. Set up temporary forwarding
4. Check porting status
5. Escalate if needed
```

### Client Onboarding Issues

#### Issue: Client Resistance to AI
**Symptoms:**
- Concerns about AI quality
- Preference for human staff
- Worried about customer experience

**Quick Fix:**
```
1. Provide demo/trial period
2. Show ROI calculations
3. Offer hybrid approach
4. Share success stories
5. Gradual implementation
```

#### Issue: Poor Client Training
**Symptoms:**
- Clients not using features
- Incorrect configurations
- Suboptimal results

**Quick Fix:**
```
1. Provide hands-on training
2. Create video tutorials
3. Offer ongoing support
4. Regular check-ins
5. Optimize based on usage
```

## Diagnostic Tools

### Quick Health Check

```bash
# Test API connectivity
curl -X GET "https://api.blueprintbuilder.com/v1/health"

# Check GHL connection
curl -X GET "https://rest.gohighlevel.com/v1/contacts" \
  -H "Authorization: Bearer YOUR_API_KEY"

# Test Assistable status
curl -X GET "https://api.assistable.ai/v1/status" \
  -H "Authorization: Bearer YOUR_API_KEY"
```

### Performance Monitoring

```python
# Monitor key metrics
def check_system_health():
    metrics = {
        'api_response_time': test_api_speed(),
        'call_answer_rate': get_answer_rate(),
        'booking_conversion': get_booking_rate(),
        'error_rate': get_error_count(),
        'active_ai_employees': get_active_count()
    }
    return metrics

# Set up alerts for critical metrics
def setup_alerts():
    alerts = {
        'api_response_time': {'threshold': 5, 'action': 'scale_up'},
        'call_answer_rate': {'threshold': 90, 'action': 'check_capacity'},
        'booking_conversion': {'threshold': 50, 'action': 'optimize_scripts'},
        'error_rate': {'threshold': 5, 'action': 'investigate_errors'}
    }
    return alerts
```

## Escalation Procedures

### When to Contact Support

#### Immediate Escalation (Emergency)
- System completely down
- No calls being answered
- Data loss or corruption
- Security breach

#### Same-Day Escalation
- Performance severely degraded
- Multiple client complaints
- Integration failures
- Revenue impact

#### Standard Support
- Feature requests
- Optimization questions
- Training needs
- Best practice guidance

### Support Channels

```
Emergency (24/7):
- Phone: 1-800-3DAY-AI-HELP
- Text: Emergency to (555) 123-4567
- Email: emergency@3dayaiagency.com

Standard Support:
- Email: support@3dayaiagency.com
- Chat: In-app support bubble
- Community: Discord server
- Documentation: docs.3dayaiagency.com
```

## Prevention Strategies

### Proactive Monitoring

```python
# Daily health checks
def daily_health_check():
    checks = [
        'api_connectivity',
        'webhook_delivery',
        'ai_employee_status',
        'call_quality',
        'booking_rates',
        'error_logs'
    ]
    
    for check in checks:
        result = run_check(check)
        if result.status != 'healthy':
            send_alert(check, result)
```

### Maintenance Schedule

```
Daily (5 minutes):
- Check system status
- Review error logs
- Monitor key metrics
- Test critical paths

Weekly (30 minutes):
- Performance optimization
- Client feedback review
- Script updates
- Integration health check

Monthly (2 hours):
- Full system audit
- Client satisfaction survey
- Feature usage analysis
- Capacity planning
```

## Common Myths & Misunderstandings

### Myth: "AI Will Handle Everything Perfectly"
**Reality:** AI needs ongoing optimization and human oversight

### Myth: "Setup Once, Run Forever"
**Reality:** Regular maintenance and updates are essential

### Myth: "All Clients Will Love AI Immediately"
**Reality:** Some clients need education and gradual adoption

### Myth: "Technical Issues Are Always Complex"
**Reality:** 80% of issues have simple solutions

## Success Metrics

### Key Performance Indicators

```
Operational Metrics:
- System uptime: 99.9%
- Call answer rate: 95%+
- Booking conversion: 60%+
- Customer satisfaction: 90%+

Business Metrics:
- Revenue per client: $5,000+/month
- Client retention: 95%+
- Support ticket volume: <5/month
- Issue resolution time: <2 hours
```

Remember: Most issues are resolved quickly with the right approach. When in doubt, start with the basics and work systematically through the troubleshooting steps.

---

*"Every problem has a solution. Every solution makes the system stronger."*