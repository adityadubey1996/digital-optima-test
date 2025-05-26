import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import {
    PODocumentType,
    uploadPODocument,
    getPODocumentDownloadUrl,
    getPODocumentViewUrl,
    listPODocuments,
    DocumentMetadata
} from '@/api/purchaseOrders';

interface UsePODocumentsReturn {
    // Document list state
    documents: DocumentMetadata[];
    isLoading: boolean;
    error: Error | null;

    // Document operations
    uploadDocument: (file: File, docType: PODocumentType) => Promise<void>;
    downloadDocument: (documentId: string) => Promise<void>;
    getViewUrl: (documentId: string) => Promise<string>;
    refreshDocuments: () => Promise<void>;
}

// Maximum file size in bytes (25MB as per backend)
const MAX_FILE_SIZE = 25 * 1024 * 1024;

export const usePODocuments = (poId: string): UsePODocumentsReturn => {
    const [documents, setDocuments] = useState<DocumentMetadata[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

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
    const fetchDocuments = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const docs = await listPODocuments(poId);
            setDocuments(docs);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to fetch documents'));
            toast.error('Failed to fetch documents');
        } finally {
            setIsLoading(false);
        }
    }, [poId]);

    // Upload a document
    const uploadDocument = useCallback(async (file: File, docType: PODocumentType) => {
        try {
            // Validate file before starting upload
            validateFile(file);
            
            setIsLoading(true);
            setError(null);
            
            // Show upload progress toast
            const uploadToast = toast.loading('Uploading PDF document...');
            
            await uploadPODocument(poId, docType, file);
            
            // Update toast on success
            toast.success('PDF document uploaded successfully', {
                id: uploadToast
            });
            
            // Refresh document list
            await fetchDocuments();
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to upload document';
            setError(err instanceof Error ? err : new Error(errorMessage));
            
            // Show specific error message for validation errors
            if (errorMessage.includes('Only PDF files are allowed')) {
                toast.error('Please select a PDF file');
            } else if (errorMessage.includes('File size must be less than 25MB')) {
                toast.error('File size must be less than 25MB');
            } else {
                toast.error('Failed to upload document');
            }
        } finally {
            setIsLoading(false);
        }
    }, [poId, fetchDocuments]);

    // Download a document
    const downloadDocument = useCallback(async (documentId: string) => {
        try {
            setIsLoading(true);
            setError(null);
            
            // Get download URL
            const downloadUrl = await getPODocumentDownloadUrl(documentId);
            
            // Create a temporary link and trigger download
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.target = '_blank';
            link.download = ''; // Let the backend determine the filename
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to download PDF document'));
            toast.error('Failed to download PDF document');
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Get a view URL for a document
    const getViewUrl = useCallback(async (documentId: string): Promise<string> => {
        try {
            setIsLoading(true);
            setError(null);
            const viewUrl = await getPODocumentViewUrl(documentId);
            return viewUrl;
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to get PDF document view URL'));
            toast.error('Failed to get PDF document view URL');
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, []);

    return {
        documents,
        isLoading,
        error,
        uploadDocument,
        downloadDocument,
        getViewUrl,
        refreshDocuments: fetchDocuments
    };
}; 