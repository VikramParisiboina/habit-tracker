import { useEffect, useMemo, useState } from 'react'
import {
  Activity, Check, CheckCheck, Circle, Flame, Leaf, Plus, Search,
  Sparkles, Target, Trash2, X,
} from 'lucide-react'
import './App.css'

const STORAGE_KEY = 'habitflow-data-v1'
const todayKey = () => {
  const now = new Date()
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
  return localDate.toISOString().slice(0, 10)
}

const starterHabits = [
  { id: 'starter-1', name: 'Morning exercise', emoji: '🏃', history: {} },
  { id: 'starter-2', name: 'Read 10 pages', emoji: '📚', history: {} },
  { id: 'starter-3', name: 'Drink enough water', emoji: '💧', history: {} },
  { id: 'starter-4', name: 'Practice coding', emoji: '💻', history: {} },
]

function loadHabits() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return starterHabits
    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed : starterHabits
  } catch {
    return starterHabits
  }
}

const filters = [
  { id: 'all', label: 'All habits' },
  { id: 'completed', label: 'Completed' },
  { id: 'incomplete', label: 'To do' },
]

function App() {
  const [habits, setHabits] = useState(loadHabits)
  const [filter, setFilter] = useState('all')
  const [habitName, setHabitName] = useState('')
  const [habitEmoji, setHabitEmoji] = useState('✨')
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [today, setToday] = useState(todayKey)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits))
  }, [habits])

  // Keep today's status correct if the app stays open across midnight.
  useEffect(() => {
    const timer = window.setInterval(() => {
      const currentDate = todayKey()
      setToday(previous => previous === currentDate ? previous : currentDate)
    }, 30000)
    return () => window.clearInterval(timer)
  }, [])

  const completedCount = habits.filter(habit => Boolean(habit.history?.[today])).length
  const totalCount = habits.length
  const progress = totalCount ? Math.round((completedCount / totalCount) * 100) : 0
  const remaining = totalCount - completedCount

  const visibleHabits = useMemo(() => {
    return habits.filter(habit => {
      const done = Boolean(habit.history?.[today])
      const matchesFilter = filter === 'all' ||
        (filter === 'completed' && done) ||
        (filter === 'incomplete' && !done)
      return matchesFilter && habit.name.toLowerCase().includes(search.toLowerCase())
    })
  }, [habits, filter, search, today])

  function addHabit(event) {
    event.preventDefault()
    const name = habitName.trim()
    if (!name) return
    setHabits(current => [
      { id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`, name, emoji: habitEmoji, history: {} },
      ...current,
    ])
    setHabitName('')
    setHabitEmoji('✨')
    setShowForm(false)
  }

  function toggleHabit(id) {
    setHabits(current => current.map(habit => {
      if (habit.id !== id) return habit
      const history = { ...(habit.history || {}) }
      if (history[today]) delete history[today]
      else history[today] = true
      return { ...habit, history }
    }))
  }

  function deleteHabit(id) {
    setHabits(current => current.filter(habit => habit.id !== id))
  }

  const dateLabel = new Intl.DateTimeFormat('en', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  }).format(new Date(`${today}T12:00:00`))

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="HabitFlow home">
          <span className="brand-mark"><Leaf size={21} /></span>
          <span>habit<span className="brand-light">flow</span></span>
        </a>
        <div className="topbar-right">
          <span className="today-pill"><span className="live-dot" /> Your daily reset</span>
          <div className="avatar">H</div>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14} /> SMALL STEPS, BIG CHANGE</div>
          <h1>Make today <span>count.</span></h1>
          <p className="date-line">{dateLabel}</p>
          <p className="hero-description">Build a routine you’re proud of. One habit at a time.</p>
        </div>
        <div className="hero-decoration" aria-hidden="true">
          <div className="sun-shape"><Leaf size={54} strokeWidth={1.25} /></div>
          <span className="decor-dot dot-one" /><span className="decor-dot dot-two" />
          <span className="decor-line" />
        </div>
      </section>

      <section className="stats-grid" aria-label="Daily progress">
        <article className="stat-card progress-card">
          <div className="stat-heading"><span className="stat-icon green"><Target size={18} /></span><span>Daily progress</span></div>
          <div className="progress-numbers"><strong>{progress}<small>%</small></strong><span>{completedCount} of {totalCount} done</span></div>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
          <p className="stat-foot">{totalCount === 0 ? 'Add a habit to get started.' : progress === 100 ? 'Amazing! You completed every habit.' : `${remaining} ${remaining === 1 ? 'habit' : 'habits'} left for today`}</p>
        </article>
        <article className="stat-card">
          <div className="stat-heading"><span className="stat-icon amber"><CheckCheck size={18} /></span><span>Completed</span></div>
          <div className="simple-stat">{completedCount}<span>/{totalCount}</span></div>
          <p className="stat-foot">Habits checked off today</p>
        </article>
        <article className="stat-card">
          <div className="stat-heading"><span className="stat-icon purple"><Flame size={18} /></span><span>Keep it going</span></div>
          <div className="simple-stat">{remaining}<span> left</span></div>
          <p className="stat-foot">A little progress is still progress</p>
        </article>
      </section>

      <section className="habits-section">
        <div className="section-heading">
          <div>
            <div className="section-kicker"><Activity size={14} /> YOUR ROUTINE</div>
            <h2>Today’s habits <span className="count-badge">{totalCount}</span></h2>
          </div>
          <button className="primary-button" onClick={() => setShowForm(value => !value)}>
            {showForm ? <X size={17} /> : <Plus size={18} />}
            {showForm ? 'Close' : 'Add habit'}
          </button>
        </div>

        {showForm && (
          <form className="add-form" onSubmit={addHabit}>
            <label className="form-field emoji-field">
              <span>Icon</span>
              <select value={habitEmoji} onChange={event => setHabitEmoji(event.target.value)} aria-label="Choose habit icon">
                {['✨', '🏃', '📚', '💧', '💻', '🧘', '🥗', '✍️', '🎯', '🌱', '🎨', '😴'].map(emoji => <option key={emoji}>{emoji}</option>)}
              </select>
            </label>
            <label className="form-field name-field">
              <span>Habit name</span>
              <input autoFocus maxLength={60} value={habitName} onChange={event => setHabitName(event.target.value)} placeholder="e.g. Take a 20-minute walk" />
            </label>
            <button className="primary-button form-submit" type="submit" disabled={!habitName.trim()}><Plus size={17} /> Save habit</button>
          </form>
        )}

        <div className="list-toolbar">
          <div className="filter-tabs" role="tablist" aria-label="Filter habits">
            {filters.map(item => (
              <button key={item.id} role="tab" aria-selected={filter === item.id} className={`filter-tab ${filter === item.id ? 'active' : ''}`} onClick={() => setFilter(item.id)}>
                {item.label}
                {item.id === 'all' && <span>{totalCount}</span>}
                {item.id === 'completed' && <span>{completedCount}</span>}
                {item.id === 'incomplete' && <span>{remaining}</span>}
              </button>
            ))}
          </div>
          <label className="search-box">
            <Search size={16} />
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Find a habit" aria-label="Search habits" />
            {search && <button onClick={() => setSearch('')} aria-label="Clear search" type="button"><X size={14} /></button>}
          </label>
        </div>

        <div className="habit-list">
          {visibleHabits.length > 0 ? visibleHabits.map(habit => {
            const done = Boolean(habit.history?.[today])
            return (
              <article className={`habit-row ${done ? 'is-done' : ''}`} key={habit.id}>
                <button className={`completion-button ${done ? 'checked' : ''}`} onClick={() => toggleHabit(habit.id)} aria-label={`${done ? 'Mark' : 'Mark'} ${habit.name} ${done ? 'incomplete' : 'complete'}`} title={done ? 'Mark as incomplete' : 'Mark as complete'}>
                  {done ? <Check size={19} strokeWidth={2.7} /> : <Circle size={22} strokeWidth={1.7} />}
                </button>
                <div className="habit-emoji">{habit.emoji || '✨'}</div>
                <div className="habit-info">
                  <h3>{habit.name}</h3>
                  <p>{done ? 'Nice work — completed today' : 'You’ve got this. Keep going!'}</p>
                </div>
                <span className={`status-label ${done ? 'status-done' : 'status-pending'}`}>{done ? 'Completed' : 'In progress'}</span>
                <button className="delete-button" onClick={() => deleteHabit(habit.id)} aria-label={`Delete ${habit.name}`} title="Delete habit"><Trash2 size={17} /></button>
              </article>
            )
          }) : (
            <div className="empty-state">
              <div className="empty-icon">{search ? <Search size={25} /> : <Leaf size={27} />}</div>
              <h3>{search ? 'No matching habits' : filter === 'completed' ? 'Nothing completed yet' : filter === 'incomplete' ? 'All caught up!' : 'A fresh start begins here'}</h3>
              <p>{search ? 'Try another search term.' : filter === 'completed' ? 'Complete a habit and it will show up here.' : filter === 'incomplete' ? 'You have completed all your habits for today.' : 'Add your first habit and start building a better routine.'}</p>
              {filter === 'all' && !search && <button className="text-button" onClick={() => setShowForm(true)}>Add your first habit <Plus size={15} /></button>}
            </div>
          )}
        </div>
        <p className="privacy-note"><span><Check size={12} /></span> Your habits are saved on this device automatically.</p>
      </section>

      <footer className="footer"><span>Made for your better days</span><span>© {new Date().getFullYear()} HabitFlow</span></footer>
    </main>
  )
}

export default App
