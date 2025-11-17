# Database Reactivation Campaign Templates

## Seasonal Campaign Templates

### Spring AC Tune-Up Campaign

**Target**: Customers who haven't had HVAC service in 6+ months
**Timing**: March 1-15
**Channels**: SMS first, Email follow-up

#### SMS Sequence
**Day 1 - Initial Outreach**
```
Hi {{first_name}}! 🌸 Spring is here and summer heat is coming. Is your AC ready? We're offering $40 off AC tune-ups this week only. Reply YES to claim your spot or STOP to opt out.
```

**Day 4 - Urgency Follow-up** (if no response)
```
{{first_name}}, only 3 days left for $40 off AC tune-ups! Don't wait for the first hot day. Reply YES now to book. {{business_name}}
```

**Day 7 - Final Chance**
```
Last chance {{first_name}}! AC tune-up special ends today. Prevent summer breakdowns. Reply YES to book or miss out. {{business_name}}
```

#### Email Template
**Subject**: 🌸 {{first_name}}, Is Your AC Ready for Summer?

**Body**:
```html
<p>Hi {{first_name}},</p>

<p>Remember last summer's heat waves? They're coming again, and your AC has been idle all winter.</p>

<h3>Spring AC Tune-Up Special: Save $40</h3>

<p>Our 21-point inspection includes:</p>
<ul>
  <li>✓ Refrigerant level check</li>
  <li>✓ Coil cleaning</li>
  <li>✓ Filter replacement</li>
  <li>✓ Electrical component test</li>
  <li>✓ Efficiency optimization</li>
</ul>

<p><strong>Book by {{deadline}} to save $40!</strong></p>

<a href="{{booking_link}}" style="background: #00A651; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px;">Book My Tune-Up</a>

<p>Stay cool,<br>
{{business_name}} Team</p>
```

### Fall Heating Preparation Campaign

**Target**: All HVAC customers
**Timing**: September 15-30
**Channels**: Email first, SMS follow-up

#### Email Template
**Subject**: 🍂 Don't Let Your First Cold Night Be An Emergency

**Body**:
```html
<p>Hi {{first_name}},</p>

<p>Last year, we had 200+ emergency "no heat" calls on the first cold night. Don't be #201!</p>

<h3>Fall Furnace Check Special</h3>

<p>Schedule your heating system check now and:</p>
<ul>
  <li>Save $50 on tune-up (reg. $149)</li>
  <li>Get priority emergency service all winter</li>
  <li>Avoid the October rush</li>
</ul>

<p><strong>⚠️ Important:</strong> If your furnace is 15+ years old, ask about our replacement specials.</p>

<a href="{{booking_link}}">Schedule My Furnace Check</a>
```

#### SMS Follow-up
```
{{first_name}}, did you see our furnace check special? Save $50 before the cold hits. Only 10 spots left this week. Reply YES to grab one!
```

## Weather-Triggered Campaigns

### Heat Wave Alert Campaign

**Trigger**: 3+ days of 90°F+ in forecast
**Target**: All AC customers
**Channel**: SMS (immediate)

```
⚠️ HEAT WAVE ALERT: {{first_name}}, temps hitting {{max_temp}}°F this week! Is your AC ready? Emergency prevention check just $69 (reg $149). Reply NOW to book today.
```

### Cold Snap Warning

**Trigger**: 20°F+ temperature drop in 24 hours
**Target**: Heating customers with 10+ year old systems

```
🥶 COLD SNAP WARNING: Temps dropping to {{low_temp}}°F tonight! {{first_name}}, when did we last check your heating? Emergency prevention visit available. Reply YES.
```

### Storm Preparedness

**Trigger**: Severe storm warning
**Target**: Generator and sump pump customers

```
⛈️ STORM ALERT: {{first_name}}, severe weather approaching! Generator tested? Sump pump ready? Emergency prep check available now. Reply STORM for immediate service.
```

## Reactivation Campaigns

### 6-Month Win-Back

**Target**: No service in 6-12 months
**Value**: < $1000 lifetime

#### SMS Sequence
**Week 1**
```
Hi {{first_name}}, we miss you at {{business_name}}! Everything working OK? Enjoy 20% off any service this month. Reply INFO for details.
```

