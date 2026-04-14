# Kinvero Agent — SPEC.md

## What Is This?

An AI employee for Kinvero that researches prospects, drafts outreach, generates content, and manages client pipelines — fully autonomously. Named **Kinvero Agent** or **KAI**.

Built on Vercel's open-agents framework. Skills are installable packages. The agent runs in the cloud, talks to skills, skills talk to our APIs.

## Architecture

```
User → KAI (Vercel cloud)
           ↓
    ┌──────┴──────┐
    │   Skills    │
    │             │
 GHL Lead Engine  Tweet Intellect
 Notion CRM      PebbLearn Pipeline
 Postiz Poster   TrustMRR Scanner
    │             │
    └──────┬──────┘
           ↓
    Sandbox (Vercel cloud runtime)
```

**Key principle (from Vercel):** Agent ≠ Sandbox. Agent handles the reasoning. Sandbox handles the execution. Skills handle the domain logic.

## Who Is This For?

- **Kinvero** — autonomous sales rep that prospects,Qualifies, and follow-up leads 24/7
- **PebbLearn** — content engine that generates, schedules, and publishes to TikTok/IG/Pinterest on autopilot
- **BrandonW** — authority builder that harvests tweets and publishes to LinkedIn/Twitter
- **CashClaw** — freelance agent that hunts for gigs and responds to buyers autonomously

---

## Skills (Installable Packages)

Each skill is a markdown file with frontmatter. The agent loads and executes them.

### 1. `ghl-lead-engine` — GHL CRM Integration
**What it does:** Adds leads to GHL, tags them, scores them, triggers workflows.
**File:** `skills/ghl-lead-engine.md`
**Tools it calls:** GHL REST API (Kinvero account: `pit-681ee0a5-94eb-447b-8acf-2413b9d09fe7`)
**Actions:**
- `addlead <name> <phone> <email> <notes>` — add to GHL with kinvero-leads tag + current month
- `score <email>` — pull GHL contact, score based on tags + activity
- `workflow <workflow_id>` — trigger a GHL workflow for a contact
- `list-recent` — show last 10 leads added

### 2. `tweet-intellect` — Tweet Intelligence
**What it does:** Analyzes competitor tweets for lead gen + content inspo + market signals.
**File:** `skills/tweet-intellect.md`
**Actions:**
- `analyze https://x.com/user/status/xxxxx` — extract: topic, hook, CTA, audience, conversion signals
- `harvest <handle>` — pull recent tweets, score by engagement, flag patterns
- `lead-signal <tweet>` — flag if tweet signals the user might buy (hiring, launching, complaining about tools)

### 3. `notion-crm` — Notion as CRM
**What it does:** Logs leads, deals, and activity to Notion. Our shared truth for pipeline visibility.
**File:** `skills/notion-crm.md`
**Database:** Kinvero Pipeline (Kinvero workspace)
**Actions:**
- `log-lead <name> <source> <notes>` — create Notion page in pipeline DB
- `update-deal <name> <stage> <amount>` — move deal through pipeline
- `show-pipeline` — list all open deals and stages

### 4. `pebblearn-pipeline` — PebbLearn Content Engine
**What it does:** Generates 5-slide educational concepts and schedules them to Postiz.
**File:** `skills/pebblearn-pipeline.md`
**Actions:**
- `generate-slides <topic>` — generate 5-slide concept, create AI backgrounds, composite slides
- `schedule <topic-slug> <platform>` — post to TikTok/IG/Pinterest via Postiz API
- `status` — show pending posts, last post time, scheduled queue

### 5. `postiz-poster` — Social Media Scheduler
**What it does:** Bridges KAI to Postiz API for posting and scheduling.
**File:** `skills/postiz-poster.md`
**Actions:**
- `post <image_path> <caption> <platform>` — post now
- `schedule <image_path> <caption> <platform> <datetime>` — schedule for later
- `upload-media <file_path>` — upload to Postiz media library first
- `connect-account <platform>` — connect a social account to Postiz

### 6. `trustmrr-scanner` — MRR Opportunity Scanner
**What it does:** Scans TrustMRR daily for $6K+ MRR businesses. Flags acquisition targets and revenue intelligence.
**File:** `skills/trustmrr-scanner.md`
**Actions:**
- `scan [niche]` — pull top MRR businesses, filter by niche
- `watch <business_name>` — add to watch list, alert if MRR changes
- `report` — daily digest of MRR movements, new unicorns, interesting pivots

