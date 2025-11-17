# Admin Dashboard Architecture - Kitchen Command Center

## Vision: Restaurant Kitchen Operations → AI Agency Operations

**Inspiration**: Fireline expo printer + station-based kitchen operations
**Design**: Command palette-centric, agentic interface, POS muscle memory
**Aesthetic**: Sci-fi ops console meets professional kitchen command center

---

## Core Metaphor: The Kitchen

```
┌─────────────────────────────────────────────────────────────────┐
│                   EXPO / HEAD CHEF (ORCHESTRATOR)               │
│            Central Command with Requesty API Key                │
│     • Prints tickets to all stations                            │
│     • Routes orders (leads) to appropriate stations             │
│     • Monitors all stations in real-time                        │
│     • Controls flow and timing                                  │
└─────────────────────────────────────────────────────────────────┘
           │                    │                    │
    ┌──────▼──────┐      ┌─────▼─────┐      ┌──────▼──────┐
    │  BOH Station │      │ FOH Station│      │ POS Station │
    │  (Backend)   │      │ (Frontend) │      │  (Payment)  │
    └──────┬──────┘      └─────┬─────┘      └──────┬──────┘
           │                    │                    │
    ┌──────▼──────┐      ┌─────▼─────┐      ┌──────▼──────┐
    │ MGMT Station │      │ OWNER View │      │             │
    │ (Analytics)  │      │ (Full Sys) │      │             │
    └──────────────┘      └───────────┘      └─────────────┘
```

---

## Entity Scopes - Station Assignments

### 1. **BOH (Back of House)** — Technical Operations Station
**Role**: Cooks / Line cooks executing technical prep
**Scope**: Blueprint Builder, AI Config, Technical Setup

**Ticket View**:
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TICKET #0042 | BOH STATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CLIENT: Mike's Plumbing
ORDER: AI Receptionist Config
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TASKS:
☐ Analyze website (30s)
☐ Extract services
☐ Generate conversation flows (5)
☐ Configure emergency protocols
☐ Generate GHL workflows (7)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TIME: 02:34 elapsed
AGENT: Claude Sonnet 4.5
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[MARK COMPLETE] [NEED HELP]
```

**Features**:
- Blueprint Builder execution monitor
- AI analysis progress bars
- Model selection override (defaults to Requesty routing)
- Config preview before deploy
- Error logs and retry controls

---

### 2. **FOH (Front of House)** — Sales & Client Relations Station
**Role**: Servers / Hostess managing client experience
**Scope**: Demos, Outreach, Sales Workflow, Client Communication

**Ticket View**:
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TICKET #0042 | FOH STATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CLIENT: Mike's Plumbing
ORDER: Demo + Outreach
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TASKS:
✓ Demo generated
☐ Outreach template copied
☐ Email sent to Mike
☐ Follow-up scheduled (2 days)
☐ Demo call booked
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DEMO LINK: 3dayagency.ai/demo/mikesplumbing
STATUS: Awaiting response
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[VIEW DEMO] [SEND REMINDER]
```

**Features**:
- Demo link management
- Outreach template library (POS-style quick buttons)
- Email/SMS status tracking
- Calendar integration for demo calls
- Pipeline view (leads → demos → closes)

---

### 3. **POS (Point of Sale)** — Payment & Subscription Station
**Role**: Cashier / Payment processor
**Scope**: Activation, Payment, Subscriptions, Billing

**Ticket View**:
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TICKET #0042 | POS STATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CLIENT: Mike's Plumbing
ORDER: Activation + Deploy
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SUBSCRIPTION:
Plan: Pro ($700/mo)
Status: TRIAL DAY 1/14
Next Billing: Dec 01, 2025
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
REVENUE:
Client pays: $700/mo
Platform cost: $497/mo
Your profit: $203/mo
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[UPGRADE PLAN] [CANCEL SUB]
```

**Features**:
- Stripe integration UI (POS-style)
- Quick payment buttons (muscle memory UX)
- Subscription management grid
- Revenue calculations (real-time)
- Refund/cancel workflows
- Trial countdown timers

---

### 4. **MGMT (Management)** — Analytics & Monitoring Station  
**Role**: Manager / Shift lead overseeing operations
**Scope**: Analytics, Monitoring, Campaign Oversight, KPIs

**Dashboard View**:
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
MANAGEMENT DASHBOARD | REAL-TIME OPS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TODAY'S METRICS:
• Active Clients: 10
• Demos Generated: 3
• Calls Handled (AI): 127
• Revenue Today: $47
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STATION STATUS:
BOH: ▮▮▮▮▮▮▮▮░░ 8/10 capacity
FOH: ▮▮▮▮▮░░░░░ 5/10 capacity  
POS: ▮▮░░░░░░░░ 2/10 capacity
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RECENT TICKETS:
#0043 BOH Complete   Mike's Plumbing
#0042 FOH In Progress Sarah's HVAC
#0041 POS Complete   Bob's Electrical
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[DRILL DOWN] [EXPORT REPORT]
```

