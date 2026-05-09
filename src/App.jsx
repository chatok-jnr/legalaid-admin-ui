import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AdminLayout from './layouts/AdminLayout'
import Dashboard from './pages/Dashboard'
import ManageLawyers from './pages/ManageLawyers'
import PublicServices from './pages/PublicServices'
import Contracts from './pages/Contracts'
import Payments from './pages/Payments'
import Disputes from './pages/Disputes'
import Reports from './pages/Reports'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'

function PlaceholderPage({ title }) {
  return (
    <div className="flex items-center justify-center h-64">
      <p className="text-text-muted text-sm">{title} — coming soon</p>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/lawyers" element={<ManageLawyers />} />
          <Route path="/services" element={<PublicServices />} />
          <Route path="/contracts" element={<Contracts />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/disputes" element={<Disputes />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
