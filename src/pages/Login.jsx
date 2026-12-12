import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { supabase } from '../lib/supabase'
import PasswordInput from '../components/PasswordInput'


export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Please enter your email and password.')
      return
    }

    setLoading(true)
    try {
    const { data, error: loginError } =
      await supabase.auth.signInWithPassword({ 
        email, 
        password 
      })
    
    if (loginError){
      throw loginError
    }

    const { data: userData, error: userError } = await supabase
      .from('user_management')
      .select('role, status')
      .eq('id', data.user.id)
      .single()

    if (userError) {
      await supabase.auth.signOut()
      throw new Error('Unable to verify your account.')
    }

    if (userData.role !== 'admin' || userData.status !== 'active') {
      await supabase.auth.signOut()
      throw new Error('You are not authorized to access this portal.')
    }

      navigate('/dashboard')

    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Admin Login"
      subtitle="Sign in to access the cemetery administration portal"
    >
      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          placeholder="example@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label htmlFor="password">Password</label>
        <PasswordInput
          id="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="auth-error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Log In'}
        </button>
      </form>

      <div className="auth-links">
        <Link to="/forgot-password">Forgot password?</Link>
        <span>
          No account? <Link to="/signup">Sign Up</Link>
        </span>
      </div>
    </AuthLayout>
  )
}