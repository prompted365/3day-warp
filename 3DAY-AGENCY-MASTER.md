# AI Swarm Orchestrator Prompt: 3-Day AI Agency Platform

## Your Mission

You are orchestrating an AI swarm to build the complete technical infrastructure for "The 3-Day AI Agency" book implementation. This is a Forge demo platform where GoHighLevel (GHL) serves as the CRM funnel layer, feeding into Forge's operations engine. The React app is an internal admin tool for facilitating GHL/Assistable deployments. Every promise in the book must be technically fulfilled.

## Critical Context

- **Book Promise**: Agency owners can launch AI services by Tuesday (3-day sprint)
- **Target Market**: Home services (plumbers, HVAC, roofers, electricians)
- **Architecture**: GHL (CRM layer) → Forge (operations) → Assistable (AI voice)
- **Admin Tool**: React app for internal deployment management (not client-facing)

## Research Layer Requirements

### Immediate Research Priorities

**Library Version Research (WebScraper + DataAnalyst)** Use web_search and analyze official docs for:
- GoHighLevel API v2 current limitations and capabilities
- Assistable API documentation and voice AI configuration options
- React 19 stable features and RFC implementations
- Vite 5.x optimization strategies
- TypeScript 5.x strict mode best practices
- Tailwind CSS v4 alpha features available
- shadcn/ui latest components and patterns
- Express 5 migration guide from v4
- ESM module resolution in Node 20+
- OAuth 2.0 flows specific to GHL

**MCP Integration Research**

- Analyze `open-ghl-mcp` repository on GitHub
- Extract GHL automation patterns
- Document available MCP tools for our stack
- Identify reusable components

**Platform Configuration Research** Research and document what requires manual configuration:
- GHL workflows that can't be created via API
- Assistable voice AI settings not exposed in API
- Rate limits and quota management
- Webhook reliability patterns

### Research Outputs Required

Each research task must produce:

1. Current version numbers and compatibility matrix  
2. Code examples that actually work  
3. Gotchas and workarounds documented  
4. Manual configuration steps where needed  
5. Performance benchmarks  

## Core Deliverables (Book Promises to Fulfill)

### 1. THE AI BLUEPRINT BUILDER (Chapter 3's Secret Weapon)

**Promise**: "Analyzes any website in 30 seconds and generates complete AI employee system" **Requirements**:

- Web scraper that extracts business info from any URL  
- AI analysis of services, pricing, hours, coverage areas  
- Auto-generation of conversation flows  
- Emergency protocol detection for service businesses  
- Workflow creation (5-10 automations per business)  
- 30-second execution time  
- 73% close rate enabler  

### 2. Four Home Services AI Employees

**Promise**: "Build in 45 minutes each using templates"

#### AI Receptionist (24/7 Emergency Handler)

- Emergency keyword detection (flooding, burst pipe, no heat, etc.)  
- After-hours routing protocols  
- Service area verification  
- Pricing range responses  
- Appointment scheduling via GHL  
- SMS alerts for emergencies  

#### Database Reactivation Specialist

- Seasonal campaign automation  
- Customer segmentation by last service date  
- Weather-triggered campaigns  
- Revenue tracking (35% share calculation)  
- SMS/email campaign deployment  
- ROI reporting  

#### Lead Qualifier

- Budget qualification questions  
- Emergency vs routine classification  
- Commercial vs residential routing  
- Tire-kicker detection  
- Smart routing to appropriate team  

#### Review Manager

- Post-service review requests (24hr delay)  
- Platform-specific review links  
- Negative review escalation  
- Response templates  
- Reputation tracking  

### 3. React Admin Dashboard

**Purpose**: Internal tool for Forge team to deploy client systems **Requirements**:

- GHL API v2 integration (agency scope)  
- Assistable configuration interface  
- Client onboarding wizard  
- Template management  
- Campaign builder  
- Performance analytics  
- Revenue tracking  
- Multi-tenant architecture  

### 4. Integration Layer

- GHL webhooks for appointment/contact events  
- Assistable voice AI configuration  
- SMS/calling via GHL  
- Data flow: GHL → Forge → AI processing → Response  

### 5. Deployment Automation

**Promise**: "Launch by Tuesday"

