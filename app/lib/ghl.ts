// GHL API client — verified working Apr 2026
const GHL_API = 'https://services.leadconnectorhq.com'
const GHL_KEY = process.env.GHL_API_KEY || 'pit-681ee0a5-94eb-447b-8acf-2413b9d09fe7'
const GHL_LOC = process.env.GHL_LOCATION_ID || 'ww7FMCyaqBnQtEWfEsVo'

export interface GHLContact {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  website?: string
  tags: string[]
  source?: string
  notes?: string
}

export interface LeadRecord {
  name: string
  email: string
  phone: string
  website: string
  address: string
  score: number
  scoreLabel: 'hot' | 'warm' | 'cold'
  ghlId?: string
  added?: boolean
  adding?: boolean
}

export async function createGHLContact(lead: any): Promise<{ id: string }> {
  if (!lead.email || !lead.email.includes('@')) {
    // Generate placeholder email from website domain
    if (lead.website) {
      try {
        const domain = new URL(lead.website).hostname.replace('www.', '').split('.')[0]
        lead.email = `contact@${domain}.com`
      } catch {
        lead.email = `hello@${lead.name.replace(/\s+/g, '').toLowerCase()}.com`
      }
    } else {
      lead.email = `hello@${lead.name.replace(/\s+/g, '').toLowerCase()}.com`
    }
  }

  const [firstName, ...rest] = lead.name.split(' ')
  const lastName = rest.join(' ') || ''

  const res = await fetch(`${GHL_API}/contacts/`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GHL_KEY}`,
      'Content-Type': 'application/json',
      'Version': '2021-07-28',
    },
    body: JSON.stringify({
      locationId: GHL_LOC,
      firstName: firstName.trim(),
      lastName,
      email: lead.email,
      phone: lead.phone || '',
      website: lead.website || '',
      tags: ['kinvero-leads', 'in-person', 'apr2026'],
      source: 'KAI Prospecting',
      notes: lead.address || `Score: ${lead.score}/100 (${lead.scoreLabel})`,
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    console.error('GHL create failed:', text.substring(0, 200))
    return { id: '' }
  }

  const data = await res.json()
  return { id: data.contact?.id }
}

export async function searchGHL(query: string): Promise<GHLContact[]> {
  const res = await fetch(`${GHL_API}/contacts/?locationId=${GHL_LOC}&limit=20`, {
    headers: {
      'Authorization': `Bearer ${GHL_KEY}`,
      'Content-Type': 'application/json',
      'Version': '2021-07-28',
    },
  })
  if (!res.ok) return []
  const data = await res.json()
  return data.contacts || []
}
