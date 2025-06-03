"use client"

import type React from "react"

import { useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import GenericInput from "@/components/ui/InputField"
import { useTheme } from "../../../context/ThemeContext"
import logoImage from '@assets/Group 134@2x.png'
import { useAuth } from '@/hooks/useAuth'
import Digital from '@/assets/Digital.png';


export default function SigninPageMobile() {
  const { login } = useAuth()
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
        // Login successful - redirection is handled by useAuth hook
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

  const relativeContainerStyle: React.CSSProperties = {
    position: "relative",
    height: "200px", // Adjust this value as needed
    // Optionally, add overflow hidden if you want to crop parts of the image
    overflow: "hidden",
  }

  // Logo image style: absolutely positioned within the relative container
  const backgroudImageStyle: React.CSSProperties = {
    position: "absolute",
    top: 0,
    left: 0,
    // Set a fixed width or adjust as needed
    width: "100vw",
    height: "auto",
    zIndex: 10, // Ensure the logo overlaps other content
  }


  // Mobile-optimized styles using theme
  const pageStyle: React.CSSProperties = {
    minHeight: "100vh",
    background: theme.colors.background,
    padding: "1.5rem",
    display: "flex",
    flexDirection: "column",
    fontFamily: theme.fonts.family,
  }

  const logoStyle: React.CSSProperties = {
    color: "#FF0000",
    fontSize: "42px",
    fontWeight: theme.fonts.mobile.heading.weight,
    marginBottom: "2rem",
  }

  const headingStyle: React.CSSProperties = {
    fontSize: theme.fonts.mobile.authPage.heading.size,
    fontWeight: theme.fonts.mobile.authPage.heading.weight,
    color: theme.colors.textSecondary,
    marginBottom: "2rem",
    textAlign: "center",
  }

  const formStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    width: "100%",
  }

  const linkContainerStyle: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    marginTop: "0.5rem",
    marginBottom: "2rem",

  }
  const singUpLinkStyle: React.CSSProperties = {
    color: theme.colors.primary,
    textDecoration: "none",
    fontSize: theme.fonts.mobile.signupPageLink.size,
    fontWeight: theme.fonts.mobile.signupPageLink.weight,
  }

  const linkStyle: React.CSSProperties = {
    color: theme.colors.primary,
    textDecoration: "none",
    fontSize: theme.fonts.mobile.heading.size,
    fontWeight: theme.fonts.mobile.heading.weight,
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

  const signupTextStyle: React.CSSProperties = {
    textAlign: "center",
    fontSize: theme.fonts.mobile.signupPageLink.size,
    fontWeight: theme.fonts.mobile.signupPageLink.weight,
    marginBottom: "1rem",
  }

  const termsTextStyle: React.CSSProperties = {
    textAlign: "center",
    fontSize: theme.fonts.mobile.notification.size,
    color: theme.colors.textSecondary,
    padding: "0 1rem",
  }

  const errorMessageStyle: React.CSSProperties = {
    color: theme.colors.error,
    fontSize: theme.fonts.mobile.authPage.error.size,
    marginBottom: "1rem",
    textAlign: "center",
  }

  return (
    <div style={pageStyle}>
      {/* Logo */}
      <img src={Digital} style={{ height: '50px', width: '200px' }} />

      {/* <h1 style={logoStyle}>COTTON:ON</h1> */}
      <div style={relativeContainerStyle}>
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            clipPath: "inset(0 0 0 0)", // This is a full rectangle
          }}
        >
          <img src={logoImage} style={backgroudImageStyle}></img>
        </div>
      </div>
      {/* Main Content */}
      <div>
        <h2 style={headingStyle}>
          To get started,
          <br />
          please sign-in
        </h2>

        <form onSubmit={handleSubmit} style={formStyle}>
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

          {/* Sign Up Link */}
          <div style={signupTextStyle}>
            <span>New to the portal? </span>
            <Link to="/auth/signup" style={singUpLinkStyle}>
              Sign-up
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
  )
}

