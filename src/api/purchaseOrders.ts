import axiosInstance from './axios';
import ENDPOINTS from './endpoints';
import { ActivePurchaseOrder, POActionPayload, POActionResponse, POActionType } from '@/types/purchaseOrder';
import { ROLES } from '@/constants/roles';

const BASE_URL = ENDPOINTS.purchaseOrders;

// Helper function to conditionally include vendorId
const getFiltersWithVendorId = (filters: any, role?: string, vendorId?: string) => {
    if (role === ROLES.VENDOR && vendorId) {
        return { ...filters, vendorId };
    }else{
        delete filters?.vendorId;
    }
    return filters;
};

const getLocalDayBoundsInUTC = (shipByDate?: string) => {
    if(!shipByDate) {
        throw new Error('Ship by date is required');
    }
    const now = new Date(shipByDate);
  
    // Local start of the day
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0); // 00:00:00.000 in local time
  
    // Local end of the day
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999); // 23:59:59.999 in local time
  
    // Convert both to UTC ISO strings
    const utcStart = startOfDay.toISOString(); // e.g. "2025-06-16T00:00:00.000Z"
    const utcEnd = endOfDay.toISOString();     // e.g. "2025-06-16T23:59:59.999Z"
  
    return { utcStart, utcEnd };
  }
  
  

// Get all purchase orders with filters
export const getPurchaseOrders = async (role: string, filters?: {
    page?: number;
    limit?: number;
    vendorId?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
    section?: string;
    urgency?: 'urgent' | 'normal';
    shipByDate?: string;
}): Promise<{
    data: ActivePurchaseOrder[];
    pagination: {
        totalItems: number;
        totalPages: number;
        currentPage: number;
        limit: number;
    };
}> => {
    try {
        console.log('role', role);
        console.group('filters', filters);
        const filteredParams = getFiltersWithVendorId(filters, role, filters?.vendorId);
        if(filters?.shipByDate) {
            const filteredDates = getLocalDayBoundsInUTC(filters?.shipByDate);
            console.log('filteredDates', filteredDates);
            filteredParams.shipByDateStart = filteredDates.utcStart;
            filteredParams.shipByDateEnd = filteredDates.utcEnd;
        }
        console.log('filteredParams', filteredParams);
        const response = await axiosInstance.get(BASE_URL, { params: filteredParams });
        return response?.data || {};
    } catch (error) {
        console.error('Error fetching purchase orders:', error);
        throw new Error('Failed to fetch purchase orders');
    }
};

// Get a single purchase order by ID
export const getPurchaseOrderById = async (id: string): Promise<ActivePurchaseOrder> => {
    try {
        const response = await axiosInstance.get(`${BASE_URL}/${id}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching purchase order ${id}:`, error);
        throw new Error(`Failed to fetch purchase order ${id}`);
    }
};

// Create a new purchase order
export const createPurchaseOrder = async (data: Partial<ActivePurchaseOrder>): Promise<ActivePurchaseOrder> => {
    try {
        const response = await axiosInstance.post(BASE_URL, data);
        return response.data;
    } catch (error) {
        console.error('Error creating purchase order:', error);
        throw new Error('Failed to create purchase order');
    }
};

// Update a purchase order
export const updatePurchaseOrder = async (id: string, data: Partial<ActivePurchaseOrder>): Promise<ActivePurchaseOrder> => {
    try {
        const response = await axiosInstance.put(`${BASE_URL}/${id}`, data);
        return response.data;
    } catch (error) {
        console.error(`Error updating purchase order ${id}:`, error);
        throw new Error(`Failed to update purchase order ${id}`);
    }
};

// Delete a purchase order
export const deletePurchaseOrder = async (id: string): Promise<void> => {
    try {
        await axiosInstance.delete(`${BASE_URL}/${id}`);
    } catch (error) {
        console.error(`Error deleting purchase order ${id}:`, error);
        throw new Error(`Failed to delete purchase order ${id}`);
    }
};

