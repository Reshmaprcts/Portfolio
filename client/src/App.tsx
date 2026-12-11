import { useCallback, useEffect, useState } from 'react'
import { getDashboard, getTransactions } from './api/portfolioApi'
import { getWatchlist } from './api/watchlistApi'
import Activity from './components/activity/Activity'
import AuthScreen from './components/auth/AuthScreen'
import Overview from './components/dashboard/Overview'
import TransactionDialog from './components/transactions/TransactionDialog'
import WatchlistPanel from './components/watchlist/WatchlistPanel'
import type { AuthResponse, Dashboard, Transaction, User, WatchlistItem } from './types/portfolio'
import './App.css'

type PageView = 'overview' | 'activity'

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('portfolio-token'))
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('portfolio-user')
    return savedUser ? JSON.parse(savedUser) as User : null
  })
  const [dashboard, setDashboard] = useState<Dashboard | null>(null)
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(Boolean(token))
  const [error, setError] = useState('')
  const [view, setView] = useState<PageView>('overview')
  const [showTransaction, setShowTransaction] = useState(false)

  const refreshPortfolio = useCallback(async () => {
    const [summary, items, activity] = await Promise.all([
      getDashboard(),
      getWatchlist(),
      getTransactions(),
    ])
    setDashboard(summary)
    setWatchlist(items)
    setTransactions(activity)
  }, [])

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }

    setLoading(true)
    refreshPortfolio()
      .catch((cause: Error) => {
        setError(cause.message)
        if (cause.message === 'Please sign in again.') signOut()
      })
      .finally(() => setLoading(false))
  }, [token, refreshPortfolio])

  function signOut() {
    localStorage.removeItem('portfolio-token')
    localStorage.removeItem('portfolio-user')
    setToken(null)
    setUser(null)
    setDashboard(null)
  }

  function handleAuthenticated(response: AuthResponse) {
    localStorage.setItem('portfolio-token', response.token)
    localStorage.setItem('portfolio-user', JSON.stringify(response.user))
    setUser(response.user)
    setToken(response.token)
    setError('')
  }

  if (!token || !user) {
    return <AuthScreen onAuthenticated={handleAuthenticated} />
  }

  if (loading || !dashboard) {
    return (
      <div className="loading-screen">
        <div className="brand-mark">P</div>
        <span>Getting your portfolio ready...</span>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Folio home">
          <span className="brand-mark">P</span>
          <span>folio<span className="brand-dot">.</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="nav-links" aria-label="Main navigation">
          <button className={view === 'overview' ? 'nav-item active' : 'nav-item'} onClick={() => setView('overview')}>
            <span className="nav-icon">◫</span> Overview
          </button>
          <button className={view === 'activity' ? 'nav-item active' : 'nav-item'} onClick={() => setView('activity')}>
            <span className="nav-icon">↔</span> Activity
          </button>
        </nav>
        <WatchlistPanel items={watchlist} onChanged={refreshPortfolio} onError={setError} />
        <div className="sidebar-bottom">
          <div className="user-avatar">{user.displayName.slice(0, 1).toUpperCase()}</div>
          <div className="user-summary">
            <strong>{user.displayName}</strong>
            <small>Personal account</small>
          </div>
          <button className="signout-button" onClick={signOut} aria-label="Sign out" title="Sign out">↗</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="eyebrow">{view === 'overview' ? 'YOUR MONEY, IN FOCUS' : 'YOUR PORTFOLIO JOURNAL'}</div>
            <h1>{view === 'overview' ? 'Overview' : 'Activity'}</h1>
          </div>
          <button className="button button-primary" onClick={() => setShowTransaction(true)}>
            <span className="button-plus">+</span> Add transaction
          </button>
        </header>

        {error && (
          <div className="notice" role="alert">
            {error}
            <button onClick={() => setError('')} aria-label="Dismiss">×</button>
          </div>
        )}

        {view === 'overview' ? (
          <Overview
            dashboard={dashboard}
            transactions={transactions}
            onShowActivity={() => setView('activity')}
            onAddTransaction={() => setShowTransaction(true)}
          />
        ) : (
          <Activity transactions={transactions} />
        )}
      </main>

      {showTransaction && (
        <TransactionDialog
          onClose={() => setShowTransaction(false)}
          onSaved={async () => {
            await refreshPortfolio()
            setShowTransaction(false)
            setError('')
          }}
          onError={setError}
        />
      )}
    </div>
  )
}

export default App
