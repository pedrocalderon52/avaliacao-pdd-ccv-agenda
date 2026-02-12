import { useEffect, useMemo, useState } from 'react'
import './App.css'

const priorityKeys = ['low', 'normal', 'high', 'critical']
const TOKEN_STORAGE_KEY = 'agenda_auth_token'
const rawApiUrl = import.meta.env.VITE_API_URL
const API_BASE_URL = rawApiUrl && rawApiUrl.trim() ? rawApiUrl.trim().replace(/\/+$/, '') : 'http://localhost:8001'

const locales = {
  en: {
    code: 'en-US',
    label: 'English',
    weekDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    priorityLabels: {
      low: 'Low',
      normal: 'Normal',
      high: 'High',
      critical: 'Critical',
    },
    title: 'Workspace Calendar',
    subtitle: 'Create, prioritize, and keep your day in sync.',
    prev: 'Prev',
    next: 'Next',
    newEvent: 'New event',
    today: 'Today',
    event: 'Event',
    upcoming: 'Upcoming',
    upcomingHint: 'Next events based on your latest entries.',
    empty: 'No events yet. Create your first one.',
    quickTipTitle: 'Quick tip',
    quickTipBody: 'Click any day in the calendar to create an event instantly.',
    createEvent: 'Create an event',
    close: 'Close',
    name: 'Name',
    priority: 'Priority',
    startDate: 'Start date',
    startTime: 'Start time',
    endDate: 'End date',
    endTime: 'End time',
    location: 'Location',
    notes: 'Notes',
    save: 'Save event',
    saving: 'Saving...',
    scheduledFor: 'Scheduled for',
    language: 'Language',
    loadError: 'Could not load events from server.',
    saveError: 'Could not save event.',
    loginTitle: 'Sign in',
    registerTitle: 'Create account',
    authHint: 'Use your account to access your private calendar.',
    username: 'Username',
    password: 'Password',
    login: 'Login',
    register: 'Register',
    switchToRegister: 'No account? Register',
    switchToLogin: 'Already have an account? Login',
    logout: 'Logout',
    authError: 'Authentication failed.',
    welcome: 'Welcome',
  },
  pt: {
    code: 'pt-BR',
    label: 'Português',
    weekDays: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
    priorityLabels: {
      low: 'Baixa',
      normal: 'Normal',
      high: 'Alta',
      critical: 'Crítica',
    },
    title: 'Agenda de Trabalho',
    subtitle: 'Crie, priorize e mantenha seu dia em sincronia.',
    prev: 'Anterior',
    next: 'Próximo',
    newEvent: 'Novo evento',
    today: 'Hoje',
    event: 'Evento',
    upcoming: 'Próximos',
    upcomingHint: 'Próximos eventos com base nos seus registros.',
    empty: 'Nenhum evento ainda. Crie o primeiro.',
    quickTipTitle: 'Dica rápida',
    quickTipBody: 'Clique em qualquer dia do calendário para criar um evento.',
    createEvent: 'Criar evento',
    close: 'Fechar',
    name: 'Nome',
    priority: 'Prioridade',
    startDate: 'Data de início',
    startTime: 'Hora de início',
    endDate: 'Data de fim',
    endTime: 'Hora de fim',
    location: 'Local',
    notes: 'Notas',
    save: 'Salvar evento',
    saving: 'Salvando...',
    scheduledFor: 'Agendado para',
    language: 'Idioma',
    loadError: 'Não foi possível carregar os eventos do servidor.',
    saveError: 'Não foi possível salvar o evento.',
    loginTitle: 'Entrar',
    registerTitle: 'Criar conta',
    authHint: 'Use sua conta para acessar sua agenda privada.',
    username: 'Usuário',
    password: 'Senha',
    login: 'Entrar',
    register: 'Registrar',
    switchToRegister: 'Não tem conta? Registrar',
    switchToLogin: 'Já tem conta? Entrar',
    logout: 'Sair',
    authError: 'Falha na autenticação.',
    welcome: 'Bem-vindo',
  },
}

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

function formatMonthTitle(date, locale) {
  const title = date.toLocaleString(locale, { month: 'long', year: 'numeric' })
  return title.charAt(0).toUpperCase() + title.slice(1)
}

function formatDateInput(date) {
  if (!date) return ''
  return date.toISOString().slice(0, 10)
}

function mapApiEventToUiEvent(apiEvent) {
  return {
    id: apiEvent.id,
    title: apiEvent.title,
    priority: apiEvent.priority,
    startDate: apiEvent.start_date,
    startTime: (apiEvent.start_time || '').slice(0, 5),
    endDate: apiEvent.end_date,
    endTime: (apiEvent.end_time || '').slice(0, 5),
    location: apiEvent.location || '',
    notes: apiEvent.notes || '',
  }
}

function mapUiEventToApiPayload(uiEvent) {
  return {
    title: uiEvent.title,
    priority: uiEvent.priority,
    start_date: uiEvent.startDate,
    start_time: `${uiEvent.startTime}:00`,
    end_date: uiEvent.endDate,
    end_time: `${uiEvent.endTime}:00`,
    location: uiEvent.location,
    notes: uiEvent.notes,
  }
}

