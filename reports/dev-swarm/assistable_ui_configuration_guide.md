# Assistable Voice AI - Step-by-Step UI Configuration Guide

## Prerequisites
- Active GoHighLevel account (Agency or Sub-account level)
- Assistable.ai account
- Admin access to both platforms

## Phase 1: Initial Setup

### Step 1: Create Assistable Account
1. Navigate to https://createassistants.com/dashboard
2. Click "Sign Up" or "Get Started"
3. Enter agency details
4. Verify email address
5. Complete onboarding survey

### Step 2: Connect to GoHighLevel
1. From Assistable dashboard, click "Connect GoHighLevel"
2. Choose connection type:
   - **Agency Level** (for $297/$497 plans): Full agency access
   - **Sub-account Level** (for $97 plans): Individual account only
3. Click "Authorize" on OAuth screen
4. Grant necessary permissions
5. Wait for sync confirmation (usually 30-60 seconds)

### Step 3: Sync Sub-Accounts
**Method A: Custom Menu Link (Recommended)**
1. Go to Settings → GoHighLevel → Custom Menu Link
2. Copy the provided link
3. In GoHighLevel, add custom menu item with this link
4. Sub-accounts can now self-activate with one click

**Method B: Direct Connection**
1. Navigate to Sub-accounts tab
2. Click "Add Sub-account"
3. Select from dropdown list
4. Click "Connect"
5. Repeat for each sub-account

## Phase 2: Create Your First Voice Assistant

### Step 4: Assistant Creation
1. Click "Assistants" tab in main navigation
2. Click blue "Create Assistant" button
3. Choose creation method:
   - **Generate for me** (AI-powered, recommended)
   - **Create from scratch** (manual configuration)

### Step 5: AI-Generated Assistant Setup
1. Enter business details:
   - Assistant Name: "24/7 Emergency Service Bot"
   - Business Type: "Plumbing/HVAC Services"
   - Primary Goal: "Book appointments and handle emergencies"
2. Click "Generate Assistant"
3. Review generated configuration
4. Click "Create Assistant"

### Step 6: Voice Configuration
1. In assistant settings, navigate to "Voice" tab
2. Select voice provider:
   - ElevenLabs (premium voices)
   - OpenAI (standard voices)
   - Amazon Polly (cost-effective)
3. Choose specific voice from dropdown
4. Adjust voice parameters:
   - Speed: 1.0x (default)
   - Pitch: 0 (neutral)
   - Emotion: Professional
5. Test voice with "Preview" button
6. Save voice settings

## Phase 3: Knowledge Base Setup

### Step 7: Create Knowledge Base
1. Navigate to "Knowledge" tab
2. Click "Create Knowledge Base"
3. Name it descriptively (e.g., "Emergency Services FAQ")
4. Choose upload method:
   - Text input (paste content)
   - File upload (PDF, TXT, DOCX)
   - URL scraping (website content)

### Step 8: Add Knowledge Content
1. For FAQ format, structure as:
   ```
   Q: What are your emergency service hours?
   A: We provide 24/7 emergency service for all plumbing and HVAC issues.
   
   Q: How much do emergency calls cost?
   A: Emergency service calls start at $150 plus parts and labor.
   ```
2. Include service details:
   - Service areas
   - Pricing information
   - Common issues and solutions
   - Appointment policies
3. Add emergency protocols:
   - Priority keywords
   - Escalation procedures
   - After-hours contacts
4. Click "Save Knowledge Base"

## Phase 4: Phone Number Configuration

### Step 9: Acquire Phone Number
**Option A: Purchase through Assistable**
1. Navigate to "Phone Numbers" tab
2. Click "Buy Number"
3. Select country (US/Canada only)
4. Choose area code or search specific number
5. Review pricing ($2.50/month)
6. Click "Purchase"
7. Confirm payment

**Option B: Import Existing Number (SIP Trunk)**
1. Click "Import Number"
2. Enter SIP credentials:
   - SIP URI
   - Username
   - Password
   - Server address
3. Configure trunk settings
4. Test connection
5. Click "Import"

### Step 10: Connect Number to Assistant
1. In Phone Numbers tab, find your number
2. Click "Assign Assistant"
3. Select your created assistant from dropdown
4. Configure call settings:
   - Max call duration: 15 minutes
   - Call recording: Enabled
   - Voicemail: Disabled (AI handles all calls)
5. Save configuration

## Phase 5: Widget Creation (Web Calling)

