import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import './grave-management.css'
import './admin-settings.css'

export default function AdminSettings() {
  const [userId, setUserId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [profile, setProfile] = useState({ full_name: '', email: '' })
  const [savedProfile, setSavedProfile] = useState({ full_name: '', email: '' })
  const [notifications, setNotifications] = useState(true)
  const [savedNotifications, setSavedNotifications] = useState(true)

  const [showPassword, setShowPassword] = useState(false)
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [password, setPassword] = useState({
    current: '',
    new: '',
    confirm: '',
  })

  useEffect(() =>{
    loadSettings()
  }, [])

  const loadSettings = async () => {
    const { data: authData, error: authError } = await supabase.auth.getUser()

    if (authError || !authData?.user) {
      console.error('Not logged in:', authError?.message)
      setLoading(false)
      return
    }

    const user = authData.user
    setUserId(user.id)

    const { data, error } = await supabase
      .from('user_management')
      .select('full_name, email, notify_new_feedback')
      .eq('id', user.id)
      .single()

      if (error) {
        console.error('Error loading settings:', error.message)
        setProfile({ full_name: '', email: user.email ?? ''})
        setSavedProfile({ full_name: '', email: user.email ?? ''})
        setLoading(false)
        return
      }

      const loaded = {
        full_name: data.full_name ?? '',
        email: data.email ?? user.email ?? '',
      }
      setProfile(loaded)
      setSavedProfile(loaded)
      setNotifications(data.notify_new_feedback)
      setSavedNotifications(data.notify_new_feedback)
      setLoading(false)
  }

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    })
  }

  const handleSave = async () => {
    if (!profile.full_name.trim() || !profile.email.trim()) {
      alert('Please complete all profile fields.')
      return
    }

    setSaving(true)
    
    const { error } = await supabase
      .from('user_management')
      .update({
        full_name: profile.full_name.trim(),
        notify_new_feedback: notifications,
      })
      .eq('id', userId)

    setSaving(false)

    if(error) {
      console.error('Error saving settings:', error.message)
      alert('Failed to save settings. Please try again.')
      return
    }
      

    setSavedProfile({ ...profile, full_name: profile.full_name.trim() })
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

  const closePasswordModal = () => {
    setPassword({ current: '', new: '', confirm: '' })
    setShowPassword(false)
  }

  // Change administrator password
  const handlePasswordSave = async () => {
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

    setPasswordSaving(true)

    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email: savedProfile.email,
      password: password.current,
    })

    if (verifyError) {
      setPasswordSaving(false)
      alert ('Current password is incorrect.')
      return
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: password.new,
    })

    setPasswordSaving(false)

    if (updateError) {
      console.error('Error updating password:', updateError.message)
      alert(updateError.message || 'Failed to update password.')
      return
    }

    alert('Password updated successfully.')
    closePasswordModal()
  }

  if (loading) {
    return <h1 className="page-title">Loading settings...</h1>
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
                disabled
              />
              <p className="email-note">
                Your email is your login and can't be changed here. Contact support to update it.
              </p>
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
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>

      </section>

     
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
                onClick={closePasswordModal}
                disabled={passwordSaving}
              >
                Cancel
              </button>

              <button
                className="settings-save-btn"
                onClick={handlePasswordSave}
                disabled={passwordSaving}
              >
                {passwordSaving ? 'Updating...' : 'Update password'}
              </button>
            </div>

          </div>
        </div>
      )}

    </>
  )
}
