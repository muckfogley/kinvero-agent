const SERPAPI_KEY = process.env.SERPAPI_API_KEY || ''

export interface SearchResult {
  name: string
  phone: string
  website: string
  address: string
  rating?: string
  reviews?: string
  snippet?: string
}

export async function searchBusinesses(query: string): Promise<SearchResult[]> {
  if (!SERPAPI_KEY) {
    console.error('SERPAPI_API_KEY not set')
    return []
  }

  try {
    const res = await fetch(
      `https://serpapi.com/search.json?q=${encodeURIComponent(query)}&location=United+States&hl=en&gl=us&api_key=${SERPAPI_KEY}`
    )
    if (!res.ok) {
      console.error('SerpApi error:', res.status)
      return []
    }
    const data = await res.json()
    const results: any[] = data.organic_results || []

    return results
      .filter((r: any) => {
        const url: string = r.link || ''
        // Filter out directories and aggregator sites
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
          'google.com/search', 'duckduckgo.com',
        ]
        return !blocked.some(b => url.includes(b)) && url.startsWith('http')
      })
      .map((r: any) => {
        const url: string = r.link || ''
        let name = r.title || ''

        // Clean business name (remove common suffixes)
        name = name
          .replace(/\s*[-|–]\s*[\w\s]+( Reviews?| Ratings?| Photos?| Directory)?$/, '')
          .replace(/\s*\|\s*.+$/, '')
          .replace(/\s*:\s*.+$/, '')
          .trim()

        // Extract phone from snippet
        const phoneMatch = (r.snippet || '').match(/\+?1?\s*\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/)
        const phone = phoneMatch ? phoneMatch[0].replace(/[^\d+]/g, '') : ''

        // Extract address from snippet
        const addrMatch = (r.snippet || '').match(/\d+\s+[\w\s]+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Court|Ct|Place|Pl)[,.]?\s*[\w\s]+,?\s*[A-Z]{2}\s*\d{5}/i)
        const address = addrMatch ? addrMatch[0].replace(/[,.]/g, '').trim() : ''

        // Extract rating
        const ratingMatch = (r.snippet || '').match(/(\d+\.?\d*)\s*(stars?|rating)/i)
        const rating = ratingMatch ? ratingMatch[1] : ''

        // Extract reviews count
        const reviewsMatch = (r.snippet || '').match(/(\d[\d,]*)\s*(reviews?)/i)
        const reviews = reviewsMatch ? reviewsMatch[1] : ''

        return {
          name,
          phone,
          website: url,
          address,
          rating,
          reviews,
          snippet: r.snippet || '',
        }
      })
      .slice(0, 20)
  } catch (e) {
    console.error('Search error:', e)
    return []
  }
}

export function scoreLead(result: SearchResult): { score: number; label: 'hot' | 'warm' | 'cold' } {
  let score = 50

  // No website = hot (they desperately need one)
  if (!result.website) {
    score -= 30
  } else {
    // Has website = better score (less urgent)
    score += 10
  }

  // No phone = slightly hotter (harder to reach = less competition?)
  if (!result.phone) score += 5

  // No address = hotter (local SEO gaps)
  if (!result.address) score -= 10

  // No reviews or low rating = hot (they're not managing their rep)
  if (!result.reviews || result.reviews === '0') score -= 15
  else if (result.rating && parseFloat(result.rating) < 3.5) score -= 10

  // Clamp
  score = Math.max(0, Math.min(100, score))

  let label: 'hot' | 'warm' | 'cold'
  if (score >= 60) label = 'hot'
  else if (score >= 35) label = 'warm'
  else label = 'cold'

  return { score, label }
}

export function scoreLabel(label: 'hot' | 'warm' | 'cold'): string {
  return label
}
