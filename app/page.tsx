'use client'

import { useState, useCallback } from 'react'
import { INDUSTRIES, scoreLead, scoreLabel } from './lib/industries'
import type { LeadRecord } from './lib/ghl'

const BRAVE_KEY = process.env.NEXT_PUBLIC_BRAVE_API_KEY || 'BSAedMP9RsD2zGozNA_9u28H_bvsdQCyNYBoS2JHGmk'

async function searchLeads(industry: string, city: string, state: string, radius: number): Promise<LeadRecord[]> {
  const ind = INDUSTRIES.find(i => i.value === industry)
  if (!ind) return []

  const queries = [
    `${ind.keywords[0]} ${city} ${state}`,
    `${ind.keywords[0]} near ${city}, ${state}`,
  ]

  const leads: LeadRecord[] = []
  const seen = new Set<string>()

  for (const query of queries) {
    if (leads.length >= 15) break
    try {
      const res = await fetch(
        `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}&count=10`,
        { headers: { 'Accept': 'application/json', 'X-Subscription-Token': BRAVE_KEY } }
      )
      if (!res.ok) continue
      const data = await res.json()
      const results: any[] = data.results || []

      for (const r of results) {
        const url: string = r.url || ''
        const title: string = r.title || ''
        const desc: string = r.description || ''

        // Skip non-business results
        if (!url || url.includes('yelp.com') || url.includes('tripadvisor.com') ||
            url.includes('zola.com') || url.includes('weddingwire.com') ||
            url.includes('theknot.com') || url.includes('google.com/maps') ||
            url.includes('facebook.com') || url.includes('instagram.com') ||
            url.includes('pinterest.com') || url.includes('linkedin.com') ||
            url.includes('youtube.com') || url.includes('reddit.com') ||
            url.includes('github.com') || url.includes('amazon.com') ||
            url.includes('youtube.com') || url.includes('policies') ||
            url.includes('support.')) continue

        // Extract business name from title
        let name = title.replace(/\s*[-|–].*$/, '').replace(/\s*\|.*$/, '').trim()
        if (!name || name.length < 3) continue
        if (seen.has(name.toLowerCase())) continue
        seen.add(name.toLowerCase())

        // Extract phone from description
        const phoneMatch = desc.match(/\+?1?\s*\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/)
        const phone = phoneMatch ? phoneMatch[0] : ''

        // Extract address
        const addrMatch = desc.match(/\d+\s+[\w\s]+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Court|Ct)[,.]?\s*[\w\s]+,?\s*[A-Z]{2}\s*\d{5}/i)
        const address = addrMatch ? addrMatch[0] : ''

        // Try to find website
        const website = url.startsWith('http') ? url : ''

        const score = scoreLead(name, website, phone, address)
        const label = scoreLabel(score)

        leads.push({
          name,
          email: '',
          phone,
          website,
          address,
          score,
          scoreLabel: label,
        })

        if (leads.length >= 15) break
      }
    } catch (e) {
      console.error('Search error:', e)
    }
  }

  return leads
}

async function addToGHL(lead: LeadRecord): Promise<string | null> {
  try {
    const res = await fetch('/api/ghl/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lead),
    })
    if (!res.ok) return null
    const data = await res.json()
    return data.id || null
  } catch {
    return null
  }
}

