import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AdminLayout from './layouts/AdminLayout'
import Dashboard from './pages/Dashboard'
import ManageLawyers from './pages/ManageLawyers'
import PublicServices from './pages/PublicServices'
import Contracts from './pages/Contracts'
import Payments from './pages/Payments'
import Disputes from './pages/Disputes'
import DisputeDetails from './pages/DisputeDetails'
import Reports from './pages/Reports'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'
import Profile from './pages/Profile'
import Login from './pages/Login'
import { getValidAccessToken, readAuthSession, AUTH_LOGOUT_EVENT } from './utils/auth'

function PlaceholderPage({ title }) {
  return (
    <div className="flex items-center justify-center h-64">
      <p className="text-text-muted text-sm">{title} — coming soon</p>
    </div>
  )
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!readAuthSession())
  const [authReady, setAuthReady] = useState(false)

  useEffect(() => {
    let alive = true
    ;(async () => {
      // Try to ensure token is still valid on app load.
      const token = await getValidAccessToken()
      if (!alive) return
      setIsLoggedIn(!!token)
      setAuthReady(true)
    })()
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    const onSessionInvalid = () => setIsLoggedIn(false)
    window.addEventListener(AUTH_LOGOUT_EVENT, onSessionInvalid)
    return () => window.removeEventListener(AUTH_LOGOUT_EVENT, onSessionInvalid)
  }, [])

  if (!authReady) return null

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <Login onLogin={() => setIsLoggedIn(true)} />}
        />

        <Route element={isLoggedIn ? <AdminLayout /> : <Navigate to="/" replace />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/lawyers" element={<ManageLawyers />} />
          <Route path="/services" element={<PublicServices />} />
          <Route path="/contracts" element={<Contracts />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/disputes" element={<Disputes />} />
          <Route path="/disputes/:contractId" element={<DisputeDetails />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<Navigate to={isLoggedIn ? '/dashboard' : '/'} replace />} />
      </Routes>
    </BrowserRouter>
  )
}