**Features**:
- Real-time station monitoring
- Campaign performance metrics
- Call log analytics
- Revenue trends (daily/monthly/quarterly)
- Alert system (errors, delays, bottlenecks)
- Export to CSV/PDF

---

### 5. **OWNER** — Full System Command View
**Role**: Owner / Executive with god-mode access
**Scope**: Everything + Strategic decisions

**God Mode View**:
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
OWNER COMMAND CENTER | SMITH AI SOLUTIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
AGENCY STATS (MONTH 3):
├─ Clients: 10 active
├─ MRR: $7,000
├─ Platform Cost: $497/mo
├─ Net Profit: $6,503/mo
├─ Campaign Revenue (this month): $8,000
└─ Total This Month: $14,503

GROWTH TRAJECTORY:
Month 1: 5 clients → $3,003 profit
Month 2: 8 clients → $5,103 profit  
Month 3: 10 clients → $6,503 profit (+ $8K campaigns)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STATION HEALTH:
✓ BOH: 8 tickets processed today
✓ FOH: 3 demos sent, 2 follow-ups
✓ POS: 1 activation, $700 new MRR
✓ MGMT: All systems nominal
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STRATEGIC ACTIONS:
[SCALE TO 15 CLIENTS] [LAUNCH CAMPAIGN]
[HIRE VA] [VIEW 40-STEP FLOW]
```

**Features**:
- Full visibility across all stations
- Strategic controls (scaling, hiring, campaigns)
- Financial overview (P&L, projections)
- 40-step flow progress visualizer
- Admin user management
- System configuration

---

## Command Palette (Cmd+K) — Central Navigation

**Desktop**: `Cmd+K` opens radial menu
**Mobile**: Hard thumb press opens radial menu

```
         [Save]
           │
    [Settings]─────[Search]
           │
    [Navigate]─────[Actions]
           │
       [Sign Out]
```

**Quick Actions** (POS-inspired muscle memory):
- `B` → BOH Station
- `F` → FOH Station  
- `P` → POS Station
- `M` → MGMT Dashboard
- `O` → Owner View
- `/` → Quick search (clients, tickets, demos)
- `N` → New ticket
- `C` → Complete ticket
- `?` → Help / Keyboard shortcuts

---

## Agentic Interface Design

### Real-time Ticket Printing
**Kitchen printer metaphor**: New work arrives like orders printing

```
┌─────────────────────────────┐
│ 🖨️  NEW TICKET INCOMING...   │
├─────────────────────────────┤
│ #0044 | BOH                  │
│ Lisa's Roofing               │
│ Blueprint Builder Request    │
│                              │
│ [ACCEPT] [DELEGATE]          │
└─────────────────────────────┘
```

**Notification sound**: Thermal printer "chunk-chunk" sound
**Visual**: Ticket slides in from top like paper feed

### Ticket Lifecycle States
1. **INCOMING** - New order arrives (animated slide-in)
2. **IN PROGRESS** - Station actively working
3. **WAITING** - Blocked on external action (client response, payment)
4. **REVIEW** - Ready for QA/approval
5. **COMPLETE** - Work done, ticket archived
6. **CANCELLED** - Client dropped or error

### Station-to-Station Handoffs
**Like passing dishes from cook → expo → server**

```
BOH (Blueprint Complete) 
  → EXPO checks quality
    → FOH (Demo ready to send)
      → POS (Client activated)
        → MGMT (Revenue tracked)
```

Visual: Animated ticket moves between station lanes

---

## Technical Stack

### Frontend
- **Framework**: React 19 + Vite + TypeScript
- **Styling**: Tailwind CSS (ops console palette)
- **State**: Zustand (global ticket queue)
- **Real-time**: WebSocket connection to backend
- **Command Palette**: Radix UI Command + custom radial menu
- **Animations**: Framer Motion (ticket transitions)

### Backend Integration
- **API**: Python FastAPI backend (existing)
- **WebSocket**: Real-time ticket updates
- **Database**: SQLite (dev) → AstraDB (prod)
- **Queue**: RQ workers processing tickets
- **AI Router**: Requesty.ai (orchestrator has API key)

### Design Tokens
```css
/* Station Colors */
--station-boh: #8B5CF6;    /* Purple - technical */
--station-foh: #00D9FF;    /* Cyan - client-facing */
--station-pos: #FFB800;    /* Gold - money */
--station-mgmt: #00FF88;   /* Green - monitoring */
--station-owner: #FF3B30;  /* Red - executive */

