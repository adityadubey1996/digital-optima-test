import { useState, useEffect, useCallback, useRef } from 'react';
import { getPurchaseOrders } from '@/api/purchaseOrders';

interface PurchaseOrderFilters {
    page?: number;
    limit?: number;
    status?: string;
    vendorId?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
}

interface UsePurchaseOrdersReturn {
    purchaseOrders: any[];
    loading: boolean;
    error: Error | null;
    totalCount: number;
    filters: PurchaseOrderFilters;
    fetchPurchaseOrders: (filters?: PurchaseOrderFilters) => Promise<void>;
    refetch: () => Promise<void>;
    updateFilters: (newFilters: Partial<PurchaseOrderFilters>) => void;
}

export const usePurchaseOrders = (initialFilters: PurchaseOrderFilters = {}): UsePurchaseOrdersReturn => {
    const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [totalCount, setTotalCount] = useState(0);
    const [filters, setFilters] = useState<PurchaseOrderFilters>({
        page: 1,
        limit: 20,
        status: 'active',
        ...initialFilters
    });

    // Use a ref to store the current filters to avoid dependency on filters in fetchPurchaseOrders
    const filtersRef = useRef(filters);
    filtersRef.current = filters;

    const updateFilters = useCallback((newFilters: Partial<PurchaseOrderFilters>) => {
        setFilters(prev => ({
            ...prev,
            ...newFilters,
            // Reset to page 1 when filters change
            page: newFilters.page || 1
        }));
    }, []);

    const fetchPurchaseOrders = useCallback(async (newFilters?: PurchaseOrderFilters) => {
        // Don't fetch if vendorId is not available
        if (!filtersRef.current.vendorId && !newFilters?.vendorId) {
            return;
        }

        try {
            setLoading(true);
            setError(null);

            // Merge existing filters with new filters
            const updatedFilters = {
                ...filtersRef.current,
                ...newFilters
            };

            // Convert all filter values to strings for query params
            const queryParams = Object.entries(updatedFilters).reduce((acc, [key, value]) => {
                if (value !== undefined && value !== null && value !== '') {
                    acc[key] = String(value);
                }
                return acc;
            }, {} as Record<string, string>);

            const response = await getPurchaseOrders(queryParams);
            
            setPurchaseOrders(response.data || []);
            setTotalCount(response.total || 0);
            setFilters(updatedFilters); // Update filters after successful fetch
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to fetch purchase orders'));
            setPurchaseOrders([]);
            setTotalCount(0);
        } finally {
            setLoading(false);
        }
    }, []); // Remove filters dependency

    const refetch = useCallback(() => {
        return fetchPurchaseOrders();
    }, [fetchPurchaseOrders]);

    return {
        purchaseOrders,
        loading,
        error,
        totalCount,
        filters,
        fetchPurchaseOrders,
        refetch,
        updateFilters
    };
}; 