"use client"

import { useState, useEffect } from "react"
import { Eye, EyeOff, HelpCircle } from 'lucide-react'
import { Link, useNavigate } from "react-router-dom"
import GenericInput from "@/components/ui/InputField"
import { useTheme } from '../../../context/ThemeContext'
import logoImage from '@assets/Group 134@2x.png'
import { useIsMobile } from "@/hooks/useMobile"
import Digital from '@/assets/Digital.png'
import { authService } from '@/services/authService'
import { roleService, type Role } from '@/services/roleService'
import { getTenants } from '@/services/userService'
import { ROLES } from '@/constants/roles'
import { ROUTES } from '@/constants/routes'
import { useAuth } from '@/context/AuthContext'

interface Tenant {
  id: string;
  name: string;
}

interface SignupResponse {
  message: string;
  requiresVerification?: boolean;
  user?: {
    id: string;
    email: string;
    role: string;
    tenantId: string;
  };
}

export default function SignupPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const isMobile = useIsMobile()
  const { theme } = useTheme()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    tenantId: "",
    password: "",
    confirmPassword: "",
    role: "",
    verificationCode: ""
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
  const [roles, setRoles] = useState<Role[]>([])
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [isLoadingRoles, setIsLoadingRoles] = useState(false)
  const [isLoadingTenants, setIsLoadingTenants] = useState(false)
  const [showVerificationMessage, setShowVerificationMessage] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [verificationError, setVerificationError] = useState<string | null>(null)
  const [validationErrors, setValidationErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    const fetchRoles = async () => {
      setIsLoadingRoles(true)
      try {
        const rolesData = await roleService.getRoles()
        setRoles(rolesData)
      } catch (err) {
        console.error('Error fetching roles:', err)
        setError('Failed to load roles. Please try again.')
      } finally {
        setIsLoadingRoles(false)
      }
    }

    const fetchTenants = async () => {
      setIsLoadingTenants(true)
      try {
        const tenantsData = await getTenants()
        setTenants(tenantsData)
      } catch (err) {
        setError('Failed to load companies. Please try again.')
      } finally {
        setIsLoadingTenants(false)
      }
    }

    fetchRoles()
    fetchTenants()
  }, [])

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string) => {
    const errors: string[] = [];
    if (password.length < 8) errors.push("Password must be at least 8 characters");
    if (!/[A-Z]/.test(password)) errors.push("Must contain at least one uppercase letter");
    if (!/[a-z]/.test(password)) errors.push("Must contain at least one lowercase letter");
    if (!/[0-9]/.test(password)) errors.push("Must contain at least one number");
    if (!/@/.test(password)) errors.push("Must contain @ symbol");
    if (/[^A-Za-z0-9@]/.test(password)) errors.push("Only @ is allowed as special character");
    return errors;
  };

  const handleInputChange = (field: keyof typeof formData) => (value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setError(null)

    // Validate email
    if (field === "email") {
      if (value && !validateEmail(value)) {
        setValidationErrors(prev => ({ ...prev, email: "Please enter a valid email address" }))
      } else {
        setValidationErrors(prev => ({ ...prev, email: undefined }))
      }
    }

    // Validate password
    if (field === "password") {
      const passwordErrors = validatePassword(value)
      if (passwordErrors.length > 0) {
        setValidationErrors(prev => ({ ...prev, password: passwordErrors.join(", ") }))
      } else {
        setValidationErrors(prev => ({ ...prev, password: undefined }))
      }
      // Check password match when password field changes
      if (formData.confirmPassword) {
        if (value === formData.confirmPassword) {
          setPasswordMatch({ success: "Password match!" })
        } else {
          setPasswordMatch({ error: "Password doesn't match" })
        }
      }
    }

    // Check password match when confirm password field changes
    if (field === "confirmPassword") {
      if (value) {
        if (value === formData.password) {
          setPasswordMatch({ success: "Password match!" })
        } else {
          setPasswordMatch({ error: "Password doesn't match" })
        }
      } else {
        setPasswordMatch({}) // Clear match status if confirm password is empty
      }
    }
  }

  const validateForm = () => {
    const errors: string[] = [];

    if (!formData.name.trim()) {
      errors.push("Name is required");
    }
    if (!formData.email.trim()) {
      errors.push("Email is required");
    } else if (!validateEmail(formData.email)) {
      errors.push("Please enter a valid email address");
    }
    if (!formData.tenantId) {
      errors.push("Company is required");
    }
    if (!formData.password) {
      errors.push("Password is required");
    } else {
      const passwordErrors = validatePassword(formData.password);
      if (passwordErrors.length > 0) {
        errors.push(...passwordErrors);
      }
    }
    if (formData.password !== formData.confirmPassword) {
      errors.push("Passwords do not match");
    }
    if (!formData.role) {
      errors.push("Please select a role");
    }

    if (errors.length > 0) {
      setError(errors.join(", "));
      return false;
    }
    return true;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!validateForm()) {
      return
    }

    try {
      setIsLoading(true)
      // Find the selected role and tenant objects
      const selectedRole = roles.find(r => r.id === formData.role)
      const selectedTenant = tenants.find(t => t.id === formData.tenantId)

      if (!selectedRole || !selectedTenant) {
        setError("Invalid role or tenant selection")
        return
      }

      const response = await authService.signup({
        name: formData.name,
        email: formData.email,
        tenantId: selectedTenant.id,
        password: formData.password,
        roleId: selectedRole.id
      })

      // Check if the response indicates verification is required
      if (response.requiresVerification) {
        setShowVerificationMessage(true)
        setIsSuccess(true)
      } else if (response.user) {
        // After successful signup, login using the auth context
        const loginSuccess = await login(formData.email, formData.password)
        if (!loginSuccess) {
          setError("Failed to log in after signup. Please try logging in manually.")
        }
        // Navigation will be handled by the login function in AuthContext
      }
    } catch (err) {
      console.error('Signup error:', err)
      if (err instanceof Error) {
        // Check for network errors
        if (err.message.includes('Network Error') || 
            err.message.includes('Failed to fetch') ||
            err.message.includes('timeout')) {
          setError("Sorry, unable to connect to the server. Please check your internet connection and try again.")
        }
        // Check for duplicate email error
        else if (err.message.includes('Request failed with status code 409')) {
          setError("This email address is already registered. Please use a different email or try signing in.")
          // Set validation error for email field
          setValidationErrors(prev => ({ ...prev, email: "Email already exists" }))
        }
        // Other API errors
        else {
          setError("Sorry, something went wrong. Please try again after some time.")
        }
      } else {
        setError("Registration failed. Please try again.")
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerification = async (e: React.FormEvent) => {
    e.preventDefault()
    setVerificationError(null)

    if (!formData.verificationCode.trim()) {
      setVerificationError("Verification code is required")
      return
    }

    try {
      setIsVerifying(true)
      const user = await authService.verifyEmail(formData.email, formData.verificationCode)
      
      // Redirect based on role
      switch (user.role) {
        case ROLES.BUYER:
          navigate(ROUTES.BUYER.HOME)
          break
        case ROLES.VENDOR:
          navigate(ROUTES.SHIPPER.HOME)
          break
        case ROLES.CONTROL_TOWER:
          navigate(ROUTES.CONTROL_TOWER.HOME)
          break
        case ROLES.CONSIGNEE:
          navigate(ROUTES.CONSIGNEE.COUNTRY_BY_PORT)
          break
        default:
          navigate('/auth/login')
      }
    } catch (err) {
      setVerificationError(err instanceof Error ? err.message : "Verification failed. Please try again.")
    } finally {
      setIsVerifying(false)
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

  const selectStyle: React.CSSProperties = {
    width: '100%',
    height: '3.5rem',
    padding: '0 1rem',
    border: `2px solid ${theme.colors.primary}`,
    borderRadius: theme.borderRadius.borderRadius,
    fontSize: theme.fonts.web.authPage.inputFont.size,
    fontWeight: theme.fonts.web.authPage.inputFont.weight,
    backgroundColor: '#FFFFFF',
    appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23666666'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 1rem center',
    backgroundSize: '1em',
    color: '#000000',
    WebkitAppearance: 'none',
    MozAppearance: 'none',
  }

  const messageStyle: React.CSSProperties = {
    marginTop: '0.25rem',
    fontSize: theme.fonts.web.notification.size,
    fontWeight: theme.fonts.web.notification.weight,
  }

  const containerStyle: React.CSSProperties = {
      marginBottom: isMobile ? "0.5rem" : "1rem",
  }

  const hasValidationErrors = () => {
    return Object.values(validationErrors).some(error => error !== undefined);
  };

  if (showVerificationMessage) {
    return (
      <div style={pageStyle}>
        <div style={formContainerStyle}>
          <h1 style={headingStyle}>Verify Your Email</h1>
          <p style={{ marginBottom: '1rem', color: theme.colors.textPrimary }}>
            A verification code has been sent to your email address. Please enter the code below to complete your registration.
          </p>
          {verificationError && (
            <p style={{ color: theme.colors.error, textAlign: 'center', marginBottom: '1rem' }}>
              {verificationError}
            </p>
          )}
          <form onSubmit={handleVerification}>
            <GenericInput
              label="Verification Code"
              placeholder="Enter verification code"
              value={formData.verificationCode}
              setValue={handleInputChange("verificationCode")}
              required
            />
            <button 
              type="submit" 
              style={{ 
                ...buttonStyle, 
                opacity: isVerifying ? 0.7 : 1,
                cursor: isVerifying ? 'not-allowed' : 'pointer'
              }}
              disabled={isVerifying}
            >
              {isVerifying ? 'Verifying...' : 'Verify Email'}
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <span style={{ fontSize: theme.fonts.web.authPage.placeholder.size }}>
              Didn't receive the code?{' '}
            </span>
            <button 
              onClick={() => setShowVerificationMessage(false)}
              style={{
                ...linkStyle,
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: 'pointer'
              }}
            >
              Resend
            </button>
          </div>
        </div>
      </div>
    )
  }

  console.log('Current validation errors:', validationErrors);
  console.log('Button disabled state:', isLoading || hasValidationErrors());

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
              errorMessage={validationErrors.email}
              required
            />
            <div style={containerStyle}>
              <label style={labelStyle}>Select Your Company</label>
              <select
                value={formData.tenantId}
                onChange={(e) => handleInputChange("tenantId")(e.target.value)}
                style={selectStyle}
                disabled={isLoadingTenants}
                required
              >
                <option value="" style={{ color: theme.colors.textSecondary }}>Select from the menu</option>
                {tenants.map((tenant) => (
                  <option key={tenant.id} value={tenant.id} style={{ color: theme.colors.textPrimary }}>
                    {tenant.name}
                  </option>
                ))}
              </select>
              {isLoadingTenants && (
                <p style={{ ...messageStyle, color: theme.colors.textSecondary }}>
                  Loading companies...
                </p>
              )}
            </div>
            <div style={containerStyle}>
              <label style={labelStyle}>Select Your Role</label>
              <select
                value={formData.role}
                onChange={(e) => handleInputChange("role")(e.target.value)}
                style={selectStyle}
                disabled={isLoadingRoles}
                required
              >
                <option value="" style={{ color: '#000', backgroundColor: '#FFFFFF' }}>Select from the menu</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id} style={{ color: theme.colors.textPrimary }}>
                    {role.role}
                  </option>
                ))}
              </select>
              {isLoadingRoles && (
                <p style={{ ...messageStyle, color: theme.colors.textSecondary }}>
                  Loading roles...
                </p>
              )}
            </div>
            <div style={{ position: 'relative' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <label style={labelStyle}>Password</label>
                <div style={{ position: 'relative', display: 'inline-block' }}>
                  <div style={{ position: 'relative' }}>
                    <HelpCircle 
                      size={16} 
                      color={theme.colors.textSecondary}
                      style={{ cursor: 'help' }}
                      aria-label="Password requirements"
                      onMouseEnter={() => setShowTooltip(true)}
                      onMouseLeave={() => setShowTooltip(false)}
                    />
                    <div style={{
                      position: 'absolute',
                      bottom: '100%',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      backgroundColor: 'white',
                      padding: '0.75rem',
                      borderRadius: '0.5rem',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                      width: 'max-content',
                      maxWidth: '250px',
                      display: showTooltip ? 'block' : 'none',
                      zIndex: 1000,
                      fontSize: '0.875rem',
                      color: theme.colors.textPrimary,
                      whiteSpace: 'pre-line',
                      marginBottom: '0.5rem',
                      border: `1px solid ${theme.colors.borderColor}`
                    }}
                    onMouseEnter={() => setShowTooltip(true)}
                    onMouseLeave={() => setShowTooltip(false)}
                    >
                      Password must:
                      - Be at least 8 characters
                      - Contain 1 uppercase letter
                      - Contain 1 lowercase letter
                      - Contain 1 number
                      - Contain @ symbol
                      - No special characters except @
                    </div>
                  </div>
                </div>
              </div>
              <GenericInput
                type={showPassword ? "text" : "password"}
                placeholder="Enter Password"
                value={formData.password}
                setValue={handleInputChange("password")}
                icon={showPassword ? EyeOff : Eye}
                onIconClick={() => setShowPassword(!showPassword)}
                errorMessage={validationErrors.password}
                required
              />
            </div>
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
            <button 
              type="submit" 
              style={{ 
                ...buttonStyle, 
                opacity: isLoading || hasValidationErrors() ? 0.7 : 1,
                cursor: isLoading || hasValidationErrors() ? 'not-allowed' : 'pointer'
              }}
              disabled={isLoading || hasValidationErrors()}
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

