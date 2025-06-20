import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { getPurchaseOrders, importPurchaseOrder, getOverallData } from '@/api/purchaseOrders';
import { useShipDate } from '@/context/ShipDateContext';
import { useAuth } from '@/context/AuthContext';
import { format } from 'date-fns';

interface PurchaseOrder {
    id: string;
    name: string;
    vendor: {
        id: string;
        name: string;
    };
    totalQuantities: {
        ordered: number;
    };
    datePlanned: string;
    odooId: string;
    poLines: any[];
}

// Using any for flexibility in transformed data
type TransformedPurchaseOrder = any;

export type PurchaseOrderSection = 
    | 'active_purchase_orders'
    | 'urgent_booking'
    | 'pending_booking'
    | 'change_requests';

interface UsePurchaseOrdersProps {
    section: PurchaseOrderSection;
    initialFilters: {
        unimportedOnly?: boolean;
        limit?: number;
        vendorId?: string;
        status?: 'pending_approval' | 'active' | 'completed';
        shipByDate?: Date;
    };
}

interface UsePurchaseOrdersReturn {
    data: TransformedPurchaseOrder[];
    rawData: PurchaseOrder[];
    loading: boolean;
    isLoadingMore: boolean;
    selectedRows: TransformedPurchaseOrder[];
    hasMore: boolean;
    isImporting: boolean;
    error: Error | null;
    
    handleSelectionChange: (selected: TransformedPurchaseOrder[]) => void;
    handleImportSelected: () => Promise<void>;
    loadMore: () => void;
    refresh: () => Promise<void>;
}

// Cache for section data
const sectionCache = new Map<string, {
    data: any[];
    timestamp: number;
}>();

const CACHE_DURATION = 30000; // 30 seconds

