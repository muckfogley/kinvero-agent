import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge'

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json() as { query: string }

    if (!query) {
      return NextResponse.json({ error: 'query required' }, { status: 400 })
    }

    const apiKey = process.env.SERPAPI_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'SERPAPI_API_KEY not configured' }, { status: 500 })
    }

    const url = `https://serpapi.com/search.json?q=${encodeURIComponent(query)}&location=United+States&hl=en&gl=us&api_key=${apiKey}`

    const res = await fetch(url, {
      headers: { 'Accept': 'application/json' },
    })

    if (!res.ok) {
      const text = await res.text()
      return NextResponse.json({ error: `SerpApi error ${res.status}: ${text}` }, { status: 502 })
    }

    const data = await res.json()
    const results: any[] = data.organic_results || []

    const leads = results
      .filter((r: any) => {
        const url: string = r.link || ''
        const blocked = [
          'yelp.com', 'zillow.com', 'trulia.com', 'realtor.com',
          'yellowpages.com', 'whitepages.com', 'manta.com',
          'merchantcircle.com', 'yellowbook.com', 'citygrid.com',
          'judgeshop.com', 'bbb.org', 'angieslist.com',
          'facebook.com', 'instagram.com', 'linkedin.com',
          'google.com/maps', 'maps.google.com', 'bing.com/maps',
          'weddingwire.com', 'theknot.com', 'zola.com',
          'tripadvisor.com', 'booking.com', 'expedia.com',
          'craigslist.org', 'pinterest.com', 'reddit.com',
          'youtube.com', 'twitter.com', 'tiktok.com',
          'amazon.com', 'ebay.com', 'etsy.com',
          'wikipedia.org', 'wikidata.org', 'github.com',
          'shopify.com', 'squarespace.com', 'wix.com',
          'wordpress.com', 'weebly.com', 'godaddy.com',
        ]
        return !blocked.some(b => url.includes(b)) && url.startsWith('http')
      })
      .map((r: any) => {
        const url: string = r.link || ''
        let name = r.title || ''
        name = name
          .replace(/\s*[-|–]\s*[\w\s]+( Reviews?| Ratings?| Photos?| Directory)?$/, '')
          .replace(/\s*\|\s*.+$/, '')
          .replace(/\s*:\s*.+$/, '')
          .trim()

        const phoneMatch = (r.snippet || '').match(/\+?1?\s*\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/)
        const phone = phoneMatch ? phoneMatch[0].replace(/[^\d+]/g, '') : ''

        const addrMatch = (r.snippet || '').match(/\d+\s+[\w\s]+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Court|Ct|Place|Pl)[,.]?\s*[\w\s]+,?\s*[A-Z]{2}\s*\d{5}/i)
        const address = addrMatch ? addrMatch[0].replace(/[,.]/g, '').trim() : ''

        return { name, phone, website: url, address, snippet: r.snippet || '' }
      })
      .slice(0, 20)

    return NextResponse.json({ leads })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'search failed' }, { status: 500 })
  }
}
