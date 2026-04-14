import { NextRequest, NextResponse } from 'next/server'
import { createGHLContact } from '@/app/lib/ghl'
import type { LeadRecord } from '@/app/lib/ghl'

export const runtime = 'edge'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as LeadRecord
    if (!body.name) {
      return NextResponse.json({ error: 'name required' }, { status: 400 })
    }

    const id = await createGHLContact(body)
    if (!id) {
      return NextResponse.json({ error: 'GHL API error' }, { status: 500 })
    }

    return NextResponse.json({ id: id.id, name: body.name })
  } catch (e) {
    console.error('GHL add error:', e)
    return NextResponse.json({ error: 'server error' }, { status: 500 })
  }
}
