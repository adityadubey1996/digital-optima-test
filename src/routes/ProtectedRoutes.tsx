import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useEffect } from 'react';
import FullPageSpinner from '@/components/ui/FullPageSpinner';

interface ProtectedRoutesProps {
  allowedRoles?: string[];
}

export const ProtectedRoutes = ({ allowedRoles }: ProtectedRoutesProps) => {
  const { isAuthenticated, isLoading, checkAuth } = useAuth();

  useEffect(() => {
    const verifyAuth = async () => {
      await checkAuth();
    };
    verifyAuth();
  }, [checkAuth]); // Add checkAuth to dependencies since it's from context

  if (isLoading) {
    return <FullPageSpinner message="Verifying authentication..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  return <Outlet />;
}; 