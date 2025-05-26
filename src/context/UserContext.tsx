import React, { createContext, useContext, useState, ReactNode } from 'react';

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
  // Mock user profile
  const [profile, setProfile] = useState<UserProfile>({
    name: "Test User",
    email: "test@example.com",
    company: "Test Company",
    role: "SHIPPER",
    phone: "1234567890",
    address: "123 Test St",
    country: "US",
    preferences: {
      language: "en",
      theme: "light",
      notifications: true
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mock updateProfile
  const updateProfile = async (updates: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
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