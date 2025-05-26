import axiosInstance from './axios'
import ENDPOINTS from './endpoints';

export const fetchUsers = (id: string) => axiosInstance.get(`${ENDPOINTS.users}/${id}`);
export const fetchTenants = () => axiosInstance.get(ENDPOINTS.users);