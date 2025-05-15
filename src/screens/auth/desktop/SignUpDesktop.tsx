"use client"

import { useState } from "react"
import { Eye, EyeOff } from 'lucide-react'
import { Link, useNavigate } from "react-router-dom"
import GenericInput from "@/components/ui/InputField"
import { useTheme } from '../../../context/ThemeContext'
import logoImage from '@assets/Group 134@2x.png'
import { useIsMobile } from "@/hooks/useMobile"
import Digital from '@/assets/Digital.png'
import { authService } from '@/services/authService'

export default function SignupPage() {
  const navigate = useNavigate()
  const isMobile = useIsMobile()
  const { theme } = useTheme()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    companyName: "",
    password: "",
    confirmPassword: "",
    role: ""
  })

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwordMatch, setPasswordMatch] = useState<{
    error?: string;
    success?: string;
  }>({})
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleInputChange = (field: keyof typeof formData) => (value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setError(null)

    if (field === "password" || field === "confirmPassword") {
      if (field === "confirmPassword" && value) {
        if (value === formData.password) {
          setPasswordMatch({ success: "Password match!" })
        } else {
          setPasswordMatch({ error: "Password doesn't match" })
        }
      }
    }
  }

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError("Name is required")
      return false
    }
    if (!formData.email.trim()) {
      setError("Email is required")
      return false
    }
    if (!formData.companyName.trim()) {
      setError("Company name is required")
      return false
    }
    if (!formData.password) {
      setError("Password is required")
      return false
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      return false
    }
    if (!formData.role) {
      setError("Please select a role")
      return false
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!validateForm()) {
      return
    }

    try {
      setIsLoading(true)
      await authService.signup({
        name: formData.name,
        email: formData.email,
        companyName: formData.companyName,
        password: formData.password,
        role: formData.role
      })
      setIsSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const pageStyle: React.CSSProperties = {
    minHeight: '100vh',

    background: theme.colors.background,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: theme.fonts.family,
  }

  const contentStyle: React.CSSProperties = {
    width: '100%',

    display: 'grid',
    gridTemplateColumns: '45% 55%',
    gap: '2rem',
    padding: '2rem',
  }


  const formContainerStyle: React.CSSProperties = {
    backgroundColor: 'white',
    borderRadius: '1.5rem',
    padding: '2rem',
    boxShadow: theme.shadows.outer,
    maxWidth: '620px',
    left: "50%",
    top: "50%",
    transform: "translate(-50%, -50%)",
    position: 'relative'
  }

  const headingStyle: React.CSSProperties = {
    fontSize: theme.fonts.web.authPage.heading.size,
    fontWeight: theme.fonts.web.authPage.heading.weight,
    color: theme.colors.authPageheadingColor,
    marginBottom: '1.5rem',
  }

  const buttonStyle: React.CSSProperties = {
    width: '100%',
    height: '3.5rem',
    backgroundColor: theme.colors.primary,
    color: 'white',
    border: 'none',
    borderRadius: '2rem',
    fontSize: theme.fonts.web.authPage.button.size,
    fontWeight: theme.fonts.web.authPage.button.weight,
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
  }

  const linkStyle: React.CSSProperties = {
    color: theme.colors.primary,
    textDecoration: 'none',
    fontWeight: theme.fonts.web.body.weight,
  }

  const labelStyle: React.CSSProperties = {
    display: 'block',
    marginBottom: '0.5rem',
    color: theme.colors.textPrimary,

    ...(isMobile ? {
      fontSize: theme.fonts.mobile.authPage.label.size,
      fontWeight: theme.fonts.mobile.authPage.label.weight,
    } : {
      fontSize: theme.fonts.web.authPage.label.size,
      fontWeight: theme.fonts.web.authPage.label.weight,
    }),
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    height: '3.5rem',
    padding: '0 1rem',
    border: `2px solid ${theme.colors.primary}`,
    borderRadius: theme.borderRadius.borderRadius,

    fontSize: theme.fonts.web.authPage.placeholder.size,
    fontWeight: theme.fonts.web.authPage.placeholder.weight,
    backgroundColor: 'white',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
  }
  const relativeContainerStyle: React.CSSProperties = {
    position: "relative",
    height: "80%", // Adjust this value as needed
    // Optionally, add overflow hidden if you want to crop parts of the image
    overflow: "hidden",
  }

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

  const successMessageStyle: React.CSSProperties = {
    textAlign: "center",
    padding: "2rem",
    backgroundColor: "white",
    borderRadius: "1.5rem",
    boxShadow: theme.shadows.outer,
    maxWidth: "620px",
    position: "relative",
    left: "50%",
    top: "50%",
    transform: "translate(-50%, -50%)",
  }

  const successHeadingStyle: React.CSSProperties = {
    fontSize: theme.fonts.web.authPage.heading.size,
    fontWeight: theme.fonts.web.authPage.heading.weight,
    color: theme.colors.success,
    marginBottom: "1rem",
  }

  const successTextStyle: React.CSSProperties = {
    fontSize: theme.fonts.web.body.size,
    color: theme.colors.textSecondary,
    marginBottom: "1.5rem",
  }

  const loginLinkStyle: React.CSSProperties = {
    color: theme.colors.primary,
    textDecoration: "none",
    fontSize: theme.fonts.web.authPage.button.size,
    fontWeight: theme.fonts.web.authPage.button.weight,
  }

  const errorMessageStyle: React.CSSProperties = {
    color: theme.colors.error,
    fontSize: theme.fonts.web.authPage.error.size,
    textAlign: 'center',
    marginBottom: '1rem'
  }

  if (isSuccess) {
    return (
      <div style={pageStyle}>
        <div style={contentStyle}>
          <div>
            <img src={Digital} alt="Digital Logo" style={{}} />
            <div style={relativeContainerStyle}>
              <img src={logoImage} alt="Background Logo" style={backgroudImageStyle} />
            </div>
          </div>
          <div style={successMessageStyle}>
            <h2 style={successHeadingStyle}>Thank You for Signing Up!</h2>
            <p style={successTextStyle}>
              Please check your email for further instructions to complete your registration.
            </p>
            <Link to="/auth/login" style={loginLinkStyle}>
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ ...pageStyle }}>
      <div style={contentStyle}>
        <div>
          <img src={Digital} alt="Digital Logo" style={{}} />
          <div style={relativeContainerStyle}>
            <img src={logoImage} alt="Background Logo" style={backgroudImageStyle} />
          </div>
        </div>

        <div style={formContainerStyle}>
          <h2 style={headingStyle}>Fill your details to sign-up</h2>
          {error && <p style={{ color: theme.colors.error, textAlign: 'center', marginBottom: '1rem' }}>{error}</p>}
          <form onSubmit={handleSubmit}>
            <GenericInput
              label="Name"
              placeholder="Enter Full Name"
              value={formData.name}
              setValue={handleInputChange("name")}
              required
            />
            <GenericInput
              label="Email"
              type="email"
              placeholder="Enter Email Address"
              value={formData.email}
              setValue={handleInputChange("email")}
              required
            />
            <GenericInput
              label="Company Name"
              placeholder="Enter Company Name"
              value={formData.companyName}
              setValue={handleInputChange("companyName")}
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
              required
            />
            <GenericInput
              label="Re-Type Password"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Re-enter password"
              value={formData.confirmPassword}
              setValue={handleInputChange("confirmPassword")}
              icon={showConfirmPassword ? EyeOff : Eye}
              onIconClick={() => setShowConfirmPassword(!showConfirmPassword)}
              errorMessage={passwordMatch.error}
              successMessage={passwordMatch.success}
              required
            />
            
            <div>
              <label style={labelStyle}>Select Your Role</label>
              <select
                value={formData.role}
                onChange={(e) => handleInputChange("role")(e.target.value)}
                style={{
                  ...inputStyle,
                  appearance: 'none',
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23666666'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 1rem center',
                  backgroundSize: '1em',
                }}
                required
              >
                <option value="">Select from the menu</option>
                <option value="buyer">Buyer</option>
                <option value="shipper">Shipper</option>
                <option value="control_tower">Control Tower</option>
                <option value="consignee">Consignee</option>
                <option value="cfs_receiver">CFS Receiver</option>
              </select>
            </div>
            <button 
              type="submit" 
              style={{ 
                ...buttonStyle, 
                opacity: isLoading ? 0.7 : 1,
                cursor: isLoading ? 'not-allowed' : 'pointer'
              }}
              disabled={isLoading}
            >
              {isLoading ? 'Signing up...' : 'Continue'}
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <span style={{ fontSize: theme.fonts.web.authPage.placeholder.size }}>Already have an account? </span>
            <Link to="/login" style={linkStyle}>Sign-in</Link>
          </div>
          <p style={{ textAlign: 'center', fontSize: theme.fonts.web.authPage.error.size, marginTop: '1rem' }}>
            By continuing, you agree to{" "}
            <Link to="/terms" style={linkStyle}>Terms of Service</Link>{" "}
            and{" "}
            <Link to="/privacy" style={linkStyle}>Privacy Policy</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

