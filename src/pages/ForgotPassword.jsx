import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MdArrowForward } from 'react-icons/md'
import AuthLayout from '../components/AuthLayout'
import { supabase } from '../lib/supabase'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!email) {
      setError('Please enter your email.')
      return
    }

    setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }
    setMessage('If that email is registered, a reset link has been sent.')
  }

  return (
    <AuthLayout
      title="Forgot Password"
      subtitle="Enter your email and we'll send you a reset link."
    >
      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email address</label>
        <input
          id="email"
          type="email"
          placeholder="example@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {error && <p className="auth-error">{error}</p>}
        {message && <p className="auth-success">{message}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Sending...' : (<>Send Reset Link <MdArrowForward aria-hidden="true" /></>)}
        </button>
      </form>

      <p className="auth-switch">
        <Link to="/login">Back to Log In</Link>
      </p>
    </AuthLayout>
  )
}