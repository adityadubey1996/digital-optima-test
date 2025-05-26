"use client"

import { useState, useCallback } from 'react';
import { authService } from '@/services/authService';
import { useNavigate } from 'react-router-dom';

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// •	Buyer:
// Email: buyer@example.com
// Password: buyerpass
// 	•	Shipper:
// Email: shipper@example.com
// Password: shipperpass
// 	•	Control Tower:
// Email: control@example.com
// Password: controlpass
// 	•	Consignee:
// Email: consignee@example.com
// Password: consigneepass
// 	•	CFS Receiver:
// Email: cfs@example.com
// Password: cfspass

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });
  const navigate = useNavigate();

  const checkAuth = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      await authService.getCurrentUser();
      setState(prev => ({ ...prev, isAuthenticated: true, isLoading: false }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        isAuthenticated: false,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Authentication failed'
      }));
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      const userData = await authService.login(email, password);
      
      // Navigate based on user role
      switch (userData.role) {
        case 'BUYER':
          navigate('/buyer/home');
          break;
        case 'VENDOR':
          navigate('/shipper/home');
          break;
        case 'CONTROL_TOWER':
          navigate('/control-tower/home');
          break;
        case 'CONSIGNEE':
          navigate('/consignee/countryByPort');
          break;
        default:
          navigate('/auth/login');
      }

      setState(prev => ({
        ...prev,
        isAuthenticated: true,
        isLoading: false
      }));

      return true;
    } catch (error) {
      setState(prev => ({
        ...prev,
        isAuthenticated: false,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Login failed'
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
        isLoading: false
      }));
      navigate('/auth/login');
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

  return {
    ...state,
    login,
    logout,
    checkAuth,
    changePassword,
    persona: 'BUYER'
  };
}