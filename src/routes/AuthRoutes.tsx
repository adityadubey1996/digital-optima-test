import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import LoginDesktop from '../screens/auth/desktop/LoginDesktop';
import LoginMobile from '../screens/auth/mobile/LoginMobile';
import SignUpDesktop from '../screens/auth/desktop/SignUpDesktop';
import SignUpMobile from '@/screens/auth/mobile/SignUpMobile';
import ChangePasswordDesktop from '../screens/auth/desktop/ChangePassword';
import ChangePasswordMobile from '../screens/auth/mobile/ChangePasswordMobile';
import ForgotPasswordDesktop from "@/screens/auth/desktop/ForgotPasswordDesktop"
import ForgotPasswordMobile from "@/screens/auth/mobile/ForgotPasswordMobile"
import { useIsMobile } from '@/hooks/useMobile';
import { useAuth } from '@/context/AuthContext';
import { ROLES } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';

// Component to handle auth page access
const AuthGuard = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, userRole } = useAuth();
  const location = useLocation();

  // If user is authenticated, redirect to appropriate home page
  // But only if we're not in the middle of signup/login process
  if (isAuthenticated && 
      !location.pathname.includes('/signup') && 
      !location.pathname.includes('/login')) {
    // For SUPER_ADMIN and TENANT_ADMIN, allow access to all pages except auth pages
    if (userRole === ROLES.SUPER_ADMIN || userRole === ROLES.TENANT_ADMIN) {
      // Allow access to all other pages
      return <>{children}</>;
    }

    // For other roles, redirect to their respective home pages
    switch (userRole) {
      case ROLES.BUYER:
        return <Navigate to={ROUTES.BUYER.HOME} replace />;
      case ROLES.VENDOR:
        return <Navigate to={ROUTES.SHIPPER.HOME} replace />;
      case ROLES.CONTROL_TOWER:
        return <Navigate to={ROUTES.CONTROL_TOWER.HOME} replace />;
      case ROLES.CONSIGNEE:
        return <Navigate to={ROUTES.CONSIGNEE.COUNTRY_BY_PORT} replace />;
      default:
        return <Navigate to={ROUTES.LOGIN} replace />;
    }
  }

  // If user is not authenticated, allow access to auth pages
  return <>{children}</>;
};

export function AuthRoutes() {
  const isMobile = useIsMobile();

  return (
    <Routes>
      {/* When no sub-route is provided, redirect to "login" */}
      <Route index element={<Navigate to="login" replace />} />
      <Route
        path="login"
        element={
          <AuthGuard>
            {isMobile ? <LoginMobile /> : <LoginDesktop />}
          </AuthGuard>
        }
      />
      <Route
        path="signup"
        element={
          <AuthGuard>
            {isMobile ? <SignUpMobile /> : <SignUpDesktop />}
          </AuthGuard>
        }
      />
      <Route
        path="change-password"
        element={
          <AuthGuard>
            {isMobile ? <ChangePasswordMobile /> : <ChangePasswordDesktop />}
          </AuthGuard>
        }
      />
      <Route
        path="forgot-password"
        element={
          <AuthGuard>
            {isMobile ? <ForgotPasswordMobile /> : <ForgotPasswordDesktop />}
          </AuthGuard>
        }
      />
      {/* Add other auth routes (e.g., signup, OTP, forgot password) below */}
    </Routes>
  );
}