import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  BookHeart,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock3,
  Flower2,
  FlaskConical,
  Heart,
  House,
  LogOut,
  Menu,
  MoreHorizontal,
  NotebookPen,
  Pencil,
  Pin,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { data, loadUniverse } from './lib/data'
import { supabase } from './lib/supabase'
import {
  NOTE_CATEGORIES,
  SUBJECTS,
} from './types'
import type {
  Folder,
  MockTest,
  Note,
  Revision,
  StudyTask,
  Subject,
  UniverseData,
  Wish,
} from './types'

type Page = 'home' | 'neet' | 'notes' | 'reminders' | 'more'
type SaveState = 'saved' | 'saving' | 'error'

const EMPTY_DATA: UniverseData = {
  notes: [],
  folders: [],
  tasks: [],
  subjectProgress: [],
  revisions: [],
  mockTests: [],
  wishes: [],
  personalMessages: [],
}

const REMINDERS = [
  "You don't have to be perfect. You just have to keep showing up.",
  'One difficult chapter doesn’t define your entire journey.',
  'Your future self is silently thanking you for the effort you’re putting in today.',
  'Rest if you need to, but never convince yourself that you’re incapable.',
  'Small progress is still progress. Never underestimate it.',
  'Some days you conquer chapters. Some days you conquer self-doubt. Both count.',
  'Your dream deserves the effort you’re giving it.',
  'A bad mock test is feedback, not your final result.',
  'You are allowed to have difficult days without questioning your dreams.',
  'Imagine the smile on your face when all this hard work finally makes sense.',
]

const ENVELOPES = [
  { slug: 'giving-up', title: 'Open when you feel like giving up', message: 'Take a breath, Saju. You do not have to solve your whole future today. Just choose one tiny next step, and let that be enough for now. I believe in the person who keeps trying, especially on the hard days.' },
  { slug: 'bad-mock', title: 'Open after a bad mock test', message: 'A score is information, not a verdict. Let yourself feel disappointed for a moment, then look for one thing you can learn. You are allowed to improve at your own pace.' },
  { slug: 'stressed', title: 'Open when you feel stressed', message: 'Unclench your jaw, drop your shoulders, and take one slow breath. You deserve a little gentleness too. The next thing can wait until you feel ready.' },
  { slug: 'focus', title: 'Open when you cannot concentrate', message: 'Maybe your brain needs a reset, not a scolding. Get some water, stretch, and come back for just ten quiet minutes. Starting small still counts.' },
  { slug: 'proud', title: 'Open when you feel proud of yourself', message: 'Pause and really let yourself enjoy this. You worked for this moment, and you deserve to feel proud. Keep this feeling close for the days you need a reminder.' },
  { slug: 'big-win', title: 'Open when you achieve something big', message: 'Saju, look at you go! All those little efforts brought you here. Celebrate this properly—you have earned every bit of this happy moment.' },
  { slug: 'smile', title: 'Open when you need a little smile', message: 'Tiny reminder: somewhere, a flower is blooming without checking its progress chart. You can grow at your own pace too. Sending you a pocket-sized smile ♡' },
]

const COMPLIMENTS = [
  'You’re doing better than you realize.',
  'Your determination is one of your prettiest qualities.',
  'Never underestimate the person you’re becoming.',
  'You make the world a little softer just by being in it.',
  'Your effort matters, even when nobody else sees it.',
]

const WISHES_FOR_BOTTLE = [
  'A little progress is still a lovely kind of progress.',
  'You deserve the same kindness you give to everyone else.',
  'One day, this chapter will be a story about how you kept going.',
  'Drink some water, take a breath, and begin again softly.',
]

const NAV_ITEMS: { page: Page; label: string; icon: LucideIcon }[] = [
  { page: 'home', label: 'Home', icon: House },
  { page: 'neet', label: 'NEET', icon: FlaskConical },
  { page: 'notes', label: 'Notes', icon: NotebookPen },
  { page: 'reminders', label: 'Reminders', icon: Heart },
  { page: 'more', label: 'More', icon: MoreHorizontal },
]

function dayIndex(length: number) {
  const today = new Date()
  const start = new Date(today.getFullYear(), 0, 0)
  const day = Math.floor((today.getTime() - start.getTime()) / 86400000)
  return day % length
}

function dateLabel(date = new Date()) {
  return new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(date)
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function friendlyError(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

export default function App() {
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    const client = supabase
    if (!client) {
      setAuthLoading(false)
      return
    }

    let active = true
    void client.auth.getSession().then(({ data: { session }, error }) => {
      if (error) console.error('Unable to restore the current session:', error.message)
      if (active) {
        setUser(session?.user ?? null)
        setAuthLoading(false)
      }
    })
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const client = supabase
  if (!client) return <ConfigurationScreen />
  if (authLoading) return <div className="full-loading"><Flower2 className="loading-flower" /><span>Opening your little universe…</span></div>
  if (!user) return <LoginScreen />
  return <Universe user={user} onLogout={async () => {
    const { error } = await client.auth.signOut()
    if (error) console.error('Unable to sign out:', error.message)
  }} />
}

function ConfigurationScreen() {
  return (
    <main className="setup-screen">
      <div className="setup-card">
        <div className="setup-flower"><Flower2 size={29} /></div>
        <span className="eyebrow">A PRIVATE LITTLE WORLD</span>
        <h1>Your universe is almost ready.</h1>
        <p>Connect a Supabase project to turn on private sign-in and cross-device saving. Your notes will never be stored as pretend demo data.</p>
        <div className="setup-steps">
          <strong>To get started</strong>
          <ol>
            <li>Copy <code>.env.example</code> to <code>.env.local</code>.</li>
            <li>Add your Supabase project URL and anon key.</li>
            <li>Run the database migration and create Saju’s account.</li>
          </ol>
        </div>
        <p className="setup-footnote">Full setup and deployment steps are in the project README.</p>
      </div>
    </main>
  )
}

function LoginScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    const client = supabase
    if (!client) return
    setBusy(true)
    setError('')
    const { error: signInError } = await client.auth.signInWithPassword({ email, password })
    if (signInError) {
      setError(signInError.message)
      setBusy(false)
    }
  }

  return (
    <main className="login-screen">
      <div className="login-decoration decoration-one">✳</div>
      <div className="login-decoration decoration-two">✦</div>
      <section className="login-card">
        <div className="login-brandmark">S<span>✿</span></div>
        <span className="eyebrow">A LITTLE SPACE, JUST FOR YOU</span>
        <h1>Welcome home,<br /><em>Saju ♡</em></h1>
        <p className="login-intro">Your little world of notes, dreams and gentle reminders is waiting.</p>
        <form className="login-form" onSubmit={(event) => void submit(event)}>
          <label htmlFor="email">Email address</label>
          <input id="email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" />
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-primary login-submit" disabled={busy}>
            {busy ? 'Opening your world…' : <>Enter my little world <ArrowRight size={17} /></>}
          </button>
        </form>
        <p className="private-note"><Heart size={13} fill="currentColor" /> A private space, made with love.</p>
      </section>
    </main>
  )
}

