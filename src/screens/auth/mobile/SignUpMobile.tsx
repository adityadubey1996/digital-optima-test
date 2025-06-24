"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Eye, EyeOff, HelpCircle } from "lucide-react"
import { Link } from "react-router-dom"
import GenericInput from "@/components/ui/InputField"
import { useTheme } from "../../../context/ThemeContext"
import { useNavigate } from "react-router-dom"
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

export default function SignupPageMobile() {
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
  })

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwordMatch, setPasswordMatch] = useState<{
    error?: string
    success?: string
  }>({})
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [roles, setRoles] = useState<Role[]>([])
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [isLoadingRoles, setIsLoadingRoles] = useState(false)
  const [isLoadingTenants, setIsLoadingTenants] = useState(false)
  const [validationErrors, setValidationErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [showTooltip, setShowTooltip] = useState(false);
  const [showVerificationMessage, setShowVerificationMessage] = useState(false);

  useEffect(() => {
    const fetchRoles = async () => {
      setIsLoadingRoles(true)
      try {
        const rolesData = await roleService.getRoles()
        setRoles(rolesData)
      } catch (err) {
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

  const hasValidationErrors = () => {
    return Object.values(validationErrors).some(error => error !== undefined);
  };

  // Mobile-optimized styles
  const pageStyle: React.CSSProperties = {
    minHeight: "100vh",
    background: theme.colors.background,
    padding: "1rem",
    display: "flex",
    flexDirection: "column",
    fontFamily: theme.fonts.family,
  }

  const headerStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    marginBottom: "1rem",
  }

  const backButtonSpace: React.CSSProperties = {
    width: "24px",
    height: "24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }

  const logoStyle: React.CSSProperties = {
    color: "#FF0000",
    fontSize: "25px",
    fontWeight: theme.fonts.mobile.heading.weight,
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
    gap: "1.5rem",
  }

  const selectStyle: React.CSSProperties = {
    width: "100%",
    height: "3rem",
    padding: "0 1rem",
    borderRadius: theme.borderRadius.borderRadius,
    border: `2px solid ${theme.colors.primary}`,
    backgroundColor: "white",
    appearance: "none",
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23666666'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
    backgroundRepeat: "no-repeat",
    backgroundPosition: "right 1rem center",
    backgroundSize: "1em",
    fontSize: theme.fonts.mobile.authPage.inputFont.size,
    fontWeight: theme.fonts.mobile.authPage.inputFont.weight,
    color: theme.colors.textPrimary,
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
    marginTop: "1rem",
    marginBottom: "1rem",
  }

  const singUpLinkStyle: React.CSSProperties = {
    textAlign: "center",
    color: theme.colors.primary,
    textDecoration: "none",
    fontSize: theme.fonts.mobile.signupPageLink.size,
    fontWeight: theme.fonts.mobile.signupPageLink.weight,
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

  const signupTextStyle: React.CSSProperties = {
    textAlign: "center",
    fontSize: theme.fonts.mobile.signupPageLink.size,
    fontWeight: theme.fonts.mobile.signupPageLink.weight,
  }

  const termsTextStyle: React.CSSProperties = {
    textAlign: "center",
    fontSize: theme.fonts.mobile.notification.size,
    color: theme.colors.textSecondary,
    padding: "0 1rem",
  }

  const messageStyle: React.CSSProperties = {
    marginTop: '0.25rem',
    fontSize: theme.fonts.mobile.notification.size,
    fontWeight: theme.fonts.mobile.notification.weight,
  }

  const successMessageStyle: React.CSSProperties = {
    textAlign: "center",
    padding: "2rem",
    backgroundColor: "white",
    borderRadius: "1rem",
    boxShadow: theme.shadows.outer,
    marginTop: "2rem",
  }

  const successHeadingStyle: React.CSSProperties = {
    fontSize: theme.fonts.mobile.authPage.heading.size,
    fontWeight: theme.fonts.mobile.authPage.heading.weight,
    color: theme.colors.success,
    marginBottom: "1rem",
  }

  const successTextStyle: React.CSSProperties = {
    fontSize: theme.fonts.mobile.body.size,
    color: theme.colors.textSecondary,
    marginBottom: "1.5rem",
  }

  const loginLinkStyle: React.CSSProperties = {
    color: theme.colors.primary,
    textDecoration: "none",
    fontSize: theme.fonts.mobile.signupPageLink.size,
    fontWeight: theme.fonts.mobile.signupPageLink.weight,
  }

  const containerStyle: React.CSSProperties = {
      marginBottom: isMobile ? "0.5rem" : "1rem",
  }

  if (isSuccess) {
    return (
      <div style={pageStyle}>
        <div style={headerStyle}>
          <img src={Digital} style={{ height: '50px', width: '200px' }} />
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
    )
  }

  return (
    <div style={pageStyle}>
      {/* Header with back button space and logo */}
      <div style={headerStyle}>
        <div style={backButtonSpace}>{/* Space for back button SVG */}</div>
        <img src={Digital} style={{ height: '50px', width: '200px' }} />
      </div>

      <h2 style={headingStyle}>Fill your details to sign-up</h2>
      {error && <p style={{ color: theme.colors.error, textAlign: 'center', marginBottom: '1rem' }}>{error}</p>}

      <form onSubmit={handleSubmit} style={formStyle}>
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
            <option value="" style={{ color: theme.colors.textSecondary }}>Select from the menu</option>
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

        <div style={signupTextStyle}>
          <span>Already have an account? </span>
          <Link to="/login" style={singUpLinkStyle}>
            Sign-in
          </Link>
        </div>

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

        <p style={termsTextStyle}>
          By continuing, you agree to{" "}
          <Link to="/terms" style={{ color: theme.colors.primary }}>
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link to="/privacy" style={{ color: theme.colors.primary }}>
            Privacy Policy
          </Link>
        </p>
      </form>
    </div>
  )
}

