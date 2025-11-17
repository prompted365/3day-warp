# Blueprint Builder Foundation - Complete Rebranding

## Mission: Strip ALL Firecrawl/Lovable Branding, Inject Forge Framework Ops Console Aesthetic

This document outlines the complete transformation of `blueprint-builder-foundation/` from Open Lovable to 3-Day AI Agency Blueprint Builder.

---

## Files Requiring Immediate Deletion/Replacement

### DELETE ENTIRELY (Branding Components)
```bash
# Remove Firecrawl branding components
rm -rf blueprint-builder-foundation/components/FirecrawlIcon.tsx
rm -rf blueprint-builder-foundation/components/FirecrawlLogo.tsx
rm -rf blueprint-builder-foundation/components/shared/firecrawl-icon/

# Remove Open Lovable package (not needed)
rm -rf blueprint-builder-foundation/packages/create-open-lovable/
```

### UPDATE - Main Landing Page
**File:** `blueprint-builder-foundation/app/page.tsx`

**FIND:**
```tsx
<Link
  className="bg-black-alpha-4 hover:bg-black-alpha-6 rounded-6 px-8 lg:px-6 text-label-large h-30 lg:h-24 block mt-8 mx-auto w-max gap-4 transition-all"
  href="#"
  onClick={(e) => e.preventDefault()}
>
  Powered by Firecrawl.
</Link>
```

**REPLACE WITH:**
```tsx
<div className="inline-flex items-center gap-2 px-4 py-2 rounded-md glass neon-border mt-8">
  <div className="w-1.5 h-1.5 rounded-full bg-spark-blue shimmer" />
  <span className="text-xs font-mono text-spark-blue uppercase tracking-wider">
    Powered by Forge Framework
  </span>
</div>
```

**FIND:**
```tsx
<a
  className="contents"
  href="https://github.com/mendableai/open-lovable"
  target="_blank"
>
  <ButtonUI variant="tertiary">
    <GithubIcon />
    Use this Template
  </ButtonUI>
</a>
```

**REPLACE WITH:**
```tsx
<a
  className="contents"
  href="https://github.com/prompted-llc/3day-ai-agency"
  target="_blank"
>
  <ButtonUI variant="tertiary">
    <Terminal className="w-5 h-5" />
    View on GitHub
  </ButtonUI>
</a>
```

### UPDATE - Hero Title
**File:** `blueprint-builder-foundation/components/app/(home)/sections/hero/Title/Title.tsx`

**FIND:**
```tsx
Open Lovable
Re-imagine any website, in seconds.
```

**REPLACE WITH:**
```tsx
BLUEPRINT BUILDER
30-second AI receptionist configuration generator
```

### UPDATE - Brand Kit / Logo
**File:** `blueprint-builder-foundation/components/shared/header/BrandKit/BrandKit.tsx`

**STRIP FIRECRAWL LOGO, REPLACE WITH:**
```tsx
import { Sparkles } from 'lucide-react'

export default function HeaderBrandKit() {
  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 bg-gradient-to-br from-spark-blue to-spark-purple rounded-md flex items-center justify-center">
        <Sparkles className="w-5 h-5 text-white" />
      </div>
      <div>
        <div className="font-mono text-sm font-semibold tracking-tight">3-DAY AI AGENCY</div>
        <div className="text-xs text-slate-400">Blueprint Builder</div>
      </div>
    </div>
  )
}
```

### UPDATE - API Routes (Critical!)
All API routes that call Firecrawl MUST be replaced with calls to OUR Python Blueprint Builder backend.

**File:** `blueprint-builder-foundation/app/api/scrape-url-enhanced/route.ts`

