"use client"

import type React from "react"
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import GenericInput from "@/components/ui/InputField"
import { useTheme } from "../../../context/ThemeContext"
import logoImage from '@assets/Group 134@2x.png'
import Digital from '@/assets/Digital.png'
import { useAuth } from '@/context/AuthContext'

export default function ForgotPasswordDesktop() {
  const navigate = useNavigate()
  const { theme } = useTheme()
  const { forgotPassword } = useAuth()
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [validationError, setValidationError] = useState<string | null>(null)

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const handleEmailChange = (value: string) => {
    setEmail(value)
    setError(null)
    setValidationError(null)
    
    if (value && !validateEmail(value)) {
      setValidationError("Please enter a valid email address")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (!email.trim()) {
      setError("Email is required")
      return
    }

    if (!validateEmail(email)) {
      setValidationError("Please enter a valid email address")
      return
    }

    setIsLoading(true)
    try {
      await forgotPassword(email)
      setSuccess("If an account exists with this email, you will receive password reset instructions.")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process request. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  // Styles using theme
  const pageStyle: React.CSSProperties = {
    minHeight: "100vh",
    background: theme.colors.background,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: theme.fonts.family,
  }

  const contentStyle: React.CSSProperties = {
    width: "100%",
    display: "grid",
    gridTemplateColumns: "45% 55%",
    gap: "2rem",
    padding: "2rem",
    height: '100vh'
  }

  const formContainerStyle: React.CSSProperties = {
    backgroundColor: "white",
    borderRadius: "1.5rem",
    padding: "2rem",
    boxShadow: theme.shadows.outer,
    maxWidth: '620px',
    position: 'relative',
    maxHeight: '600px',
    left: "50%",
    top: "50%",
    transform: "translate(-50%, -50%)"
  }

  const headingStyle: React.CSSProperties = {
    fontSize: theme.fonts.web.authPage.heading.size,
    fontWeight: theme.fonts.web.authPage.heading.weight,
    color: theme.colors.authPageheadingColor,
    marginBottom: "1.5rem",
  }

  const buttonStyle: React.CSSProperties = {
    width: "100%",
    height: "3rem",
    backgroundColor: theme.colors.primary,
    color: "white",
    border: "none",
    borderRadius: "2rem",
    fontSize: theme.fonts.web.authPage.button.size,
    fontWeight: theme.fonts.web.authPage.button.weight,
    cursor: "pointer",
    marginTop: "1rem",
    marginBottom: "1rem",
  }

  const messageStyle: React.CSSProperties = {
    textAlign: "center",
    marginTop: "1rem",
    fontSize: theme.fonts.web.notification.size,
    color: theme.colors.textSecondary,
  }

  const backLinkStyle: React.CSSProperties = {
    textAlign: "center",
    marginTop: "1rem",
    color: theme.colors.primary,
    textDecoration: "none",
    fontSize: theme.fonts.web.body.size,
  }

  const relativeContainerStyle: React.CSSProperties = {
    position: "relative",
    height: "200px",
    overflow: "hidden",
  }

  const backgroudImageStyle: React.CSSProperties = {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100vw",
    height: "auto",
    zIndex: 10,
  }

  return (
    <div style={pageStyle}>
      <div style={contentStyle}>
        {/* Left Column - Logo */}
        <div>
          <img src={Digital} alt="Digital Logo" />
          <div style={relativeContainerStyle}>
            <img src={logoImage} alt="Background Logo" style={backgroudImageStyle} />
          </div>
        </div>

        {/* Right Column - Form */}
        <div style={formContainerStyle}>
          <h2 style={headingStyle}>Reset Password</h2>
          <p style={{ marginBottom: '1.5rem', color: theme.colors.textSecondary }}>
            Enter your email address and we'll send you instructions to reset your password.
          </p>

          <form onSubmit={handleSubmit}>
            <GenericInput
              label="Email"
              type="email"
              placeholder="Enter your email address"
              value={email}
              setValue={handleEmailChange}
              errorMessage={validationError}
              required
            />

            {error && (
              <p style={{ ...messageStyle, color: theme.colors.error }}>
                {error}
              </p>
            )}

            {success && (
              <p style={{ ...messageStyle, color: theme.colors.success }}>
                {success}
              </p>
            )}

            <button 
              type="submit" 
              style={{ 
                ...buttonStyle, 
                opacity: isLoading ? 0.7 : 1,
                cursor: isLoading ? 'not-allowed' : 'pointer'
              }}
              disabled={isLoading}
            >
              {isLoading ? 'Sending...' : 'Send Reset Instructions'}
            </button>

            <Link to="/auth/login" style={backLinkStyle}>
              Back to Sign In
            </Link>
          </form>
        </div>
      </div>
    </div>
  )
} 