"use client"

import type React from "react"
import { useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import GenericInput from "@/components/ui/InputField"
import { useTheme } from "../../../context/ThemeContext"
import { useAuth } from '@/context/AuthContext'
import Digital from '@/assets/Digital.png'

export default function ChangePasswordPageMobile() {
  const { changePassword } = useAuth()
  const navigate = useNavigate()
  const { theme } = useTheme()
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  })

  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const handleInputChange = (field: keyof typeof formData) => (value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError(null) // Clear error when user types
  }

  const togglePasswordVisibility = (field: keyof typeof showPasswords) => {
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }))
  }

  const validateForm = () => {
    if (!formData.currentPassword || !formData.newPassword || !formData.confirmPassword) {
      setError("All fields are required")
      return false
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError("New passwords do not match")
      return false
    }

    if (formData.newPassword.length < 8) {
      setError("New password must be at least 8 characters long")
      return false
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (!validateForm()) {
      return
    }

    try {
      await changePassword(formData.currentPassword, formData.newPassword)
      setSuccess("Password changed successfully")
      // Clear form
      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      })
      // Redirect after 2 seconds
      setTimeout(() => {
        navigate(-1) // Go back to previous page
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to change password")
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
    marginBottom: "2rem",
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
        <img src={Digital} style={{ height: '50px', width: '200px' }} />
      </div>

      <h2 style={headingStyle}>Change Password</h2>

      <form onSubmit={handleSubmit} style={formStyle}>
        <GenericInput
          label="Current Password"
          type={showPasswords.current ? "text" : "password"}
          placeholder="Enter current password"
          value={formData.currentPassword}
          setValue={handleInputChange("currentPassword")}
          icon={showPasswords.current ? EyeOff : Eye}
          onIconClick={() => togglePasswordVisibility("current")}
        />

        <GenericInput
          label="New Password"
          type={showPasswords.new ? "text" : "password"}
          placeholder="Enter new password"
          value={formData.newPassword}
          setValue={handleInputChange("newPassword")}
          icon={showPasswords.new ? EyeOff : Eye}
          onIconClick={() => togglePasswordVisibility("new")}
        />

        <GenericInput
          label="Confirm New Password"
          type={showPasswords.confirm ? "text" : "password"}
          placeholder="Confirm new password"
          value={formData.confirmPassword}
          setValue={handleInputChange("confirmPassword")}
          icon={showPasswords.confirm ? EyeOff : Eye}
          onIconClick={() => togglePasswordVisibility("confirm")}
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

        {/* Submit Button */}
        <button type="submit" style={buttonStyle}>
          Change Password
        </button>

        {/* Back Link */}
        <Link to="/" style={backLinkStyle}>
          Back to Home
        </Link>
      </form>
    </div>
  )
} 