**REPLACE ENTIRE FILE WITH:**
```typescript
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json()
    
    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 })
    }

    // Call OUR Python Blueprint Builder backend
    const response = await fetch(`${process.env.BACKEND_URL}/api/admin/analyze?url=${encodeURIComponent(url)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      }
    })

    if (!response.ok) {
      throw new Error('Blueprint analysis failed')
    }

    const data = await response.json()
    
    return NextResponse.json({
      success: true,
      task_id: data.task_id,
      session_id: data.session_id
    })
  } catch (error: any) {
    console.error('Blueprint Builder error:', error)
    return NextResponse.json(
      { error: error.message || 'Analysis failed' },
      { status: 500 }
    )
  }
}
```

**File:** `blueprint-builder-foundation/app/api/scrape-website/route.ts`

**REPLACE WITH SIMILAR LOGIC** - Route to Python Blueprint Builder instead of Firecrawl.

### UPDATE - README.md
**File:** `blueprint-builder-foundation/README.md`

**REPLACE ENTIRE CONTENT:**
```markdown
# 3-Day AI Agency - Blueprint Builder

30-second AI receptionist configuration generator for home services businesses.

## Overview

This is the frontend UI for the Blueprint Builder - a core component of the 3-Day AI Agency platform. It provides:

- Website URL input and validation
- Real-time analysis progress tracking
- AI-powered service extraction
- Emergency protocol detection
- GHL/Assistable configuration generation

## Architecture

- **Frontend**: Next.js 15 + React 19 + TypeScript
- **Styling**: Tailwind CSS with sci-fi ops console aesthetic
- **Backend**: Python Blueprint Builder (30-second analysis engine)
- **AI Router**: Requesty.ai with intelligent model selection

## Setup

1. Install dependencies:
```bash
pnpm install
```

2. Configure environment:
```bash
cp .env.example .env.local
```

Add:
```env
BACKEND_URL=http://localhost:8080  # Python backend
REQUESTY_API_KEY=your_requesty_key
```

3. Run development server:
```bash
pnpm dev
```

## Integration

This UI connects to the Python Blueprint Builder backend at `/api/admin/analyze` and receives:

- Business type classification
- Service extraction
- Pricing analysis
- Emergency keyword detection  
- AI conversation flows (5-10)
- GHL workflows (5-10)

## Design System

**Sci-Fi Ops Console Aesthetic:**
- Void black background (`#0A0A0F`)
- Electric cyan accents (`#00D9FF`)
- AI purple highlights (`#8B5CF6`)
- VIP gold status (`#FFB800`)
- Monospace typography (JetBrains Mono)
- Glassmorphic panels with neon borders

## License

Proprietary - Prompted LLC © 2025
```

---

## Color System Replacement

### FIND & REPLACE ALL:

**Old (Firecrawl/Lovable colors):**
```css
/* Orange/heat theme */
bg-orange-500
text-orange-900
border-orange-500
```

**New (Forge Framework ops console):**
```css
/* Electric cyan theme */
bg-spark-blue
text-spark-blue
border-spark-blue

/* Alt: AI purple */
bg-spark-purple
text-spark-purple
border-spark-purple
```

### CSS Variables Update
**File:** `blueprint-builder-foundation/styles/*.css`

**ADD TO ALL STYLESHEETS:**
```css
:root {
  /* Forge Framework Palette */
  --spark-blue: #00D9FF;
  --spark-purple: #8B5CF6;
  --spark-gold: #FFB800;
  --void-black: #0A0A0F;
  --slate-900: #1A1B26;
  --slate-700: #2D2E3D;
  --slate-400: #8B8D98;
  --success: #00FF88;
  --error: #FF3B30;
}
```

---

## Typography Replacement

**FIND:** Any soft, rounded, "lovable" fonts
**REPLACE WITH:** Monospace, terminal-style fonts

```css
/* Add to globals */
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap');

body {
  font-family: 'Geist', 'Inter', -apple-system, system-ui, sans-serif;
}

.font-mono {
  font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
}
```

---

## Component Style Updates

### Glassmorphic Panels
**FIND:** `bg-white` panels with soft shadows
**REPLACE WITH:**
```tsx
className="glass p-8 rounded-md border border-spark-blue/10"
```

### Buttons
**FIND:** Orange/rounded buttons
**REPLACE WITH:**
```tsx
// Primary CTA
className="px-8 py-4 bg-spark-blue text-void-black rounded-md font-mono font-semibold text-sm uppercase tracking-wider hover:bg-spark-purple transition-colors duration-300"

