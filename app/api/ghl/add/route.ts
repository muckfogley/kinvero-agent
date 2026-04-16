import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, phone, website, address } = body

    if (!name) {
      return NextResponse.json({ error: 'name required' }, { status: 400 })
    }

    const apiKey = process.env.GHL_API_KEY || 'pit-681ee0a5-94eb-447b-8acf-2413b9d09fe7'
    const locationId = process.env.GHL_LOCATION_ID || 'ww7FMCyaqBnQtEWfEsVo'

    const [firstName, ...rest] = String(name).split(' ')
    const lastName = rest.join(' ') || ''

    // Derive email from website
    let email = 'noemail@kinvero.ai'
    if (website) {
      try {
        const domain = new URL(website).hostname.replace('www.', '').split('.')[0]
        email = `contact@${domain}.com`
      } catch {}
    } else {
      email = `lead_${Date.now()}@kinvero.ai`
    }

    const ghlRes = await fetch('https://services.leadconnectorhq.com/contacts/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Version': '2021-07-28',
      },
      body: JSON.stringify({
        locationId,
        firstName,
        lastName: lastName || undefined,
        email,
        phone: phone || undefined,
        website: website || undefined,
        tags: ['kinvero-leads', 'in-person', 'apr2026'],
        type: 'lead',
      }),
    })

    const ghlData = await ghlRes.json()

    if (!ghlRes.ok) {
      return NextResponse.json({
        error: 'GHL API error',
        status: ghlRes.status,
        ghlMessage: ghlData,
        env: { apiKeySet: !!process.env.GHL_API_KEY, locationIdSet: !!process.env.GHL_LOCATION_ID }
      }, { status: 502 })
    }

    return NextResponse.json({ id: ghlData.contact?.id, name })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'server error' }, { status: 500 })
  }
}
