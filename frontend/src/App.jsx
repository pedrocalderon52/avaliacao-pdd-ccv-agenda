import { useMemo, useState } from 'react'
import './App.css'

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const priorities = ['Low', 'Normal', 'High', 'Critical']

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function endOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0)
}

function addMonths(date, delta) {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1)
}

function getCalendarDays(monthDate) {
  const start = startOfMonth(monthDate)
  const end = endOfMonth(monthDate)
  const startWeekday = (start.getDay() + 6) % 7
  const daysInMonth = end.getDate()
  const days = []
  const totalCells = Math.ceil((startWeekday + daysInMonth) / 7) * 7

  for (let i = 0; i < totalCells; i += 1) {
    const dayOffset = i - startWeekday
    const date = new Date(monthDate.getFullYear(), monthDate.getMonth(), dayOffset + 1)
    const isCurrentMonth = dayOffset >= 0 && dayOffset < daysInMonth
    const today = new Date()
    const isToday =
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()

    days.push({
      key: date.toISOString(),
      date,
      label: date.getDate(),
      isCurrentMonth,
      isToday,
    })
  }

  return days
}

function formatMonthTitle(date) {
  return date.toLocaleString('en-US', { month: 'long', year: 'numeric' })
}

function formatDateInput(date) {
  if (!date) return ''
  return date.toISOString().slice(0, 10)
}

function App() {
  const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(new Date()))
  const [events, setEvents] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState(() => new Date())
  const [formData, setFormData] = useState({
    title: '',
    priority: 'Normal',
    startDate: formatDateInput(new Date()),
    startTime: '09:00',
    endDate: formatDateInput(new Date()),
    endTime: '10:00',
    location: '',
    notes: '',
  })

  const calendarDays = useMemo(() => getCalendarDays(currentMonth), [currentMonth])

  const eventsByDay = useMemo(() => {
    return events.reduce((acc, event) => {
      const key = event.startDate
      if (!acc[key]) acc[key] = []
      acc[key].push(event)
      return acc
    }, {})
  }, [events])

  function openNewEvent(date) {
    const dateString = formatDateInput(date)
    setSelectedDate(date)
    setFormData((prev) => ({
      ...prev,
      startDate: dateString,
      endDate: dateString,
    }))
    setIsModalOpen(true)
  }

  function closeModal() {
    setIsModalOpen(false)
  }

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!formData.title.trim()) return

    const newEvent = {
      id: crypto.randomUUID(),
      ...formData,
    }
    setEvents((prev) => [...prev, newEvent])
    setIsModalOpen(false)
    setFormData((prev) => ({
      ...prev,
      title: '',
      location: '',
      notes: '',
    }))
  }

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <p className="eyebrow">Agenda</p>
          <h1>Workspace Calendar</h1>
          <p className="subtitle">Create, prioritize, and keep your day in sync.</p>
        </div>
        <div className="topbar-actions">
          <button className="ghost" type="button" onClick={() => setCurrentMonth(addMonths(currentMonth, -1))}>
            Prev
          </button>
          <button className="ghost" type="button" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
            Next
          </button>
          <button className="primary" type="button" onClick={() => openNewEvent(new Date())}>
            New event
          </button>
        </div>
      </header>

      <main className="layout">
        <section className="calendar">
          <div className="calendar-header">
            <h2>{formatMonthTitle(currentMonth)}</h2>
            <div className="legend">
              <span className="dot dot-today" /> Today
              <span className="dot dot-event" /> Event
            </div>
          </div>
          <div className="weekdays">
            {weekDays.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>
          <div className="grid">
            {calendarDays.map((day) => {
              const dayKey = formatDateInput(day.date)
              const dayEvents = eventsByDay[dayKey] || []

              return (
                <button
                  key={day.key}
                  type="button"
                  className={`day ${day.isCurrentMonth ? '' : 'muted'} ${day.isToday ? 'today' : ''}`}
                  onClick={() => openNewEvent(day.date)}
                >
                  <span className="day-number">{day.label}</span>
                  <div className="chips">
                    {dayEvents.slice(0, 2).map((eventItem) => (
                      <span key={eventItem.id} className={`chip priority-${eventItem.priority.toLowerCase()}`}>
                        {eventItem.title}
                      </span>
                    ))}
                    {dayEvents.length > 2 ? (
                      <span className="chip more">+{dayEvents.length - 2} more</span>
                    ) : null}
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        <aside className="side-panel">
          <div className="panel-card">
            <h3>Upcoming</h3>
            <p className="muted-text">Next events based on your latest entries.</p>
            <div className="event-list">
              {events.length === 0 ? (
                <p className="empty">No events yet. Create your first one.</p>
              ) : (
                events
                  .slice()
                  .sort((a, b) => new Date(`${a.startDate}T${a.startTime}`) - new Date(`${b.startDate}T${b.startTime}`))
                  .slice(0, 5)
                  .map((eventItem) => (
                    <div key={eventItem.id} className="event-item">
                      <div>
                        <strong>{eventItem.title}</strong>
                        <span>{eventItem.startDate} · {eventItem.startTime}</span>
                      </div>
                      <span className={`pill priority-${eventItem.priority.toLowerCase()}`}>{eventItem.priority}</span>
                    </div>
                  ))
              )}
            </div>
          </div>

          <div className="panel-card note">
            <h3>Quick tip</h3>
            <p>Click any day in the calendar to create an event instantly.</p>
          </div>
        </aside>
      </main>

      {isModalOpen ? (
        <div className="modal-backdrop" role="presentation" onClick={closeModal}>
          <div className="modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <header>
              <div>
                <p className="eyebrow">New event</p>
                <h2>Create an event</h2>
              </div>
              <button className="ghost" type="button" onClick={closeModal}>
                Close
              </button>
            </header>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <label>
                  Name
                  <input
                    type="text"
                    name="title"
                    placeholder="Team sync"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </label>
                <label>
                  Priority
                  <select name="priority" value={formData.priority} onChange={handleChange}>
                    {priorities.map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Start date
                  <input type="date" name="startDate" value={formData.startDate} onChange={handleChange} />
                </label>
                <label>
                  Start time
                  <input type="time" name="startTime" value={formData.startTime} onChange={handleChange} />
                </label>
                <label>
                  End date
                  <input type="date" name="endDate" value={formData.endDate} onChange={handleChange} />
                </label>
                <label>
                  End time
                  <input type="time" name="endTime" value={formData.endTime} onChange={handleChange} />
                </label>
                <label className="full">
                  Location
                  <input type="text" name="location" placeholder="Meeting room" value={formData.location} onChange={handleChange} />
                </label>
                <label className="full">
                  Notes
                  <textarea name="notes" placeholder="Add details for your event" value={formData.notes} onChange={handleChange} />
                </label>
              </div>
              <footer>
                <p className="muted-text">Scheduled for {selectedDate.toDateString()}</p>
                <button className="primary" type="submit">
                  Save event
                </button>
              </footer>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default App