// Secondary
className="px-6 py-3 glass rounded-md text-sm font-mono text-slate-400 hover:text-white hover:border-spark-blue/30 transition-all"
```

### Status Indicators
**ADD:**
```tsx
<div className="flex items-center gap-2">
  <div className="w-2 h-2 rounded-full bg-success status-online" />
  <span className="text-xs font-mono text-slate-400">SYSTEM ONLINE</span>
</div>
```

---

## Environment Variables Update

**File:** `blueprint-builder-foundation/.env.example`

**STRIP:**
```env
FIRECRAWL_API_KEY=your_firecrawl_api_key
```

**ADD:**
```env
# Backend Integration
BACKEND_URL=http://localhost:8080
REQUESTY_API_KEY=your_requesty_api_key

# AI Provider Configuration
DEFAULT_MODEL=openai/gpt-4o-2024-11-20
TASK_MODEL_ANALYSIS=anthropic/claude-sonnet-4-5
TASK_MODEL_FAST=google/gemini-2.5-flash
```

---

## Testing Checklist

After rebranding, test:

- [ ] No "Firecrawl" text anywhere in UI
- [ ] No "Lovable" text anywhere in UI  
- [ ] All colors match sci-fi ops console palette
- [ ] Logo shows Sparkles icon with gradient
- [ ] Typography uses monospace where appropriate
- [ ] API calls route to Python backend (not Firecrawl)
- [ ] "Powered by Forge Framework" appears on landing
- [ ] GitHub link points to our repo
- [ ] All buttons have neon/terminal aesthetic
- [ ] Status indicators use green glow effect

---

## Execution Script

```bash
#!/bin/bash
# Run this from crm-blueprint-main/

echo "🔥 REBRANDING BLUEPRINT BUILDER FOUNDATION..."

# 1. Delete branding components
rm -rf blueprint-builder-foundation/components/Firecrawl*.tsx
rm -rf blueprint-builder-foundation/components/shared/firecrawl-icon/
rm -rf blueprint-builder-foundation/packages/create-open-lovable/

# 2. Update README
cat > blueprint-builder-foundation/README.md << 'EOF'
[PASTE NEW README FROM ABOVE]
EOF

# 3. Find and replace text strings
find blueprint-builder-foundation/ -type f \( -name "*.tsx" -o -name "*.ts" -o -name "*.css" \) -exec sed -i '' 's/Firecrawl/Forge Framework/g' {} +
find blueprint-builder-foundation/ -type f \( -name "*.tsx" -o -name "*.ts" -o -name "*.css" \) -exec sed -i '' 's/Lovable/3-Day AI Agency/g' {} +
find blueprint-builder-foundation/ -type f \( -name "*.tsx" -o -name "*.ts" -o -name "*.css" \) -exec sed -i '' 's/lovable/blueprint-builder/g' {} +

# 4. Update color variables
find blueprint-builder-foundation/styles/ -name "*.css" -exec sed -i '' 's/--color-orange-500/#00D9FF/g' {} +

echo "✅ REBRANDING COMPLETE!"
echo "Next steps:"
echo "1. Review changes manually"
echo "2. Update API routes to call Python backend"
echo "3. Test all UI components"
echo "4. Run: cd blueprint-builder-foundation && pnpm dev"
```

---

## Final Architecture

```
User → Next.js UI (Blueprint Builder Foundation - Rebranded)
       ↓
       Frontend calls /api/admin/analyze
       ↓  
       Python FastAPI Backend (existing)
       ↓
       Blueprint Builder Engine (30-second analysis)
       ↓
       Requesty AI Router (with model selection)
       ↓
       Selected LLM (Claude Sonnet 4.5 for analysis)
```

**Key Principle:** The Next.js app becomes a **beautiful terminal-style UI shell** for our existing Python Blueprint Builder backend. All AI calls go through Requesty, all branding is Forge Framework, all aesthetic is sci-fi ops console.

**Status:** Ready for autonomous execution. The old elementary dullness will be engulfed by evolved Forge Framework design! 🔥
