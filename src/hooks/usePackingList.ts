import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import {
    getPackingListItems,
    updatePackingListItem,
    approvePackingListItem,
    rejectPackingListItem,
    getPoByStatus
} from '@/api/packingList';

// Types
export type PackingListStatus = 'approved' | 'pending' | 'rejected';

export interface PackingListItem {
    id: number;
    size: string;
    poQuantity: number;
    vendorQuantity: number;
    variation: number;
    status: PackingListStatus;
    sku: string;
    color: string;
    material: string;
    weight: number;
    price: number;
    inStock: boolean;
    lastUpdated: string;
    purchaseOrderId?: string;
}

interface UsePackingListReturn {
    // List state
    items: any[];
    isLoadingItems: boolean;
    isUpdating: boolean;
    isApproving: boolean;
    isRejecting: boolean;
    isLoadingPoByStatus: boolean;
    error: Error | null;

    // Operations
    updateItem: (id: number,  approval: boolean, description: string, updates: Partial<any>) => Promise<void>;
    approveItem: (id: string | number | null | undefined, comment: string, data: Partial<any>) => Promise<void>;
    rejectItem: (id: string | number | null | undefined, comment: string, data: Partial<any>) => Promise<void>;
    refreshItems: (purchaseOrderId: string | number | undefined, isPendingApprovalPO?: boolean) => Promise<void>;
    getPurchaseOrdersByStatus: (userId: string, status: string) => Promise<any[]>;
}

export function usePackingList(poId: string | number): UsePackingListReturn {
    const [items, setItems] = useState<any[]>([]);
    const [isLoadingItems, setIsLoadingItems] = useState<boolean>(false);
    const [isUpdating, setIsUpdating] = useState<boolean>(false);
    const [isApproving, setIsApproving] = useState<boolean>(false);
    const [isRejecting, setIsRejecting] = useState<boolean>(false);
    const [isLoadingPoByStatus, setIsLoadingPoByStatus] = useState<boolean>(false);
    const [error, setError] = useState<Error | null>(null);

    // Fetch packing list items
    const fetchItems = useCallback(async (purchaseOrderId: string | number | undefined, approvalStatus?: boolean) => {
        try {
            setIsLoadingItems(true);
            setError(null);
            const fetchedItems = await getPackingListItems(purchaseOrderId, approvalStatus);
            setItems(fetchedItems);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to fetch packing list'));
            toast.error('Failed to fetch packing list');
        } finally {
            setIsLoadingItems(false);
        }
    }, []);

    // Get purchase orders by status
    const getPurchaseOrdersByStatus = useCallback(async (userId: string, status: string): Promise<any[]> => {
        try {
            setIsLoadingPoByStatus(true);
            setError(null);
            const poList = await getPoByStatus(userId, status);
            return poList;
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to fetch purchase orders by status'));
            toast.error('Failed to fetch purchase orders by status');
            return [];
        } finally {
            setIsLoadingPoByStatus(false);
        }
    }, []);

    // Update an item
    const updateItem = useCallback(async (id: number, approval: boolean, description: string, updates: Partial<any>) => {
        try {
            setIsUpdating(true);
            setError(null);
            await updatePackingListItem(id, approval, description, updates);
            toast.success('Item updated successfully');
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to update item'));
            toast.error('Failed to update item');
        } finally {
            setIsUpdating(false);
        }
    }, [poId]);

    // Approve an item
    const approveItem = useCallback(async (id: string | number | null | undefined, comment: string, data: Partial<any>) => {
        try {
            if (!id) throw "";
            setIsApproving(true);
            setError(null);
            await approvePackingListItem(id, comment, data);
            setItems(prevItems => 
                prevItems.map(item => 
                    item.id === id ? { ...item, status: 'approved' } : item
                )
            );
            toast.success('Item approved successfully');
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to approve item'));
            toast.error('Failed to approve item');
        } finally {
            setIsApproving(false);
        }
    }, [poId]);

    // Reject an item
    const rejectItem = useCallback(async (id: string | number | null | undefined, comment: string, data: Partial<any>) => {
        try {
            if (!id) throw "";
            setIsRejecting(true);
            setError(null);
            await rejectPackingListItem(id, comment, data);
            setItems(prevItems => 
                prevItems.map(item => 
                    item.id === id ? { ...item, status: 'rejected' } : item
                )
            );
            toast.success('Item rejected successfully');
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to reject item'));
            toast.error('Failed to reject item');
        } finally {
            setIsRejecting(false);
        }
    }, [poId]);

    return {
        items,
        isLoadingItems,
        isUpdating,
        isApproving,
        isRejecting,
        error,
        updateItem,
        approveItem,
        rejectItem,
        refreshItems: fetchItems,
        getPurchaseOrdersByStatus,
        isLoadingPoByStatus
    };
} 