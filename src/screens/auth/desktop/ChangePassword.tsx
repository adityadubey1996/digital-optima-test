"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import GenericInput from "@/components/ui/InputField"
import { useTheme } from "../../../context/ThemeContext"
import logoImage from '@assets/Group 134@2x.png'
import { useAuth } from '@/context/AuthContext'
import Digital from '@/assets/Digital.png'

export default function ChangePasswordPage() {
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

  const messageStyle: React.CSSProperties = {
    textAlign: "center",
    marginTop: "1rem",
    fontSize: theme.fonts.web.notification.size,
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
          <h2 style={headingStyle}>Change Password</h2>
          <form onSubmit={handleSubmit}>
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
            <div style={{ textAlign: "center", marginTop: "1rem" }}>
              <Link to="/" style={{ color: theme.colors.primary, textDecoration: "none" }}>
                Back to Home
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

