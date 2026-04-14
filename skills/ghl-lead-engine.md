---
name: ghl-lead-engine
description: Find, qualify, and add leads to Kinvero GHL CRM from Google Maps and web search
trigger: /ghl or "find leads" or "search maps" or "prospect" or "add lead" or "score lead"
---

# GHL Lead Engine

Finds local businesses, generates audit reports, qualifies leads, and adds them to Kinvero GHL CRM.

## Verified API Config

```
Base URL: https://services.leadconnectorhq.com
Auth: Bearer {GHL_API_KEY}
Content-Type: application/json
Version: 2021-07-28

Kinvero account:
  API Key:  pit-681ee0a5-94eb-447b-8acf-2413b9d09fe7
  Location: ww7FMCyaqBnQtEWfEsVo

Muck's account (for reading wider contact pool):
  API Key:  pit-5d029a39-8c2b-41bf-823d-eff930e44e1e
  Location: gdGQ275Ispn0NdT5fSlm
```

## Verified GHL API Endpoints

```
READ contacts:
GET https://services.leadconnectorhq.com/contacts/?locationId={locationId}&limit=10
Headers: Authorization: Bearer {GHL_API_KEY}, Version: 2021-07-28

CREATE contact:
POST https://services.leadconnectorhq.com/contacts/
Body: { locationId, firstName, lastName, phone, email, website, tags[], source }
Response: { contact: { id, firstName, lastName, phone, email } }

DELETE contact:
DELETE https://services.leadconnectorhq.com/contacts/{contactId}
```

---

## Action: `prospect`

Find local businesses by keyword + city using web search, then add to GHL.

**Usage:** `prospect <keyword> <city> [state] [radiusMiles]`

**Steps:**

1. Use web search to find businesses matching the keyword in the city:
   - Search query: `"{keyword} {city} {state}" site:google.com/maps OR "near {city}" -review -jobs`
   - Get business name, phone, website, address from search results

2. For each business found:
   - Check if website exists (no website = hot lead)
   - Check if appears to be a local business with reviews
   - Score: 0-30 cold / 31-60 warm / 61-100 hot

3. Add top 10 hot/warm leads to GHL via POST /contacts/:
   - Tag: `kinvero-leads`, `in-person`, `apr2026`
   - Source: "KAI Prospecting"
   - Website + notes in custom fields

4. Return summary: businesses found, leads added, average score

**Example:**
```
@KAI prospect wedding planners in Miami FL 25
```

**Web search prompt to use:**
```
Search: "{keyword} {city}, {state} -site:yelp.com -site:tripadvisor.com -jobs -hiring"
Then extract: business_name, phone, website, address from each result
```

---

## Action: `addlead`

Add a manually-obtained or pre-researched lead to GHL.

**Usage:** `addlead <name> <phone> <email> <website> [notes]`

**Steps:**
1. Parse contact details
2. POST to `/contacts/` with all fields
3. Tag: `kinvero-leads`, `in-person`, `apr2026`
4. Return confirmation with contact ID

**Example:**
```
@KAI addlead "Maria Santos" "305-555-1234" "maria@mariaweddings.com" "https://www.mariaweddings.com" "Referred by Rachael"
```

---

## Action: `audit`

Score a business based on its online presence (website, reviews, listings).

**Usage:** `audit <website-or-google-maps-url>`

**Steps:**
1. Fetch the website, check for: meta tags, schema markup, contact info
2. Score each category 0-100:
   - **Website** (25 pts): has site? loads fast? has CTA?
   - **SEO** (25 pts): meta title? description? schema?
   - **Reviews** (25 pts): Google Business Profile? star rating?
   - **Listings** (25 pts): Yelp, Apple Maps, Bing listed?
3. Total: 0-30 cold / 31-60 warm / 61-100 hot
4. Return report card with specific gaps

**Pitch angles by score:**
- Hot (61+): "You have X critical gaps costing you an estimated Y leads/month. We fix that."
- Warm (31-60): "You're doing well but missing A and B. We can help."
- Cold (0-30): "Your online presence is solid — the next step is [ads/automation/email]"

---

## Action: `score`

Score an existing GHL contact by their data and activity.

**Usage:** `score <email-or-name>`

**Steps:**
1. GET `/contacts/?locationId=gdGQ275Ispn0NdT5fSlm&limit=10` to find contact
2. Check: tags, custom fields, last activity, website field
3. Return: Hot / Warm / Cold + reasons

---

## Action: `workflow`

Trigger a GHL workflow for a contact.

**Usage:** `workflow <email> <workflow-name>`

**Steps:**
1. Find contact by email
2. Trigger the "cold email" workflow (ID: `cold-email-kinvero` or find via GHL UI)
3. Return: "Workflow triggered for {name}"

---

## Action: `list-recent`

Show last 10 leads added to GHL.

**Usage:** `list-recent`

---

## Lead Scoring Rubric

| Signal | Hot (61-100) | Warm (31-60) | Cold (0-30) |
|---|---|---|---|
| Website | None | Slow/old | Fast/modern |
| Google Reviews | 0-2 stars | 3 stars | 4-5 stars |
| Google Listings | Not listed | Partial | Fully listed |
| Email opt-in | None | Partial | Active |
| Tags | No tags | Some | Many |

---

## Notes

- GHL Prospecting Tool API is in Labs — no public endpoints yet (as of Apr 2026)
- Use web search as the discovery layer until GHL releases the API
- Duplicate check: query GHL by phone or website before creating
- Always tag with current month: `apr2026`, `may2026`, etc.
- Muck's account key (`pit-5d029a39...`) can read 2,297 contacts — use it to check existing leads before adding duplicates

---

_Built for Kinvero Agent (KAI) — autonomous lead gen for marketing agencies._
