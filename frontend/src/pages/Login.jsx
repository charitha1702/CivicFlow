
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck
} from 'lucide-react'
import { apiRequest } from '../services/api'
import '../App.css'

function Login() {
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }))

    setMessage('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setMessage('')
    setIsLoading(true)

    try {
      const loginData = new URLSearchParams()
      loginData.append('username', formData.email.trim())
      loginData.append('password', formData.password)

      const response = await apiRequest('/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: loginData
      })

      if (!response.access_token || !response.user) {
        throw new Error('Invalid response from server.')
      }

      sessionStorage.setItem(
        'civicflow_token',
        response.access_token
      )

      sessionStorage.setItem(
        'civicflow_user',
        JSON.stringify(response.user)
      )

      if (response.user.role === 'citizen') {
        window.location.href = '/citizen-dashboard'
      } else if (response.user.role === 'admin') {
        window.location.href = '/admin'
      } else if (response.user.role === 'worker') {
        window.location.href = '/maintenance'
      } else {
        sessionStorage.removeItem('civicflow_token')
        sessionStorage.removeItem('civicflow_user')
        throw new Error('Unrecognized account role.')
      }

    } catch (error) {
      setMessage(error.message || 'Login failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <Link to="/" className="auth-back">
        <ArrowLeft size={18} />
        Back to home
      </Link>

      <div className="auth-card">
        <Link to="/" className="brand auth-brand">
          <span className="brand-icon">
            <span></span>
            <span></span>
            <span></span>
          </span>
          CivicFlow
        </Link>

        <p className="auth-eyebrow">WELCOME BACK</p>
        <h1>Good to see you again.</h1>
        <p className="auth-description">
          Sign in to continue making your community better.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Email address</label>

          <div className="auth-input">
            <Mail size={18} />
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <label htmlFor="password">Password</label>

          <div className="auth-input">
            <Lock size={18} />
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div className="auth-security-note">
            <ShieldCheck size={18} />
            <span>Your account deserves secure access.</span>
          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={isLoading}
          >
            {isLoading ? 'Signing in...' : 'Sign in'}
            {!isLoading && <ArrowRight size={18} />}
          </button>

          {message && (
            <p className="auth-feedback" role="alert">
              {message}
            </p>
          )}
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Create one</Link>
        </p>
      </div>

      <p className="auth-footer">
        Smarter infrastructure. Better communities.
      </p>
    </div>
  )
}

export default Login
