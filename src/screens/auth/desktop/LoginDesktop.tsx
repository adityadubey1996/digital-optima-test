"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { Link } from "react-router-dom"
import GenericInput from "@/components/ui/InputField"
import { useTheme } from "../../../context/ThemeContext"
import logoImage from '@assets/Group 134@2x.png'
import { useNavigate } from "react-router-dom"
import { useAuth } from '@/context/AuthContext'
import Digital from '@/assets/Digital.png';

export default function SigninPage() {
  const { login, persona } = useAuth()
  const navigate = useNavigate()
  const { theme } = useTheme()
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string>("")
  const [validationErrors, setValidationErrors] = useState<{
    username?: string;
    password?: string;
  }>({})

  const validateForm = () => {
    const errors: { username?: string; password?: string } = {};
    
    if (!formData.username.trim()) {
      errors.username = "Username is required";
    }
    if (!formData.password) {
      errors.password = "Password is required";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }

  const hasValidationErrors = () => {
    return Object.values(validationErrors).some(error => error !== undefined);
  };

  const handleInputChange = (field: keyof typeof formData) => (value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (error) setError("")
    // Clear validation error for the field being changed
    if (validationErrors[field]) {
      setValidationErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) {
      return;
    }
    setIsLoading(true)
    setError("") // Clear any previous errors
    try {
      const { username: email, password } = formData
      const loginResult = await login(email, password)
      if (loginResult === true) {
        // Login successful - navigation is handled by useEffect
      } else if (loginResult === false) {
        setError("Invalid username or password")
      } else {
        // Handle API/server errors
        setError("Sorry, something went wrong. Please try again after some time.")
      }
    } catch (error) {
      console.error("Login error:", error)
      // Check if it's a network error
      if (error instanceof Error && 
          (error.message.includes('Network Error') || 
           error.message.includes('Failed to fetch') ||
           error.message.includes('timeout'))) {
        setError("Sorry, unable to connect to the server. Please check your internet connection and try again.")
      } else {
        setError("Sorry, something went wrong. Please try again after some time.")
      }
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (persona) {
      navigate(`/${persona}`)
    }
  }, [persona, navigate])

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
    height: "3.5rem",
    backgroundColor: theme.colors.primary,
    color: "white",
    border: "none",
    borderRadius: "2rem",
    fontSize: theme.fonts.web.authPage.button.size,
    fontWeight: theme.fonts.web.authPage.button.weight,
    cursor: "pointer",
    transition: "background-color 0.2s ease",
  }

  const linkContainerStyle: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "1rem",
  }

  const linkStyle: React.CSSProperties = {
    color: theme.colors.primary,
    textDecoration: "none",
    fontSize: theme.fonts.web.body.size,
    fontWeight: theme.fonts.web.body.weight,
  }

  const signupTextStyle: React.CSSProperties = {
    textAlign: "center",
    marginTop: "1rem",
    fontSize: theme.fonts.web.body.size,
  }

  const termsTextStyle: React.CSSProperties = {
    textAlign: "center",
    fontSize: theme.fonts.web.notification.size,
    marginTop: "1rem",
    color: theme.colors.textSecondary,
  }

  // Logo image style: absolutely positioned within the relative container
  const backgroudImageStyle: React.CSSProperties = {
    position: "absolute",
    top: 0,
    left: 0,
    // Set a fixed width or adjust as needed
    width: "100%",
    height: "auto",
    zIndex: 10, // Ensure the logo overlaps other content
    objectFit: 'cover',
  }

  const relativeContainerStyle: React.CSSProperties = {
    position: "relative",
    height: "80%", // Adjust this value as needed
    // Optionally, add overflow hidden if you want to crop parts of the image
    overflow: "hidden",
  }

  const errorMessageStyle: React.CSSProperties = {
    color: theme.colors.error,
    fontSize: theme.fonts.web.authPage.error.size,
    marginBottom: "1rem",
    textAlign: "center",
  }

  return (
    <div style={pageStyle}>
      <div style={contentStyle}>
        {/* Left Column - Logo */}
        <div>
          <img src={Digital} style={{}} />
          {/* <h1 style={{ ...headingStyle, color: "#FF0000", fontSize: "42px" }}>COTTON:ON</h1> */}
          <div style={relativeContainerStyle}>

            <img src={logoImage} style={backgroudImageStyle}></img>

          </div>
        </div>

        {/* Right Column - Form */}
        <div style={formContainerStyle}>
          <h2 style={headingStyle}>To get started, please sign-in</h2>
          <form onSubmit={handleSubmit}>
            {error && <div style={errorMessageStyle}>{error}</div>}
            <GenericInput
              label="User name"
              placeholder="Enter User Name"
              value={formData.username}
              setValue={handleInputChange("username")}
              errorMessage={validationErrors.username}
              required
            />
            <GenericInput
              label="Password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter Password"
              value={formData.password}
              setValue={handleInputChange("password")}
              icon={showPassword ? EyeOff : Eye}
              onIconClick={() => setShowPassword(!showPassword)}
              errorMessage={validationErrors.password}
              required
            />

            {/* Forgot Username/Password Links */}
            <div style={linkContainerStyle}>
              <Link to="/forgot-username" style={linkStyle}>
                Forgot Username
              </Link>
              <Link to="/forgot-password" style={linkStyle}>
                Forgot Password
              </Link>
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              style={{ 
                ...buttonStyle, 
                opacity: isLoading || hasValidationErrors() ? 0.7 : 1,
                cursor: isLoading || hasValidationErrors() ? 'not-allowed' : 'pointer'
              }}
              disabled={isLoading || hasValidationErrors()}
            >
              {isLoading ? 'Signing in...' : 'Continue'}
            </button>

            {/* Sign Up Link */}
            <div style={signupTextStyle}>
              <span>New to the portal? </span>
              <Link to="/auth/signup" style={linkStyle}>
                Sign-up
              </Link>
            </div>

            {/* Terms and Privacy */}
            <p style={{ ...termsTextStyle, fontSize: theme.fonts.web.authPage.error.size }}>
              By continuing, you agree to{" "}
              <Link to="/terms" style={{ ...linkStyle, fontSize: theme.fonts.web.authPage.error.size }}>
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link to="/privacy" style={{ ...linkStyle, fontSize: theme.fonts.web.authPage.error.size }}>
                Privacy Policy
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}

