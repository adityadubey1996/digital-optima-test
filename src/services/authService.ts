import axiosInstance from "@/api/axios";
import axios from "axios";

interface LoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    role: string;
    tenantId: string;
  };
}

interface UserData {
  id: string;
  email: string;
  role: string;
  tenantId: string;
  name?: string
}

interface ApiResponse<T> {
  user: T;
}

interface SignupData {
  name: string;
  companyName?: string;
  email: string;
  password: string;
  roleId: string;
  tenantId: string;
}

interface SignupResponse {
  message: string;
  requiresVerification?: boolean;
  user?: {
    id: string;
    email: string;
    role: string;
    tenantId: string;
  };
}

interface VerifyEmailResponse {
  token: string;
  user: {
    id: string;
    email: string;
    role: string;
    tenantId: string;
  };
}

class AuthService {
  async signup(data: SignupData): Promise<SignupResponse> {
    const response = await axiosInstance.post<SignupResponse>('/auth/signup', data);
    return response.data;
  }

  async login(email: string, password: string): Promise<UserData> {
    const response = await axiosInstance.post<LoginResponse>('/auth/signin', {
      email,
      password,
    });

    const { token, user } = response.data;
    localStorage.setItem('token', token);
    return user;
  }

  async logout(): Promise<void> {
    try {
      // Call the logout API endpoint
      await axiosInstance.post('/auth/logout');
    } catch (error) {
      console.error('Logout API call failed:', error);
    } finally {
      // Always remove the token from localStorage, even if the API call fails
      localStorage.removeItem('token');
    }
  }

  async getCurrentUser(): Promise<UserData> {
    const response = await axiosInstance.get<ApiResponse<UserData>>('/auth/me');
    return response.data.user;
  }

  async updateProfile(updates: Partial<UserData>): Promise<UserData> {
    // eslint-disable-next-line no-useless-catch
    try {
      const response = await axiosInstance.patch<UserData>('/auth/profile', updates);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      await axiosInstance.post('/auth/change-password', {
        currentPassword,
        newPassword,
      });
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        throw new Error('Current password is incorrect');
      }
      throw error;
    }
  }

  async verifyEmail(email: string, code: string): Promise<UserData> {
    const response = await axiosInstance.post<VerifyEmailResponse>('/auth/verify-email', {
      email,
      code
    });

    const { token, user } = response.data;
    localStorage.setItem('token', token);
    return user;
  }

  async forgotPassword(email: string): Promise<void> {
    await axiosInstance.post('/auth/forgot-password', { email });
  }
}

export const authService = new AuthService(); 