# Kinvero Agent — Industry-Agnostic Lead Prospecting

## Current Status

Working. Live test: 3 Miami wedding planners added to GHL via API.

## Verified GHL API

```
Base: https://services.leadconnectorhq.com
Kinvero Key: pit-681ee0a5-94eb-447b-8acf-2413b9d09fe7
Location: ww7FMCyaqBnQtEWfEsVo

READ  → GET  /contacts/?locationId={locId}&limit=10
CREATE → POST /contacts/   (email required, firstName+lastName required)
DELETE → DELETE /contacts/{id}
```

## Prospecting Flow (Working)

```
Industry dropdown (20+ verticals)
       ↓
Keyword + City + Radius input
       ↓
Brave Web Search (no API key needed, 10 results/free)
       ↓
Extract: business name, website, phone, address
       ↓
Score: 0-30 cold / 31-60 warm / 61-100 hot
       ↓
Hot leads → GHL via POST /contacts/
       ↓
Results table: name, score, website, GHL link
```

## Industry Vertical Options

| Category | Examples |
|---|---|
| `wedding-planner` | Wedding planners, venues, florists, caterers, photographers |
| `real-estate` | Agents, brokerages, property managers, title companies |
| `home-services` | HVAC, plumbing, roofing, electricians, landscapers |
| `healthcare` | Dentists, chiropractors, therapists, med spas |
| `legal` | Personal injury, family law, estate planning, immigration |
| `auto` | dealerships, repair shops, body shops, tire shops |
| `restaurants` | Restaurants, bars, caterers, food trucks |
| `fitness` | Gyms, personal trainers, studios, yoga instructors |
| `beauty` | Salons, spas, barbers, lash artists, makeup artists |
| `pet-services` | Vets, groomers, kennels, pet shops |
| `education` | Tutoring centers, music schools, dance studios |
| `financial` | CPAs, bookkeepers, financial advisors, insurance agents |
| `contractors` | General contractors, subs, restoration, solar |
| `events` | Event planners, DJs, photo booths, rental companies |
| `e-commerce` | SHOPIFY stores, Etsy shops, DTC brands |
| `coaches` | Life coaches, business coaches, fitness coaches |
| `saas` | SaaS startups, tech companies, API-first companies |
| `media` | Photographers, videographers, designers, agencies |
| `nonprofit` | Churches, charities, foundations, PACs |
| `local-retail` | Boutiques, gift shops, furniture stores |

## Skill: ghl-lead-engine (Updated)

All industry verticals use the same flow. Replace `wedding-planner` with any vertical from the table above.

**Updated `prospect` action:**

```
@KAI prospect <industry> in <city> <state> [radius]

Examples:
@KAI prospect real estate agents in Atlanta GA 30
@KAI prospect personal injury lawyers in Houston TX 25
@KAI prospect gyms in Chicago IL 20
@KAI prospect Shopify stores in Los Angeles CA 50
```

**Web search queries by industry:**

```
{vertical} {city} {state} -yelp -tripadvisor -jobs -hiring
{vertical} near {city}, {state} official website
site:{vertical} {city} {state} phone
```

**Scoring by industry:**

| Signal | Weight |
|---|---|
| No website | +30 pts |
| No Google Business Profile (not in results) | +20 pts |
| Outdated website (no HTTPS, no schema) | +15 pts |
| 0-2 star reviews | +20 pts |
| 3 star reviews | +10 pts |
| Has email opt-in / newsletter | -10 pts |
| Already has marketing agency (schema shows agency tags) | -20 pts |

## Architecture Decision

Open-agents is a **coding agent**. For sales/marketing: build a lightweight custom agent on the AI SDK instead. Use the agent package from open-agents as a reference, but deploy a minimal Next.js + AI SDK app that runs our skills.

**Target stack:**
- Next.js (Vercel deploy)
- Vercel AI SDK (agent core)
- Our skills as tools
- Neon database (free tier)
- No GitHub App needed (no code access required)

## Next: Simple Prospecting UI

A single-page React component:
- Industry dropdown (20 verticals)
- City + State + Radius inputs
- "Find Leads" button
- Results table with score badges
- "Add to GHL" bulk action

This is the fastest path to a working product. Agent reasoning layer can be added on top.
