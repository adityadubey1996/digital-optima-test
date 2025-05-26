import axiosInstance from './axios';
import ENDPOINTS from './endpoints';

export const getPurchaseOrders = async (params = {}) => {
    const response = await axiosInstance.get(ENDPOINTS.purchaseOrders, { params });
    return response.data;
};

export const importPurchaseOrder = async (poId: string, payload: any) => {
    // TODO: Remove hardcoded tenant ID after testing
    const defaultTenantId = "682d977fac796a994eadabc9"; // Default Tenant ID
    
    const response = await axiosInstance.post(`${ENDPOINTS.purchaseOrders}/${poId}/actions`, {
        action: "import",
        payload: {
            ...payload,
            tenantId: payload.tenantId || defaultTenantId
        }
    });
    return response.data;
}; 

export const PurchaseOrderTimeline = async (payload: any) => {
    // TODO: Remove hardcoded tenant ID after testing
    
    const response = await axiosInstance.post(`${ENDPOINTS.logistics}`, {
            ...payload,
    });
    return response.data;
}; 