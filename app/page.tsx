'use client'

import { useState, useCallback } from 'react'
import { INDUSTRIES } from './lib/industries'
import type { SearchResult } from './lib/search'

function scoreLead(result: Partial<SearchResult>): { score: number; label: 'hot' | 'warm' | 'cold' } {
  let score = 50
  if (!result.website) score -= 30
  else score += 10
  if (!result.phone) score += 5
  if (!result.address) score -= 10
  score = Math.max(0, Math.min(100, score))
  if (score >= 60) return { score, label: 'hot' }
  if (score >= 35) return { score, label: 'warm' }
  return { score, label: 'cold' }
}

export default function Home() {
  const [industry, setIndustry] = useState('wedding-planner')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [radius, setRadius] = useState(25)
  const [results, setResults] = useState<SearchResult[]>([])
  const [ghlIds, setGhlIds] = useState<Record<number, string>>({})
  const [addedSet, setAddedSet] = useState<Set<number>>(new Set())
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [addingAll, setAddingAll] = useState(false)
  const [scores, setScores] = useState<Record<number, { score: number; label: string }>>({})

  const handleSearch = useCallback(async () => {
    if (!city.trim() || !state.trim()) return
    setLoading(true)
    setResults([])
    setSearched(true)
    setScores({})
    setGhlIds({})
    setAddedSet(new Set())

    const ind = INDUSTRIES.find(i => i.value === industry)
    const query = `${ind?.keywords[0] || industry} ${city.trim()} ${state.trim().toUpperCase()}`

    const res = await fetch('/api/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    })
    const json = await res.json()
    const raw: SearchResult[] = json.leads || []

    const scored: Record<number, { score: number; label: string }> = {}
    const deduped = raw.filter((r, i, arr) => arr.findIndex(x => x.name === r.name) === i).slice(0, 15)
    deduped.forEach((r, i) => {
      const s = scoreLead(r)
      scored[i] = { score: s.score, label: s.label }
    })

    setScores(scored)
    setResults(deduped)
    setLoading(false)
  }, [industry, city, state])

  const handleAdd = useCallback(async (idx: number) => {
    const lead = results[idx]
    if (!lead || addedSet.has(idx) || ghlIds[idx]) return

    try {
      const res = await fetch('/api/ghl/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: lead.name, phone: lead.phone, website: lead.website, address: lead.address }),
      })
      const data = await res.json()
      if (data.id) {
        setGhlIds(prev => ({ ...prev, [idx]: data.id }))
        setAddedSet(prev => new Set([...prev, idx]))
      }
    } catch (e) {
      console.error(e)
    }
  }, [results, addedSet, ghlIds])

  const handleAddAllHot = useCallback(async () => {
    setAddingAll(true)
    for (let i = 0; i < results.length; i++) {
      const sc = scores[i]
      if (sc?.label === 'hot' && !addedSet.has(i) && !ghlIds[i]) {
        await handleAdd(i)
        await new Promise(r => setTimeout(r, 600))
      }
    }
    setAddingAll(false)
  }, [results, scores, addedSet, ghlIds, handleAdd])

  const handleReset = useCallback(() => {
    setResults([])
    setSearched(false)
    setCity('')
    setState('')
    setScores({})
    setGhlIds({})
    setAddedSet(new Set())
  }, [])

  const hotCount = Object.values(scores).filter(s => s.label === 'hot').length
  const warmCount = Object.values(scores).filter(s => s.label === 'warm').length
  const coldCount = Object.values(scores).filter(s => s.label === 'cold').length
  const addedCount = Object.keys(ghlIds).length
  const hotNotAdded = Object.entries(scores).filter(([i, s]) => s.label === 'hot' && !ghlIds[parseInt(i)]).length

  return (
    <>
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

        {searched && (
          <div className="results-card">
            <div className="results-header">
              <div className="results-title">Leads{results.length > 0 ? ` — ${results.length} found` : ''}</div>
              {hotNotAdded > 0 && (
                <button className="add-all-btn" onClick={handleAddAllHot} disabled={addingAll}>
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
                    <td colSpan={5}>🔍 Searching...</td>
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
                  results.map((lead, idx) => {
                    const sc = scores[idx] || { score: 0, label: 'cold' }
                    const isAdded = addedSet.has(idx) || !!ghlIds[idx]
                    return (
                      <tr key={idx}>
                        <td className="td-name">
                          {lead.name}
                          {lead.address && <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{lead.address}</div>}
                        </td>
                        <td className="td-site">
                          {lead.website ? (
                            <a href={lead.website} target="_blank" rel="noopener noreferrer">
                              {(() => { try { return new URL(lead.website).hostname.replace('www.', '') } catch { return lead.website } })()}
                            </a>
                          ) : <span className="no-site">No website</span>}
                        </td>
                        <td style={{ fontSize: 13, color: lead.phone ? 'var(--text)' : 'var(--muted)', fontStyle: lead.phone ? 'normal' : 'italic' }}>
                          {lead.phone ? `(${lead.phone.slice(0,3)}) ${lead.phone.slice(3,6)}-${lead.phone.slice(6)}` : '—'}
                        </td>
                        <td>
                          <span className={`score-badge ${sc.label}`}>
                            {sc.label === 'hot' ? '🔥' : sc.label === 'warm' ? '🌡️' : '❄️'}{sc.score}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button className={`add-btn${isAdded ? ' added' : ''}`} onClick={() => handleAdd(idx)} disabled={isAdded}>
                            {isAdded ? '✓ Added' : 'Add to GHL'}
                          </button>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>

      <footer className="footer">
        KAI Lead Engine — Built by Kinvero · Powered by SerpApi + GHL API
      </footer>
    </>
  )
}
