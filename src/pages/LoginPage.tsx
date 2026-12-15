import { useState, type FormEvent } from 'react'
import { ArrowRight, LockKeyhole, Mail } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { useAuth } from '../hooks/useAuth'
import { getAuthErrorMessage } from '../utils/authErrors'

export function LoginPage() {
  const { session, isLoading, signIn, configurationError, initializationError } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const redirectTo =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/'

  if (isLoading) {
    return (
      <main className="auth-loading" aria-label="Loading your Luma space">
        <span className="loading-mark" aria-hidden="true" />
      </main>
    )
  }

  if (session) {
    return <Navigate to={redirectTo} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setIsSubmitting(true)

    try {
      await signIn(email.trim(), password)
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error, 'We couldn’t sign you in. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-panel" aria-labelledby="login-title">
        <div className="login-brand">
          <Brand />
          <span className="login-brand__caption">A little space for yourself</span>
        </div>

        <div className="login-copy">
          <p className="eyebrow">WELCOME BACK</p>
          <h1 id="login-title">Come as you are.</h1>
          <p className="login-copy__description">
            Take a breath. Your quiet corner is right here.
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {(configurationError || initializationError) && (
            <p className="auth-message auth-message--error" role="alert">
              {configurationError ?? initializationError}
            </p>
          )}
          <label className="form-field">
            <span>Email address</span>
            <span className="form-field__control">
              <Mail size={18} strokeWidth={1.7} aria-hidden="true" />
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </span>
          </label>

          <label className="form-field">
            <span>Password</span>
            <span className="form-field__control">
              <LockKeyhole size={18} strokeWidth={1.7} aria-hidden="true" />
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                placeholder="Your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </span>
          </label>

          {errorMessage && (
            <p className="login-form__error" role="alert">
              {errorMessage}
            </p>
          )}

          <button
            className="login-submit"
            type="submit"
            disabled={isSubmitting || Boolean(configurationError)}
          >
            <span>{isSubmitting ? 'Signing you in…' : 'Sign in'}</span>
            <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
          <div className="login-form__links">
            <Link to="/forgot-password">Forgot password?</Link>
            <span>
              New to Luma? <Link to="/signup">Create an account</Link>
            </span>
          </div>
        </form>

        <p className="login-footnote">
          A gentle reminder: you don’t have to do it all today.
        </p>
      </section>

      <aside className="login-art" aria-hidden="true">
        <div className="login-art__sun" />
        <div className="login-art__horizon" />
        <div className="login-art__message">
          <p>Make room for</p>
          <p>what matters.</p>
          <span>One moment at a time.</span>
        </div>
        <div className="login-art__stem login-art__stem--one" />
        <div className="login-art__stem login-art__stem--two" />
      </aside>
    </main>
  )
}
