import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { GoogleLoginButton } from '../components/GoogleLoginButton'
import { useAuth } from '../context/AuthContext'

export function LoginPage() {
  const { user, loading } = useAuth()
  const [error, setError] = useState('')

  if (loading) {
    return <div className="state-panel">Loading authentication...</div>
  }

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <section className="auth-page">
      <div className="auth-card">
        <p className="badge">CineList</p>
        <h1>Sign in</h1>
        <p className="muted-text">Use Google to access your dashboard, storyline search, wishlist, and YouTube list.</p>

        <GoogleLoginButton onError={setError} />

        {error && <p className="error-text">{error}</p>}
      </div>
    </section>
  )
}