// Handle purchase order actions (approve/reject)
export const handlePurchaseOrderAction = async (
    poId: string,
    action: POActionType,
    payload: POActionPayload
): Promise<POActionResponse> => {
    try {
        const response = await axiosInstance.post(`${BASE_URL}/${poId}/actions`, {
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

export const getActivePurchaseOrders = async (role: string, vendorId: string, shipByDate?: string) => {
    return getPurchaseOrders(role, {
        vendorId,
        limit: 20,
        section: 'active_purchase_orders',
        shipByDate
    });
};

export const getChangeRequests = async (role: string, vendorId: string) => {
    return getPurchaseOrders(role, {
        vendorId,
        limit: 20,
        section: 'change_requests'
    });
};

export const getPendingBookings = async (role: string, vendorId: string) => {
    return getPurchaseOrders(role, {
        vendorId,
        limit: 20,
        section: 'pending_booking'
    });
};

export const importPurchaseOrder = async (poId: string, payload: any) => {
    // TODO: Remove hardcoded tenant ID after testing
    const defaultTenantId = "682d977fac796a994eadabc9"; // Default Tenant ID
    
    const response = await axiosInstance.post(`${BASE_URL}/${poId}/actions`, {
        action: "import",
        payload: {
            ...payload,
            tenantId: payload.tenantId || defaultTenantId
        }
    });
    return response.data;
};

// Get imported but not accepted purchase orders
export const getImportedPurchaseOrders = async (role: string, vendorId: string, filters?: {
    limit?: number;
    shipByDate?: string;
}) => {
    return getPurchaseOrders(role, {
        vendorId,
        limit: filters?.limit || 20,
        section: 'imported_purchase_orders',
        shipByDate: filters?.shipByDate,
    });
};

// Get accepted but not booked purchase orders
export const getAcceptedPurchaseOrders = async (role: string, vendorId: string, filters?: {
    limit?: number;
    shipByDate?: string;
    urgency?: 'urgent' | 'normal';
}) => {
    return getPurchaseOrders(role, {
        vendorId,
        limit: filters?.limit || 20,
        section: 'active_purchase_orders',
        shipByDate: filters?.shipByDate,
        urgency: filters?.urgency
    });
};

// Get urgent purchase orders by ship-by-date
export const getUrgentShipByDateOrders = async (role: string, vendorId: string, filters?: {
    limit?: number;
    shipByDate?: string;
}) => {
    return getPurchaseOrders(role, {
        vendorId,
        limit: filters?.limit || 20,
        section: 'active_purchase_orders',
        urgency: 'urgent',
        shipByDate: filters?.shipByDate
    });
};

// Get pending purchase orders by ship-by-date
export const getPendingShipByDateOrders = async (role: string, vendorId: string, filters?: {
    limit?: number;
    shipByDate?: string;
}) => {
    return getPurchaseOrders(role, {
        vendorId,
        limit: filters?.limit || 20,
        section: 'active_purchase_orders',
        urgency: 'normal',
        shipByDate: filters?.shipByDate
    });
};

// Get all purchase orders by ship-by-date
export const getPurchaseOrdersByShipByDate = async (role: string, vendorId: string, filters?: {
    limit?: number;
    shipByDate?: string;
}) => {
    return getPurchaseOrders(role, {
        vendorId,
        limit: filters?.limit || 20,
        section: 'active_purchase_orders',
        shipByDate: filters?.shipByDate
    });
};

// Get urgent accepted but not booked purchase orders
export const getUrgentAcceptedOrders = async (role: string, vendorId: string, filters?: {
    limit?: number;
    shipByDate?: string;
}) => {
    return getPurchaseOrders(role, {
        vendorId,
        limit: filters?.limit || 20,
        section: 'active_purchase_orders',
        urgency: 'urgent',
        shipByDate: filters?.shipByDate
    });
};

// Get pending accepted but not booked purchase orders
export const getPendingAcceptedOrders = async (role: string, vendorId: string, filters?: {
    limit?: number;
    shipByDate?: string;
}) => {
    return getPurchaseOrders(role, {
        vendorId,
        limit: filters?.limit || 20,
        section: 'active_purchase_orders',
        urgency: 'normal',
        shipByDate: filters?.shipByDate
    });
};

// Get all accepted but not booked purchase orders
export const getAllAcceptedOrders = async (role: string, vendorId: string, filters?: {
    limit?: number;
    shipByDate?: string;
}) => {
    return getPurchaseOrders(role, {
        vendorId,
        limit: filters?.limit || 20,
        section: 'accepted_purchase_orders',
        shipByDate: filters?.shipByDate
    });
};

// Get all rejected purchase orders
export const getAllRejectedOrders = async (role: string, vendorId: string, filters?: {
    limit?: number;
    shipByDate?: string;
}) => {
    return getPurchaseOrders(role, {
        vendorId,
        limit: filters?.limit || 20,
        section: 'rejected_purchase_orders',
    });
};

export const PurchaseOrderTimeline = async (payload: any) => {
    // TODO: Remove hardcoded tenant ID after testing
    
    const response = await axiosInstance.post(`${ENDPOINTS.logistics}`, {
            ...payload,
    });
    return response.data;
};

// Document types for purchase orders
export type PODocumentType = 'COMMERCIAL_INVOICE' | 'MARKS_AND_NUMBERS' | 'BOOKING_CONFIRMATION';

// Document metadata type
export interface DocumentMetadata {
    id?: string;
    _id?: string;
    type: string;
    documentId: string;
    documentType: PODocumentType;
    fileName: string;
    fileSize: number;
    uploadedAt: string;
    uploadedBy: string;
    purchaseOrderId: string;
    odooId?: string;
}

// Document upload response type
interface DocumentUploadResponse {
    documentId: string;
    url: string;
    key: string;
    documentType: PODocumentType;
    uploadedAt: string;
    purchaseOrderId: string;
}

// Validate if file is PDF
const isPDF = (file: File): boolean => {
    return file.type === 'application/pdf';
};

// Upload a document for a purchase order
export const uploadPODocument = async (
    poId: string, 
    docType: PODocumentType, 
    file: File,
    tenantId: string | null
): Promise<DocumentUploadResponse> => {
    // Validate file type
    if (!isPDF(file)) {
        throw new Error('Only PDF files are allowed');
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('purchaseOrderId', poId);
    formData.append('documentType', docType);
    formData.append('tenantId', tenantId || '');

    const response = await axiosInstance.post(
        ENDPOINTS.files.upload,
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        }
    );
    return response.data;
};

// Get a raw binary data to download a document
export const getPODocumentDownload = async (
    documentId: string
): Promise<BlobPart> => {
    const response = await axiosInstance.get(
        ENDPOINTS.files.download.replace(':documentId', documentId),
        { responseType: 'blob' }
    );
    return response.data;
};

// Get a signed URL to view a document
export const getPODocumentViewUrl = async (
    documentId: string
): Promise<string> => {
    const response = await axiosInstance.get(
        ENDPOINTS.files.view.replace(':documentId', documentId)
    );
    return response.data.data.url;
};

// List all documents for a purchase order
export const listPODocuments = async (poId: string): Promise<DocumentMetadata[]> => {
    const response = await axiosInstance.get(
        ENDPOINTS.files.list.replace(':purchaseOrderId', poId)
    );
    return response.data.data;
};

// Get unimported purchase orders
export const getUnimportedPurchaseOrders = async (filters?: {
    page?: number;
    limit?: number;
    vendorId?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
    shipByDate?: string;
}, role?: string): Promise<{
    data: ActivePurchaseOrder[];
    pagination: {
        totalItems: number;
        totalPages: number;
        currentPage: number;
        limit: number;
    };
}> => {
    try {
        const filteredParams = getFiltersWithVendorId(filters, role, filters?.vendorId);
        const response = await axiosInstance.get(`${BASE_URL}/import`, { params: filteredParams });
        return response?.data || {};
    } catch (error) {
        console.error('Error fetching unimported purchase orders:', error);
        throw new Error('Failed to fetch unimported purchase orders');
    }
};

// Get document count for a purchase order
export interface DocumentCount {
    bookingConfirmations: number;
    commercialInvoice: number;
    marks_Numbers: number;
}

export const getDocumentCount = async (): Promise<DocumentCount> => {
    const response = await axiosInstance.get(
        ENDPOINTS.files.count
    );
    // Response: { success: true, data: [ { ... } ] }
    return response.data.data[0];
};

// Update document label status
export const updateLabels = async (label: string, status: boolean, odooId: string | number): Promise<any> => {
    const response = await axiosInstance.get(
        `${ENDPOINTS.updateLabels}?label=${encodeURIComponent(label)}&status=${status}&odooId=${odooId}`
    );
    return response.data;
};

// Get overall logistic data for a given date
export const getOverallData = async (givenDate: string): Promise<any> => {
    try {
        const response = await axiosInstance.post(ENDPOINTS.logisticsGetOverallData, { givenDate });
        return response.data.data;
    } catch (error) {
        console.error('Error fetching overall logistic data:', error);
        throw new Error('Failed to fetch overall logistic data');
    }
};

// Get all documents (new API)
export const getAllDocuments = async (): Promise<DocumentMetadata[]> => {
    const response = await axiosInstance.get(ENDPOINTS.files.getAll);
    return response.data.data;
};

// Ingest purchase orders
export const ingestPurchaseOrders = async (tenantId: string): Promise<any> => {
    try {
        const response = await axiosInstance.post(`${BASE_URL}/ingest`, {
            tenantId
        });
        return response.data;
    } catch (error) {
        console.error('Error ingesting purchase orders:', error);
        throw new Error('Failed to ingest purchase orders');
    }
};

// Get sync status
export const getSyncStatus = async (tenantId: string    ): Promise<any> => {
    try {
        const response = await axiosInstance.get(`${BASE_URL}/sync-status?tenantId=${tenantId}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching sync status:', error);
        throw new Error('Failed to fetch sync status');
    }
}; 