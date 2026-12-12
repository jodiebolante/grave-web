import Dashboard from './pages/Dashboard'
import GraveManagement from './pages/GraveManagement'
import QRManagement from './pages/QRManagement'
import UserManagement from './pages/UserManagement'
import FeedbackManagement from './pages/FeedbackManagement'
import AdminSettings from './pages/AdminSettings'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import DashboardLayout from './layouts/DashboardLayout'
import ProtectedRoute from './components/ProtectedRoute'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import EmailConfirmation from './pages/EmailConfirmation'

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
      <Route path="/email-confirmation" element={<EmailConfirmation />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

    <Route element={<ProtectedRoute />}>
      <Route element={<DashboardLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/users" element={<UserManagement />} />
        <Route path="/graves" element={<GraveManagement />} />
        <Route path="/qr" element={<QRManagement />} />
        <Route path="/feedback" element={<FeedbackManagement />} />
        <Route path="/settings" element={<AdminSettings />} />
        </Route>
      </Route>
    </Routes>
  )
}