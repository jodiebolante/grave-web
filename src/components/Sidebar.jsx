import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  MdHome,
  MdGroups,
  MdWidgets,
  MdQrCode2,
  MdFeedback,
  MdSettings,
} from 'react-icons/md'
import { supabase } from '../lib/supabase'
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

  const [user, setUser] = useState({ name: '', email: '' })

  useEffect(() => {
    const fetchUser= async () => {
      const { data: { user: currentUser }, error } =
        await supabase.auth.getUser()

      if (error || !currentUser) return

      const { data, error: userError } = await supabase
      .from('user_management')
      .select('full_name, email')
      .eq('id', currentUser.id)
      .single()

      if (!userError && data) {
        setUser({
          name: data.full_name || currentUser.user_metadata?.full_name || 'Admin',
          email: data.email || currentUser.email || '',
        })
      }
    }

    fetchUser()
  }, [])

  const handleLogout = async () => {
   const { error } = await supabase.auth.signOut()

   if (error){
    console.error('Logout error:', error.message)
    return
   }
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