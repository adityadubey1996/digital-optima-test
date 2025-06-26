import axiosInstance from '@/api/axios';
import ENDPOINTS from '@/api/endpoints';
import { ROLES } from '@/constants/roles';
import {  POActionPayload, POActionResponse } from '@/types/purchaseOrder';
import { format } from 'date-fns';
import { convertToUTCStartOfDay } from './dateUtils';

// Update POActionType to include book_cargo
export type POActionType = 'approve' | 'reject' | 'book_cargo' | 'book';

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
            message: `${action === 'approve' ? 'Approved' : action === 'reject' ? 'Rejected' : 'Booked cargo for'} purchase order successfully`,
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

// Specific action handlers
export const bookPurchaseOrder = async (
    poOdooId: string,
    notes: string,
    userId: string,
    userRole: string
): Promise<POActionResponse> => {
    const payload = createPOActionPayload(notes, userId, userRole);
    return handlePOAction(poOdooId, 'book', payload);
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

interface CargoBookingPayload {
    shipByDate: string;
    dateBooked: string;
    notes?: string;
}

export const bookCargoPurchaseOrder = async (
    poOdooId: string,
    payload: CargoBookingPayload,
    userId: string,
    userRole: string
): Promise<POActionResponse> => {
    const actionPayload = {
        ...createPOActionPayload(payload.notes || '', userId, userRole),
        dateBooked: convertToUTCStartOfDay(payload.dateBooked)
    };
    return handlePOAction(poOdooId, 'book', actionPayload);
};

