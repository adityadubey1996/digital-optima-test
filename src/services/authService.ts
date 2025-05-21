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
  private baseURL = 'http://3.87.91.166:6006/api';

  async signup(data: SignupData): Promise<SignupResponse> {
    const response = await axiosInstance.post<SignupResponse>(`${this.baseURL}/auth/signup`, data);
    return response.data;
  }

  async login(email: string, password: string): Promise<UserData> {
    const response = await axiosInstance.post<LoginResponse>(`${this.baseURL}/auth/signin`, {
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
      await axiosInstance.post(`${this.baseURL}/auth/logout`);
    } catch (error) {
      console.error('Logout API call failed:', error);
    } finally {
      // Always remove the token from localStorage, even if the API call fails
      localStorage.removeItem('token');
    }
  }

  async getCurrentUser(): Promise<UserData> {
    const response = await axiosInstance.get<ApiResponse<UserData>>(`${this.baseURL}/auth/me`);
    return response.data.user;
  }

  async updateProfile(updates: Partial<UserData>): Promise<UserData> {
    // eslint-disable-next-line no-useless-catch
    try {
      const response = await axiosInstance.patch<UserData>(`${this.baseURL}/auth/profile`, updates);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      await axiosInstance.post(`${this.baseURL}/auth/change-password`, {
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
    const response = await axiosInstance.post<VerifyEmailResponse>(`${this.baseURL}/auth/verify-email`, {
      email,
      code
    });

    const { token, user } = response.data;
    localStorage.setItem('token', token);
    return user;
  }
}

export const authService = new AuthService(); 