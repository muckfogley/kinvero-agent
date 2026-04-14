# KAI — Kinvero Agent

> AI-powered lead prospecting. Search any industry, any city — scored and ready for GHL.

## What it does

1. **Select an industry** — 20 verticals from wedding planners to Shopify stores
2. **Search** — Brave web search finds businesses by keyword + city
3. **Score** — Hot (no website/poor online presence) / Warm / Cold
4. **Add to GHL** — One click sends the lead to GoHighLevel with tags

## Quick start

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`

## Add env vars

```bash
cp .env.example .env.local
# Fill in:
# GHL_API_KEY=your_ghl_key
# GHL_LOCATION_ID=your_location_id
# NEXT_PUBLIC_BRAVE_API_KEY=your_brave_key
```

## Tech stack

- Next.js 15 (App Router)
- TypeScript
- Brave Search API (free tier — 10 results/query)
- GHL API v2

## Industries

Wedding planners, real estate agents, home services, personal injury lawyers, dentists, gyms, salons, restaurants, CPAs, contractors, Shopify stores, photographers, DJs, florists, caterers, insurance agents, mortgage brokers, property managers, coaches + more.

## Deploy to Vercel

```
npm install -g vercel
vercel
```

Add env vars in Vercel project settings.
