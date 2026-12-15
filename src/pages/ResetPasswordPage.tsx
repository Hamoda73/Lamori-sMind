import { useState, type FormEvent } from 'react'
import { ArrowRight, LockKeyhole } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { useAuth } from '../hooks/useAuth'
import { getAuthErrorMessage } from '../utils/authErrors'

export function ResetPasswordPage() {
  const { session, isLoading, updatePassword, configurationError } = useAuth()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [success, setSuccess] = useState(false)

  if (isLoading) {
    return (
      <main className="auth-loading" aria-label="Loading your Luma space">
        <span className="loading-mark" aria-hidden="true" />
      </main>
    )
  }

  if (success && session) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')

    if (password !== confirmPassword) {
      setErrorMessage('Those passwords don’t match yet.')
      return
    }

    setIsSubmitting(true)
    try {
      await updatePassword(password)
      setSuccess(true)
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error, 'We couldn’t update your password. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-panel" aria-labelledby="reset-password-title">
        <div className="login-brand">
          <Brand />
          <span className="login-brand__caption">A little space for yourself</span>
        </div>

        <div className="login-copy">
          <p className="eyebrow">A FRESH START</p>
          <h1 id="reset-password-title">Choose a new password.</h1>
          <p className="login-copy__description">
            {session
              ? 'Make it one only you know.'
              : 'Open the password reset link from your email to continue.'}
          </p>
        </div>

        {session ? (
          <form className="login-form" onSubmit={handleSubmit}>
            {(configurationError || errorMessage) && (
              <p className="auth-message auth-message--error" role="alert">
                {configurationError ?? errorMessage}
              </p>
            )}
            {success && (
              <p className="auth-message auth-message--success" role="status">
                Your password has been updated.
              </p>
            )}
            <label className="form-field">
              <span>New password</span>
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
              <span>Confirm new password</span>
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
              <span>{isSubmitting ? 'Updating…' : 'Update password'}</span>
              <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </form>
        ) : (
          <div className="login-form">
            {configurationError && (
              <p className="auth-message auth-message--error" role="alert">
                {configurationError}
              </p>
            )}
            <Link className="login-submit login-submit--link" to="/forgot-password">
              <span>Request another reset link</span>
              <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
            </Link>
          </div>
        )}
      </section>

      <aside className="login-art" aria-hidden="true">
        <div className="login-art__sun" />
        <div className="login-art__horizon" />
        <div className="login-art__message">
          <p>Start again,</p>
          <p>gently.</p>
          <span>Your space will be here.</span>
        </div>
      </aside>
    </main>
  )
}
