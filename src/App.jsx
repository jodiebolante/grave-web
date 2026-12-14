import { Routes, Route } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import CemeteryMap from './pages/CemeteryMap'
import GraveManagement from './pages/GraveManagement'
import QRManagement from './pages/QRManagement'
import UserManagement from './pages/UserManagement'
import FeedbackManagement from './pages/FeedbackManagement'
import Announcements from './pages/Announcements'
import ActivityLog from './pages/ActivityLog'
import AdminSettings from './pages/AdminSettings'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import EmailConfirmation from './pages/EmailConfirmation'
import DashboardLayout from './layouts/DashboardLayout'
import ProtectedRoute from './components/ProtectedRoute'
import AdminLanding from './pages/AdminLanding'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<AdminLanding />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/email-confirmation" element={<EmailConfirmation />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/map" element={<CemeteryMap />} />
          <Route path="/users" element={<UserManagement />} />
          <Route path="/graves" element={<GraveManagement />} />
          <Route path="/qr" element={<QRManagement />} />
          <Route path="/feedback" element={<FeedbackManagement />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/activity" element={<ActivityLog />} />
          <Route path="/settings" element={<AdminSettings />} />
        </Route>
      </Route>
    </Routes>
  )
}