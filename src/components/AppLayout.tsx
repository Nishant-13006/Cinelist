import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/storyline', label: 'Storyline' },
  { to: '/wishlist', label: 'Wishlist' },
  { to: '/youtube', label: 'YouTube' },
]

export function AppLayout() {
  const { logOut, user } = useAuth()
  const navigate = useNavigate()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [error, setError] = useState('')

  const handleLogout = async () => {
    setIsLoggingOut(true)
    setError('')

    try {
      await logOut()
      navigate('/login', { replace: true })
    } catch {
      setError('Unable to log out right now. Please try again.')
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-brand">
          <p className="brand-title">CineList</p>
          <p className="brand-subtitle">Movie workspace</p>
        </div>

        <div className="topbar-actions">
          <p className="user-email">{user?.email ?? 'Signed in'}</p>
          <button type="button" className="btn btn-primary" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? 'Logging out...' : 'Logout'}
          </button>
        </div>
      </header>

      <nav className="nav-row">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-pill ${isActive ? 'nav-pill-active' : ''}`}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      {error && <p className="error-text">{error}</p>}

      <main className="page-wrap">
        <Outlet />
      </main>
    </div>
  )
}