### Step 11: Create Web Widget
1. Navigate to "Widgets" tab
2. Click "Create Widget"
3. Name widget (e.g., "Website Emergency Button")
4. Select assistant to connect
5. Choose widget type:
   - Orb (floating button)
   - Inline button
   - Full chat interface

### Step 12: Customize Widget Appearance
1. Set colors:
   - Primary: Your brand color
   - Background: White/transparent
   - Text: Contrasting color
2. Configure position:
   - Bottom right (default)
   - Bottom left
   - Custom CSS positioning
3. Add welcome message:
   - "Need emergency service? Click to call!"
4. Set business hours display
5. Preview widget appearance

### Step 13: Generate Widget Code
1. Click "Generate Code"
2. Copy iframe snippet:
   ```html
   <iframe 
     src="https://widget.assistable.ai/YOUR_WIDGET_ID"
     width="400"
     height="600"
     frameborder="0">
   </iframe>
   ```
3. Add to website before closing </body> tag

## Phase 6: Conversation Flow Configuration

### Step 14: Access Flow Builder
1. In assistant settings, click "Conversation Flows"
2. Select "Emergency Service Flow" template
3. Click "Customize"

### Step 15: Configure Emergency Detection
1. Add trigger node for emergency keywords:
   - "flood", "leak", "burst pipe"
   - "no heat", "no AC", "no hot water"
   - "emergency", "urgent", "asap"
2. Set priority routing:
   - Tag contact as "EMERGENCY"
   - Send SMS to on-call technician
   - Create high-priority ticket
3. Configure response:
   - "I understand this is an emergency. Let me connect you with our emergency team right away."

### Step 16: Set Up Appointment Booking
1. Add calendar integration node
2. Connect to GoHighLevel calendar
3. Configure availability rules:
   - Regular hours: 8 AM - 6 PM
   - Emergency hours: 24/7
   - Technician territories
4. Set booking confirmation:
   - Send SMS confirmation
   - Add to GoHighLevel pipeline
   - Create calendar event

## Phase 7: Testing and Deployment

### Step 17: Test Voice Assistant
1. Use "Test Call" feature in dashboard
2. Run through test scenarios:
   - Emergency call
   - Regular appointment booking
   - Business hours inquiry
   - Invalid request handling
3. Verify integrations:
   - Calendar booking works
   - SMS notifications send
   - Tags apply correctly

### Step 18: GoHighLevel Workflow Integration
1. In GoHighLevel, create new workflow
2. Add trigger: "Incoming Call"
3. Add action: "Make AI Call" (from Assistable)
4. Configure action:
   - Assistant ID: [Copy from Assistable dashboard]
   - Variables: Contact name, phone, etc.
5. Add follow-up actions:
   - Update contact record
   - Send internal notifications
   - Create tasks

### Step 19: Enable Active Tags
1. In GoHighLevel, create tag: "AI-Enabled"
2. Apply to contacts who should receive AI responses
3. Configure Assistable to check for this tag
4. Set fallback for non-tagged contacts

### Step 20: Go Live
1. Update business phone forwarding to Assistable number
2. Add widget code to website
3. Brief team on new system
4. Monitor first 24 hours closely
5. Adjust based on real interactions

## Post-Launch Optimization

### Regular Maintenance Tasks
- Review call recordings weekly
- Update knowledge base monthly
- Check emergency response times
- Analyze booking conversion rates
- Gather customer feedback

### Performance Monitoring
1. Access Analytics tab
2. Track key metrics:
   - Call volume
   - Average call duration
   - Booking conversion rate
   - Emergency response time
   - Customer satisfaction
3. Export reports for team review

### Continuous Improvement
- A/B test greeting messages
- Refine emergency keyword list
- Optimize appointment booking flow
- Update pricing information
- Expand service area details

## Troubleshooting Common Issues

### Assistant Not Responding
1. Check active tag is applied
2. Verify phone number connection
3. Confirm assistant is active
4. Review GoHighLevel workflow

### Poor Voice Quality
1. Test different voice providers
2. Adjust voice speed settings
3. Check customer's connection
4. Consider fallback options

### Booking Failures
1. Verify calendar integration
2. Check technician availability
3. Review territory settings
4. Test timezone handling

### Emergency Routing Issues
1. Review keyword list
2. Check notification settings
3. Verify on-call schedule
4. Test escalation path

## Support Resources
- Assistable Documentation: docs.assistable.ai
- Video Tutorials: YouTube channel
- Community Forum: community.assistable.ai
- Direct Support: support@assistable.ai

## Important Notes
- Always test changes in development first
- Keep knowledge base updated
- Monitor for new feature releases
- Join monthly webinars for tips
- Document custom configurations