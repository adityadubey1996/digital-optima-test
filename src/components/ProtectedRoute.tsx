import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { ROUTES } from '@/constants/routes';
import { ROLES } from '@/constants/roles';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles = [],
}) => {
  const { isAuthenticated, isLoading, checkAuth, tenantId } = useAuth();
  const location = useLocation();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  // Get user role from the current path
  const pathSegments = location.pathname.split('/');
  const userRole = pathSegments[1]?.toUpperCase();

  // Bypass role check for super_admin and tenant_admin
  if (userRole === ROLES.SUPER_ADMIN || userRole === ROLES.TENANT_ADMIN) {
    return (
      <div data-tenant-id={tenantId}>
        {children}
      </div>
    );
  }

  // Check if user has required role
  if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    return <Navigate to={ROUTES.UNAUTHORIZED} replace />;
  }

  return (
    <div data-tenant-id={tenantId}>
      {children}
    </div>
  );
}; 