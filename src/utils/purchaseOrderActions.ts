import axiosInstance from '@/api/axios';
import ENDPOINTS from '@/api/endpoints';
import { ROLES } from '@/constants/roles';
import { POActionType, POActionPayload, POActionResponse } from '@/types/purchaseOrder';

// Utility functions
export const createPOActionPayload = (
    notes: string,
    userId: string,
    userRole: string
): POActionPayload => {
    return {
        notes,
        ...(userRole === ROLES.VENDOR ? { vendorId: userId } : { buyerId: userId })
    };
};

export const handlePOAction = async (
    poOdooId: string,
    action: POActionType,
    payload: POActionPayload
): Promise<POActionResponse> => {
    try {
        const response = await axiosInstance.post(`${ENDPOINTS.purchaseOrders}/${poOdooId}/actions`, {
            action,
            payload
        });

        return {
            success: true,
            message: `${action === 'approve' ? 'Approved' : 'Rejected'} purchase order successfully`,
            data: response.data
        };
    } catch (error) {
        console.error(`Error ${action}ing purchase order:`, error);
        throw new Error(`Failed to ${action} purchase order: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
};

// Specific action handlers
export const approvePurchaseOrder = async (
    poOdooId: string,
    notes: string,
    userId: string,
    userRole: string
): Promise<POActionResponse> => {
    const payload = createPOActionPayload(notes, userId, userRole);
    return handlePOAction(poOdooId, 'approve', payload);
};

export const rejectPurchaseOrder = async (
    poId: string,
    notes: string,
    userId: string,
    userRole: string
): Promise<POActionResponse> => {
    const payload = createPOActionPayload(notes, userId, userRole);
    return handlePOAction(poId, 'reject', payload);
}; 