import { DndContext, PointerSensor, KeyboardSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { useEffect, useMemo, useState } from 'react'
import { STAGES, STAGE_LABEL, daysBetween, deadlineState, moveTo, needsFollowUp, stats, toCsv, type Job, type Stage } from './jobs'

const KEY = 'pigeonhole-v1'
const today = () => new Date().toISOString().slice(0, 10)
const uid = () => Math.random().toString(36).slice(2, 10)
const plus = (days: number) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10)

const sample = (): Job[] => [
  { id: uid(), role: 'Junior frontend developer', org: 'Small studio', stage: 'wishlist', deadline: plus(2) },
  { id: uid(), role: 'Communications intern', org: 'NGO in Nairobi', stage: 'wishlist', deadline: plus(9) },
  { id: uid(), role: 'React developer (remote)', org: 'Fintech startup', stage: 'applied', applied: plus(-9) },
  { id: uid(), role: 'Web developer', org: 'Agency', stage: 'applied', applied: plus(-2) },
  { id: uid(), role: 'Youth fellowship', org: 'Foundation', stage: 'interview', applied: plus(-14), notes: 'Video call, prepare a 2-minute intro' },
]

function load(): Job[] {
  try {
    const s = localStorage.getItem(KEY)
    if (s) return JSON.parse(s)
  } catch {
    /* ignore */
  }
  return sample()
}

export default function App() {
  const [jobs, setJobs] = useState<Job[]>(load)
  const [open, setOpen] = useState<Job | null>(null)
  const [adding, setAdding] = useState(false)
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(jobs)), [jobs])
  const now = today()
  const st = useMemo(() => stats(jobs), [jobs])
  const nudges = jobs.filter((j) => needsFollowUp(j, now))
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor))

  const onDragEnd = (e: DragEndEvent) => {
    const to = e.over?.id as Stage | undefined
    if (!to) return
    setJobs((js) => js.map((j) => (j.id === e.active.id && j.stage !== to ? moveTo(j, to, now) : j)))
  }
  const save = (j: Job) => {
    setJobs((js) => (js.some((x) => x.id === j.id) ? js.map((x) => (x.id === j.id ? j : x)) : [j, ...js]))
    setOpen(null)
    setAdding(false)
  }
  const exportCsv = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([toCsv(jobs)], { type: 'text/csv' }))
    a.download = 'applications.csv'
    a.click()
  }

  return (
    <div className="office">
      <header className="counter">
        <div className="airmail" aria-hidden />
        <h1>Pigeonhole</h1>
        <dl className="stats">
          <div>
            <dt>Sent</dt>
            <dd>{st.sent}</dd>
          </div>
          <div>
            <dt>Interviews</dt>
            <dd>{st.interviews}</dd>
          </div>
          <div>
            <dt>Reply rate</dt>
            <dd>{st.rate}%</dd>
          </div>
        </dl>
        <div className="head-actions">
          <button className="primary" onClick={() => setAdding(true)}>
            + New application
          </button>
          <button onClick={exportCsv}>Export CSV</button>
        </div>
      </header>

      {nudges.length > 0 && (
        <p className="nudge" role="status">
          {nudges.length === 1 ? `It's been a week since you applied to ${nudges[0].org}.` : `${nudges.length} applications have had no reply for a week.`} A short, friendly follow-up email often gets things moving.
        </p>
      )}

      <DndContext sensors={sensors} onDragEnd={onDragEnd}>
        <main className="rack">
          {STAGES.map((s) => (
            <Slot key={s} stage={s} count={jobs.filter((j) => j.stage === s).length}>
              {jobs
                .filter((j) => j.stage === s)
                .map((j) => (
                  <Card key={j.id} job={j} now={now} onOpen={() => setOpen(j)} onFollowed={() => setJobs((js) => js.map((x) => (x.id === j.id ? { ...x, followedUp: now } : x)))} />
                ))}
            </Slot>
          ))}
        </main>
      </DndContext>

      {(open || adding) && <Editor job={open ?? { id: uid(), role: '', org: '', stage: 'wishlist' }} onSave={save} onClose={() => (setOpen(null), setAdding(false))} onDelete={open ? () => (setJobs(jobs.filter((x) => x.id !== open.id)), setOpen(null)) : undefined} />}
    </div>
  )
}

