import axiosInstance from './axios';
import ENDPOINTS from './endpoints';

export const getPurchaseOrders = async (params = {}) => {
    const response = await axiosInstance.get(ENDPOINTS.purchaseOrders, { params });
    return response.data;
}; 