### 7. `brandw-pipeline` — BrandonW Authority Builder
**What it does:** Harvests tweets, repurposes into LinkedIn posts, schedules via Postiz.
**File:** `skills/brandw-pipeline.md`
**Actions:**
- `harvest <handle>` — pull viral tweets from a handle
- `repurpose <tweet_url>` — convert tweet to LinkedIn post format
- `publish <post_content>` — post to LinkedIn via Postiz

---

## Agent Behaviors

### On Startup
1. Load all skills from `skills/` directory
2. Check GHL for new leads added since last session
3. Check Postiz for failed posts that need retry
4. Report any alerts (failed posts, new high-MRR opportunities)

### On Lead Input (`@KAI find me insurance agents in FL`)
1. Run `ghl-lead-engine.search` — scrape Google Maps for lead list
2. Run `ghl-lead-engine.score` on each lead
3. Run `notion-crm.log-lead` on qualified leads
4. Respond: "Found 12 leads. 3 qualified (high intent). Added to GHL and Notion."

### On Content Request (`@KAI generate slides for why fractions are hard`)
1. Run `pebblearn-pipeline.generate-slides` — qwen3:8b generates concept, MiniMax backgrounds, Puppeteer composites
2. Run `pebblearn-pipeline.status` — confirm slides saved
3. Respond with slide preview path

### On Scheduling (`@KAI schedule the fraction slides for Friday 3pm`)
1. Run `postiz-poster.upload-media` for each of 5 slides
2. Run `postiz-poster.schedule` for each platform (TikTok, IG, Pinterest)
3. Respond: "5 slides scheduled across 3 platforms for Friday Apr 17 at 3 PM EST"

### On DM / Message
1. Route to correct topic in Telegram (done via OpenClaw, not KAI)
2. KAI handles text requests, responds with skill output

---

## Deployment

**Vercel — `vercel-labs/open-agents`**
- Framework: Next.js 16 + Vercel AI SDK + Turborepo monorepo
- Runtime: Bun
- Database: Neon (branching per preview deploy)
- Auth: GitHub OAuth App (per-user sessions)

**Postiz — self-hosted on Mac mini**
- Docker + Postgres + Redis
- Connects to Postiz API (already have key: `fd102214...`)
- Reverse proxy: Traefik or ngrok for external access
- No cloud Postiz subscription = no per-post cost

**OpenClaw — continues as orchestration layer**
- Telegram routing (topic system already working)
- Cron jobs for daily scans
- KAI handles complex reasoning tasks; OpenClaw handles scheduling/triggers

---

## Setup Phases

### Phase 1 — Foundation (today)
- [ ] Fork/clone open-agents to a new repo `kinvero-agent`
- [ ] Deploy to Vercel (free tier)
- [ ] Write 3 core skills: ghl-lead-engine, tweet-intellect, notion-crm
- [ ] Test: `@KAI find me wedding planners in Miami`
- [ ] Self-host Postiz on Mac mini (Docker)

### Phase 2 — Content Engine (this week)
- [ ] Write pebblearn-pipeline skill
- [ ] Write postiz-poster skill
- [ ] Connect Postiz accounts (TikTok, IG, Pinterest)
- [ ] End-to-end test: generate → composite → upload → schedule

### Phase 3 — Autonomous Revenue (next week)
- [ ] Write trustmrr-scanner skill
- [ ] Write brandw-pipeline skill
- [ ] Cron trigger: daily MRR scan → Notion digest → alert
- [ ] CashClaw integration: post gigs to Moltlaunch via API

---

## Skills File Format

Each skill is a markdown file:

```markdown
---
name: ghl-lead-engine
description: Manage GHL leads, tags, and workflows
trigger: /ghl or "add lead" or "find leads"
---

# GHL Lead Engine

## Actions
...

## API Details
Base URL: https://services.leadconnectorhq.com
Auth: Bearer {GHL_KINVERO_API_KEY}
```

The skill tool reads the file, substitutes args, and executes the instructions (shell scripts, API calls via curl, etc).

---

## Why This Beats CashClaw

CashClaw: task payments + token trading fees. Limited to ETH ecosystem.
Kinvero Agent: works for ANY client — GHL leads, content scheduling, market intel. Can bill per task, per month, or as a retainer. Fully self-hosted = no per-post costs.

---

## Revenue Model

- **Kinvero retainers** — $500/mo per client, agent handles prospect pipeline
- **Content subscriptions** — $99/mo for PebbLearn automatic posting
- **Skill packs** — sell the GHL Lead Engine as a standalone product ($47 one-time)
- **License KAI** — white-label to other agencies for $297/mo

---

_Last updated: 2026-04-14_
