import { useState, type FormEvent } from 'react'
import { ArrowRight, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { useAuth } from '../hooks/useAuth'
import { getAuthErrorMessage } from '../utils/authErrors'

export function ForgotPasswordPage() {
  const { sendPasswordReset, configurationError, isLoading } = useAuth()
  const [email, setEmail] = useState('')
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    setIsSubmitting(true)

    try {
      await sendPasswordReset(email.trim())
      setSuccessMessage(
        'If an account exists for that email, a password reset link is on its way.',
      )
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error, 'We couldn’t send a reset link. Please try again.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-panel" aria-labelledby="reset-request-title">
        <div className="login-brand">
          <Brand />
          <span className="login-brand__caption">A little space for yourself</span>
        </div>

        <div className="login-copy">
          <p className="eyebrow">NO RUSH</p>
          <h1 id="reset-request-title">Let’s get you back in.</h1>
          <p className="login-copy__description">
            Share your email and we’ll send a link to reset your password.
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {(configurationError || errorMessage) && (
            <p className="auth-message auth-message--error" role="alert">
              {configurationError ?? errorMessage}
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

          <button
            className="login-submit"
            type="submit"
            disabled={isSubmitting || Boolean(configurationError)}
          >
            <span>{isSubmitting ? 'Sending your link…' : 'Send reset link'}</span>
            <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
          <div className="login-form__links">
            <span>
              Remembered it? <Link to="/login">Back to sign in</Link>
            </span>
          </div>
        </form>
        <p className="login-footnote">We’ll only use this to help you back in.</p>
      </section>

      <aside className="login-art" aria-hidden="true">
        <div className="login-art__sun" />
        <div className="login-art__horizon" />
        <div className="login-art__message">
          <p>A new start</p>
          <p>is always here.</p>
          <span>Take it one step at a time.</span>
        </div>
      </aside>
    </main>
  )
}
