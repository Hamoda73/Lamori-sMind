import { useState, type FormEvent } from 'react'
import { ArrowRight, LockKeyhole, Mail } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { useAuth } from '../hooks/useAuth'
import { getAuthErrorMessage } from '../utils/authErrors'

export function SignupPage() {
  const { session, isLoading, signUp, configurationError } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  if (isLoading) {
    return (
      <main className="auth-loading" aria-label="Loading your Luma space">
        <span className="loading-mark" aria-hidden="true" />
      </main>
    )
  }

  if (session) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    if (password !== confirmPassword) {
      setErrorMessage('Those passwords don’t match yet.')
      return
    }

    setIsSubmitting(true)

    try {
      const needsEmailConfirmation = await signUp(email.trim(), password)
      if (needsEmailConfirmation) {
        setSuccessMessage('Check your inbox for a confirmation link to finish creating your account.')
      }
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error, 'We couldn’t create your account. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-panel" aria-labelledby="signup-title">
        <div className="login-brand">
          <Brand />
          <span className="login-brand__caption">A little space for yourself</span>
        </div>

        <div className="login-copy">
          <p className="eyebrow">BEGIN WHEN YOU’RE READY</p>
          <h1 id="signup-title">Make space for you.</h1>
          <p className="login-copy__description">
            Create a private account for your own little corner.
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {configurationError && (
            <p className="auth-message auth-message--error" role="alert">
              {configurationError}
            </p>
          )}
          {errorMessage && (
            <p className="auth-message auth-message--error" role="alert">
              {errorMessage}
            </p>
          )}
          {successMessage && (
            <p className="auth-message auth-message--success" role="status">
              {successMessage}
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
                autoComplete="new-password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={6}
                required
              />
            </span>
          </label>

          <label className="form-field">
            <span>Confirm password</span>
            <span className="form-field__control">
              <LockKeyhole size={18} strokeWidth={1.7} aria-hidden="true" />
              <input
                type="password"
                name="confirm-password"
                autoComplete="new-password"
                placeholder="Type it once more"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                minLength={6}
                required
              />
            </span>
          </label>

          <button
            className="login-submit"
            type="submit"
            disabled={isSubmitting || Boolean(configurationError)}
          >
            <span>{isSubmitting ? 'Creating your account…' : 'Create account'}</span>
            <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
          <div className="login-form__links">
            <span>
              Already have an account? <Link to="/login">Sign in</Link>
            </span>
          </div>
        </form>

        <p className="login-footnote">Your space is yours, and yours alone.</p>
      </section>

      <aside className="login-art" aria-hidden="true">
        <div className="login-art__sun" />
        <div className="login-art__horizon" />
        <div className="login-art__message">
          <p>Start where</p>
          <p>you are.</p>
          <span>There’s room for you here.</span>
        </div>
        <div className="login-art__stem login-art__stem--one" />
        <div className="login-art__stem login-art__stem--two" />
      </aside>
    </main>
  )
}
