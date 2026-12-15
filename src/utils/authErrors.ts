export function getAuthErrorMessage(error: unknown, fallback: string) {
  if (!(error instanceof Error)) {
    return fallback
  }

  const message = error.message.toLowerCase()

  if (message.includes('invalid login credentials')) {
    return 'Those details don’t look right. Check your email and password and try again.'
  }

  if (message.includes('email not confirmed')) {
    return 'Please confirm your email address before signing in.'
  }

  if (message.includes('user already registered')) {
    return 'An account already exists for this email. Try signing in instead.'
  }

  if (message.includes('password should be at least')) {
    return error.message
  }

  if (message.includes('rate limit') || message.includes('too many requests')) {
    return 'There have been too many attempts. Please wait a little and try again.'
  }

  return error.message
}
