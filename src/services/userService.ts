import axios from '@/api/axios';

export const getTenants = async () => {
    const response = await axios.get('/tenants');
    return response.data;
};

export const getUsers = async (tenantId: string) => {
    const response = await axios.get(`/users?tenantId=${tenantId}`);
    return response.data;
};

export const updateUserRole = async (userId: string, newRole: string) => {
    const response = await axios.patch(`/users/${userId}/role`, { role: newRole });
    return response.data;
};

export const deleteUser = async (userId: string) => {
    const response = await axios.delete(`/users/${userId}`);
    return response.data;
};