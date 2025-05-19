import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginDesktop from '../screens/auth/desktop/LoginDesktop';
import LoginMobile from '../screens/auth/mobile/LoginMobile';
import SignUpDesktop from '../screens/auth/desktop/SignUpDesktop';
import SignUpMobile from '@/screens/auth/mobile/SignUpMobile';
import ChangePasswordDesktop from '../screens/auth/desktop/ChangePassword';
import ChangePasswordMobile from '../screens/auth/mobile/ChangePasswordMobile';
import { useIsMobile } from '@/hooks/useMobile';
import { useAuth } from '@/context/AuthContext';
import { ROLES } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';

// Component to handle auth page access
const AuthGuard = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, userRole, isAdmin } = useAuth();

  if (isAuthenticated) {
    // If user is admin, redirect to users page
    if (isAdmin) {
      return <Navigate to="/users" replace />;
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
        return <Navigate to="/auth" replace />;
    }
  }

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
      {/* Add other auth routes (e.g., signup, OTP, forgot password) below */}
    </Routes>
  );
}