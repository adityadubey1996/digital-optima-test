import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { authService } from '@/services/authService';

interface UserProfile {
  name?: string;
  email?: string;
  company?: string;
  role?: string;
  phone?: string;
  address?: string;
  country?: string;
  avatar?: string;
  preferences?: {
    language: string;
    theme: string;
    notifications: boolean;
  };
}

interface UserContextType {
  profile: UserProfile | null;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load user profile on mount
  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        console.log('[UserContext] Starting to load user profile...');
        setIsLoading(true);
        console.log('[UserContext] Calling authService.getCurrentUser()...');
        const userData = await authService.getCurrentUser();
        console.log('[UserContext] Received user data:', userData);
        setProfile(userData);
        console.log('[UserContext] Profile state updated with:', userData);
      } catch (err) {
        console.error('[UserContext] Failed to load user profile:', err);
        console.error('[UserContext] Error details:', {
          message: err instanceof Error ? err.message : 'Unknown error',
          stack: err instanceof Error ? err.stack : undefined
        });
        setError(err instanceof Error ? err.message : 'Failed to load profile');
      } finally {
        setIsLoading(false);
        console.log('[UserContext] Profile loading completed. Final state:', {
          profile,
          isLoading: false,
          error
        });
      }
    };

    loadUserProfile();
  }, []);

  const updateProfile = async (updates: Partial<UserProfile>) => {
    try {
      console.log('[UserContext] Starting profile update with:', updates);
      setIsLoading(true);
      setError(null);
      
      // Call API to update profile
      console.log('[UserContext] Calling authService.updateProfile()...');
      const updatedProfile = await authService.updateProfile(updates);
      console.log('[UserContext] Received updated profile:', updatedProfile);
      setProfile(prev => {
        const newProfile = prev ? { ...prev, ...updatedProfile } : updatedProfile;
        console.log('[UserContext] New profile state:', newProfile);
        return newProfile;
      });
    } catch (err) {
      console.error('[UserContext] Failed to update profile:', err);
      setError(err instanceof Error ? err.message : 'Failed to update profile');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const value = {
    profile,
    updateProfile,
    isLoading,
    error
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
} 