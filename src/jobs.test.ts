import { describe, expect, it } from 'vitest'
import { deadlineState, moveTo, needsFollowUp, stats, toCsv, type Job } from './jobs'

const base: Job = { id: '1', role: 'Intern', org: 'IOM', stage: 'applied', applied: '2026-12-01' }

describe('follow-ups', () => {
  it('nudges after a week of silence', () => {
    expect(needsFollowUp(base, '2026-12-07')).toBe(false)
    expect(needsFollowUp(base, '2026-12-08')).toBe(true)
  })
  it('resets the clock after you follow up', () => expect(needsFollowUp({ ...base, followedUp: '2026-12-15' }, '2026-12-19')).toBe(false))
  it('only nudges applications waiting for a reply', () => expect(needsFollowUp({ ...base, stage: 'interview' }, '2026-12-30')).toBe(false))
})

describe('deadlines', () => {
  const w: Job = { id: '2', role: 'Fellow', org: 'FAO', stage: 'wishlist', deadline: '2026-12-21' }
  it('flags close ones', () => expect(deadlineState(w, '2026-12-19')).toBe('soon'))
  it('flags missed ones', () => expect(deadlineState(w, '2026-12-22')).toBe('past'))
})

describe('board', () => {
  it('stamps the applied date once', () => {
    const j = moveTo({ id: '3', role: 'Dev', org: 'X', stage: 'wishlist' }, 'applied', '2026-12-19')
    expect(j.applied).toBe('2026-12-19')
    expect(moveTo(j, 'interview', '2026-12-30').applied).toBe('2026-12-19')
  })
  it('counts the response rate', () => {
    const s = stats([base, { ...base, id: 'b', stage: 'interview' }, { ...base, id: 'c', stage: 'wishlist' }])
    expect(s).toEqual({ sent: 2, interviews: 1, offers: 0, rate: 50 })
  })
  it('exports CSV with quotes escaped', () => expect(toCsv([{ ...base, notes: 'said "soon", maybe' }]).split('\n')[1]).toContain('"said ""soon"", maybe"'))
})
