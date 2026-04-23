import { useState } from 'react'
import { mapFirebaseAuthError, useAuth } from '../context/AuthContext'

interface GoogleLoginButtonProps {
  onError?: (message: string) => void
}

export function GoogleLoginButton({ onError }: GoogleLoginButtonProps) {
  const { signInWithGoogle } = useAuth()
  const [pending, setPending] = useState(false)

  const handleLogin = async () => {
    if (pending) {
      return
    }

    setPending(true)

    try {
      await signInWithGoogle()
      onError?.('')
    } catch (error) {
      onError?.(mapFirebaseAuthError(error))
    } finally {
      setPending(false)
    }
  }

  return (
    <button type="button" className="btn btn-primary auth-btn" onClick={handleLogin} disabled={pending}>
      {pending ? 'Signing in...' : 'Continue with Google'}
    </button>
  )
}
