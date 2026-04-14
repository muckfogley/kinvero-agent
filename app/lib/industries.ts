export interface Industry {
  value: string
  label: string
  keywords: string[]
  searchHints: string[]
}

export const INDUSTRIES: Industry[] = [
  {
    value: 'wedding-planner',
    label: 'Wedding & Events',
    keywords: ['wedding planner', 'event planner', 'wedding coordinator'],
    searchHints: ['wedding planner', 'event planner near'],
  },
  {
    value: 'real-estate',
    label: 'Real Estate',
    keywords: ['real estate agent', 'realtor', 'real estate broker'],
    searchHints: ['real estate agent', 'realtor near'],
  },
  {
    value: 'home-services',
    label: 'Home Services',
    keywords: ['HVAC company', 'plumber', 'roofing contractor', 'electrician near me'],
    searchHints: ['HVAC company', 'plumber near', 'roofing contractor'],
  },
  {
    value: 'personal-injury',
    label: 'Personal Injury Law',
    keywords: ['personal injury lawyer', 'car accident attorney', 'injury law firm'],
    searchHints: ['personal injury lawyer', 'car accident attorney near'],
  },
  {
    value: 'dentist',
    label: 'Dental Offices',
    keywords: ['dentist', 'dental office', 'family dentist', 'cosmetic dentist'],
    searchHints: ['dentist near', 'dental office near'],
  },
  {
    value: 'chiropractor',
    label: 'Chiropractors',
    keywords: ['chiropractor', 'chiropractic office', 'spine adjustment'],
    searchHints: ['chiropractor near'],
  },
  {
    value: 'gym',
    label: 'Gyms & Fitness',
    keywords: ['gym', 'fitness center', 'personal training studio'],
    searchHints: ['gym near', 'fitness center'],
  },
  {
    value: 'salon',
    label: 'Salons & Spas',
    keywords: ['hair salon', 'beauty salon', 'spa', 'barbershop'],
    searchHints: ['hair salon near', 'beauty salon near'],
  },
  {
    value: 'restaurant',
    label: 'Restaurants',
    keywords: ['restaurant', 'fine dining', 'catering company'],
    searchHints: ['restaurant near', 'catering company'],
  },
  {
    value: 'cpa',
    label: 'CPAs & Accountants',
    keywords: ['CPA', 'accountant', 'tax preparation', 'bookkeeper'],
    searchHints: ['CPA near', 'accountant near'],
  },
  {
    value: 'contractor',
    label: 'General Contractors',
    keywords: ['general contractor', 'building contractor', 'construction company'],
    searchHints: ['general contractor near', 'construction company'],
  },
  {
    value: 'shopify-store',
    label: 'Shopify Stores',
    keywords: ['shopify store', 'shopify shop', 'DTC brand'],
    searchHints: ['shopify store', 'ecommerce store'],
  },
  {
    value: 'photographer',
    label: 'Photographers',
    keywords: ['photographer', 'wedding photographer', 'portrait photographer'],
    searchHints: ['photographer near', 'wedding photographer'],
  },
  {
    value: 'dj',
    label: 'DJs & Entertainers',
    keywords: ['DJ', 'wedding DJ', 'event DJ', 'mobile DJ'],
    searchHints: ['DJ near', 'wedding DJ'],
  },
  {
    value: 'florist',
    label: 'Florists',
    keywords: ['florist', 'flower shop', 'wedding florist'],
    searchHints: ['florist near', 'flower shop'],
  },
  {
    value: 'caterer',
    label: 'Caterers',
    keywords: ['caterer', 'catering service', 'event catering'],
    searchHints: ['caterer near', 'catering service'],
  },
  {
    value: 'insurance-agent',
    label: 'Insurance Agents',
    keywords: ['insurance agent', 'insurance broker', 'life insurance agent'],
    searchHints: ['insurance agent near'],
  },
  {
    value: 'mortgage-broker',
    label: 'Mortgage Brokers',
    keywords: ['mortgage broker', 'mortgage lender', 'loan officer'],
    searchHints: ['mortgage broker near'],
  },
  {
    value: 'property-manager',
    label: 'Property Managers',
    keywords: ['property management', 'property manager', 'rental property management'],
    searchHints: ['property manager near'],
  },
  {
    value: 'coaching',
    label: 'Coaches & Consultants',
    keywords: ['business coach', 'life coach', 'executive coach'],
    searchHints: ['business coach near', 'life coach'],
  },
]

export function scoreLead(name: string, website: string, phone: string, address: string): number {
  let score = 50 // start neutral
  if (!website || website === '') score += 25
  else {
    try {
      const u = new URL(website)
      if (!u.protocol.startsWith('https')) score += 10
    } catch { score += 10 }
  }
  if (!phone || phone === '') score += 10
  if (!address || address === '') score += 5
  return Math.min(100, score)
}

export function scoreLabel(score: number): 'hot' | 'warm' | 'cold' {
  if (score >= 61) return 'hot'
  if (score >= 31) return 'warm'
  return 'cold'
}
