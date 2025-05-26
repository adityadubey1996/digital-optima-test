"use client"

import type React from "react"
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import GenericInput from "@/components/ui/InputField"
import { useTheme } from "../../../context/ThemeContext"
import Digital from '@/assets/Digital.png'
import { useAuth } from '@/context/AuthContext'

export default function ForgotPasswordMobile() {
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

  // Mobile-optimized styles
  const pageStyle: React.CSSProperties = {
    minHeight: "100vh",
    background: theme.colors.background,
    padding: "1.5rem",
    display: "flex",
    flexDirection: "column",
    fontFamily: theme.fonts.family,
  }

  const headerStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    marginBottom: "2rem",
  }

  const headingStyle: React.CSSProperties = {
    fontSize: theme.fonts.mobile.authPage.heading.size,
    fontWeight: theme.fonts.mobile.authPage.heading.weight,
    color: theme.colors.textSecondary,
    marginBottom: "1rem",
    textAlign: "center",
  }

  const formStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    width: "100%",
  }

  const buttonStyle: React.CSSProperties = {
    width: "100%",
    height: "3rem",
    backgroundColor: theme.colors.primary,
    color: "white",
    border: "none",
    borderRadius: "2rem",
    fontSize: theme.fonts.mobile.signupPageLink.size,
    fontWeight: theme.fonts.mobile.signupPageLink.weight,
    cursor: "pointer",
    marginTop: "1rem",
    marginBottom: "1rem",
  }

  const messageStyle: React.CSSProperties = {
    textAlign: "center",
    marginTop: "1rem",
    fontSize: theme.fonts.mobile.notification.size,
    color: theme.colors.textSecondary,
  }

  const backLinkStyle: React.CSSProperties = {
    textAlign: "center",
    marginTop: "1rem",
    color: theme.colors.primary,
    textDecoration: "none",
    fontSize: theme.fonts.mobile.body.size,
  }

  return (
    <div style={pageStyle}>
      {/* Header with logo */}
      <div style={headerStyle}>
        <img src={Digital} style={{ height: '50px', width: '200px' }} alt="Digital Logo" />
      </div>

      <h2 style={headingStyle}>Reset Password</h2>
      <p style={{ marginBottom: '1.5rem', color: theme.colors.textSecondary, textAlign: 'center' }}>
        Enter your email address and we'll send you instructions to reset your password.
      </p>

      <form onSubmit={handleSubmit} style={formStyle}>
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
  )
} 