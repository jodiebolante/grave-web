import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import background from '../assets/background.png'
import logo from '../assets/logo.png'
import './dashboard-layout.css'

export default function DashboardLayout() {
  return (
    <div
      className="dash-page"
      style={{ backgroundImage: `url(${background})` }}
    >
      <Sidebar />

      <main className="dash-main">
        <img className="dash-logo" src={logo} alt="GRAVE logo" />
        <Outlet />
      </main>
    </div>
  )
}