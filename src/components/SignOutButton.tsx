import { useState } from 'react'
import { LogOut } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export function SignOutButton() {
  const { signOut } = useAuth()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleSignOut() {
    setErrorMessage('')
    setIsSigningOut(true)

    try {
      await signOut()
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to sign out. Please try again.',
      )
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <div className="sign-out">
      <button
        className="sign-out__button"
        type="button"
        onClick={handleSignOut}
        disabled={isSigningOut}
      >
        <LogOut size={18} strokeWidth={1.7} aria-hidden="true" />
        <span>{isSigningOut ? 'Signing out…' : 'Sign out'}</span>
      </button>
      {errorMessage && (
        <p className="sign-out__error" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  )
}