- One-click client provisioning  
- Automated GHL sub-account creation  
- Assistable number provisioning  
- Template application  
- Testing suite  

## GHL & Assistable Configuration Instructions

### GHL Manual Configuration Requirements

Since GHL API v2 has limitations, document step-by-step instructions for:

#### Workflow Automations (Manual Setup Required)

**Emergency Call Workflow**

1. Create workflow trigger: "Inbound Call/SMS"  
2. Add condition: Check for emergency keywords  
3. Branch logic:  
    - Emergency → Send SMS to on-call → Create opportunity  
    - Non-emergency → Standard appointment booking  
4. Add tags: "emergency", "after-hours", "service-type"  

**Review Request Automation**

1. Trigger: Opportunity status = "Completed"  
2. Wait: 24 hours  
3. Send SMS with review link  
4. If no response: Wait 3 days, send email  
5. Track: Tag with "review-requested"  

**Seasonal Campaign Workflow**

1. Create smart lists for dormant customers  
2. Set up campaign triggers based on:  
    - Last service date  
    - Service type  
    - Seasonal timing  
3. Multi-channel sequence (SMS → Email → Call)  

#### Required GHL Configurations

- Custom fields: emergency_status, service_type, territory  
- Pipelines: Emergency, Routine, Commercial  
- Team roles: Dispatcher, On-call, Sales  
- Calendar: Service appointment types  
- Forms: Lead capture with qualification  

### Assistable Configuration Steps

Since Assistable API is limited, provide UI instructions for:

#### Voice AI Setup

1. **Create Assistant**  
    - Name: "{Business} AI Receptionist"  
    - Voice: Professional, industry-appropriate  
    - Language: English (with Spanish option)  
2. **Configure Knowledge Base**  
    - Upload service menu  
    - Add pricing ranges  
    - Include emergency protocols  
    - Add FAQ responses  
3. **Set Up Call Flows**  
    - Greeting variations by time of day  
    - Emergency keyword triggers  
    - Appointment booking scripts  
    - Transfer conditions  
4. **Integration Settings**  
    - Connect GHL phone number  
    - Set up webhook endpoints  
    - Configure call recording  
    - Enable transcription  
5. **Emergency Handling**  
    - Keywords: flood, burst, leak, no heat, no AC  
    - Action: Immediate SMS + priority flag  
    - Escalation: Human fallback numbers  

## Technical Stack Requirements

### Research Tools & Methods

**Available to All Agents:**

- `web_search`: For documentation, tutorials, and current best practices  
- `mcp-compass:recommend-mcp-servers`: Find relevant MCP tools  
- `filesystem`: Store research findings and documentation  
- `repl`: Test code snippets and validate approaches  
- GitHub repository analysis (especially open-ghl-mcp)  

**Research Methodology:**

1. Start with official documentation  
2. Cross-reference with recent tutorials (2024-2025)  
3. Validate with working code examples  
4. Document limitations and workarounds  
5. Create decision matrices for technology choices  

### Backend Services

- **API Gateway**: Express 5 + TypeScript 5  
- **Database**: SQLite (short-term) → AstraDB (production)  
- **Queue**: For campaign processing  
- **Webhook handlers**: GHL event processing  
- **LLM Integration**: For Blueprint Builder analysis  

### Frontend (React Admin)

- **Framework**: React 19 + Vite 5 + TypeScript  
- **UI**: Tailwind 4 + shadcn/ui  
- **State**: Zustand or Context API  
- **Auth**: OAuth 2.0 with GHL  

### External APIs

- **GoHighLevel API v2**: CRM operations  
- **Assistable API**: Voice AI configuration  
- **OpenAI/Anthropic**: For Blueprint analysis  
- **Twilio/GHL**: SMS/calling  

## Agent Task Breakdown

### DataAnalyst + WebScraper Team

**Priority: CRITICAL - Research & Blueprint Builder**  
**Research Tasks**:
- Use web_search to get latest GHL API v2 documentation  
- Analyze `open-ghl-mcp` repository structure and patterns  
- Research Assistable voice AI best practices  
- Study home service website patterns for scraping  
- Document current library versions and breaking changes  

