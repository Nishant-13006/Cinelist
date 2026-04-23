import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/AppLayout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { useAuth } from './context/AuthContext'
import { DashboardPage } from './pages/DashboardPage'
import { LoginPage } from './pages/LoginPage'
import { StorylinePage } from './pages/StorylinePage'
import { WishlistPage } from './pages/WishlistPage'
import { YouTubePage } from './pages/YouTubePage'

function RootRedirect() {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="state-panel">Loading your session...</div>
  }

  return <Navigate to={user ? '/dashboard' : '/login'} replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/storyline" element={<StorylinePage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/youtube" element={<YouTubePage />} />
        </Route>
      </Route>

      <Route path="*" element={<RootRedirect />} />
    </Routes>
  )
}
