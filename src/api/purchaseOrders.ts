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

// Document types for purchase orders
export type PODocumentType = 'COMMERCIAL_INVOICE' | 'MARKS_AND_NUMBERS' | 'BOOKING_CONFIRMATION';

// Document metadata type
export interface DocumentMetadata {
    type: string;
    documentId: string;
    documentType: PODocumentType;
    fileName: string;
    fileSize: number;
    uploadedAt: string;
    uploadedBy: string;
    purchaseOrderId: string;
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
    file: File
): Promise<DocumentUploadResponse> => {
    // Validate file type
    if (!isPDF(file)) {
        throw new Error('Only PDF files are allowed');
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('purchaseOrderId', poId);
    formData.append('documentType', docType);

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

// Get a signed URL to download a document
export const getPODocumentDownloadUrl = async (
    documentId: string
): Promise<string> => {
    const response = await axiosInstance.get(
        ENDPOINTS.files.download.replace(':documentId', documentId)
    );
    return response.data.url;
};

// Get a signed URL to view a document
export const getPODocumentViewUrl = async (
    documentId: string
): Promise<string> => {
    const response = await axiosInstance.get(
        ENDPOINTS.files.view.replace(':documentId', documentId)
    );
    return response.data.url;
};

// List all documents for a purchase order
export const listPODocuments = async (poId: string): Promise<DocumentMetadata[]> => {
    const response = await axiosInstance.get(
        ENDPOINTS.files.list.replace(':purchaseOrderId', poId)
    );
    return response.data;
}; 