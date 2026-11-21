import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Signup from './pages/Signup'
import DashboardLayout from './layouts/DashboardLayout'

// Temporary page until each real page is built
function Placeholder({ title }) {
  return <h1 className="page-title">{title}</h1>
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<DashboardLayout />}>
        <Route path="/dashboard" element={<Placeholder title="Dashboard" />} />
        <Route path="/users" element={<Placeholder title="User Management" />} />
        <Route path="/graves" element={<Placeholder title="Grave Management" />} />
        <Route path="/qr" element={<Placeholder title="QR Management" />} />
        <Route path="/feedback" element={<Placeholder title="Feedback Management" />} />
        <Route path="/settings" element={<Placeholder title="Settings" />} />
      </Route>
    </Routes>
  )
}