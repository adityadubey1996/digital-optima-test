import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { ROUTES } from '@/constants/routes';
import { ROLES } from '@/constants/roles';
import FullPageSpinner from '@/components/ui/FullPageSpinner';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles = [],
}) => {
  const { isAuthenticated, isLoading, checkAuth, tenantId, userRole } = useAuth();
  const location = useLocation();

  useEffect(() => {
    console.log('ProtectedRoute Debug - Starting auth check');
    checkAuth();
  }, [checkAuth]);

  console.log('ProtectedRoute Debug - Auth State:', {
    isAuthenticated,
    isLoading,
    userRole,
    tenantId,
    currentPath: location.pathname,
    allowedRoles
  });

  if (isLoading) {
    console.log('ProtectedRoute Debug - Loading state, showing spinner');
    return <FullPageSpinner message="Verifying authentication..." />;
  }

  if (!isAuthenticated) {
    console.log('ProtectedRoute Debug - Not authenticated, redirecting to login');
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  // Allow access if user is an admin
  if (userRole === ROLES.SUPER_ADMIN || userRole === ROLES.TENANT_ADMIN || userRole === ROLES.CONTROL_TOWER) {
    console.log('ProtectedRoute Debug - Admin access granted:', userRole);
    return (
      <div data-tenant-id={tenantId}>
        {children}
      </div>
    );
  }

  // For non-admin users, check if they have the required role
  if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    console.log('ProtectedRoute Debug - Role check failed:', {
      userRole,
      allowedRoles,
      currentPath: location.pathname
    });

    // Get the current path
    const currentPath = location.pathname;
    const rolePath = `/${userRole.toLowerCase()}`;
    
    // If we're already on a role-specific path, don't redirect
    if (currentPath.startsWith(rolePath)) {
      console.log('ProtectedRoute Debug - Already on role-specific path');
      return (
        <div data-tenant-id={tenantId}>
          {children}
        </div>
      );
    }

    // If we're on the auth path, don't redirect
    if (currentPath.startsWith('/auth')) {
      console.log('ProtectedRoute Debug - On auth path, allowing access');
      return (
        <div data-tenant-id={tenantId}>
          {children}
        </div>
      );
    }

    // Redirect to role-specific home page
    console.log('ProtectedRoute Debug - Redirecting to role-specific home page');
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
        console.log('ProtectedRoute Debug - No matching role route, redirecting to login');
        return <Navigate to={ROUTES.LOGIN} replace />;
    }
  }

  console.log('ProtectedRoute Debug - Access granted');
  return (
    <div data-tenant-id={tenantId}>
      {children}
    </div>
  );
}; 