import background from '../assets/background.png'
import logo from '../assets/logo.png'
import './auth.css'

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <>
      <div
        className="auth-page"
        style={{ backgroundImage: `url(${background})` }}
      >
        <div className="auth-logo">
          <img src={logo} alt="GRAVE - Cemetery Mapping and QR system" />
        </div>

        <div className="auth-card">
          <h1>{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
          <p className="auth-note">Authorized administrators only.</p>
        </div>
      </div>

      <div className="auth-footer">
        <p className="auth-tagline">Find. Remember. Honor.</p>
      </div>
    </>
  )
}