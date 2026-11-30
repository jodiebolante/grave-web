
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function EmailConfirmation() {
  const [message, setMessage] = useState('Verifying your email...')
  const [loading, setLoading] = useState(true)
  const [verified, setVerified] = useState(false)

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const url = new URL(window.location.href)

        const errorCode = url.searchParams.get('error_code')
        const errorDescription = url.searchParams.get('error_description')
        const code = url.searchParams.get('code')

        if (errorCode) {
          throw new Error(
            errorDescription || 'Your confirmation link is invalid or expired.'
          )
        }

        if (code) {
          const { error } =
            await supabase.auth.exchangeCodeForSession(code)

          if (error) throw error
        }

        const { data, error } = await supabase.auth.getSession()

        if (error) throw error

        if (!data.session) {
          throw new Error('Email verification could not be completed.')
        }

        // Sign out after verification.
        // The applicant must wait for admin approval.
        await supabase.auth.signOut()

        setVerified(true)
        setMessage(
          'Your email has been successfully verified!'
        )

      } catch (error) {
        setVerified(false)
        setMessage(
          error.message || 'Email verification failed.'
        )
      } finally {
        setLoading(false)
      }
    }

    verifyEmail()
  }, [])

  return (
    <div style={styles.container}>
      <div style={styles.card}>

        <div style={styles.logo}>
          GRAVE
        </div>

        <h2 style={styles.heading}>
          Email Verification
        </h2>

        {loading ? (
          <p style={styles.message}>{message}</p>
        ) : (
          <div style={styles.popup}>
            <div style={{
              ...styles.icon,
              backgroundColor: verified ? '#e5f5eb' : '#fdeaea',
              color: verified ? '#25834c' : '#c0392b',
            }}>
              {verified ? '✓' : '!'}
            </div>

            <h3 style={styles.popupTitle}>
              {verified ? 'Account Verified!' : 'Verification Failed'}
            </h3>

            <p style={styles.message}>
              {verified
                ? 'Your email address has been verified successfully.'
                : message}
            </p>

            {verified && (
              <p style={styles.notice}>
                Please wait for the administrator to review and approve
                your application before accessing the admin portal.
              </p>
            )}
          </div>
        )}

        {!loading && (
          <Link to="/login" style={styles.button}>
            Return to Login
          </Link>
        )}

      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f5f7',
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
  },

  card: {
    width: '100%',
    maxWidth: '450px',
    backgroundColor: '#ffffff',
    padding: '40px 30px',
    borderRadius: '12px',
    textAlign: 'center',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  },

  logo: {
    fontSize: '25px',
    fontWeight: 'bold',
    color: '#1E394C',
    letterSpacing: '3px',
    marginBottom: '15px',
  },

  heading: {
    color: '#1E394C',
    marginBottom: '25px',
  },

  popup: {
    padding: '20px 10px',
  },

  icon: {
    width: '65px',
    height: '65px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '35px',
    fontWeight: 'bold',
    margin: '0 auto 20px',
  },

  popupTitle: {
    color: '#1E394C',
    fontSize: '21px',
  },

  message: {
    color: '#666666',
    lineHeight: '1.6',
  },

  notice: {
    backgroundColor: '#f0f4f7',
    color: '#1E394C',
    padding: '15px',
    borderRadius: '8px',
    fontSize: '14px',
    lineHeight: '1.6',
    marginTop: '20px',
  },

  button: {
    display: 'inline-block',
    backgroundColor: '#1E394C',
    color: '#ffffff',
    textDecoration: 'none',
    padding: '12px 25px',
    borderRadius: '6px',
    marginTop: '15px',
  },
}