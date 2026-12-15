import { useEffect, useState, type PropsWithChildren } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase, supabaseConfigurationError } from '../lib/supabase'
import { AuthContext } from './AuthContext'

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(Boolean(supabase))
  const [initializationError, setInitializationError] = useState<string | null>(null)

  useEffect(() => {
    if (!supabase) {
      return
    }

    let isMounted = true
    let receivedAuthEvent = false
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      receivedAuthEvent = true
      setSession(nextSession)
      setUser(nextSession?.user ?? null)
      setIsLoading(false)
      setInitializationError(null)
    })

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!isMounted || receivedAuthEvent) {
        return
      }

      if (error) {
        setInitializationError('We couldn’t restore your session. Please sign in again.')
        setSession(null)
        setUser(null)
      } else {
        setSession(data.session)
        setUser(data.session?.user ?? null)
      }

      setIsLoading(false)
    }).catch((error: unknown) => {
      if (!isMounted || receivedAuthEvent) {
        return
      }

      setInitializationError(
        error instanceof Error
          ? error.message
          : 'We couldn’t restore your session. Please sign in again.',
      )
      setIsLoading(false)
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  function getSupabaseClient() {
    if (!supabase) {
      throw new Error(supabaseConfigurationError ?? 'Authentication is unavailable.')
    }

    return supabase
  }

  async function signIn(email: string, password: string) {
    const { error } = await getSupabaseClient().auth.signInWithPassword({ email, password })

    if (error) {
      throw error
    }
  }

  async function signUp(email: string, password: string) {
    const { data, error } = await getSupabaseClient().auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: new URL('/', window.location.origin).toString(),
      },
    })

    if (error) {
      throw error
    }

    return data.session === null
  }

  async function signOut() {
    const { error } = await getSupabaseClient().auth.signOut()

    if (error) {
      throw error
    }
  }

  async function sendPasswordReset(email: string) {
    const redirectTo = new URL('/reset-password', window.location.origin).toString()
    const { error } = await getSupabaseClient().auth.resetPasswordForEmail(email, { redirectTo })

    if (error) {
      throw error
    }
  }

  async function updatePassword(password: string) {
    const { error } = await getSupabaseClient().auth.updateUser({ password })

    if (error) {
      throw error
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        configurationError: supabaseConfigurationError,
        initializationError,
        signIn,
        signUp,
        signOut,
        sendPasswordReset,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