/* Ticket States */
--ticket-incoming: #FFB800;
--ticket-progress: #00D9FF;
--ticket-waiting: #8B8D98;
--ticket-complete: #00FF88;
--ticket-error: #FF3B30;
```

---

## User Flow: Agency Building Form → Admin Dashboard

### Step 1: User Completes Agency Building Form
```
Landing Page → "Build My Agency" → Form (3 fields) → Spark Reveal
```

### Step 2: First Login Shows Owner View
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✨ SMITH AI SOLUTIONS IS LIVE ✨
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Welcome, John! Your command center is ready.

QUICK START:
1. Test AI Employees (5-10 min)
2. Generate first Blueprint (30 sec)
3. Send demo to prospect
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[START TOUR] [GO TO BOH STATION]
```

### Step 3: User Navigates Stations via Cmd+K
```
Cmd+K → Type "blueprint" → Enter → BOH Station
Cmd+K → Type "demo" → Enter → FOH Station
Cmd+K → Type "revenue" → Enter → POS Station
```

### Step 4: Tickets Flow Through Stations
```
New Lead (Mike) → BOH analyzes website → FOH sends demo → POS activates → MGMT tracks
```

---

## Mobile Experience

### Thumb-Press Radial Menu
**Trigger**: Hard press anywhere on screen (3D Touch / Haptic Feedback)

```
      [Save]
        │
  [BOH]─┼─[FOH]
        │
      [POS]
```

**Action**: Tap station to jump, release to execute

### Swipe Gestures
- **Swipe Right**: Mark ticket complete
- **Swipe Left**: Delegate to another station
- **Swipe Up**: Open details
- **Swipe Down**: Dismiss/minimize

---

## Key Differentiators

### 1. POS Muscle Memory
- Large touch targets (finger-sized buttons)
- Predictable grid layouts
- Quick numeric entry (for pricing, dates)
- Color-coded actions (green = go, red = cancel)
- Confirmation dialogs only for destructive actions

### 2. Agentic-First Design
- AI agents print their own tickets (autonomous work)
- Human approval gates at key checkpoints
- Agents report status updates in real-time
- Orchestrator (with Requesty key) routes all AI work

### 3. Zero Learning Curve
- **Restaurant workers** would instantly understand station metaphor
- **POS users** recognize button layouts and workflows
- **Command palette users** (devs) feel at home with Cmd+K
- **Mobile users** leverage familiar swipe gestures

---

## Implementation Priority

### Phase 1: Core Station Views (This Sprint)
- [ ] Owner dashboard (40-step progress visualizer)
- [ ] BOH station (Blueprint Builder monitor)
- [ ] FOH station (demo management)
- [ ] POS station (payment/activation)
- [ ] Command palette (Cmd+K)

### Phase 2: Real-time Features
- [ ] WebSocket ticket printing
- [ ] Station-to-station handoffs
- [ ] Live progress bars
- [ ] Notification system

### Phase 3: Mobile Optimization
- [ ] Radial menu (thumb press)
- [ ] Swipe gestures
- [ ] Touch-optimized layouts
- [ ] Offline support

### Phase 4: Advanced Features
- [ ] Multi-user collaboration (multiple people at different stations)
- [ ] Ticket history and replay
- [ ] Custom station creation
- [ ] AI agent performance analytics

---

## Success Metrics

### Usability Goals
- **Time to first action**: < 5 seconds after login
- **Cmd+K usage rate**: > 70% of power users
- **Station switch frequency**: 3-5x per session
- **Mobile gesture adoption**: > 60% within 1 week

### Business Goals
- **Ticket completion rate**: > 90%
- **Station bottlenecks identified**: Real-time alerts
- **Average ticket processing time**: Tracked per station
- **Revenue per station hour**: Calculated automatically

---

## Next Steps

1. **Read existing admin-dashboard/** to see what's there
2. **Wire up routing** from landing → form → spark → dashboard
3. **Build Owner view** first (simplest, most critical)
4. **Implement Cmd+K palette** (foundation for all navigation)
5. **Create ticket component** (reusable across stations)
6. **Build BOH station** (connects to existing Blueprint Builder)
7. **Add WebSocket support** for real-time updates

---

**The kitchen never sleeps. Tickets keep printing. Stations keep cooking. The expo keeps the whole system moving. That's the 3-Day AI Agency admin dashboard.** 🔥