**Week 2** (if no response)
```
{{first_name}}, just checking in! Your 20% discount expires in 7 days. No service minimums. Reply YES to schedule or REMOVE to opt out.
```

### 12-Month VIP Win-Back

**Target**: No service in 12+ months
**Value**: > $3000 lifetime

#### Email Campaign
**Subject**: 🌟 {{first_name}}, You're Missed (VIP Offer Inside)

```html
<p>Dear {{first_name}},</p>

<p>It's been over a year since your last visit, and as one of our VIP customers, we wanted to reach out personally.</p>

<h3>Exclusive VIP Welcome Back Offer:</h3>
<ul>
  <li>FREE complete system diagnostic ($149 value)</li>
  <li>25% off any recommended service</li>
  <li>Priority scheduling - same day available</li>
  <li>12-month service guarantee</li>
</ul>

<p>You've trusted us with over ${{lifetime_value}} in services. Let us show you why that trust was well-placed.</p>

<a href="{{vip_booking_link}}">Claim My VIP Offer</a>

<p>Missing you,<br>
{{owner_name}}<br>
Owner, {{business_name}}</p>
```

### Previous Emergency Customer

**Target**: Had emergency service 3-6 months ago
**Purpose**: Prevent repeat emergency

```
Hi {{first_name}}, remember that {{emergency_type}} emergency {{months_ago}} months ago? Let's prevent a repeat! Maintenance special just ${{price}}. Reply PREVENT to book.
```

## Maintenance Reminder Campaigns

### Annual Service Due

**Target**: Due for annual maintenance
**Timing**: 2 weeks before due date

```
🔧 {{first_name}}, your {{system}} annual maintenance is due {{due_date}}. Stay protected! Book now and save $30. Reply YES or call {{phone}}.
```

### Warranty Expiration

**Target**: Warranty expiring in 30 days

```
⚠️ {{first_name}}, your {{system}} warranty expires {{expiry_date}}! Extend protection with our maintenance plan. Reply INFO for details.
```

## Segment-Specific Campaigns

### New Homeowner Welcome

**Target**: Recently moved (address change detected)
**Timing**: 30 days after move

```
🏠 Welcome to the neighborhood {{first_name}}! Get to know your new home's systems with our New Homeowner Special: Full inspection just $99. Reply WELCOME!
```

### Senior Citizen Special

**Target**: Customers 65+
**Timing**: Monthly

```
{{first_name}}, our Senior Savings Tuesday is back! 25% off all services for customers 65+. This Tuesday only. Reply SENIOR to book.
```

### Commercial Maintenance

**Target**: Commercial accounts
**Timing**: Quarterly

```
{{business_contact}}, Q{{quarter}} maintenance for {{business_name}} is due. Avoid downtime! Our crew can service all units in one visit. Reply SCHEDULE.
```

## Campaign Performance Scripts

### A/B Testing Variables
1. **Emoji usage**: Test with/without
2. **Discount presentation**: Percentage vs dollar amount
3. **Urgency**: Deadline vs limited spots
4. **Personalization**: First name vs last service reference
5. **CTA**: "Reply YES" vs "Call now" vs "Book online"

### Response Handling

**Positive Response to SMS**:
```
Great {{first_name}}! I have {{available_times}} available. Which works best? Reply with 1, 2, or 3.
```

**Request for More Info**:
```
Happy to help! {{service}} includes {{description}}. Investment: ${{price}}. Ready to book? Reply BOOK or CALL for questions.
```

**Price Objection**:
```
I understand {{first_name}}. We also offer: 1) Payment plans 2) Basic service ${{lower_price}} 3) Free estimate. Reply 1, 2, or 3.
```

## ROI Tracking Templates

### Weekly Performance Report
```
WEEK {{week_number}} REACTIVATION REPORT
Campaigns Sent: {{total_sent}}
Responses: {{responses}} ({{response_rate}}%)
Bookings: {{bookings}} ({{booking_rate}}%)
Revenue Generated: ${{revenue}}
ROI: {{roi}}%
Best Performer: {{best_campaign}}
```

### Monthly Revenue Share Report
```
{{month}} REVENUE SHARE CALCULATION
Total Reactivated Customers: {{count}}
Revenue from Reactivated: ${{total_revenue}}
Your 35% Share: ${{share_amount}}
Top Campaign: {{top_campaign}} (${{top_revenue}})
```