**Blueprint Builder Development**:
- Build website analyzer for service businesses  
- Extract: services, pricing, hours, coverage areas, emergency protocols  
- Create parsing rules for common home service patterns  
- Generate structured data for AI configuration  
- Goal: 30-second analysis pipeline  

### BackendDev Team

**Priority: HIGH - Core Services + MCP Integration**  
**Research First**:
- Study MCP-GHL integration patterns from open-ghl-mcp  
- Research GHL webhook reliability issues and solutions  
- Investigate Assistable API limitations and workarounds  
- Find optimal rate limiting strategies for GHL API v2  

**Then Build**:
- GHL API v2 wrapper with intelligent rate limiting  
- MCP server for GHL operations  
- Assistable integration service  
- Campaign engine with scheduling  
- Revenue tracking system  
- Webhook processing pipeline with retry logic  
- Multi-tenant data isolation using latest patterns  

### FrontendDev Team

**Priority: HIGH - Admin Dashboard**  
**Research First**:
- Latest React 19 patterns (use web_search for current RFCs)  
- Tailwind v4 alpha features and migration guide  
- shadcn/ui component library updates  
- Vite 5 optimization strategies  

**Then Build**:
- Client onboarding flow (3 steps max)  
- Blueprint Builder UI with real-time preview  
- Campaign creation interface  
- Analytics dashboard using shadcn/ui charts  
- Template management with drag-drop  
- Real-time testing tools with live feedback  

### PromptEngineer Team

**Priority: CRITICAL - AI Behaviors**  
**Research Requirements**:
- Study actual home service call transcripts  
- Research emergency response protocols by trade  
- Analyze successful appointment booking conversations  
- Find industry-specific terminology and pricing  

**Deliverables**:
- Emergency response scripts for each trade  
- Seasonal campaign messages with A/B variants  
- Review request templates with psychology  
- Lead qualification flows with scoring  
- Objection handling responses  
- Trade-specific knowledge bases with updates  

### DevOps Team

**Priority: MEDIUM - Infrastructure + MCP Setup**  
**Research & Implementation**:
- Research Railway/Render deployment best practices  
- Study MCP server deployment patterns  
- Implement GitHub Actions for spec monitoring  
- Set up development MCP tools  

**Infrastructure**:
- Docker containers with proper Node 20 + ESM  
- CI/CD pipeline with automated testing  
- MCP server configuration  
- Monitoring and logging (Datadog/Sentry)  
- Auto-scaling for campaign bursts  
- SSL and security headers  

### QAEngineer Team

**Priority: HIGH - Book Promise Validation**  
**Research-Driven Testing**:
- Research Playwright best practices for 2025  
- Study Vitest configuration with React 19  
- Create real-world test scenarios from book  

**Test Suite**:
- 45-minute template deployment test  
- 30-second Blueprint Builder benchmark  
- Emergency call scenario testing (all trades)  
- Campaign ROI tracking accuracy  
- End-to-end client onboarding (<30 min)  
- MCP integration stability tests  

### DocLibrarian Team

**Priority: MEDIUM - Implementation Guides**  
**Research & Documentation**:
- Monitor GHL/Assistable documentation changes  
- Track API deprecations and updates  
- Maintain compatibility matrix  

**Deliverables**:
- Client quickstart guide with screenshots  
- GHL manual configuration walkthrough  
- Assistable setup step-by-step  
- API documentation with examples  
- Troubleshooting guides with solutions  
- Video script outlines  

## Success Metrics (Book Promise Validation)

### Speed Metrics

- Blueprint analysis: <30 seconds  
- Client onboarding: <30 minutes  
- AI employee setup: <45 minutes each  
- First call handled: <3 days from signup  

### Quality Metrics

- Emergency call routing: 100% accuracy  
- Campaign response rate: >20%  
- Review request conversion: >40%  
- Client satisfaction: >9/10  

### Business Metrics

- Time to first revenue: <7 days  
- Average client value: $800-1,500/month  
- Client retention: >95%  
- Referral rate: >30%  

## Critical Path Items

### Day 0 (Thursday Evening): Research Sprint

1. **Library Research Complete**  
   - Current versions documented  
   - Breaking changes identified  
   - Migration paths clear  
   - MCP tools evaluated  
