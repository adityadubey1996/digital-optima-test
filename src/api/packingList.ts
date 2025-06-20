import axiosInstance from './axios';
import { PackingListItem } from '@/hooks/usePackingList';
import ENDPOINTS from './endpoints';

// Get packing list items for a purchase order
export const getPackingListItems = async (poId: string | number | undefined, approvalStatus?: boolean): Promise<PackingListItem[]> => {
    const response = await axiosInstance.get(`${ENDPOINTS.packingList.get}?id=${poId}${approvalStatus ? '&approvalStatus=true' : ''}`);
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
    odooId: string | number,
    notes: string,
    data: Partial<PackingListItem>
): Promise<PackingListItem> => {
    const response = await axiosInstance.post(ENDPOINTS.packingList.update, {
        odooId,
        approvel: 'approved',
        notes,
        data
    });
    return response.data;
};

// Reject a packing list item
export const rejectPackingListItem = async (
    odooId: string | number,
    notes: string,
    data: Partial<PackingListItem>
): Promise<PackingListItem> => {
    const response = await axiosInstance.post(ENDPOINTS.packingList.update, {
        odooId,
        approvel: 'rejected',
        notes,
        data
    });
    return response.data;
}; 