export default function Home() {
  const [industry, setIndustry] = useState('wedding-planner')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [radius, setRadius] = useState(25)
  const [results, setResults] = useState<LeadRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [addingAll, setAddingAll] = useState(false)

  const handleSearch = useCallback(async () => {
    if (!city.trim() || !state.trim()) return
    setLoading(true)
    setResults([])
    setSearched(true)

    const leads = await searchLeads(industry, city.trim(), state.trim().toUpperCase(), radius)
    setResults(leads)
    setLoading(false)
  }, [industry, city, state, radius])

  const handleAdd = useCallback(async (idx: number) => {
    const lead = results[idx]
    if (!lead || lead.added || lead.ghlId) return
    setResults(prev => prev.map((l, i) => i === idx ? { ...l, adding: true } : l))
    const id = await addToGHL(lead)
    setResults(prev => prev.map((l, i) =>
      i === idx ? { ...l, ghlId: id || undefined, added: !!id, adding: false } : l
    ))
  }, [results])

  const handleAddAllHot = useCallback(async () => {
    const hotLeads = results.filter(l => l.scoreLabel === 'hot' && !l.added && !l.ghlId)
    if (hotLeads.length === 0) return
    setAddingAll(true)
    const newResults = [...results]
    for (let i = 0; i < newResults.length; i++) {
      if (newResults[i].scoreLabel === 'hot' && !newResults[i].added && !newResults[i].ghlId) {
        newResults[i] = { ...newResults[i], adding: true }
        setResults([...newResults])
        const id = await addToGHL(newResults[i])
        newResults[i] = { ...newResults[i], ghlId: id || undefined, added: !!id, adding: false }
        setResults([...newResults])
        await new Promise(r => setTimeout(r, 500))
      }
    }
    setAddingAll(false)
  }, [results])

  const handleReset = useCallback(() => {
    setResults([])
    setSearched(false)
    setCity('')
    setState('')
  }, [])

  const hotCount = results.filter(l => l.scoreLabel === 'hot').length
  const warmCount = results.filter(l => l.scoreLabel === 'warm').length
  const coldCount = results.filter(l => l.scoreLabel === 'cold').length
  const addedCount = results.filter(l => l.added).length
  const hotNotAdded = hotCount - results.filter(l => l.scoreLabel === 'hot' && l.added).length

  return (
    <>
      {/* Header */}
      <header className="header">
        <div className="header-logo">
          <div className="logo-badge">🤖</div>
          <div>
            <div className="logo-name">KAI</div>
            <div className="logo-sub">Kinvero Agent</div>
          </div>
        </div>
        <div className="header-status">
          <div className="status-dot" />
          Live — GHL Connected
        </div>
      </header>

      <main className="container">
        {/* Search card */}
        <div className="search-card">
          <div className="search-title">Find your next clients</div>
          <div className="search-sub">Search any industry, any city — scored and ready for GHL</div>

          <div className="search-grid">
            <select value={industry} onChange={e => setIndustry(e.target.value)}>
              {INDUSTRIES.map(ind => (
                <option key={ind.value} value={ind.value}>{ind.label}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="City (e.g. Miami)"
              value={city}
              onChange={e => setCity(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
            />
            <input
              type="text"
              placeholder="State (FL)"
              value={state}
              maxLength={2}
              onChange={e => setState(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
            />
            <button className="search-btn" onClick={handleSearch} disabled={loading || !city.trim() || !state.trim()}>
              {loading ? '...' : 'Find'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <label style={{ fontSize: 13, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 8 }}>
              Radius:
              <select
                value={radius}
                onChange={e => setRadius(Number(e.target.value))}
                style={{ background: 'var(--surface)', border: '1.5px solid var(--border)', borderRadius: 10, color: 'var(--text)', padding: '6px 10px', fontSize: 13, fontFamily: 'Nunito, sans-serif', fontWeight: 700 }}
              >
                {[10, 15, 25, 30, 50, 75, 100].map(r => (
                  <option key={r} value={r}>{r} mi</option>
                ))}
              </select>
            </label>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginLeft: 8 }}>
              {INDUSTRIES.find(i => i.value === industry)?.keywords[0]}
            </div>
            {searched && (
              <button className="search-btn reset-btn" onClick={handleReset} style={{ marginLeft: 'auto', padding: '8px 16px', fontSize: 13 }}>
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Stats bar */}
        {searched && (
          <div className="stats-bar">
            <div className="stat-card">
              <div className="stat-value total">{results.length}</div>
              <div className="stat-label">Found</div>
            </div>
            <div className="stat-card">
              <div className="stat-value hot">{hotCount}</div>
              <div className="stat-label">Hot Leads</div>
            </div>
            <div className="stat-card">
              <div className="stat-value warm">{warmCount}</div>
              <div className="stat-label">Warm</div>
            </div>
            <div className="stat-card">
              <div className="stat-value cold">{coldCount}</div>
              <div className="stat-label">Cold</div>
            </div>
            <div className="stat-card">
              <div className="stat-value" style={{ color: 'var(--success)' }}>{addedCount}</div>
              <div className="stat-label">In GHL</div>
            </div>
          </div>
        )}

        {/* Results table */}
        {searched && (
          <div className="results-card">
            <div className="results-header">
              <div className="results-title">Leads{results.length > 0 ? ` — ${results.length} found` : ''}</div>
              {hotNotAdded > 0 && (
                <button
                  className="add-all-btn"
                  onClick={handleAddAllHot}
                  disabled={addingAll}
                >
                  {addingAll ? 'Adding...' : `Add ${hotNotAdded} hot to GHL`}
                </button>
              )}
            </div>

            <table className="table">
              <thead>
                <tr>
                  <th>Business</th>
                  <th>Website</th>
                  <th>Contact</th>
                  <th>Score</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr className="loading-row">
                    <td colSpan={5}>
                      🔍 Searching for {INDUSTRIES.find(i => i.value === industry)?.label.toLowerCase()} in {city}, {state}...
                    </td>
                  </tr>
                ) : results.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <div className="empty-state">
                        <div className="empty-icon">🔍</div>
                        <p>No results found. Try a different city or industry.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  results.map((lead, idx) => (
                    <tr key={idx}>
                      <td className="td-name">
                        {lead.name}
                        {lead.address && (
                          <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{lead.address}</div>
                        )}
                      </td>
                      <td className="td-site">
                        {lead.website ? (
                          <a href={lead.website} target="_blank" rel="noopener noreferrer">
                            {new URL(lead.website).hostname.replace('www.', '')}
                          </a>
                        ) : (
                          <span className="no-site">No website</span>
                        )}
                      </td>
                      <td style={{ fontSize: 13, color: lead.phone ? 'var(--text)' : 'var(--muted)', fontStyle: lead.phone ? 'normal' : 'italic' }}>
                        {lead.phone || '—'}
                      </td>
                      <td>
                        <span className={`score-badge ${lead.scoreLabel}`}>
                          {lead.scoreLabel === 'hot' && '🔥'}
                          {lead.scoreLabel === 'warm' && '🌡️'}
                          {lead.scoreLabel === 'cold' && '❄️'}
                          {lead.score}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          className={`add-btn${lead.added ? ' added' : ''}`}
                          onClick={() => handleAdd(idx)}
                          disabled={lead.added || (lead as any).adding}
                        >
                          {(lead as any).adding ? '...' : lead.added ? '✓ Added' : 'Add to GHL'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>

      <footer className="footer">
        KAI Lead Engine — Built by Kinvero · Powered by Brave Search + GHL API
      </footer>
    </>
  )
}
