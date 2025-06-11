import axiosInstance from './axios';
import { PackingListItem } from '@/hooks/usePackingList';
import ENDPOINTS from './endpoints';

// Get packing list items for a purchase order
export const getPackingListItems = async (poId: string | number): Promise<PackingListItem[]> => {
    const response = await axiosInstance.get(`${ENDPOINTS.packingList.get}?id=${poId}`);
    return response.data.data;
};

// Get purchase orders by status
export const getPoByStatus = async (userId: string, status: string): Promise<any[]> => {
    const response = await axiosInstance.post(ENDPOINTS.packingList.getPoByStatus, {
        userId,
        status
    });
    return response.data.data;
};

// Update a packing list item
export const updatePackingListItem = async (
    poId: string | number,
    approvel: boolean,
    description: string,
    data: Partial<PackingListItem>
): Promise<PackingListItem> => {
    const response = await axiosInstance.post(ENDPOINTS.packingList.update, {
        odooId: poId,
        approvel,
        description,
        data
    });
    return response.data;
};

// Approve a packing list item
export const approvePackingListItem = async (
    poId: string | number,
    itemId: string | number,
): Promise<PackingListItem> => {
    const response = await axiosInstance.post(ENDPOINTS.packingList.update, {
        purchaseOrderId: poId,
        itemId,
        status: 'approved',
        comment: 'Item approved'
    });
    return response.data;
};

// Reject a packing list item
export const rejectPackingListItem = async (
    poId: string | number,
    itemId: string | number,
    comment?: string
): Promise<PackingListItem> => {
    const response = await axiosInstance.post(ENDPOINTS.packingList.update, {
        purchaseOrderId: poId,
        itemId,
        status: 'rejected',
        comment
    });
    return response.data;
}; 