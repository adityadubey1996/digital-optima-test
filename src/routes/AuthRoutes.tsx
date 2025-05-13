import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginDesktop from '../screens/auth/desktop/LoginDesktop';
import LoginMobile from '../screens/auth/mobile/LoginMobile';
import SignUpDesktop from '../screens/auth/desktop/SignUpDesktop';
import SignUpMobile from '@/screens/auth/mobile/SignUpMobile';
import ChangePasswordDesktop from '../screens/auth/desktop/ChangePassword';
import ChangePasswordMobile from '../screens/auth/mobile/ChangePasswordMobile';
import { useIsMobile } from '@/hooks/useMobile';

export function AuthRoutes() {
  const isMobile = useIsMobile()
  return (
    <Routes>
      {/* When no sub-route is provided, redirect to "login" */}
      <Route index element={<Navigate to="login" replace />} />
      <Route
        path="login"
        element={isMobile ? <LoginMobile /> : <LoginDesktop />}
      />
      <Route
        path="signup"
        element={isMobile ? <SignUpMobile /> : <SignUpDesktop />}
      />
      <Route
        path="change-password"
        element={isMobile ? <ChangePasswordMobile /> : <ChangePasswordDesktop />}
      />
      {/* Add other auth routes (e.g., signup, OTP, forgot password) below */}
    </Routes>
  );
}