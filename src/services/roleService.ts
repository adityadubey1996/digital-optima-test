import axiosInstance from '@/api/axios';

export interface Role {
  role: string;
  id: string;
  name: string;
  description?: string;
}

interface RolesResponse {
  data: Role[];
}

class RoleService {
  async getRoles(): Promise<Role[]> {
    const response = await axiosInstance.get<RolesResponse>('/roles');
    console.log('Raw roles API response:', response.data);
    return response.data.data;
  }
}

export const roleService = new RoleService(); 