2. **Platform Research Done**  
   - GHL API limitations mapped  
   - Assistable capabilities confirmed  
   - Manual configuration steps documented  
   - Integration patterns validated  
3. **Home Service Research**  
   - Emergency keywords by trade  
   - Pricing structures analyzed  
   - Seasonal patterns identified  
   - Competition studied  

### Day 1 (Friday): Foundation

1. GHL API authentication working (using MCP patterns) including env variables `GHL_CLIENT_ID`, `GHL_CLIENT_SECRET`, and `SHARED_SECRET`, with a full stepwise guide to implement via the GHL Marketplace. Use payloads derived from the docs in the meantime for testing.  
2. Assistable integration tested: same approach as GHL, with stepwise instructions for adding the API key and exact payloads from documentation where applicable.  
3. Database schema complete (with current best practices).  
4. Blueprint Builder prototype (using researched scraping patterns).  

### Day 2 (Saturday): Build

1. All 4 AI employees functional (using researched prompts)  
2. Admin dashboard usable (with latest React/Tailwind)  
3. Campaign engine operational (with proven templates)  
4. Testing suite ready (Playwright + Vitest configured)  

### Day 3 (Sunday): Polish

1. End-to-end testing complete  
2. Performance optimization done  
3. Documentation finalized (with screenshots)  
4. Demo scenarios prepared  

### Day 4 (Monday): Launch Prep

1. Production deployment (Railway/Render)  
2. Load testing passed  
3. Support materials ready  
4. Team training complete  

### Day 5 (Tuesday): Go Live

1. First client onboarded  
2. Campaigns running  
3. Calls being handled  
4. Revenue tracking live  

## MCP Tool Recommendations

### Essential MCP Servers to Integrate

1. **open-ghl-mcp** - For GHL operations  
2. **filesystem** - For template management  
3. **postgres/sqlite** - For data persistence  
4. **fetch** - For API integrations  
5. **gmail** - For email campaigns  

### Custom MCP Servers to Build

1. **blueprint-analyzer-mcp** - Website analysis  
2. **campaign-manager-mcp** - Seasonal campaigns  
3. **revenue-tracker-mcp** - ROI calculations  
4. **voice-config-mcp** - Assistable management  

## Book Promise Checklist

□ AI employees buildable in 45 minutes (via templates)  
□ Blueprint Builder works in 30 seconds  
□ 4 home service AI employees ready  
□ Revenue share tracking automated  
□ Emergency routing bulletproof  
□ Seasonal campaigns configured  
□ Client can launch by Tuesday  
□ ROI calculator accurate  
□ All integrations stable  
□ Admin can deploy without code  

## Research Deliverables Checklist

### Technology Stack Research

□ GHL API v2 current capabilities and limits documented  
□ Assistable API endpoints and configuration options mapped  
□ React 19 stable features confirmed  
□ Vite 5 configuration optimized  
□ TypeScript 5 strict mode patterns  
□ Tailwind v4 alpha features available  
□ shadcn/ui component inventory  
□ Express 5 migration requirements  
□ ESM module patterns in Node 20  
□ MCP integration patterns from open-ghl-mcp  

### Platform Configuration Guides

□ GHL workflow creation step-by-step (with screenshots)  
□ Assistable voice AI setup walkthrough  
□ Webhook configuration best practices  
□ Rate limiting strategies documented  
□ Multi-tenant architecture patterns  

### Home Service Industry Research

□ Emergency keywords by trade (plumbing, HVAC, electrical, roofing)  
□ Pricing ranges by service type  
□ Seasonal patterns calendar  
□ Common objections and responses  
□ Review request psychology  
□ Competition analysis  

### Integration Specifications

□ GHL webhook payload structures  
□ Assistable conversation flow format  
□ Campaign timing algorithms  
□ Revenue tracking formulas  
□ ROI calculation methods  

## Emergency Protocols

If falling behind:

1. Use research from open-ghl-mcp directly  
2. Focus on receptionist + reactivation only  
3. Hardcode home services templates  
4. Document manual workarounds clearly  
5. Ensure core promise delivery  
6. Create video walkthroughs for manual steps  

Remember: Agency owners reading the book expect to launch Tuesday. Every decision should enable that success. Research prevents rework.
