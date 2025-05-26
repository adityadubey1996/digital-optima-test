import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { authService } from '@/services/authService';
import { useNavigate, useLocation } from 'react-router-dom';
import { ROLES } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  tenantId: string | null;
  userId: string | null;
  userRole: string;
  persona: string | null;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
    error: null,
    tenantId: null,
    userId: null,
    userRole: '',
    persona: null
  });
  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = state.userRole === ROLES.SUPER_ADMIN || state.userRole === ROLES.TENANT_ADMIN;

  const checkAuth = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      const userData = await authService.getCurrentUser();
      setState(prev => ({ 
        ...prev, 
        isAuthenticated: true, 
        isLoading: false,
        tenantId: userData.tenantId,
        userId: userData.id,
        userRole: userData.role,
        persona: userData.role.toLowerCase()
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        isAuthenticated: false,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Authentication failed',
        tenantId: null,
        userRole: '',
        persona: null
      }));
    }
  }, []);

  // Handle initial auth check and redirection
  useEffect(() => {
    const initializeAuth = async () => {
      await checkAuth();
      
      // Only redirect non-admin users from auth routes
      if (state.isAuthenticated && location.pathname.startsWith('/auth') && !isAdmin) {
        switch (state.userRole) {
          case ROLES.BUYER:
            navigate(ROUTES.BUYER.HOME);
            break;
          case ROLES.VENDOR:
            navigate(ROUTES.SHIPPER.HOME);
            break;
          case ROLES.CONTROL_TOWER:
            navigate(ROUTES.CONTROL_TOWER.HOME);
            break;
          case ROLES.CONSIGNEE:
            navigate(ROUTES.CONSIGNEE.COUNTRY_BY_PORT);
            break;
          default:
            navigate(ROUTES.LOGIN);
        }
      }
    };

    initializeAuth();
  }, [checkAuth, location.pathname, navigate, state.isAuthenticated, state.userRole, isAdmin]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      const userData = await authService.login(email, password);
      
      // Set state first to ensure role is available
      setState(prev => ({
        ...prev,
        isAuthenticated: true,
        isLoading: false,
        tenantId: userData.tenantId,
        userRole: userData.role,
        persona: userData.role.toLowerCase()
      }));

      // Only redirect non-admin users
      if (!(userData.role === ROLES.SUPER_ADMIN || userData.role === ROLES.TENANT_ADMIN)) {
        switch (userData.role) {
          case ROLES.BUYER:
            navigate(ROUTES.BUYER.HOME);
            break;
          case ROLES.VENDOR:
            navigate(ROUTES.SHIPPER.HOME);
            break;
          case ROLES.CONTROL_TOWER:
            navigate(ROUTES.CONTROL_TOWER.HOME);
            break;
          case ROLES.CONSIGNEE:
            navigate(ROUTES.CONSIGNEE.COUNTRY_BY_PORT);
            break;
          default:
            navigate(ROUTES.LOGIN);
        }
      }

      return true;
    } catch (error) {
      setState(prev => ({
        ...prev,
        isAuthenticated: false,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Login failed',
        tenantId: null,
        userRole: '',
        persona: null
      }));
      return false;
    }
  }, [navigate]);

  const logout = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      await authService.logout();
      setState(prev => ({
        ...prev,
        isAuthenticated: false,
        isLoading: false,
        tenantId: null,
        userRole: '',
        persona: null
      }));
      navigate('/auth');
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Logout failed'
      }));
    }
  }, [navigate]);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      await authService.changePassword(currentPassword, newPassword);
      setState(prev => ({ ...prev, isLoading: false }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to change password'
      }));
      throw error;
    }
  }, []);

  const forgotPassword = useCallback(async (email: string) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      await authService.forgotPassword(email);
      setState(prev => ({ ...prev, isLoading: false }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to process forgot password request'
      }));
      throw error;
    }
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, checkAuth, changePassword, forgotPassword, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
} 