function App() {
  const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(new Date()))
  const [events, setEvents] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState(() => new Date())
  const [language, setLanguage] = useState('pt')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '')
  const [currentUser, setCurrentUser] = useState(null)
  const [authMode, setAuthMode] = useState('login')
  const [authError, setAuthError] = useState('')
  const [authForm, setAuthForm] = useState({ username: '', password: '' })
  const [isAuthLoading, setIsAuthLoading] = useState(false)
  const copy = locales[language]
  const [formData, setFormData] = useState({
    title: '',
    priority: 'normal',
    startDate: formatDateInput(new Date()),
    startTime: '09:00',
    endDate: formatDateInput(new Date()),
    endTime: '10:00',
    location: '',
    notes: '',
  })

  const calendarDays = useMemo(() => getCalendarDays(currentMonth), [currentMonth])

  async function requestApi(path, options = {}) {
    const headers = { ...(options.headers || {}) }
    if (token) headers.Authorization = `Bearer ${token}`

    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    })

    if (response.status === 401) {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      setToken('')
      setCurrentUser(null)
      setEvents([])
      throw new Error(copy.authError)
    }

    return response
  }

  async function loadEvents() {
    if (!token) return

    setErrorMessage('')
    try {
      const response = await requestApi('/events')
      if (!response.ok) {
        throw new Error(`${copy.loadError} (${response.status})`)
      }
      const data = await response.json()
      setEvents(data.map(mapApiEventToUiEvent))
    } catch (error) {
      setErrorMessage(error.message || copy.loadError)
    }
  }

  useEffect(() => {
    async function resolveSession() {
      if (!token) return
      setIsAuthLoading(true)
      setAuthError('')
      try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (!response.ok) throw new Error(copy.authError)

        const user = await response.json()
        setCurrentUser(user)
      } catch {
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        setToken('')
        setCurrentUser(null)
      } finally {
        setIsAuthLoading(false)
      }
    }

    resolveSession()
  }, [token, copy.authError])

  useEffect(() => {
    if (token && currentUser) {
      loadEvents()
    }
  }, [token, currentUser])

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

  function handleAuthChange(event) {
    const { name, value } = event.target
    setAuthForm((prev) => ({ ...prev, [name]: value }))
  }

  async function handleAuthSubmit(event) {
    event.preventDefault()
    if (!authForm.username.trim() || !authForm.password) return

    setIsAuthLoading(true)
    setAuthError('')
    try {
      if (authMode === 'register') {
        const registerResponse = await fetch(`${API_BASE_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: authForm.username.trim(),
            password: authForm.password,
          }),
        })

        if (!registerResponse.ok && registerResponse.status !== 409) {
          throw new Error(copy.authError)
        }
      }

      const loginResponse = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: authForm.username.trim(),
          password: authForm.password,
        }),
      })

      if (!loginResponse.ok) throw new Error(copy.authError)

      const data = await loginResponse.json()
      localStorage.setItem(TOKEN_STORAGE_KEY, data.access_token)
      setToken(data.access_token)
      setCurrentUser(data.user)
      setAuthForm({ username: '', password: '' })
      setAuthMode('login')
    } catch {
      setAuthError(copy.authError)
    } finally {
      setIsAuthLoading(false)
    }
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken('')
    setCurrentUser(null)
    setEvents([])
    setErrorMessage('')
    setIsModalOpen(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!formData.title.trim() || isSaving) return

    setIsSaving(true)
    setErrorMessage('')
    try {
      const response = await requestApi('/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mapUiEventToApiPayload(formData)),
      })

      if (!response.ok) {
        throw new Error(`${copy.saveError} (${response.status})`)
      }

      const savedEvent = await response.json()
      setEvents((prev) => [...prev, mapApiEventToUiEvent(savedEvent)])
      setIsModalOpen(false)
      setFormData((prev) => ({
        ...prev,
        title: '',
        location: '',
        notes: '',
      }))
    } catch (error) {
      setErrorMessage(error.message || copy.saveError)
    } finally {
      setIsSaving(false)
    }
  }

  if (!token || !currentUser) {
    return (
      <div className="page auth-shell">
        <div className="panel-card auth-card">
          <p className="eyebrow">Agenda</p>
          <h2>{authMode === 'login' ? copy.loginTitle : copy.registerTitle}</h2>
          <p className="muted-text">{copy.authHint}</p>

          <form onSubmit={handleAuthSubmit} className="auth-form">
            <label>
              {copy.username}
              <input
                type="text"
                name="username"
                value={authForm.username}
                onChange={handleAuthChange}
                autoComplete="username"
                minLength={3}
                required
              />
            </label>
            <label>
              {copy.password}
              <input
                type="password"
                name="password"
                value={authForm.password}
                onChange={handleAuthChange}
                autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                minLength={8}
                required
              />
            </label>

            {authError ? <p className="empty">{authError}</p> : null}

            <button className="primary" type="submit" disabled={isAuthLoading}>
              {isAuthLoading ? copy.saving : authMode === 'login' ? copy.login : copy.register}
            </button>
          </form>

          <button
            className="ghost auth-switch"
            type="button"
            onClick={() => {
              setAuthMode((prev) => (prev === 'login' ? 'register' : 'login'))
              setAuthError('')
            }}
          >
            {authMode === 'login' ? copy.switchToRegister : copy.switchToLogin}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <p className="eyebrow">Agenda</p>
          <h1>{copy.title}</h1>
          <p className="subtitle">
            {copy.subtitle} {copy.welcome}, {currentUser.username}.
          </p>
        </div>
        <div className="topbar-actions">
          <button className="ghost" type="button" onClick={() => setCurrentMonth(addMonths(currentMonth, -1))}>
            <i className="bi bi-chevron-left" aria-hidden="true" /> {copy.prev}
          </button>
          <button className="ghost" type="button" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
            {copy.next} <i className="bi bi-chevron-right" aria-hidden="true" />
          </button>
          <button
            className="ghost"
            type="button"
            onClick={() => setLanguage((prev) => (prev === 'pt' ? 'en' : 'pt'))}
          >
            <i className="bi bi-translate" aria-hidden="true" /> {copy.language}: {locales[language].label}
          </button>
          <button className="ghost" type="button" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right" aria-hidden="true" /> {copy.logout}
          </button>
          <button className="primary" type="button" onClick={() => openNewEvent(new Date())}>
            <i className="bi bi-plus-lg" aria-hidden="true" /> {copy.newEvent}
          </button>
        </div>
      </header>

      <main className="layout">
        <section className="calendar">
          <div className="calendar-header">
            <h2>{formatMonthTitle(currentMonth, copy.code)}</h2>
            <div className="legend">
              <span className="dot dot-today" /> {copy.today}
              <span className="dot dot-event" /> {copy.event}
            </div>
          </div>
          <div className="weekdays">
            {copy.weekDays.map((day) => (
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
                      <span key={eventItem.id} className={`chip priority-${eventItem.priority}`}>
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
            <h3>
              <i className="bi bi-calendar-event" aria-hidden="true" /> {copy.upcoming}
            </h3>
            <p className="muted-text">{copy.upcomingHint}</p>
            {errorMessage ? <p className="empty">{errorMessage}</p> : null}
            <div className="event-list">
              {events.length === 0 ? (
                <p className="empty">{copy.empty}</p>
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
                      <span className={`pill priority-${eventItem.priority}`}>
                        {copy.priorityLabels[eventItem.priority] ?? eventItem.priority}
                      </span>
                    </div>
                  ))
              )}
            </div>
          </div>

          <div className="panel-card note">
            <h3>
              <i className="bi bi-lightbulb" aria-hidden="true" /> {copy.quickTipTitle}
            </h3>
            <p>{copy.quickTipBody}</p>
          </div>
        </aside>
      </main>

      {isModalOpen ? (
        <div className="modal-backdrop" role="presentation" onClick={closeModal}>
          <div className="modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <header>
              <div>
                <p className="eyebrow">{copy.newEvent}</p>
                <h2>{copy.createEvent}</h2>
              </div>
              <button className="ghost" type="button" onClick={closeModal}>
                <i className="bi bi-x-lg" aria-hidden="true" /> {copy.close}
              </button>
            </header>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <label>
                  {copy.name}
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
                  {copy.priority}
                  <select name="priority" value={formData.priority} onChange={handleChange}>
                    {priorityKeys.map((priorityKey) => (
                      <option key={priorityKey} value={priorityKey}>
                        {copy.priorityLabels[priorityKey]}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {copy.startDate}
                  <input type="date" name="startDate" value={formData.startDate} onChange={handleChange} />
                </label>
                <label>
                  {copy.startTime}
                  <input type="time" name="startTime" value={formData.startTime} onChange={handleChange} />
                </label>
                <label>
                  {copy.endDate}
                  <input type="date" name="endDate" value={formData.endDate} onChange={handleChange} />
                </label>
                <label>
                  {copy.endTime}
                  <input type="time" name="endTime" value={formData.endTime} onChange={handleChange} />
                </label>
                <label className="full">
                  {copy.location}
                  <input type="text" name="location" placeholder="Meeting room" value={formData.location} onChange={handleChange} />
                </label>
                <label className="full">
                  {copy.notes}
                  <textarea name="notes" placeholder="Add details for your event" value={formData.notes} onChange={handleChange} />
                </label>
              </div>
              <footer>
                <p className="muted-text">
                  {copy.scheduledFor} {selectedDate.toLocaleDateString(copy.code, { dateStyle: 'full' })}
                </p>
                <button className="primary" type="submit" disabled={isSaving}>
                  <i className="bi bi-check2-circle" aria-hidden="true" /> {isSaving ? copy.saving : copy.save}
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
