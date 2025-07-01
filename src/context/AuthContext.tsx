import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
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
  name?: string | null;
  email?: string | null;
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
    persona: null,
    name: '',
    email: '',
  });
  const navigate = useNavigate();
  const location = useLocation();

  // Memoize isAdmin to prevent recalculation
  const isAdmin = useMemo(() => 
    state.userRole === ROLES.SUPER_ADMIN || state.userRole === ROLES.TENANT_ADMIN,
    [state.userRole]
  );

  const verifySession = useCallback(async (retryCount = 0): Promise<boolean> => {
    try {
      const userData = await authService.getCurrentUser();
      setState(prev => ({ 
        ...prev, 
        isAuthenticated: true, 
        isLoading: false,
        tenantId: userData.tenantId,
        userId: userData.id,
        userRole: userData.role,
        persona: userData.role.toLowerCase(),
        name: userData.name,  
        email: userData.email,
      }));
      return true;
    } catch (error) {
      if (retryCount < 3) {
        // Wait for 100ms before retrying
        await new Promise(resolve => setTimeout(resolve, 100));
        return verifySession(retryCount + 1);
      }
      return false;
    }
  }, []);

  const checkAuth = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      const isVerified = await verifySession();
      
      if (!isVerified) {
        setState(prev => ({
          ...prev,
          isAuthenticated: false,
          isLoading: false,
          error: 'Session verification failed',
          tenantId: null,
          userRole: '',
          persona: null,
          name: ''
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        isAuthenticated: false,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Authentication failed',
        tenantId: null,
        userRole: '',
        persona: null,
        name: ''
      }));
    }
  }, [verifySession]);

  // Separate effect for initial auth check
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Separate effect for handling redirects
  useEffect(() => {
    // Only redirect if we're on an auth route AND not on the signup success page
    if (state.isAuthenticated && 
        location.pathname.startsWith('/auth') && 
        !isAdmin && 
        !location.pathname.includes('/signup/success')) {
      const redirectPath = (() => {
        switch (state.userRole) {
          case ROLES.BUYER:
            return ROUTES.BUYER.HOME;
          case ROLES.VENDOR:
            return ROUTES.SHIPPER.HOME;
          case ROLES.CONTROL_TOWER:
            return ROUTES.CONTROL_TOWER.HOME;
          case ROLES.CONSIGNEE:
            return ROUTES.CONSIGNEE.COUNTRY_BY_PORT;
          default:
            return ROUTES.LOGIN;
        }
      })();
      
      navigate(redirectPath);
    }
  }, [state.isAuthenticated, state.userRole, isAdmin, location.pathname, navigate]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      console.log('[Auth] Starting login process for email:', email);
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      // 1. Login and get initial user data
      console.log('[Auth] Attempting to login with authService...');
      const userData = await authService.login(email, password);
      console.log('[Auth] Login successful, user data:', { 
        id: userData.id, 
        role: userData.role, 
        tenantId: userData.tenantId 
      });
      
      // 2. Wait for cookies to be set
      console.log('[Auth] Waiting for cookies to be set...');
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // 3. Verify the session
      console.log('[Auth] Verifying session...');
      const isVerified = await verifySession();
      console.log('[Auth] Session verification result:', isVerified);
      
      if (!isVerified) {
        console.error('[Auth] Session verification failed after login');
        throw new Error('Session verification failed after login');
      }

      // 4. Only redirect non-admin users
      const isAdminUser = userData.role === ROLES.SUPER_ADMIN || userData.role === ROLES.TENANT_ADMIN;
      console.log('[Auth] User role:', userData.role, 'Is admin:', isAdminUser);

      if (!isAdminUser) {
        console.log('[Auth] Redirecting non-admin user based on role:', userData.role);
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
          case ROLES.CFS:
            navigate(ROUTES.CFS.HOME);
            break;
          default:
            console.warn('[Auth] Unknown role, redirecting to login:', userData.role);
            navigate(ROUTES.LOGIN);
        }
      } else {
        console.log('[Auth] Admin user, no redirect needed');
      }

      console.log('[Auth] Login process completed successfully');
      return true;
    } catch (error) {
      console.error('[Auth] Login error:', error);
      setState(prev => ({
        ...prev,
        isAuthenticated: false,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Login failed',
        tenantId: null,
        userRole: '',
        persona: null,
        name: '',
        email: ''
      }));
      return false;
    }
  }, [navigate, verifySession]);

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
        persona: null,
        name: '',
        email: ''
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

  // Memoize the context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    ...state,
    login,
    logout,
    checkAuth,
    changePassword,
    forgotPassword,
    isAdmin
  }), [state, login, logout, checkAuth, changePassword, forgotPassword, isAdmin]);

  return (
    <AuthContext.Provider value={contextValue}>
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