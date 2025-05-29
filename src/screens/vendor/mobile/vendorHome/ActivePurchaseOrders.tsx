import React, { useState, useEffect, useCallback, useMemo } from 'react';
import DataChart from "@/components/desktop/dataChart"
import { useAuth } from '@/context/AuthContext';
import FullPageSpinner from '@/components/ui/FullPageSpinner';
import { getActivePurchaseOrders } from '@/api/purchaseOrders';
import { TransformedPurchaseOrder } from '@/types/purchaseOrder';
import { approvePurchaseOrder, rejectPurchaseOrder } from '@/utils/purchaseOrderActions';
import { toast } from 'sonner';
import { transformPurchaseOrderData, getPurchaseOrderColumns } from '@/utils/purchaseOrderTableUtils';
import AcceptRejectButton from './AcceptRejectButton';
import { useTheme } from "@/context/ThemeContext"

interface ActionData {
    id: string;
    comment: string;
    odooId: string;
}

export default function ActivePurchaseOrders() {
    const { theme } = useTheme()
    const [purchaseOrders, setPurchaseOrders] = useState<TransformedPurchaseOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const [selectedRows, setSelectedRows] = useState<TransformedPurchaseOrder[]>([]);
    const { userId, userRole } = useAuth();

    const fetchActiveOrders = useCallback(async () => {
        if (!userId) return;
        
        try {
            setLoading(true);
            setError(null);
            const response = await getActivePurchaseOrders(userId);
            const transformedOrders = transformPurchaseOrderData(response as TransformedPurchaseOrder[]);
            setPurchaseOrders(transformedOrders);
        } catch (err) {
            console.error('Error fetching active orders:', err);
            setError(err instanceof Error ? err : new Error('Failed to fetch active orders'));
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        if (userId) {
            fetchActiveOrders();
        }
    }, [userId, fetchActiveOrders]);

    // Handle approve action from DataChart
    const handleApprove = useCallback(async (data: ActionData) => {
        if (!userId || !userRole) return;

        try {
            setLoading(true);
            const response = await approvePurchaseOrder(data.odooId, data.comment, userId, userRole);
            
            toast.success(response.message);
            await fetchActiveOrders();
        } catch (err) {
            console.error('Error approving PO:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to approve purchase order');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole, fetchActiveOrders]);

    // Handle reject action from DataChart
    const handleReject = useCallback(async (data: ActionData) => {
        if (!userId || !userRole) return;

        try {
            setLoading(true);
            const response = await rejectPurchaseOrder(data.id, data.comment, userId, userRole);
            
            toast.success(response.message);
            await fetchActiveOrders();
        } catch (err) {
            console.error('Error rejecting PO:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to reject purchase order');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole, fetchActiveOrders]);

    // Handle selection change
    const handleSelectionChange = useCallback((selected: TransformedPurchaseOrder[]) => {
        console.log('Selection changed:', selected);
        setSelectedRows(selected);
    }, []);

    // Use useMemo for data transformation to prevent unnecessary recalculations
    const transformedData = useMemo(() => {
        console.log('Transforming data:', purchaseOrders);
        return purchaseOrders;
    }, [purchaseOrders]);

    // Get columns from utility function
    const columns = useMemo(() => getPurchaseOrderColumns(), []);

    // Handle bulk accept for selected rows
    const handleAccept = useCallback(async () => {
        if (selectedRows.length === 0) {
            toast.error('Please select at least one purchase order');
            return;
        }

        try {
            setLoading(true);
            const promises = selectedRows.map(row => 
                approvePurchaseOrder(row.odooId, 'Bulk approved', userId!, userRole!)
            );
            
            const results = await Promise.all(promises);
            const successCount = results.filter(r => r.success).length;
            
            if (successCount === selectedRows.length) {
                toast.success(`Successfully approved ${successCount} purchase orders`);
            } else {
                toast.warning(`Approved ${successCount} out of ${selectedRows.length} purchase orders`);
            }
            
            await fetchActiveOrders();
            setSelectedRows([]); // Clear selection after bulk action
        } catch (err) {
            console.error('Error in bulk approve:', err);
            toast.error('Failed to approve some purchase orders');
        } finally {
            setLoading(false);
        }
    }, [selectedRows, userId, userRole, fetchActiveOrders]);

    // Handle bulk reject for selected rows
    const handleRejectSelected = useCallback(async () => {
        if (selectedRows.length === 0) {
            toast.error('Please select at least one purchase order');
            return;
        }

        try {
            setLoading(true);
            const promises = selectedRows.map(row => 
                rejectPurchaseOrder(row.id, 'Bulk rejected', userId!, userRole!)
            );
            
            const results = await Promise.all(promises);
            const successCount = results.filter(r => r.success).length;
            
            if (successCount === selectedRows.length) {
                toast.success(`Successfully rejected ${successCount} purchase orders`);
            } else {
                toast.warning(`Rejected ${successCount} out of ${selectedRows.length} purchase orders`);
            }
            
            await fetchActiveOrders();
            setSelectedRows([]); // Clear selection after bulk action
        } catch (err) {
            console.error('Error in bulk reject:', err);
            toast.error('Failed to reject some purchase orders');
        } finally {
            setLoading(false);
        }
    }, [selectedRows, userId, userRole, fetchActiveOrders]);

    return (
        <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
            {loading ? (
                <FullPageSpinner message="Loading purchase orders..." />
            ) : error ? (
                <div className="p-4 text-center text-red-500">Error loading purchase orders: {error.message}</div>
            ) : (
                <>
                    <DataChart
                        columns={columns}
                        data={transformedData}
                        actionFlag="active_purchase_order"
                        fixedColumns={[]}
                        isLoading={loading}
                        onSelectionChange={handleSelectionChange}
                        onApprove={handleApprove}
                        onReject={handleReject}
                     
                    />
                    {selectedRows.length > 0 && (
                    <AcceptRejectButton 
                        onAccept={handleAccept}
                        onReject={handleRejectSelected}
                    />
                    )}
                </>
            )}
        </div>
    );
} 