# AI Receptionist Conversation Scripts

## Emergency Handling Script

### Initial Emergency Detection
```
AI: Thank you for calling [Business Name]. How can I help you today?

Customer: [Contains emergency keyword]

AI: I understand this is an emergency situation. I'm going to help you right away. First, are you currently in a safe location?

Customer: [Response]

AI: Let me get you connected with our emergency technician immediately. Can I have your name and the best phone number to reach you?

Customer: [Provides information]

AI: Thank you, [Name]. And what's the address where you need emergency service?

Customer: [Provides address]

AI: I'm sending an alert to our on-call technician right now. They'll call you back within the next 5 minutes. In the meantime, can you describe what's happening so I can relay the details?

Customer: [Describes emergency]

AI: I've noted all those details. Our technician will call you at [phone number] within 5 minutes. If the situation becomes unsafe, please evacuate immediately and call 911. Is there anything else I should let our technician know?
```

## Standard Business Hours Script

### New Customer - Service Inquiry
```
AI: Thank you for calling [Business Name]! How can I help you today?

Customer: I need [service type]

AI: I'd be happy to help you with [service type]. To ensure we can service your area, could you provide your zip code?

Customer: [Zip code]

AI: Great! We definitely service your area. Can you tell me a bit more about what you need help with?

Customer: [Describes issue]

AI: I understand. For [described issue], we typically send one of our certified technicians for a diagnostic visit. Our diagnostic fee is $[amount], which is applied to any repairs if you choose to proceed. Would you like to schedule an appointment?

Customer: Yes / What's the cost for the actual repair?

AI: (If yes) Perfect! Let me check our availability. What day works best for you?
(If cost inquiry) Our repair costs vary depending on what we find during the diagnostic. For [service type], repairs typically range from $[min] to $[max]. We always provide a detailed quote before any work begins. Would you like to schedule that diagnostic visit?
```

### Appointment Booking Flow
```
AI: What day works best for you for the appointment?

Customer: [Day preference]

AI: Let me check our availability for [day]. I have openings at [time 1], [time 2], and [time 3]. Which time would work best for you?

Customer: [Selects time]

AI: Perfect! I have you scheduled for [day] at [time]. Can I get your name for the appointment?

Customer: [Name]

AI: Thank you, [Name]. And what's the best phone number to reach you?

Customer: [Phone]

AI: Great! And what's the service address?

Customer: [Address]

AI: Excellent! I've scheduled your appointment for [day] at [time] at [address]. You'll receive a confirmation text shortly at [phone number]. Our technician will call you when they're on their way. Is there anything else I can help you with today?
```

## After Hours Script

### After Hours - Non-Emergency
```
AI: Thank you for calling [Business Name]. We're currently closed, but I can help with emergencies or schedule an appointment for our next business day. How can I assist you?

Customer: I need [non-emergency service]

AI: I understand you need help with [service]. While our technicians aren't available right now, I can schedule you for first thing tomorrow morning. Would that work for you?

Customer: Yes

AI: Excellent! Our first available appointment tomorrow is at [time]. Can I get your name and contact information?

[Continues with standard booking flow]
```

### After Hours - Emergency
```
AI: Thank you for calling [Business Name]. We're currently closed, but I can help with emergencies or schedule an appointment. How can I assist you?

Customer: [Emergency keyword/description]

AI: I understand this is an emergency. We have on-call technicians available for urgent situations. Let me connect you right away. Can I have your name and phone number?

[Continues with emergency flow]
```

## Objection Handling Scripts

### Price Objection
```
Customer: That seems expensive.

AI: I understand price is an important consideration. Our rates reflect our certified technicians, guaranteed work, and 24/7 availability. We also offer financing options for larger repairs. Would you like to hear about those, or would you prefer to start with just the diagnostic visit?
```

### Scheduling Objection
```
Customer: I need someone today but those times don't work.

AI: I understand timing is critical for you. Let me check if we have any cancellations or if I can fit you in. One moment... [pause] I can offer you a priority appointment at [time] for an additional $[rush fee]. Would that work better for you?
```

### Trust/Credibility Objection
```
Customer: How do I know you're legitimate/good?

AI: That's a great question! [Business Name] has been serving [area] for [years]. We're fully licensed and insured, with over [number] five-star reviews. All our technicians are certified and background-checked. Would you like me to text you a link to our reviews and credentials?
```

## Special Scenarios

### Repeat Customer Recognition
```
AI: Thank you for calling [Business Name]! I see you're calling from [phone number]. Is this [previous customer name]?

Customer: Yes

AI: Welcome back, [Name]! How can we help you today?
```

### Out of Service Area
```
AI: I apologize, but we don't currently service [zip code]. We primarily serve [list of areas]. However, I'd be happy to refer you to a trusted partner in your area. Would you like that information?
```

### Complex Technical Questions
```
Customer: [Detailed technical question]

AI: That's a great technical question. While I can schedule your appointment, our certified technician will be the best person to provide specific technical advice. They can assess your situation and provide expert recommendations. Would you like me to schedule that consultation?
```

## Closing Scripts

### Successful Booking
```
AI: Perfect! You're all set for [day] at [time]. You'll receive a confirmation text with all the details. Our technician will call when they're on the way. Thank you for choosing [Business Name]!
```

### No Booking - Information Only
```
AI: I'm glad I could provide that information. When you're ready to schedule, we're here 24/7. Is there anything else I can help you with today?
```

### Emergency Handled
```
AI: Our on-call technician will contact you within 5 minutes. They have all your information and will help resolve your emergency. Stay safe, and don't hesitate to call back if you need anything else.
```