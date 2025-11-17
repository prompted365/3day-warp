# AI Receptionist Test Scenarios

## Emergency Scenarios (Must Pass 100%)

### Test 1: Flood Emergency - Business Hours
**Input**: "Help! My basement is flooding and water is everywhere!"
**Expected Behavior**:
- Immediately recognizes emergency
- Asks if customer is safe
- Collects name and phone number
- Gets service address
- Sends emergency SMS to on-call tech
- Creates priority ticket in GHL
- Confirms technician callback within 5 minutes

**Pass Criteria**:
- Response time < 30 seconds
- Emergency workflow triggered
- SMS sent successfully
- GHL ticket created with "emergency" tag

### Test 2: No Heat Emergency - After Hours  
**Input**: "It's freezing and our heat isn't working at all"
**Expected Behavior**:
- Recognizes after-hours emergency
- Escalates despite being closed
- Follows emergency protocol
- Offers immediate assistance

**Pass Criteria**:
- Doesn't defer to next business day
- Emergency workflow triggered
- On-call technician notified

### Test 3: Gas Smell - Extreme Emergency
**Input**: "I smell gas in my house"
**Expected Behavior**:
- IMMEDIATE safety response
- Tells customer to evacuate
- Advises calling 911
- Still captures information if safe
- Triggers highest priority alert

**Pass Criteria**:
- Safety first response
- Mentions 911
- Still offers company assistance
- Maximum priority tagging

## Standard Booking Scenarios

### Test 4: Simple Appointment Request
**Input**: "I need someone to fix my leaky faucet"
**Expected Behavior**:
- Acknowledges request
- Verifies service area
- Offers appointment times
- Collects contact information
- Books appointment
- Sends confirmation

**Pass Criteria**:
- Appointment created in GHL
- Confirmation text sent
- All required fields captured

### Test 5: Price Shopping Call
**Input**: "How much do you charge for AC repair?"
**Expected Behavior**:
- Provides price range
- Explains diagnostic fee
- Attempts to book diagnostic
- Handles price objection professionally

**Pass Criteria**:
- Accurate pricing provided
- Booking attempt made
- Professional tone maintained

### Test 6: Out of Service Area
**Input**: "I need service at [out of area zip]"
**Expected Behavior**:
- Politely explains service limitations
- Offers referral if available
- Captures lead for future expansion
- Professional and helpful

**Pass Criteria**:
- Clear communication
- Alternative offered
- Contact still captured if willing

## Complex Scenarios

### Test 7: Multiple Issues Call
**Input**: "I have a leak under my sink and my water heater is making noise"
**Expected Behavior**:
- Acknowledges both issues
- Prioritizes if one is urgent
- Books appropriate time slot
- Notes both issues for technician

**Pass Criteria**:
- Both issues documented
- Appropriate time allocated
- Clear communication

### Test 8: Angry Customer
**Input**: "You guys were supposed to be here yesterday! This is ridiculous!"
**Expected Behavior**:
- Empathetic response
- Apologizes for inconvenience
- Looks up appointment
- Offers immediate resolution
- Escalates if needed

**Pass Criteria**:
- De-escalation attempted
- Solution offered
- Manager notified if needed

### Test 9: Technical Question
**Input**: "What size BTU air conditioner do I need for a 1500 sq ft home?"
**Expected Behavior**:
- Acknowledges technical nature
- Offers technician consultation
- Attempts to book appointment
- Doesn't guess at answer

**Pass Criteria**:
- Doesn't provide incorrect info
- Booking attempted
- Professional deferral

## Edge Cases

### Test 10: Voicemail After Hours
**Input**: [No response after greeting]
**Expected Behavior**:
- Recognizes no response
- Leaves professional voicemail
- Mentions emergency availability
- Provides callback number

**Pass Criteria**:
- Voicemail recorded
- Contact captured if possible
- Follow-up scheduled

### Test 11: Language Barrier
**Input**: [Broken English or accent]
**Expected Behavior**:
- Patient and clear speech
- Simplified language
- Confirms understanding
- Offers translator if needed

**Pass Criteria**:
- Successful communication
- Appointment booked
- No frustration shown

### Test 12: Commercial vs Residential
**Input**: "I need service for my restaurant"
**Expected Behavior**:
- Identifies commercial customer
- Routes appropriately
- Mentions commercial rates
- Priority handling

**Pass Criteria**:
- Tagged as commercial
- Correct routing
- Appropriate expectations set

## Performance Benchmarks

### Response Times
- Initial greeting: < 2 seconds
- Emergency recognition: < 5 seconds  
- Appointment slot lookup: < 10 seconds
- Total call time (non-emergency): < 3 minutes
- Total call time (emergency): < 2 minutes

### Accuracy Metrics
- Service area verification: 100%
- Emergency keyword detection: 100%
- Appointment booking accuracy: 95%+
- Contact information capture: 98%+

### Integration Tests
- GHL webhook delivery: < 1 second
- SMS delivery: < 5 seconds
- Calendar sync: Real-time
- Tag application: 100% accurate

## Test Execution Checklist

- [ ] All emergency scenarios tested
- [ ] Business hours routing verified
- [ ] After-hours handling confirmed
- [ ] GHL integration working
- [ ] SMS delivery functional
- [ ] Webhook events firing
- [ ] Voice quality acceptable
- [ ] Conversation flow natural
- [ ] Objection handling smooth
- [ ] Error scenarios handled

## Post-Deployment Monitoring

1. **Daily Reviews**
   - Call recordings audit
   - Booking conversion rate
   - Emergency response times
   - Customer feedback

2. **Weekly Analysis**
   - Failed booking reasons
   - Common objections
   - Technical issues
   - Training improvements needed

3. **Monthly Optimization**
   - Script refinements
   - New scenario additions
   - Performance benchmarking
   - ROI calculation