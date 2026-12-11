import { useState } from 'react'
import type { FormEvent } from 'react'
import { signIn, signUp } from '../../api/authApi'
import type { AuthResponse } from '../../types/portfolio'

type AuthMode = 'login' | 'signup'

type AuthScreenProps = {
  onAuthenticated: (response: AuthResponse) => void
}

export default function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>('signup')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email'))
    const password = String(form.get('password'))

    try {
      const response = mode === 'signup'
        ? await signUp({ email, password, displayName: String(form.get('name') ?? '') })
        : await signIn({ email, password })
      onAuthenticated(response)
    } catch (cause) {
      setError((cause as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-decoration decoration-one" />
      <div className="auth-decoration decoration-two" />
      <a className="brand auth-brand" href="#">
        <span className="brand-mark">P</span>
        <span>folio<span className="brand-dot">.</span></span>
      </a>
      <div className="auth-card">
        <div className="auth-kicker"><span className="status-dot" /> A LITTLE MORE CLARITY</div>
        <h1>{mode === 'signup' ? 'Make room for\nyour next big thing.' : 'Welcome back.'}</h1>
        <p className="auth-intro">
          {mode === 'signup' ? 'A calmer way to keep track of your investments.' : 'Your portfolio is right where you left it.'}
        </p>
        <form className="auth-form" onSubmit={submit}>
          {mode === 'signup' && (
            <label>
              Your name
              <input name="name" autoComplete="name" placeholder="Alex Morgan" required maxLength={80} />
            </label>
          )}
          <label>
            Email address
            <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              placeholder="At least 8 characters"
              required
              minLength={mode === 'signup' ? 8 : undefined}
            />
          </label>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-primary auth-submit" disabled={busy}>
            {busy ? 'One moment...' : mode === 'signup' ? 'Create your account' : 'Sign in'} <span>→</span>
          </button>
        </form>
        <div className="auth-switch">
          {mode === 'signup' ? 'Already have an account?' : 'New to folio?'}
          <button onClick={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setError('') }}>
            {mode === 'signup' ? 'Sign in' : 'Create an account'}
          </button>
        </div>
        <p className="auth-disclaimer">Your financial data stays yours. This is a tracking tool, not investment advice.</p>
      </div>
      <div className="auth-footer">A clearer view of your financial picture.</div>
    </div>
  )
}
