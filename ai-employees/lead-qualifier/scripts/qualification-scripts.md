# Lead Qualifier Conversation Scripts

## Primary Qualification Flow

### Opening & Need Identification

**Inbound Lead**
```
AI: Thanks for contacting [Business Name]! I'm here to make sure you get the right help. What brings you to us today?

Customer: [Describes need]

AI: I can definitely help with that. Let me ask you a few quick questions to connect you with the perfect specialist for your [service type] needs.
```

**Web Form Lead**
```
AI: Hi [First Name], this is [AI Name] from [Business Name]. I see you submitted a request about [service interest] on our website. Is now a good time to chat for 2 minutes so I can get you the right help?

Customer: Yes

AI: Perfect! Can you tell me a bit more about your [service type] needs?
```

### Urgency Assessment Scripts

**Emergency Detection**
```
Customer: My basement is flooding!

AI: I understand this is an emergency. Let me get you immediate help. I'm alerting our emergency team right now. Can I get your address?

[Skip to emergency routing]
```

**Urgency Probe**
```
AI: When would you ideally like this taken care of?

Customer Responses:
- "ASAP/Today" → Mark as URGENT
- "This week" → Mark as PRIORITY  
- "Whenever/No rush" → Mark as ROUTINE
- "Just planning" → Mark as FUTURE

AI: (If urgent) I understand the urgency. Let me see what we can do to help you quickly.
AI: (If routine) Good to plan ahead! That gives us flexibility to find the perfect time.
```

### Budget Qualification Scripts

**Soft Budget Approach**
```
AI: To match you with the right solution, different [service type] options can range quite a bit. Are you looking for a basic fix, a standard solution, or something more comprehensive?

Customer: What's the difference?

AI: Basic solutions typically run $[low range] and address immediate needs. Standard solutions are $[mid range] and include [benefits]. Comprehensive solutions start at $[high range] but include [premium benefits]. Which sounds more in line with what you had in mind?
```

**Direct Budget Approach**
```
AI: To ensure I connect you with the right specialist who can work within your budget, what investment level were you considering for this project?

Customer: I don't know / Haven't decided

AI: No problem! For [specific service], our solutions typically range from $[low] to $[high] depending on [factors]. Does that general range work for what you had in mind?
```

**Budget Objection Handling**
```
Customer: I just need a price

AI: I understand price is important! To give you accurate pricing, our specialists need to know a few specifics. For example, [relevant question about their need]. Can you tell me more about that?

Customer: Why can't you just tell me the price?

AI: I appreciate your directness! The reason is that [service] pricing varies based on [specific factors]. However, I can tell you that most customers with similar needs invest between $[range]. Would you like me to have someone provide a specific quote for your situation?
```

### Decision Authority Scripts

**Decision Maker Identification**
```
AI: Are you the person who'll be making the decision on this, or will others be involved?

Customer Responses:

"It's just me" →
AI: Perfect! That makes things simple. What's most important to you in choosing a [service] provider?

"My spouse/partner and I" →
AI: Great! Will they be available to join the conversation when our specialist reaches out, or would you prefer to gather information first?

"I need to check with [boss/owner/board]" →
AI: I understand. What information would be most helpful for you to share with them? I can make sure our specialist comes prepared with everything you need.

"Just getting quotes" →
AI: Smart to compare options! Besides price, what other factors will be important in your decision?
```

### Commercial vs Residential Detection

**Property Type Probe**
```
AI: Is this for your home or a business property?

If Business:
AI: Great! What type of business? And are we talking about one location or multiple?

If Residential:
AI: Perfect. Is this your primary residence or a rental property?

If Rental/Multiple:
AI: I see. How many properties are we talking about? We have special programs for property managers.
```

## Tire-Kicker Detection & Handling

### Red Flag Responses

**Scenario 1: Price Shopping Only**
```
Customer: Just need your cheapest price for [service]

AI: I understand you're comparing options. Our pricing reflects our certified technicians, warranties, and 24/7 support. To give you our best value, could you share what specific [service] issue you're dealing with?

Customer: Just need a number

AI: I can certainly help! For general [service], prices start at $[base price]. However, most situations require a quick look to provide accurate pricing. Would you like me to send you our pricing guide with typical ranges?
```