export const usePurchaseOrders = ({ section, initialFilters = {} }: UsePurchaseOrdersProps): UsePurchaseOrdersReturn => {
    console.log(`[usePurchaseOrders] Hook called with section: ${section}`, { initialFilters });

    const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const [transformedData, setTransformedData] = useState<TransformedPurchaseOrder[]>([]);
    const [selectedRows, setSelectedRows] = useState<TransformedPurchaseOrder[]>([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [isImporting, setIsImporting] = useState(false);
    const ITEMS_PER_PAGE = initialFilters.limit || 10;
    const { selectedDate } = useShipDate();
    const { userId, userRole } = useAuth();
    const isMounted = useRef(true);

    // Memoize the filters to prevent unnecessary recreations
    const filters = useMemo(() => {
        console.log(`[usePurchaseOrders] Creating filters for section: ${section}`, { initialFilters, userId });
        const shipByDate = initialFilters.shipByDate || selectedDate;

        return {
            ...initialFilters,
            section,
            vendorId: userId || '',
            shipByDate: format(shipByDate, 'yyyy-MM-dd')
        };
    }, [initialFilters, section, selectedDate, userId]);

    const transformData = useCallback((data: PurchaseOrder[]) => {
        if (!Array.isArray(data)) {
            return [];
        }
        return data.map(item => ({
            id: item?.id,
            name: item?.name,
            vendorId: item?.vendor?.id,
            vendorName: item?.vendor?.name,
            totalQuantity: item?.totalQuantities?.ordered,
            shipByDate: item?.datePlanned,
            odooId: item?.odooId,
            poLines: item?.poLines,
        }));
    }, []);

    const fetchPurchaseOrders = useCallback(async (pageNum: number, isNewSearch: boolean = false) => {
        if (!isMounted.current) return;

        console.log(`[usePurchaseOrders] Fetching orders for section: ${section}`, { 
            pageNum, 
            isNewSearch, 
            filters,
            userId,
            userRole
        });

        try {
            setIsLoadingMore(true);
            setError(null);

            // Check cache first
            const cachedData = sectionCache.get(section);
            const now = Date.now();
            if (cachedData && (now - cachedData.timestamp) < CACHE_DURATION) {
                console.log(`[usePurchaseOrders] Using cached data for section: ${section}`);
                setPurchaseOrders(cachedData.data);
                setLoading(false);
                setIsLoadingMore(false);
                return;
            }

            const response:any = await getPurchaseOrders(userRole || '', filters);
            const newData = response?.data || [];
            
            console.log(`[usePurchaseOrders] Received ${newData.length} orders for section: ${section}`);
            
            if (isNewSearch) {
                setPurchaseOrders(newData);
                // Update cache
                sectionCache.set(section, {
                    data: newData,
                    timestamp: now
                });
            } else {
                setPurchaseOrders(prev => [...prev, ...newData]);
            }
            
            setHasMore(newData.length === ITEMS_PER_PAGE);
        } catch (error) {
            console.error(`[usePurchaseOrders] Error fetching orders for section: ${section}`, error);
            setError(error instanceof Error ? error : new Error('Failed to fetch purchase orders'));
        } finally {
            if (isMounted.current) {
                setLoading(false);
                setIsLoadingMore(false);
            }
        }
    }, [filters, ITEMS_PER_PAGE, section, userRole]);

    // Initial fetch
    useEffect(() => {
        console.log(`[usePurchaseOrders] Initial fetch effect triggered for section: ${section}`, { userId });
        if (userId) {
            fetchPurchaseOrders(1, true);
        }
        return () => {
            isMounted.current = false;
        };
    }, [fetchPurchaseOrders, userId]);

    useEffect(() => {
        setTransformedData(transformData(purchaseOrders));
    }, [purchaseOrders, transformData]);

    const handleSelectionChange = useCallback((selected: TransformedPurchaseOrder[]) => {
        console.log('Selected POs:', selected.map(row => row.name));
        setSelectedRows(selected);
    }, []);

    const handleImportSelected = useCallback(async () => {
        if (selectedRows.length === 0) return;
        
        setIsImporting(true);
        try {
            const importPromises = selectedRows.map(async (row) => {
                const payload = {
                    vendorId: row.vendorId || "682d98190da95a60162e282b",
                    vendorName: row.vendorName || "Default Vendor",
                    buyerId: row.buyerId || "682d989e1c57008741b653d3",
                    tenantId: "682d977fac796a994eadabc9",
                    poLines: row.poLines || [],
                    notes: "Imported from PO reconciliation",
                    origin: "PO Reconciliation"
                };
                const poId = row.odooId;
                return importPurchaseOrder(poId, payload);
            });

            const results = await Promise.all(importPromises);
            console.log('Import results:', results);
            
            // Filter out the imported POs from the current list
            const importedOdooIds = results.map(result => result.odooId);
            setPurchaseOrders(prevOrders => 
                prevOrders.filter(order => !importedOdooIds.includes(order.odooId))
            );
            
            // Reset selection
            setSelectedRows([]);
            
            // Refresh the list to get any new unimported POs
            fetchPurchaseOrders(1, true);
            
        } catch (error) {
            setError(error instanceof Error ? error : new Error('Failed to import purchase orders'));
            console.error('Error importing selected POs:', error);
        } finally {
            setIsImporting(false);
        }
    }, [selectedRows, fetchPurchaseOrders]);

    const loadMore = useCallback(() => {
        if (!loading && !isLoadingMore && hasMore) {
            setPage(prev => prev + 1);
            fetchPurchaseOrders(page + 1);
        }
    }, [loading, isLoadingMore, hasMore, page, fetchPurchaseOrders]);

    const refresh = useCallback(async () => {
        console.log(`[usePurchaseOrders] Refresh called for section: ${section}`);
        // Clear cache for this section
        sectionCache.delete(section);
        return fetchPurchaseOrders(1, true);
    }, [fetchPurchaseOrders, section]);

    return {
        data: transformedData,
        rawData: purchaseOrders,
        loading,
        isLoadingMore,
        selectedRows,
        hasMore,
        isImporting,
        error,
        handleSelectionChange,
        handleImportSelected,
        loadMore,
        refresh,
    };
};