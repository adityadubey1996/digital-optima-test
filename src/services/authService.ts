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

class AuthService {
  private baseURL = 'http://localhost:3000/api';

  async login(email: string, password: string): Promise<UserData> {
    const response = await axiosInstance.post<LoginResponse>(`${this.baseURL}/auth/login`, {
      email,
      password,
    });

    const { token, user } = response.data;
    localStorage.setItem('token', token);
    return user;
  }

  async logout(): Promise<void> {
    localStorage.removeItem('token');
  }

  async getCurrentUser(): Promise<UserData> {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('No token found');
    }

    const response = await axiosInstance.get<UserData>(`${this.baseURL}/auth/me`);
    return response.data;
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
}

export const authService = new AuthService(); 