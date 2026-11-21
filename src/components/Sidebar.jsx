import { NavLink, useNavigate } from 'react-router-dom'
import {
  MdHome,
  MdGroups,
  MdWidgets,
  MdQrCode2,
  MdFeedback,
  MdSettings,
} from 'react-icons/md'
import './sidebar.css'

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: <MdHome /> },
  { to: '/users', label: 'User Management', icon: <MdGroups /> },
  { to: '/graves', label: 'Grave Management', icon: <MdWidgets /> },
  { to: '/qr', label: 'QR Management', icon: <MdQrCode2 /> },
  { to: '/feedback', label: 'Feedback Management', icon: <MdFeedback /> },
  { to: '/settings', label: 'Settings', icon: <MdSettings /> },
]

export default function Sidebar() {
  const navigate = useNavigate()

  // TODO: replace with the logged-in admin's real info
  const user = { name: 'Maria Santos', email: 'maria@example.com' }

  const handleLogout = () => {
    // TODO: clear the saved token here once the backend is connected
    navigate('/login')
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-profile">
        <div className="sidebar-avatar">{user.name.charAt(0)}</div>
        <div>
          <p className="sidebar-name">{user.name}</p>
          <p className="sidebar-email">{user.email}</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              isActive ? 'nav-item active' : 'nav-item'
            }
          >
            <span className="nav-icon">{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>

      <button className="logout-btn" onClick={handleLogout}>
        Log Out
      </button>
    </aside>
  )
}