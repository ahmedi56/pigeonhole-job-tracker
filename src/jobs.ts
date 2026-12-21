export const STAGES = ['wishlist', 'applied', 'interview', 'offer', 'closed'] as const
export type Stage = (typeof STAGES)[number]
export const STAGE_LABEL: Record<Stage, string> = { wishlist: 'To apply', applied: 'Applied', interview: 'Interview', offer: 'Offer', closed: 'Closed' }

export type Job = {
  id: string
  role: string
  org: string
  link?: string
  stage: Stage
  deadline?: string // YYYY-MM-DD
  applied?: string // YYYY-MM-DD
  followedUp?: string
  notes?: string
}

const DAY = 86_400_000
const d = (s: string) => new Date(s + 'T00:00:00').getTime()
export const daysBetween = (a: string, b: string) => Math.round((d(b) - d(a)) / DAY)

/** An application needs a nudge if it's been 7+ days since applying (or the last follow-up) with no move. */
export function needsFollowUp(j: Job, today: string, after = 7) {
  if (j.stage !== 'applied' || !j.applied) return false
  return daysBetween(j.followedUp ?? j.applied, today) >= after
}

export function deadlineState(j: Job, today: string): 'none' | 'past' | 'soon' | 'later' {
  if (!j.deadline || j.stage !== 'wishlist') return 'none'
  const left = daysBetween(today, j.deadline)
  return left < 0 ? 'past' : left <= 3 ? 'soon' : 'later'
}

export function stats(jobs: Job[]) {
  const sent = jobs.filter((j) => j.stage !== 'wishlist')
  const heard = jobs.filter((j) => j.stage === 'interview' || j.stage === 'offer')
  return { sent: sent.length, interviews: heard.length, offers: jobs.filter((j) => j.stage === 'offer').length, rate: sent.length ? Math.round((heard.length / sent.length) * 100) : 0 }
}

/** Moving a card stamps the date it was sent the first time it leaves "To apply". */
export function moveTo(j: Job, stage: Stage, today: string): Job {
  return { ...j, stage, applied: j.applied ?? (stage !== 'wishlist' && stage !== 'closed' ? today : undefined) }
}

const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)
export function toCsv(jobs: Job[]) {
  const cols: (keyof Job)[] = ['role', 'org', 'stage', 'link', 'deadline', 'applied', 'followedUp', 'notes']
  return [cols.join(','), ...jobs.map((j) => cols.map((c) => esc(String(j[c] ?? ''))).join(','))].join('\n')
}
