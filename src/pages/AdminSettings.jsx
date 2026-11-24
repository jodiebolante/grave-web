
import { useState } from 'react'
import './grave-management.css'
import './admin-settings.css'

export default function AdminSettings() {
  // These values are temporary until the backend API is connected.
  const [profile, setProfile] = useState({
    full_name: 'Maria Santos',
    email: 'maria@example.com',
  })

  const [savedProfile, setSavedProfile] = useState(profile)
  const [notifications, setNotifications] = useState(true)
  const [savedNotifications, setSavedNotifications] = useState(true)

  const [showPassword, setShowPassword] = useState(false)

  const [password, setPassword] = useState({
    current: '',
    new: '',
    confirm: '',
  })

  // Update profile fields
  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    })
  }

  // Save administrator settings
  const handleSave = () => {
    if (!profile.full_name.trim() || !profile.email.trim()) {
      alert('Please complete all profile fields.')
      return
    }

    // TODO: send updated profile and notification settings to the API.
    setSavedProfile({ ...profile })
    setSavedNotifications(notifications)

    alert('Settings saved successfully.')
  }

  // Restore previously saved settings
  const handleCancel = () => {
    setProfile({ ...savedProfile })
    setNotifications(savedNotifications)
  }

  // Update password fields
  const handlePasswordChange = (e) => {
    setPassword({
      ...password,
      [e.target.name]: e.target.value,
    })
  }

  // Change administrator password
  const handlePasswordSave = () => {
    if (!password.current || !password.new || !password.confirm) {
      alert('Please complete all password fields.')
      return
    }

    if (password.new !== password.confirm) {
      alert('New passwords do not match.')
      return
    }

    if (password.new.length < 8) {
      alert('Password must be at least 8 characters.')
      return
    }

    // TODO: send password change request to the API.

    alert('Password change request submitted.')

    setPassword({
      current: '',
      new: '',
      confirm: '',
    })

    setShowPassword(false)
  }

  return (
    <>
      <h1 className="page-title">Settings</h1>

      <section className="grave-panel settings-panel">

        <div className="settings-heading">
          <h2>Administrator settings</h2>
          <p>Manage your profile, account security and feedback alerts.</p>
        </div>

        {/* PROFILE AND SECURITY */}
        <div className="settings-grid">

          {/* PROFILE */}
          <div className="settings-section">
            <h3>Profile</h3>
            <p className="settings-description">
              Your admin contact information.
            </p>

            <div className="settings-field">
              <label>Full name</label>
              <input
                type="text"
                name="full_name"
                value={profile.full_name}
                onChange={handleProfileChange}
                placeholder="Enter full name"
              />
            </div>

            <div className="settings-field">
              <label>Email address</label>
              <input
                type="email"
                name="email"
                value={profile.email}
                onChange={handleProfileChange}
                placeholder="Enter email address"
              />
            </div>
          </div>

          {/* SECURITY */}
          <div className="settings-section">
            <h3>Security</h3>
            <p className="settings-description">
              Control access to your administrator account.
            </p>

            <div className="settings-password-row">
              <div>
                <label>Password</label>
                <p>Use a strong, unique password.</p>
              </div>

              <button
                className="change-password-btn"
                onClick={() => setShowPassword(true)}
              >
                Change password
              </button>
            </div>
          </div>

        </div>

        {/* NOTIFICATIONS */}
        <div className="settings-section notification-section">
          <h3>Notifications</h3>
          <p className="settings-description">
            Manage your feedback alerts.
          </p>

          <div className="notification-row">
            <div>
              <strong>New feedback alerts</strong>
              <p>Email me when new feedback is submitted.</p>
            </div>

            <label className="settings-toggle">
              <input
                type="checkbox"
                checked={notifications}
                onChange={(e) => setNotifications(e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="settings-actions">
          <button
            className="settings-cancel-btn"
            onClick={handleCancel}
          >
            Cancel
          </button>

          <button
            className="settings-save-btn"
            onClick={handleSave}
          >
            Save Changes
          </button>
        </div>

      </section>

      {/* CHANGE PASSWORD MODAL */}
      {showPassword && (
        <div className="settings-modal-overlay">
          <div className="settings-modal">

            <h2>Change password</h2>
            <p>Update your administrator account password.</p>

            <div className="settings-field">
              <label>Current password</label>
              <input
                type="password"
                name="current"
                value={password.current}
                onChange={handlePasswordChange}
                placeholder="Enter current password"
              />
            </div>

            <div className="settings-field">
              <label>New password</label>
              <input
                type="password"
                name="new"
                value={password.new}
                onChange={handlePasswordChange}
                placeholder="Enter new password"
              />
            </div>

            <div className="settings-field">
              <label>Confirm new password</label>
              <input
                type="password"
                name="confirm"
                value={password.confirm}
                onChange={handlePasswordChange}
                placeholder="Confirm new password"
              />
            </div>

            <div className="settings-modal-actions">
              <button
                className="settings-cancel-btn"
                onClick={() => setShowPassword(false)}
              >
                Cancel
              </button>

              <button
                className="settings-save-btn"
                onClick={handlePasswordSave}
              >
                Update password
              </button>
            </div>

          </div>
        </div>
      )}

    </>
  )
}