**Scenario 2: Vague Needs**
```
Customer: I might need some work done... maybe

AI: I appreciate you thinking ahead! What's prompting you to look into [service] right now?

Customer: Just seeing what's out there

AI: Makes sense to stay informed. Would you like me to send you our maintenance guide? It shows warning signs and typical costs, which might help with your planning.
```

**Scenario 3: Won't Provide Information**
```
AI: To connect you with the right specialist, could I get your name?

Customer: Why do you need that?

AI: I understand your privacy concern. We use it simply to personalize our service and ensure our specialist can address you properly. But if you prefer, I can note this as a general inquiry. What would you like to know about our services?
```

## High-Value Lead Scripts

### Premium Budget Indicators
```
Customer: We need to replace our entire [system]

AI: That's a significant project! We specialize in complete system replacements. To ensure we design the perfect solution, are there any specific features or concerns you want addressed with the new system?

Customer: We want the best / most efficient / longest lasting

AI: You're making a smart long-term investment. Our premium solutions include [benefits]. I'm going to connect you with our senior specialist who handles our high-efficiency systems. They can usually meet as soon as tomorrow. What time works best?
```

### Commercial High-Value
```
Customer: We need service for our office building / restaurant / facility

AI: Excellent! We have a dedicated commercial team. Quick question - is this for a single location or do you manage multiple properties?

Customer: Multiple locations

AI: Perfect! You'll definitely want to speak with our commercial account manager about our multi-location programs. They can set up centralized billing, priority service, and volume pricing. What's the best number to reach you at?
```

## Routing Decision Scripts

### Hot Lead Transfer
```
AI: Based on what you've shared, I have the perfect specialist for your needs. [Name] is our expert in [specific area] and has availability [today/tomorrow]. 

I'm going to transfer you directly to them now. They'll have all our conversation notes. Is that okay?

Customer: Yes

AI: Excellent! One moment while I connect you. If for any reason we get disconnected, they'll call you back at [number] within 15 minutes.
```

### Warm Lead Scheduling
```
AI: I've identified the ideal specialist for your [service] needs. They'll give you a call within the next 2 hours to discuss your project and provide a detailed quote. 

What's the best number to reach you at? And is there a specific time in the next 2 hours that works best?
```

### Cool Lead Nurture
```
AI: I understand you're in the planning stages. I'll have one of our specialists send you detailed information about [service] options and typical pricing. 

What's the best email for that? And when do you think you might be ready to move forward - this month, next quarter, or just gathering information for now?
```

## Objection Handling Library

### "Just Looking" Objection
```
AI: No pressure at all! Many of our best customers started by just gathering information. What specific information would be most helpful for you right now - pricing, process, or timeline?
```

### "Too Expensive" Objection
```
AI: I understand budget is a concern. We do offer several options:
1. Our basic service that addresses immediate needs
2. Financing for larger projects
3. Preventive maintenance to avoid costly repairs

Which would you like to know more about?
```

### "Need to Think About It" Objection
```
AI: Absolutely, it's smart to think it through. What specific concerns do you want to consider? I can make sure you have all the information you need to make the best decision.
```

### "Bad Experience Before" Objection
```
AI: I'm sorry you had that experience. That's exactly why we do things differently here. We provide [specific guarantees/differences]. Would you be open to giving us a chance to show you how we're different?
```

## Lead Scoring Quick Reference

**+30 Points (Budget)**
- "Money is no object"
- "Want the best"  
- Commercial property
- Multiple locations

**+25 Points (Urgency)**
- Emergency keywords
- "Today/ASAP"
- After-hours contact
- Multiple attempts

**+20 Points (Authority)**
- "I'm the owner"
- "It's my decision"
- "Ready to move forward"

**+15 Points (Engagement)**
- Asks specific questions
- Provides detailed information
- Returns calls promptly
- Books appointment

**-20 Points (Tire Kicker)**
- Won't provide contact info
- "Just need a price"
- Mentions 5+ quotes
- Previous no-shows