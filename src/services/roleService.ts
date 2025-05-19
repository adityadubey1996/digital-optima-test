import axiosInstance from '@/api/axios';

export interface Role {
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
    return response.data.data;
  }
}

export const roleService = new RoleService(); 