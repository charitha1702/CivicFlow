
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  User,
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck
} from 'lucide-react'
import { apiRequest } from '../services/api'
import '../App.css'

function Register() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })

  const passwordChecks = [
    {
      label: 'At least 12 characters',
      valid: formData.password.length >= 12
    },
    {
      label: 'No more than 72 characters',
      valid: formData.password.length <= 72
    },
    {
      label: 'One uppercase letter',
      valid: /[A-Z]/.test(formData.password)
    },
    {
      label: 'One lowercase letter',
      valid: /[a-z]/.test(formData.password)
    },
    {
      label: 'One number',
      valid: /[0-9]/.test(formData.password)
    },
    {
      label: 'One special character',
      valid: /[^A-Za-z0-9]/.test(formData.password)
    }
  ]

  const allPasswordChecksPassed = passwordChecks.every(
    (check) => check.valid
  )

  const passwordsMatch =
    formData.password === formData.confirmPassword &&
    formData.confirmPassword.length > 0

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

    if (!allPasswordChecksPassed) {
      setMessage('Please meet all password requirements.')
      return
    }

    if (!passwordsMatch) {
      setMessage('Passwords do not match.')
      return
    }

    setIsLoading(true)

    try {
      const response = await apiRequest('/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          full_name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
          role: 'citizen'
        })
      })

      if (!response.id) {
        throw new Error('Registration response was incomplete.')
      }

      setMessage('Account created successfully! You can now sign in.')

      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
      })

    } catch (error) {
      setMessage(
        error.message || 'Registration failed. Please try again.'
      )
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

      <div className="auth-card register-card">
        <Link to="/" className="brand auth-brand">
          <span className="brand-icon">
            <span></span>
            <span></span>
            <span></span>
          </span>
          CivicFlow
        </Link>

        <p className="auth-eyebrow">JOIN CIVICFLOW</p>
        <h1>Create your account.</h1>
        <p className="auth-description">
          Be part of a community that cares about better public spaces.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="name">Full name</label>

          <div className="auth-input">
            <User size={18} />
            <input
              id="name"
              name="name"
              type="text"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              minLength={2}
              maxLength={100}
              autoComplete="name"
              required
            />
          </div>

          <label htmlFor="register-email">Email address</label>

          <div className="auth-input">
            <Mail size={18} />
            <input
              id="register-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              maxLength={150}
              autoComplete="email"
              required
            />
          </div>

          <label htmlFor="register-password">Password</label>

          <div className="auth-input">
            <Lock size={18} />
            <input
              id="register-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a strong password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="new-password"
              maxLength={72}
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

          <div className="password-requirements">
            <p>Password requirements</p>

            {passwordChecks.map((check) => (
              <div className="password-check" key={check.label}>
                <span className={check.valid ? 'check-valid' : ''}>
                  {check.valid ? '✓' : '○'}
                </span>
                {check.label}
              </div>
            ))}
          </div>

          <label htmlFor="confirm-password">Confirm password</label>

          <div className="auth-input">
            <Lock size={18} />
            <input
              id="confirm-password"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Re-enter your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              aria-label={
                showConfirmPassword ? 'Hide password' : 'Show password'
              }
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
            >
              {showConfirmPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>

          {formData.confirmPassword.length > 0 && (
            <p className={passwordsMatch ? 'match-success' : 'match-error'}>
              {passwordsMatch
                ? '✓ Passwords match'
                : 'Passwords do not match'}
            </p>
          )}

          <div className="auth-security-note">
            <ShieldCheck size={18} />
            <span>New accounts are registered with Citizen access.</span>
          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={
              isLoading ||
              !allPasswordChecksPassed ||
              !passwordsMatch
            }
          >
            {isLoading ? 'Creating account...' : 'Create account'}
            {!isLoading && <ArrowRight size={18} />}
          </button>

          {message && (
            <p className="auth-feedback" role="status">
              {message}
            </p>
          )}
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>

      <p className="auth-footer">
        Smarter infrastructure. Better communities.
      </p>
    </div>
  )
}

export default Register
