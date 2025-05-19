import axios from '@/api/axios';

export const getTenants = async () => {
    try {
        const response = await axios.get('/tenants');
        // Return the data array from the response
        return response.data.data || [];
    } catch (error) {
        console.error('Error fetching tenants:', error);
        throw error;
    }
};

export const getUsers = async (tenantId: string) => {
    try {
        const response = await axios.get(`/users?tenantId=${tenantId}`);
        // Return the data array from the response
        return response.data.data || [];
    } catch (error) {
        console.error('Error fetching users:', error);
        throw error;
    }
};

export const updateUserRole = async (userId: string, newRole: string) => {
    try {
        const response = await axios.patch(`/users/${userId}/role`, { role: newRole });
        return response.data.data;
    } catch (error) {
        console.error('Error updating user role:', error);
        throw error;
    }
};

export const deleteUser = async (userId: string) => {
    try {
        const response = await axios.delete(`/users/${userId}`);
        return response.data.data;
    } catch (error) {
        console.error('Error deleting user:', error);
        throw error;
    }
};