function Slot({ stage, count, children }: { stage: Stage; count: number; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage })
  return (
    <section ref={setNodeRef} className="slot" data-over={isOver} data-stage={stage} aria-label={STAGE_LABEL[stage]}>
      <h2>
        {STAGE_LABEL[stage]} <span>{count}</span>
      </h2>
      <div className="stack">{children}</div>
    </section>
  )
}

function Card({ job, now, onOpen, onFollowed }: { job: Job; now: string; onOpen: () => void; onFollowed: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: job.id })
  const dl = deadlineState(job, now)
  const nudge = needsFollowUp(job, now)
  const style = transform ? { transform: `translate(${transform.x}px, ${transform.y}px) rotate(${isDragging ? 3 : 0}deg)` } : undefined
  return (
    <article ref={setNodeRef} style={style} className="envelope" data-dragging={isDragging} {...attributes} {...listeners}>
      <div className="stamp" data-kind={nudge ? 'nudge' : dl}>
        {job.stage === 'wishlist' && job.deadline ? (dl === 'past' ? 'missed' : `${daysBetween(now, job.deadline)}d left`) : job.applied ? `${daysBetween(job.applied, now)}d` : '—'}
      </div>
      <h3>{job.role || 'Untitled role'}</h3>
      <p className="org">{job.org}</p>
      {job.notes && <p className="notes">{job.notes}</p>}
      <div className="row">
        <button onPointerDown={(e) => e.stopPropagation()} onClick={onOpen}>
          Open
        </button>
        {nudge && (
          <button onPointerDown={(e) => e.stopPropagation()} onClick={onFollowed} className="nudged">
            I followed up
          </button>
        )}
        {job.link && (
          <a href={job.link} target="_blank" rel="noreferrer" onPointerDown={(e) => e.stopPropagation()}>
            Posting ↗
          </a>
        )}
      </div>
    </article>
  )
}

function Editor({ job, onSave, onClose, onDelete }: { job: Job; onSave: (j: Job) => void; onClose: () => void; onDelete?: () => void }) {
  const [j, setJ] = useState(job)
  const set = (p: Partial<Job>) => setJ({ ...j, ...p })
  return (
    <div className="scrim" onClick={onClose}>
      <form
        className="letter"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault()
          if (j.role.trim() && j.org.trim()) onSave(j)
        }}
      >
        <h2>{job.role ? 'Application' : 'New application'}</h2>
        <label>
          <span>Role</span>
          <input autoFocus required value={j.role} onChange={(e) => set({ role: e.target.value })} />
        </label>
        <label>
          <span>Organisation</span>
          <input required value={j.org} onChange={(e) => set({ org: e.target.value })} />
        </label>
        <label>
          <span>Link to the posting</span>
          <input type="url" value={j.link ?? ''} onChange={(e) => set({ link: e.target.value || undefined })} placeholder="https://" />
        </label>
        <div className="two">
          <label>
            <span>Stage</span>
            <select value={j.stage} onChange={(e) => set(moveTo(j, e.target.value as Stage, today()))}>
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {STAGE_LABEL[s]}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Deadline</span>
            <input type="date" value={j.deadline ?? ''} onChange={(e) => set({ deadline: e.target.value || undefined })} />
          </label>
        </div>
        <label>
          <span>Notes</span>
          <textarea rows={3} value={j.notes ?? ''} onChange={(e) => set({ notes: e.target.value || undefined })} />
        </label>
        <div className="row">
          <button type="submit" className="primary">
            Save
          </button>
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          {onDelete && (
            <button type="button" className="del" onClick={onDelete}>
              Delete
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
