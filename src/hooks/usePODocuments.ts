import { useState, useCallback, useEffect } from 'react';
import { toast } from 'sonner';
import {
    PODocumentType,
    uploadPODocument,
    getPODocumentViewUrl,
    listPODocuments,
    DocumentMetadata,
    getPODocumentDownload,
    getDocumentCount,
    DocumentCount,
    updateLabels,
    getAllDocuments
} from '@/api/purchaseOrders';
import axiosInstance from '@/api/axios';
import ENDPOINTS from '@/api/endpoints';
import { useAuth } from '@/context/AuthContext';

interface UsePODocumentsReturn {
    // Document list state
    documents: DocumentMetadata[];
    isLoadingDocuments: boolean;
    isUploading: boolean;
    isDownloading: boolean;
    isGettingViewUrl: boolean;
    error: Error | null;
    documentCount: DocumentCount | null;
    isLoadingDocumentCount: boolean;
    isLoadingAllDocuments: boolean;

    // Document operations
    uploadDocument: (purchaseOrderid: string, file: File, docType: PODocumentType) => Promise<void>;
    downloadDocument: (documentId: string) => Promise<void>;
    getViewUrl: (documentId: string) => Promise<string>;
    refreshDocuments: (purchaseOrderid: string) => Promise<void>;
    fetchDocumentCount: () => Promise<void>;
    updateLabel: (label: PODocumentType, status: boolean, odooId: string | number) => Promise<any>;
    fetchAllDocuments: () => Promise<void>;
}

// Maximum file size in bytes (25MB as per backend)
const MAX_FILE_SIZE = 25 * 1024 * 1024;

export const usePODocuments = (poId: string | null | undefined): UsePODocumentsReturn => {
    const [documents, setDocuments] = useState<DocumentMetadata[]>([]);
    const [isLoadingDocuments, setIsLoadingDocuments] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const [isGettingViewUrl, setIsGettingViewUrl] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [documentCount, setDocumentCount] = useState<DocumentCount | null>(null);
    const [isLoadingDocumentCount, setIsLoadingDocumentCount] = useState(false);
    const [isLoadingAllDocuments, setIsLoadingAllDocuments] = useState(false);
    const { userId, tenantId } = useAuth();

    // Validate file before upload
    const validateFile = (file: File): void => {
        if (file.type !== 'application/pdf') {
            throw new Error('Only PDF files are allowed');
        }
        if (file.size > MAX_FILE_SIZE) {
            throw new Error('File size must be less than 25MB');
        }
    };

    // Fetch documents for the purchase order
    const fetchDocuments = useCallback(async (purchaseOrderid: string) => {
        try {
            setIsLoadingDocuments(true);
            setError(null);
            const docs = await listPODocuments(purchaseOrderid);
            setDocuments(docs);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to fetch documents'));
            toast.error('Failed to fetch documents');
        } finally {
            setIsLoadingDocuments(false);
        }
    }, [poId]);

    // Fetch document count for the purchase order
    const fetchDocumentCount = useCallback(async () => {
        try {
            setIsLoadingDocumentCount(true);
            setError(null);
            const count = await getDocumentCount();
            setDocumentCount(count);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to fetch document count'));
            toast.error('Failed to fetch document count');
            setDocumentCount(null);
        } finally {
            setIsLoadingDocumentCount(false);
        }
    }, [poId]);

    // Fetch all documents using the new API
    const fetchAllDocuments = useCallback(async () => {
        try {
            setIsLoadingAllDocuments(true);
            setError(null);
            const docs = await getAllDocuments();
            setDocuments(docs);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to fetch all documents'));
            toast.error('Failed to fetch all documents');
        } finally {
            setIsLoadingAllDocuments(false);
        }
    }, []);

    // Upload a document
    const uploadDocument = useCallback(async (purchaseOrderid: string, file: File, docType: PODocumentType) => {
        try {
            validateFile(file);
            setIsUploading(true);
            setError(null);
            
            const uploadToast = toast.loading('Uploading PDF document...');
            
            await uploadPODocument(purchaseOrderid, docType, file, tenantId);
            await updateLabel(docType, true, purchaseOrderid)
            
            toast.success('PDF document uploaded successfully', {
                id: uploadToast
            });
            
            //await fetchDocuments(poId);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to upload document';
            setError(err instanceof Error ? err : new Error(errorMessage));
            
            if (errorMessage.includes('Only PDF files are allowed')) {
                toast.error('Please select a PDF file');
            } else if (errorMessage.includes('File size must be less than 25MB')) {
                toast.error('File size must be less than 25MB');
            } else {
                toast.error('Failed to upload document');
            }
        } finally {
            setIsUploading(false);
        }
    }, [poId, fetchDocuments]);

    // Download a document
    const downloadDocument = useCallback(async (documentId: string) => {
        try {
            setIsDownloading(true);
            setError(null);
            
            // Get the document metadata first to get the filename
            const doc = documents.find(d => d._id === documentId);
            if (!doc) {
                throw new Error('Document not found');
            }
            
            const response = await getPODocumentDownload(documentId);
            
            // Create a blob from the response data
            const blob = new Blob([response], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);
            
            const link = document.createElement('a');
            link.href = url;
            link.target = '_blank';
            // Set the filename for download
            link.download = doc.fileName || `document-${documentId}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            // Clean up the object URL
            window.URL.revokeObjectURL(url);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to download PDF document'));
            toast.error('Failed to download PDF document');
        } finally {
            setIsDownloading(false);
        }
    }, [documents]);

    // Get a view URL for a document
    const getViewUrl = useCallback(async (documentId: string): Promise<string> => {
        try {
            setIsGettingViewUrl(true);
            setError(null);
            const viewUrl = await getPODocumentViewUrl(documentId);
            return viewUrl;
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to get PDF document view URL'));
            toast.error('Failed to get PDF document view URL');
            throw err;
        } finally {
            setIsGettingViewUrl(false);
        }
    }, []);

    // Update document label status
    const updateLabel = useCallback(async (label: PODocumentType, status: boolean, odooId: string | number) => {
        // Map PODocumentType to API label
        const labelMap: Record<PODocumentType, string> = {
            COMMERCIAL_INVOICE: 'commercialInvoice',
            MARKS_AND_NUMBERS: 'marks_Numbers',
            BOOKING_CONFIRMATION: 'bookingConfirmations',
        };
        const apiLabel = labelMap[label];
        try {
            const result = await updateLabels(apiLabel, status, odooId);
            toast.success('Label updated successfully');
            return result;
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to update label'));
            toast.error('Failed to update label');
            throw err;
        }
    }, []);

    useEffect(() => {
        if (userId && poId) {
            fetchDocuments(poId);
            fetchDocumentCount();
        }
    }, [fetchDocuments, fetchDocumentCount, poId, userId]);

    return {
        documents,
        isLoadingDocuments,
        isUploading,
        isDownloading,
        isGettingViewUrl,
        error,
        documentCount,
        isLoadingDocumentCount,
        isLoadingAllDocuments,
        uploadDocument,
        downloadDocument,
        getViewUrl,
        refreshDocuments: fetchDocuments,
        fetchDocumentCount,
        updateLabel,
        fetchAllDocuments
    };
}; 