function Universe({ user, onLogout }: { user: { id: string }; onLogout: () => Promise<void> }) {
  const [page, setPage] = useState<Page>('home')
  const [records, setRecords] = useState<UniverseData>(EMPTY_DATA)
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')
  const [notice, setNotice] = useState('')
  const [noticeKind, setNoticeKind] = useState<'success' | 'error'>('success')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    setPageError('')
    try {
      setRecords(await loadUniverse(user.id))
    } catch (error) {
      setPageError(friendlyError(error))
    } finally {
      setLoading(false)
    }
  }, [user.id])

  useEffect(() => { void refresh() }, [refresh])

  const notify = useCallback((message: string, kind: 'success' | 'error' = 'success') => {
    setNotice(message)
    setNoticeKind(kind)
    window.setTimeout(() => setNotice(''), 3600)
  }, [])

  async function perform<T>(work: () => Promise<T>, successMessage?: string): Promise<T | undefined> {
    try {
      const result = await work()
      if (successMessage) notify(successMessage)
      return result
    } catch (error) {
      notify(friendlyError(error), 'error')
      return undefined
    }
  }

  function setPageAndClose(next: Page) {
    setPage(next)
    setSidebarOpen(false)
  }

  if (loading) {
    return <div className="full-loading"><Flower2 className="loading-flower" /><span>Gathering your little things…</span></div>
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="side-brand">
          <div className="brand-icon">S<span>✿</span></div>
          <div><strong>Saju’s Little</strong><small>Universe</small></div>
          <button className="icon-button sidebar-close" aria-label="Close menu" onClick={() => setSidebarOpen(false)}><X size={19} /></button>
        </div>
        <div className="side-label">YOUR LITTLE WORLD</div>
        <nav className="side-nav" aria-label="Main navigation">
          {NAV_ITEMS.map(({ page: target, label, icon: Icon }) => (
            <button key={target} className={`nav-item ${page === target ? 'active' : ''}`} onClick={() => setPageAndClose(target)}>
              <Icon size={19} strokeWidth={1.8} /><span>{label}</span>{target === page && <span className="nav-active-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note"><Flower2 size={19} /><p>A gentle reminder: you’re doing better than you think.</p></div>
          <button className="profile-button" onClick={() => void onLogout()}>
            <div className="avatar">S</div>
            <span><strong>Saju</strong><small>My little space</small></span>
            <LogOut size={17} />
          </button>
        </div>
      </aside>
      {sidebarOpen && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
      <main className="main-area">
        <header className="mobile-header">
          <button className="icon-button" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><Menu size={21} /></button>
          <div className="mobile-brand"><span className="brand-icon small">S<span>✿</span></span><strong>Saju’s Little Universe</strong></div>
          <button className="icon-button mobile-avatar" aria-label="Sign out" onClick={() => void onLogout()}>S</button>
        </header>
        <div className="content-wrap">
          {pageError && <div className="page-alert" role="alert"><span>{pageError}</span><button className="text-button" onClick={() => void refresh()}>Retry</button></div>}
          {page === 'home' && <HomePage records={records} onNavigate={setPage} />}
          {page === 'neet' && <NeetPage records={records} userId={user.id} setRecords={setRecords} perform={perform} />}
          {page === 'notes' && <NotesPage records={records} userId={user.id} setRecords={setRecords} perform={perform} />}
          {page === 'reminders' && <RemindersPage records={records} userId={user.id} setRecords={setRecords} perform={perform} />}
          {page === 'more' && <MorePage records={records} userId={user.id} setRecords={setRecords} perform={perform} onLogout={onLogout} onNavigate={setPage} />}
        </div>
        <footer className="site-footer"><span>A little space made for your big dreams. Keep going, Saju. ♡</span><span className="footer-hidden">Someone believes in you, always.</span></footer>
      </main>
      <nav className="bottom-nav" aria-label="Mobile navigation">
        {NAV_ITEMS.map(({ page: target, label, icon: Icon }) => (
          <button key={target} className={`bottom-nav-item ${page === target ? 'active' : ''}`} onClick={() => setPage(target)} aria-current={page === target ? 'page' : undefined}>
            <span className="bottom-icon"><Icon size={19} strokeWidth={1.8} /></span><span>{label}</span>
          </button>
        ))}
      </nav>
      {notice && <div className={`toast toast-${noticeKind}`} role={noticeKind === 'error' ? 'alert' : 'status'}><span>{noticeKind === 'error' ? <X size={16} /> : <Check size={16} />}</span>{notice}</div>}
    </div>
  )
}

function PageHeading({ eyebrow, title, description, right }: { eyebrow: string; title: string; description: string; right?: ReactNode }) {
  return <div className="page-heading"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>{right}</div>
}

function HomePage({ records, onNavigate }: { records: UniverseData; onNavigate: (page: Page) => void }) {
  const today = new Date().toISOString().slice(0, 10)
  const todayTasks = records.tasks.filter((task) => task.task_date === today)
  const done = todayTasks.filter((task) => task.completed).length
  const completion = todayTasks.length ? Math.round((done / todayTasks.length) * 100) : 0
  const note = records.notes.slice().sort((a, b) => b.updated_at.localeCompare(a.updated_at))[0]
  const quote = REMINDERS[dayIndex(REMINDERS.length)]
  const streak = calculateStreak(records.tasks)
  const nextRevision = records.revisions.filter((revision) => !revision.revised).sort((a, b) => a.revision_date.localeCompare(b.revision_date))[0]

  return (
    <div className="home-page">
      <div className="home-topline"><span>{dateLabel()}</span><span className="topline-flower">✿</span><span>A little room to bloom</span></div>
      <section className="hero-card">
        <div className="hero-copy">
          <span className="hero-welcome">{greeting()}, Saju <span>♡</span></span>
          <h1>Welcome to your<br /><em>little corner of happiness.</em></h1>
          <p>A little place to study, dream, write, grow and become everything you’ve imagined.</p>
          <div className="hero-actions">
            <button className="button button-primary" onClick={() => onNavigate('neet')}>Enter my little world <ArrowRight size={16} /></button>
            <button className="button button-soft" onClick={() => onNavigate('notes')}><Pencil size={15} /> Write something today</button>
          </div>
          <div className="hero-signature">Her little world. Her big dreams. <span>✿</span></div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="sun-halo" />
          <div className="hero-sparkle sparkle-a">✦</div><div className="hero-sparkle sparkle-b">✧</div>
          <div className="book-stack"><div className="book book-back" /><div className="book book-mid" /><div className="book book-front"><span>little<br />by little</span><Flower2 size={24} /></div></div>
          <div className="flower-stem"><span className="stem-line" /><i className="leaf leaf-one" /><i className="leaf leaf-two" /><span className="stem-flower">✿</span></div>
          <div className="art-note">dream<br />gently ♡</div>
        </div>
        <div className="hero-sticker">made just<br />for you <Heart size={14} fill="currentColor" /></div>
      </section>

      <section className="home-section">
        <div className="section-title-row"><div><span className="eyebrow">A LITTLE CHECK-IN</span><h2>Your day, gently</h2></div><button className="text-button" onClick={() => onNavigate('neet')}>Study corner <ArrowRight size={15} /></button></div>
        <div className="dashboard-grid">
          <article className="mini-card progress-card">
            <div className="mini-card-top"><span className="mini-icon pink-icon"><BookOpen size={18} /></span><span className="card-kicker">TODAY’S STUDY</span><span className="tiny-flower">✿</span></div>
            <strong className="metric">{completion}<small>%</small></strong>
            <span className="metric-note">{todayTasks.length ? `${done} of ${todayTasks.length} little tasks done` : 'Your first little goal is waiting'}</span>
            <div className="progress-track"><span style={{ width: `${completion}%` }} /></div>
          </article>
          <article className="mini-card streak-card">
            <div className="mini-card-top"><span className="mini-icon peach-icon"><Sparkles size={18} /></span><span className="card-kicker">YOUR LITTLE STREAK</span></div>
            <strong className="metric">{streak}<small> {streak === 1 ? 'day' : 'days'}</small></strong>
            <span className="metric-note">{streak ? 'Look at you showing up ♡' : 'Begin a new gentle streak today'}</span>
          </article>
          <article className="mini-card quote-mini">
            <span className="card-kicker">A NOTE FOR TODAY</span><div className="quote-mark">“</div><p>{quote}</p><span className="quote-heart">♡ &nbsp;just for you</span>
          </article>
        </div>
      </section>

      <section className="home-lower-grid">
        <article className="paper-card quick-note-card">
          <div className="section-title-row compact"><div><span className="eyebrow">FROM YOUR NOTEBOOK</span><h2>A little thought</h2></div><button className="icon-button" aria-label="Open notes" onClick={() => onNavigate('notes')}><ArrowRight size={18} /></button></div>
          {note ? <button className="recent-note" onClick={() => onNavigate('notes')}><span className="recent-note-icon"><NotebookPen size={17} /></span><span><strong>{note.title || 'Untitled thought'}</strong><small>{note.category} · {new Date(note.updated_at).toLocaleDateString()}</small></span><ChevronRight size={17} /></button> : <div className="soft-empty"><span>✎</span><p>Your notebook is waiting for its first little thought.</p><button className="text-button" onClick={() => onNavigate('notes')}>Write a note <ArrowRight size={14} /></button></div>}
        </article>
        <article className="reminder-card">
          <div className="reminder-flower">✿</div><span className="eyebrow">A SOFT LITTLE REMINDER</span>
          <p>“{nextRevision ? `A little revision of ${nextRevision.chapter} is coming up.` : 'You do not have to do it all today. Just the next little thing.'}”</p>
          <button className="text-button" onClick={() => onNavigate('reminders')}>Find a kind word <ArrowRight size={14} /></button>
        </article>
      </section>
    </div>
  )
}

function calculateStreak(tasks: StudyTask[]) {
  const studied = new Set(tasks.filter((task) => task.completed && task.completed_at).map((task) => (task.completed_at as string).slice(0, 10)))
  let streak = 0
  const cursor = new Date()
  cursor.setHours(0, 0, 0, 0)
  if (!studied.has(cursor.toISOString().slice(0, 10))) cursor.setDate(cursor.getDate() - 1)
  while (studied.has(cursor.toISOString().slice(0, 10))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

function NeetPage({
  records, userId, setRecords, perform,
}: {
  records: UniverseData
  userId: string
  setRecords: (update: (value: UniverseData) => UniverseData) => void
  perform: <T>(work: () => Promise<T>, successMessage?: string) => Promise<T | undefined>
}) {
  const [taskTitle, setTaskTitle] = useState('')
  const [taskSubject, setTaskSubject] = useState<Subject>('Biology')
  const [taskTime, setTaskTime] = useState('09:00')
  const [revisionChapter, setRevisionChapter] = useState('')
  const [revisionSubject, setRevisionSubject] = useState<Subject>('Biology')
  const [revisionDate, setRevisionDate] = useState(new Date().toISOString().slice(0, 10))
  const [progressDraft, setProgressDraft] = useState<Record<string, { completed: string; total: string }>>({})
  const [progressEditing, setProgressEditing] = useState<string | null>(null)
  const [studyMilestone, setStudyMilestone] = useState(false)
  const [editingTask, setEditingTask] = useState<string | null>(null)
  const [taskDraft, setTaskDraft] = useState<{ title: string; subject: Subject; time: string }>({ title: '', subject: 'Biology', time: '09:00' })

  const today = new Date().toISOString().slice(0, 10)
  const done = records.tasks.filter((task) => task.task_date === today && task.completed).length
  const todayTasks = records.tasks.filter((task) => task.task_date === today)
  const taskPercent = todayTasks.length ? Math.round(done / todayTasks.length * 100) : 0
  const orderedRevisions = records.revisions.slice().sort((a, b) => a.revision_date.localeCompare(b.revision_date))

  async function addTask(event: FormEvent) {
    event.preventDefault()
    if (!taskTitle.trim()) return
    const task = await perform(() => data.createTask(userId, { title: taskTitle.trim(), subject: taskSubject, target_time: taskTime, task_date: today }))
    if (!task) return
    setRecords((value) => ({ ...value, tasks: [task, ...value.tasks] }))
    setTaskTitle('')
  }

  async function toggleTask(task: StudyTask) {
    const completed = !task.completed
    const updated = await perform(() => data.updateTask(userId, task.id, {
      completed,
      completed_at: completed ? new Date().toISOString() : null,
    }))
    if (!updated) return
    const nextTasks = records.tasks.map((item) => item.id === task.id ? updated : item)
    setRecords((value) => ({ ...value, tasks: nextTasks }))
    if (completed && nextTasks.filter((item) => item.task_date === today).every((item) => item.completed)) setStudyMilestone(true)
  }

  async function saveTaskEdit(task: StudyTask) {
    if (!taskDraft.title.trim()) return
    const updated = await perform(() => data.updateTask(userId, task.id, {
      title: taskDraft.title.trim(),
      subject: taskDraft.subject,
      target_time: taskDraft.time,
    }), 'Study task updated.')
    if (updated) {
      setRecords((value) => ({ ...value, tasks: value.tasks.map((item) => item.id === task.id ? updated : item) }))
      setEditingTask(null)
    }
  }

  async function removeTask(task: StudyTask) {
    if (!window.confirm(`Remove “${task.title}” from today's plan?`)) return
    const removed = await perform(() => data.deleteTask(userId, task.id), 'Task removed.')
    if (removed !== undefined) setRecords((value) => ({ ...value, tasks: value.tasks.filter((item) => item.id !== task.id) }))
  }

  async function saveProgress(subject: Subject) {
    const draft = progressDraft[subject]
    const completed = Math.max(0, Number(draft?.completed ?? '0') || 0)
    const total = Math.max(completed, Number(draft?.total ?? '0') || 0)
    const existing = records.subjectProgress.find((item) => item.subject === subject)
    const saved = existing
      ? await perform(() => data.updateProgress(userId, existing.id, { completed, total }), 'Progress updated.')
      : await perform(() => data.createProgress(userId, { subject, completed, total }), 'Progress saved.')
    if (!saved) return
    setRecords((value) => ({ ...value, subjectProgress: [...value.subjectProgress.filter((item) => item.subject !== subject), saved] }))
    setProgressEditing(null)
  }

  async function addRevision(event: FormEvent) {
    event.preventDefault()
    if (!revisionChapter.trim()) return
    const revision = await perform(() => data.createRevision(userId, {
      chapter: revisionChapter.trim(), subject: revisionSubject, revision_date: revisionDate,
    }))
    if (!revision) return
    setRecords((value) => ({ ...value, revisions: [revision, ...value.revisions] }))
    setRevisionChapter('')
  }

  async function toggleRevision(revision: Revision) {
    const updated = await perform(() => data.updateRevision(userId, revision.id, { revised: !revision.revised }))
    if (updated) setRecords((value) => ({ ...value, revisions: value.revisions.map((item) => item.id === revision.id ? updated : item) }))
  }

  async function deleteRevision(revision: Revision) {
    const removed = await perform(() => data.deleteRevision(userId, revision.id), 'Revision removed.')
    if (removed !== undefined) setRecords((value) => ({ ...value, revisions: value.revisions.filter((item) => item.id !== revision.id) }))
  }

  return (
    <div className="inner-page">
      <PageHeading eyebrow="YOUR DREAM, ONE DAY AT A TIME" title="My NEET corner" description="One chapter, one revision, one day closer to your dream." />
      {studyMilestone && <div className="milestone-banner"><span>✨</span><div><strong>You showed up for yourself today!</strong><small>Every little step is part of your story.</small></div><button aria-label="Dismiss celebration" onClick={() => setStudyMilestone(false)}><X size={17} /></button></div>}
      <section className="study-summary">
        <div className="study-summary-icon"><BookHeart size={23} /></div>
        <div className="study-summary-copy"><span className="eyebrow">TODAY’S LITTLE PLAN</span><strong>{done} <small>of {todayTasks.length} tasks complete</small></strong><div className="progress-track"><span style={{ width: `${taskPercent}%` }} /></div></div>
        <div className="summary-percent">{taskPercent}<small>%</small></div>
      </section>

      <div className="study-layout">
        <section className="paper-card study-main-card">
          <div className="section-title-row"><div><span className="eyebrow">A GENTLE PLAN</span><h2>Today’s study list</h2></div><span className="date-chip"><Clock3 size={13} /> {dateLabel(new Date())}</span></div>
          <form className="inline-add-form task-add-form" onSubmit={(event) => void addTask(event)}>
            <input aria-label="Study task" value={taskTitle} onChange={(event) => setTaskTitle(event.target.value)} placeholder="What little thing will you study?" />
            <select aria-label="Subject" value={taskSubject} onChange={(event) => setTaskSubject(event.target.value as Subject)}>{SUBJECTS.map((subject) => <option key={subject}>{subject}</option>)}</select>
            <input aria-label="Target time" type="time" value={taskTime} onChange={(event) => setTaskTime(event.target.value)} />
            <button className="button button-primary add-button" aria-label="Add study task"><Plus size={18} /><span>Add</span></button>
          </form>
          {todayTasks.length ? <div className="task-list">
            {todayTasks.slice().sort((a, b) => a.target_time.localeCompare(b.target_time)).map((task) => (
              <div className={`task-row ${task.completed ? 'task-complete' : ''}`} key={task.id}>
                <button className="task-check" aria-label={task.completed ? 'Mark not complete' : 'Mark complete'} onClick={() => void toggleTask(task)}>{task.completed ? <CheckCircle2 size={21} /> : <Circle size={21} />}</button>
                {editingTask === task.id ? <div className="task-edit-fields">
                  <input aria-label="Edit task title" value={taskDraft.title} onChange={(event) => setTaskDraft((value) => ({ ...value, title: event.target.value }))} />
                  <select aria-label="Edit task subject" value={taskDraft.subject} onChange={(event) => setTaskDraft((value) => ({ ...value, subject: event.target.value as Subject }))}>{SUBJECTS.map((subject) => <option key={subject}>{subject}</option>)}</select>
                  <input aria-label="Edit target time" type="time" value={taskDraft.time} onChange={(event) => setTaskDraft((value) => ({ ...value, time: event.target.value }))} />
                  <button className="text-button" onClick={() => void saveTaskEdit(task)}>Save</button>
                </div> : <><div className="task-text"><strong>{task.title}</strong><span>{task.subject}</span></div><span className="task-time">{task.target_time.slice(0, 5)}</span>
                  <button className="icon-button small-action" aria-label={`Edit ${task.title}`} onClick={() => { setEditingTask(task.id); setTaskDraft({ title: task.title, subject: task.subject, time: task.target_time.slice(0, 5) }) }}><Pencil size={14} /></button></>}
                <button className="icon-button small-action" aria-label={`Delete ${task.title}`} onClick={() => void removeTask(task)}><Trash2 size={15} /></button>
              </div>
            ))}
          </div> : <div className="soft-empty small-empty"><span>♡</span><p>No tasks yet. Add one tiny study goal to begin.</p></div>}
        </section>

        <section className="subject-section">
          <div className="section-title-row compact"><div><span className="eyebrow">YOUR OWN PACE</span><h2>Subject tracker</h2></div></div>
          <div className="subject-grid">
            {SUBJECTS.map((subject) => {
              const saved = records.subjectProgress.find((progress) => progress.subject === subject)
              const completed = saved?.completed ?? 0
              const total = saved?.total ?? 0
              const percentage = total ? Math.min(100, Math.round(completed / total * 100)) : 0
              const editing = progressEditing === subject
              return <article className={`subject-card subject-${subject.toLowerCase()}`} key={subject}>
                <div className="subject-card-top"><span className="subject-symbol">{subject === 'Physics' ? '✦' : subject === 'Chemistry' ? '◌' : '❀'}</span><button className="text-button edit-progress" onClick={() => { setProgressEditing(editing ? null : subject); setProgressDraft((value) => ({ ...value, [subject]: { completed: String(completed), total: String(total) } })) }}>{editing ? 'Cancel' : <><Pencil size={13} /> Edit</>}</button></div>
                <h3>{subject}</h3>
                <p>{completed} completed <span>·</span> {Math.max(0, total - completed)} to go</p>
                <div className="subject-bar"><span style={{ width: `${percentage}%` }} /></div>
                <small>{percentage}% of your own chapter list</small>
                {editing && <form className="progress-edit-form" onSubmit={(event) => { event.preventDefault(); void saveProgress(subject) }}>
                  <label>Done <input type="number" min="0" value={progressDraft[subject]?.completed ?? ''} onChange={(event) => setProgressDraft((value) => ({ ...value, [subject]: { completed: event.target.value, total: value[subject]?.total ?? '' } }))} /></label>
                  <label>Total <input type="number" min="0" value={progressDraft[subject]?.total ?? ''} onChange={(event) => setProgressDraft((value) => ({ ...value, [subject]: { completed: value[subject]?.completed ?? '', total: event.target.value } }))} /></label>
                  <button className="button button-primary button-small">Save</button>
                </form>}
              </article>
            })}
          </div>
        </section>
      </div>

      <section className="paper-card revision-card">
        <div className="section-title-row"><div><span className="eyebrow">GENTLE LITTLE REMINDERS</span><h2>Revision tracker</h2></div><span className="revision-count">{records.revisions.filter((item) => !item.revised && item.revision_date < today).length} overdue</span></div>
        <form className="inline-add-form revision-add-form" onSubmit={(event) => void addRevision(event)}>
          <input value={revisionChapter} onChange={(event) => setRevisionChapter(event.target.value)} placeholder="Chapter to revisit" aria-label="Chapter to revise" />
          <select aria-label="Revision subject" value={revisionSubject} onChange={(event) => setRevisionSubject(event.target.value as Subject)}>{SUBJECTS.map((subject) => <option key={subject}>{subject}</option>)}</select>
          <input aria-label="Revision date" type="date" value={revisionDate} onChange={(event) => setRevisionDate(event.target.value)} />
          <button className="button button-soft add-button"><Plus size={17} /> Add reminder</button>
        </form>
        {orderedRevisions.length ? <div className="revision-list">{orderedRevisions.map((revision) => {
          const overdue = !revision.revised && revision.revision_date < today
          return <div className={`revision-row ${revision.revised ? 'revision-done' : ''}`} key={revision.id}>
            <button className="task-check" aria-label={revision.revised ? 'Mark not revised' : 'Mark revised'} onClick={() => void toggleRevision(revision)}>{revision.revised ? <CheckCircle2 size={20} /> : <Circle size={20} />}</button>
            <div className="revision-title"><strong>{revision.chapter}</strong><span>{revision.subject}{overdue && <em>Overdue</em>}</span></div>
            <span className="revision-date">{new Date(`${revision.revision_date}T12:00:00`).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</span>
            <button className="icon-button small-action" aria-label={`Delete revision for ${revision.chapter}`} onClick={() => void deleteRevision(revision)}><Trash2 size={15} /></button>
          </div>
        })}</div> : <div className="soft-empty small-empty"><span>✿</span><p>A kind reminder to revisit something when you’re ready.</p></div>}
      </section>
    </div>
  )
}

function NotesPage({
  records, userId, setRecords, perform,
}: {
  records: UniverseData
  userId: string
  setRecords: (update: (value: UniverseData) => UniverseData) => void
  perform: <T>(work: () => Promise<T>, successMessage?: string) => Promise<T | undefined>
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All notes')
  const [saveState, setSaveState] = useState<SaveState>('saved')
  const [saveRetry, setSaveRetry] = useState(0)
  const [tagDraft, setTagDraft] = useState('')
  const [editorVisible, setEditorVisible] = useState(false)
  const saveSequence = useRef(0)
  const visibleNotes = useMemo(() => records.notes
    .filter((note) => {
      const matchesSearch = `${note.title} ${note.content} ${note.tags.join(' ')}`.toLowerCase().includes(search.toLowerCase())
      const matchesFilter = filter === 'All notes'
        || (filter === 'Pinned' ? note.pinned : note.category === filter)
        || records.folders.some((folder) => folder.id === note.folder_id && folder.id === filter)
      return matchesSearch && matchesFilter
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updated_at.localeCompare(a.updated_at)), [records.notes, records.folders, search, filter])
  const activeNote = visibleNotes.find((note) => note.id === selectedId) ?? visibleNotes[0] ?? null
  const tagValue = activeNote?.tags.join(', ') ?? ''

  useEffect(() => {
    setTagDraft(tagValue)
  }, [activeNote?.id, tagValue])

  useEffect(() => {
    if (!activeNote) return
    const sequence = ++saveSequence.current
    setSaveState('saving')
    const timer = window.setTimeout(async () => {
      try {
        const saved = await data.updateNote(userId, activeNote.id, {
          title: activeNote.title,
          content: activeNote.content,
          category: activeNote.category,
          tags: activeNote.tags,
          folder_id: activeNote.folder_id,
          pinned: activeNote.pinned,
        }, activeNote.updated_at)
        setRecords((value) => ({ ...value, notes: value.notes.map((note) => note.id === saved.id ? { ...note, updated_at: saved.updated_at } : note) }))
        if (sequence === saveSequence.current) {
          setSaveState('saved')
        }
      } catch {
        if (sequence === saveSequence.current) setSaveState('error')
      }
    }, 750)
    return () => window.clearTimeout(timer)
  }, [activeNote?.id, activeNote?.title, activeNote?.content, activeNote?.category, activeNote?.folder_id, activeNote?.pinned, activeNote?.tags, userId, saveRetry])

  function updateActive(patch: Partial<Note>) {
    if (!activeNote) return
    setRecords((value) => ({ ...value, notes: value.notes.map((note) => note.id === activeNote.id ? { ...note, ...patch } : note) }))
  }

  async function createNote() {
    const note = await perform(() => data.createNote(userId, { title: '', content: '', category: 'Random Thoughts', tags: [], pinned: false, folder_id: null }))
    if (!note) return
    setRecords((value) => ({ ...value, notes: [note, ...value.notes] }))
    setSelectedId(note.id)
    setFilter('All notes')
    setEditorVisible(true)
  }

  async function createFolder() {
    const name = window.prompt('Name your little folder')
    if (!name?.trim()) return
    const folder = await perform(() => data.createFolder(userId, name.trim()))
    if (folder) {
      setRecords((value) => ({ ...value, folders: [...value.folders, folder] }))
      setFilter(folder.id)
    }
  }

  async function renameFolder(folder: Folder) {
    const name = window.prompt('Rename your little folder', folder.name)
    if (!name?.trim() || name.trim() === folder.name) return
    const updated = await perform(() => data.updateFolder(userId, folder.id, name.trim()), 'Folder renamed.')
    if (updated) setRecords((value) => ({ ...value, folders: value.folders.map((item) => item.id === folder.id ? updated : item) }))
  }

  async function deleteFolder(folder: Folder) {
    if (!window.confirm(`Delete the “${folder.name}” folder? Notes in it will stay in your notebook.`)) return
    const detachedNotes = await perform(() => data.deleteFolder(userId, folder.id), 'Folder deleted.')
    if (detachedNotes) {
      setRecords((value) => ({
        ...value,
        folders: value.folders.filter((item) => item.id !== folder.id),
        notes: value.notes.map((note) => detachedNotes.find((detached) => detached.id === note.id) ?? note),
      }))
      if (filter === folder.id) setFilter('All notes')
    }
  }

  async function deleteNote() {
    if (!activeNote || !window.confirm(`Delete “${activeNote.title || 'Untitled thought'}”? This cannot be undone.`)) return
    const id = activeNote.id
    const removed = await perform(() => data.deleteNote(userId, id), 'Note deleted.')
    if (removed !== undefined) {
      setRecords((value) => ({ ...value, notes: value.notes.filter((note) => note.id !== id) }))
      setSelectedId(null)
      setEditorVisible(false)
    }
  }

  async function togglePin(note: Note) {
    const updated = await perform(() => data.updateNote(userId, note.id, { pinned: !note.pinned }, note.updated_at), note.pinned ? 'Note unpinned.' : 'Note pinned.')
    if (updated) setRecords((value) => ({ ...value, notes: value.notes.map((item) => item.id === note.id ? updated : item) }))
  }

  function downloadNote() {
    if (!activeNote) return
    const body = `${activeNote.title || 'Untitled thought'}\n${'='.repeat(Math.max(10, (activeNote.title || 'Untitled thought').length))}\n\n${activeNote.content}\n\nCategory: ${activeNote.category}\nTags: ${activeNote.tags.join(', ')}\nCreated: ${new Date(activeNote.created_at).toLocaleString()}\nUpdated: ${new Date(activeNote.updated_at).toLocaleString()}\n`
    const blob = new Blob([body], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${(activeNote.title || 'little-thought').replace(/[^a-z0-9-_ ]/gi, '').trim().replace(/\s+/g, '-')}.txt`
    link.click()
    URL.revokeObjectURL(url)
  }

  const saveLabel = saveState === 'saving' ? 'Saving…' : saveState === 'error' ? 'Unable to save — retry' : 'Saved successfully'
  const filters = ['All notes', 'Pinned', ...NOTE_CATEGORIES]

  return (
    <div className="inner-page notes-page">
      <PageHeading eyebrow="YOUR THOUGHTS, KEPT CLOSE" title="My notes & journal" description="A soft little notebook for everything on your mind." right={<button className="button button-primary notes-new-button" onClick={() => void createNote()}><Plus size={17} /> New note</button>} />
      <div className="notes-workspace">
        <aside className={`notes-sidebar ${editorVisible ? 'notes-sidebar-hidden' : ''}`}>
          <div className="notes-search"><Search size={16} /><input aria-label="Search notes" placeholder="Find a little thought…" value={search} onChange={(event) => setSearch(event.target.value)} /></div>
          <div className="folder-heading"><span>YOUR NOTEBOOK</span><button className="icon-button" aria-label="Create folder" title="Create folder" onClick={() => void createFolder()}><Plus size={16} /></button></div>
          <div className="note-filters">
            {filters.map((item) => <button key={item} className={`note-filter ${filter === item ? 'selected' : ''}`} onClick={() => setFilter(item)}>{item === 'Pinned' ? <Pin size={14} /> : <span className="filter-dot" />}<span>{item}</span></button>)}
            {records.folders.length > 0 && <div className="custom-folder-heading">LITTLE FOLDERS</div>}
            {records.folders.map((folder) => <div key={folder.id} className={`folder-row ${filter === folder.id ? 'selected' : ''}`}>
              <button className="note-filter custom-folder" onClick={() => setFilter(folder.id)}><BookOpen size={14} /><span>{folder.name}</span></button>
              <span className="folder-actions">
                <button className="icon-button" aria-label={`Rename ${folder.name} folder`} title="Rename folder" onClick={() => void renameFolder(folder)}><Pencil size={13} /></button>
                <button className="icon-button" aria-label={`Delete ${folder.name} folder`} title="Delete folder" onClick={() => void deleteFolder(folder)}><Trash2 size={13} /></button>
              </span>
            </div>)}
          </div>
          <div className="note-list-heading">{visibleNotes.length} {visibleNotes.length === 1 ? 'note' : 'notes'}<span>recently updated</span></div>
          <div className="note-list">
            {visibleNotes.map((note) => <button key={note.id} className={`note-list-item ${activeNote?.id === note.id ? 'active' : ''}`} onClick={() => { setSelectedId(note.id); setEditorVisible(true) }}>
              <span className="note-list-title">{note.pinned && <Pin size={12} fill="currentColor" />}{note.title || 'Untitled thought'}</span>
              <span className="note-list-preview">{note.content || 'A blank page, ready for you…'}</span>
              <span className="note-list-meta"><span>{note.category}</span><time>{new Date(note.updated_at).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</time></span>
            </button>)}
            {!visibleNotes.length && <div className="notes-empty-list">{search || filter !== 'All notes' ? 'No thoughts match just yet.' : 'Your notebook is waiting for its first little thought.'}<button onClick={() => void createNote()}>Create your first note +</button></div>}
          </div>
        </aside>
        <section className={`note-editor ${editorVisible ? 'note-editor-visible' : ''}`}>
          {activeNote ? <>
            <div className="editor-topbar">
              <button className="editor-back icon-button" aria-label="Back to notes" onClick={() => setEditorVisible(false)}><ArrowLeft size={18} /></button>
              <div className={`save-indicator ${saveState}`}><span />{saveLabel}</div>
              <div className="editor-actions">
                <button className={`icon-button ${activeNote.pinned ? 'is-pinned' : ''}`} aria-label={activeNote.pinned ? 'Unpin note' : 'Pin note'} title="Pin note" onClick={() => void togglePin(activeNote)}><Pin size={16} /></button>
                <button className="icon-button" aria-label="Download note as text" title="Download note" onClick={downloadNote}><ArrowDownToLine size={17} /></button>
                <button className="icon-button" aria-label="Delete note" title="Delete note" onClick={() => void deleteNote()}><Trash2 size={16} /></button>
              </div>
            </div>
            {saveState === 'error' && <div className="editor-save-error" role="alert">Your latest changes are not saved to the shared notebook. Check your connection, then <button onClick={() => setSaveRetry((value) => value + 1)}>retry saving</button>.</div>}
            <div className="editor-meta">
              <select aria-label="Note category" value={activeNote.category} onChange={(event) => updateActive({ category: event.target.value })}>{Array.from(new Set([...NOTE_CATEGORIES, ...records.notes.map((note) => note.category)])).map((category) => <option key={category}>{category}</option>)}</select>
              <select aria-label="Note folder" value={activeNote.folder_id ?? ''} onChange={(event) => updateActive({ folder_id: event.target.value || null })}><option value="">No folder</option>{records.folders.map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}</select>
              <span>{new Date(activeNote.created_at).toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
            </div>
            <input className="note-title-input" aria-label="Note title" value={activeNote.title} onChange={(event) => updateActive({ title: event.target.value })} placeholder="A title for this thought…" />
            <textarea className="note-content-input" aria-label="Note content" value={activeNote.content} onChange={(event) => updateActive({ content: event.target.value })} placeholder="Let your thoughts find their way onto the page…" />
            <div className="editor-bottom">
              <label className="tags-input"><span>♡</span><input aria-label="Note tags, separated by commas" value={tagDraft} onChange={(event) => { setTagDraft(event.target.value); updateActive({ tags: event.target.value.split(',').map((tag) => tag.trim()).filter(Boolean) }) }} placeholder="Add tags, separated by commas" /></label>
              <span>{activeNote.content.trim() ? activeNote.content.trim().split(/\s+/).length : 0} words</span>
            </div>
          </> : <div className="editor-empty"><BookOpen size={35} /><p>Your notebook is waiting for its first little thought.</p><button className="button button-primary" onClick={() => void createNote()}>Create my first note <Plus size={16} /></button></div>}
        </section>
      </div>
    </div>
  )
}

function RemindersPage({
  records, userId, setRecords, perform,
}: {
  records: UniverseData
  userId: string
  setRecords: (update: (value: UniverseData) => UniverseData) => void
  perform: <T>(work: () => Promise<T>, successMessage?: string) => Promise<T | undefined>
}) {
  const [quoteIndex, setQuoteIndex] = useState(dayIndex(REMINDERS.length))
  const [revealed, setRevealed] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [messageDraft, setMessageDraft] = useState('')
  const [compliment, setCompliment] = useState('')
  const [bottleMessage, setBottleMessage] = useState('')
  const messageFor = (slug: string) => records.personalMessages.find((item) => item.slug === slug)

  async function saveEnvelope(envelope: typeof ENVELOPES[number]) {
    const existing = messageFor(envelope.slug)
    const saved = await perform(() => data.savePersonalMessage(userId, existing ?? null, envelope.slug, envelope.title, messageDraft.trim()), 'Your message was saved.')
    if (saved) {
      setRecords((value) => ({ ...value, personalMessages: [...value.personalMessages.filter((item) => item.slug !== envelope.slug), saved] }))
      setEditing(null)
    }
  }

  return (
    <div className="inner-page">
      <PageHeading eyebrow="A FEW KIND WORDS FOR YOU" title="Little reminders" description="For the days when you need a softer voice in your corner." />
      <section className="featured-quote">
        <span className="eyebrow">TODAY’S LITTLE REMINDER</span>
        <div className="featured-quote-mark">“</div>
        <blockquote>{REMINDERS[quoteIndex]}</blockquote>
        <span className="handwritten">a little note, just for you ♡</span>
        <button className="button button-primary" onClick={() => setQuoteIndex((value) => (value + 1 + Math.floor(Math.random() * (REMINDERS.length - 1))) % REMINDERS.length)}>Give me another reminder <Sparkles size={15} /></button>
      </section>
      <section className="reminders-list-section">
        <div className="section-title-row"><div><span className="eyebrow">KEEP THESE CLOSE</span><h2>Words for every kind of day</h2></div></div>
        <div className="reminder-grid">{REMINDERS.map((message, index) => <article className="reminder-quote-card" key={message}><span className="quote-number">0{index + 1}</span><p>“{message}”</p><span className="quote-card-heart">♡</span></article>)}</div>
      </section>
      <section className="envelopes-section">
        <div className="section-title-row"><div><span className="eyebrow">FOR WHATEVER TODAY FEELS LIKE</span><h2>Open when you need it</h2><p>Pick a little letter. It’ll be right here when you need it.</p></div><span className="envelope-deco">✉</span></div>
        <div className="envelope-grid">{ENVELOPES.map((envelope, index) => {
          const custom = messageFor(envelope.slug)
          const isOpen = revealed === envelope.slug
          return <article className={`envelope-card ${isOpen ? 'envelope-open' : ''}`} key={envelope.slug}>
            <button className="envelope-trigger" onClick={() => { setRevealed(isOpen ? null : envelope.slug); setEditing(null) }}>
              <span className="envelope-art"><span>♡</span><i /></span><strong>{envelope.title}</strong><span className="envelope-open-label">{isOpen ? 'Close letter' : 'Tap to open'} <ChevronDown size={14} /></span>
            </button>
            {isOpen && <div className="envelope-message">
              {editing === envelope.slug ? <>
                <textarea value={messageDraft} onChange={(event) => setMessageDraft(event.target.value)} aria-label={`Personalize ${envelope.title}`} />
                <div className="envelope-edit-actions"><button className="text-button" onClick={() => setEditing(null)}>Cancel</button><button className="button button-primary button-small" onClick={() => void saveEnvelope(envelope)}>Save message</button></div>
              </> : <><p>{custom?.content || envelope.message}</p><button className="text-button" onClick={() => { setMessageDraft(custom?.content || envelope.message); setEditing(envelope.slug) }}><Pencil size={13} /> Personalize this letter</button></>}
            </div>}
            <span className="envelope-number">0{index + 1}</span>
          </article>
        })}</div>
      </section>
      <section className="surprise-panel">
        <div className="surprise-copy"><span className="eyebrow">A VERY IMPORTANT SCIENTIFIC FACT</span><h2>You are pretty wonderful.</h2><p>For proof, tap the little button.</p><button className="button button-primary" onClick={() => setCompliment(COMPLIMENTS[Math.floor(Math.random() * COMPLIMENTS.length)])}>Tell me something nice <Sparkles size={15} /></button>{compliment && <div className="surprise-result">{compliment} ♡</div>}</div>
        <button className="bottle-jar" onClick={() => setBottleMessage(WISHES_FOR_BOTTLE[Math.floor(Math.random() * WISHES_FOR_BOTTLE.length)])} aria-label="Open a message in a bottle"><span className="jar-cap" /><span className="jar-neck" /><span className="jar-body"><span className="jar-paper">✉</span><span className="jar-shine" /></span><span className="jar-caption">message<br />in a bottle</span></button>
        {bottleMessage && <div className="bottle-note">{bottleMessage}<button aria-label="Close message" onClick={() => setBottleMessage('')}><X size={14} /></button></div>}
      </section>
    </div>
  )
}

function MorePage({
  records, userId, setRecords, perform, onNavigate, onLogout,
}: {
  records: UniverseData
  userId: string
  setRecords: (update: (value: UniverseData) => UniverseData) => void
  perform: <T>(work: () => Promise<T>, successMessage?: string) => Promise<T | undefined>
  onNavigate: (page: Page) => void
  onLogout: () => Promise<void>
}) {
  const [wishDraft, setWishDraft] = useState('')
  const [testName, setTestName] = useState('')
  const [testDate, setTestDate] = useState(new Date().toISOString().slice(0, 10))
  const [scores, setScores] = useState({ Physics: '', Chemistry: '', Biology: '' })
  const [reflection, setReflection] = useState('')
  const [showTestForm, setShowTestForm] = useState(false)

  async function addWish(event: FormEvent) {
    event.preventDefault()
    if (!wishDraft.trim()) return
    const wish = await perform(() => data.createWish(userId, { content: wishDraft.trim(), completed: false }))
    if (!wish) return
    setRecords((value) => ({ ...value, wishes: [wish, ...value.wishes] }))
    setWishDraft('')
  }

  async function toggleWish(wish: Wish) {
    const updated = await perform(() => data.updateWish(userId, wish.id, { completed: !wish.completed }))
    if (updated) setRecords((value) => ({ ...value, wishes: value.wishes.map((item) => item.id === wish.id ? updated : item) }))
  }

  async function removeWish(wish: Wish) {
    const removed = await perform(() => data.deleteWish(userId, wish.id), 'Wish removed.')
    if (removed !== undefined) setRecords((value) => ({ ...value, wishes: value.wishes.filter((item) => item.id !== wish.id) }))
  }

  async function addTest(event: FormEvent) {
    event.preventDefault()
    if (!testName.trim()) return
    const test = await perform(() => data.createMockTest(userId, {
      name: testName.trim(),
      test_date: testDate,
      physics_score: Number(scores.Physics) || 0,
      chemistry_score: Number(scores.Chemistry) || 0,
      biology_score: Number(scores.Biology) || 0,
      reflection: reflection.trim(),
    }))
    if (!test) return
    setRecords((value) => ({ ...value, mockTests: [test, ...value.mockTests] }))
    setTestName('')
    setScores({ Physics: '', Chemistry: '', Biology: '' })
    setReflection('')
    setShowTestForm(false)
  }

  async function removeTest(test: MockTest) {
    if (!window.confirm(`Delete the test entry “${test.name}”?`)) return
    const removed = await perform(() => data.deleteMockTest(userId, test.id), 'Test entry deleted.')
    if (removed !== undefined) setRecords((value) => ({ ...value, mockTests: value.mockTests.filter((item) => item.id !== test.id) }))
  }

  const chartMax = Math.max(1, ...records.mockTests.map((test) => test.physics_score + test.chemistry_score + test.biology_score))
  const completedWishes = records.wishes.filter((wish) => wish.completed).length

  return (
    <div className="inner-page">
      <PageHeading eyebrow="THE LITTLE EXTRA THINGS" title="More of your universe" description="Dreams, milestones, and all the things you’re becoming." right={<button className="button button-soft logout-button" onClick={() => void onLogout()}><LogOut size={16} /> Sign out</button>} />
      <section className="wish-card paper-card">
        <div className="wish-heading"><div className="wish-flower"><Star size={20} /></div><div><span className="eyebrow">LITTLE BY LITTLE</span><h2>Your wish list</h2><p>Big dreams, tiny plans, lovely things to look forward to.</p></div><div className="wish-count">{completedWishes}<span>of {records.wishes.length} wishes</span></div></div>
        <form className="wish-add-form" onSubmit={(event) => void addWish(event)}><input aria-label="Add a wish" value={wishDraft} onChange={(event) => setWishDraft(event.target.value)} placeholder="Something you hope to do, see, or become…" /><button className="button button-primary"><Plus size={17} /> Add a wish</button></form>
        {records.wishes.length ? <div className="wish-list">{records.wishes.slice().sort((a, b) => Number(a.completed) - Number(b.completed)).map((wish) => <div className={`wish-row ${wish.completed ? 'wish-complete' : ''}`} key={wish.id}><button className="task-check" aria-label={wish.completed ? 'Mark wish incomplete' : 'Mark wish complete'} onClick={() => void toggleWish(wish)}>{wish.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}</button><span>{wish.content}</span><button className="icon-button small-action" aria-label={`Delete wish: ${wish.content}`} onClick={() => void removeWish(wish)}><Trash2 size={15} /></button></div>)}</div> : <div className="soft-empty small-empty"><span>☆</span><p>Your dreams deserve a little place to land.</p></div>}
      </section>

      <section className="test-journal paper-card">
        <div className="section-title-row"><div><span className="eyebrow">LOOK HOW FAR YOU’VE COME</span><h2>Mock test journal</h2><p>Every result is a snapshot, not the whole story.</p></div><button className="button button-soft" onClick={() => setShowTestForm((value) => !value)}><Plus size={16} /> Record a test</button></div>
        {showTestForm && <form className="test-form" onSubmit={(event) => void addTest(event)}>
          <div className="test-form-top"><input required value={testName} onChange={(event) => setTestName(event.target.value)} placeholder="Test name" aria-label="Test name" /><input type="date" value={testDate} onChange={(event) => setTestDate(event.target.value)} aria-label="Test date" /></div>
          <div className="score-inputs">{SUBJECTS.map((subject) => <label key={subject}>{subject}<input type="number" min="0" value={scores[subject]} onChange={(event) => setScores((value) => ({ ...value, [subject]: event.target.value }))} placeholder="Score" /></label>)}</div>
          <textarea value={reflection} onChange={(event) => setReflection(event.target.value)} placeholder="A little reflection (optional)…" aria-label="Test reflection" />
          <button className="button button-primary"><Check size={16} /> Save test</button>
        </form>}
        {records.mockTests.length ? <div className="mock-chart" aria-label="Mock test total scores compared with your personal best">
          <div className="chart-y-label">TOTAL SCORE · RELATIVE TO YOUR PERSONAL BEST</div>
          <div className="chart-bars">{records.mockTests.slice().sort((a, b) => a.test_date.localeCompare(b.test_date)).map((test) => {
            const total = test.physics_score + test.chemistry_score + test.biology_score
            return <div className="chart-column" key={test.id}><span className="chart-total">{total}</span><div className="chart-bar-track"><span style={{ height: `${Math.max(4, total / chartMax * 100)}%` }} /></div><span className="chart-label">{new Date(`${test.test_date}T12:00:00`).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</span></div>
          })}</div>
        </div> : <div className="soft-empty small-empty"><span>↗</span><p>Your first score will become a marker on your own journey—not a measure of your worth.</p></div>}
        {records.mockTests.length > 0 && <div className="test-entry-list">{records.mockTests.slice().sort((a, b) => b.test_date.localeCompare(a.test_date)).map((test) => {
          const total = test.physics_score + test.chemistry_score + test.biology_score
          return <article className="test-entry" key={test.id}><div><strong>{test.name}</strong><small>{new Date(`${test.test_date}T12:00:00`).toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' })}</small>{test.reflection && <p>{test.reflection}</p>}</div><div className="test-scores"><span>P <b>{test.physics_score}</b></span><span>C <b>{test.chemistry_score}</b></span><span>B <b>{test.biology_score}</b></span><strong>{total}</strong></div><button className="icon-button small-action" aria-label={`Delete ${test.name}`} onClick={() => void removeTest(test)}><Trash2 size={15} /></button></article>
        })}</div>}
      </section>

      <section className="more-links">
        <button className="more-link-card" onClick={() => onNavigate('notes')}><span className="more-link-icon"><NotebookPen size={19} /></span><span><strong>Back to your notebook</strong><small>Pick up a thought where you left off</small></span><ChevronRight size={18} /></button>
        <button className="more-link-card" onClick={() => onNavigate('reminders')}><span className="more-link-icon"><Heart size={19} /></span><span><strong>Find a kind word</strong><small>Letters for the days you need them</small></span><ChevronRight size={18} /></button>
      </section>
      <div className="privacy-note"><Heart size={14} /> Your little universe is private to your account.</div>
    </div>
  )
}
