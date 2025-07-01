import React, { useState, useEffect, useCallback, useMemo } from 'react';
import DataChart from "@/components/desktop/dataChart"
import { useAuth } from '@/context/AuthContext';
import FullPageSpinner from '@/components/ui/FullPageSpinner';
import { TransformedPurchaseOrder } from '@/types/purchaseOrder';
import { approvePurchaseOrder, rejectPurchaseOrder } from '@/utils/purchaseOrderActions';
import { toast } from 'sonner';
import { getActivePurchaseOrders, getImportedPurchaseOrders } from '@/api/purchaseOrders';
import { transformPurchaseOrderData, getPurchaseOrderColumns } from '@/utils/purchaseOrderTableUtils';
import AcceptRejectButton from './AcceptRejectButton';
import { useTheme } from "@/context/ThemeContext"
import { useShipDate } from '@/context/ShipDateContext';
import { format } from 'date-fns';


interface ActionData {
    id: string;
    comment: string;
    odooId: string;
}

export default function ActivePurchaseOrders() {
    const {theme} = useTheme()
    const [purchaseOrders, setPurchaseOrders] = useState<TransformedPurchaseOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const [selectedRows, setSelectedRows] = useState<TransformedPurchaseOrder[]>([]);
    const [showActionModal, setShowActionModal] = useState(false);
    const [currentPO, setCurrentPO] = useState<TransformedPurchaseOrder | null>(null);
    const [isRejectAction, setIsRejectAction] = useState(false);
    const { userId, userRole } = useAuth();
    const { selectedDate } = useShipDate();

    const fetchActiveOrders = useCallback(async () => {
        if (!userId) return;
        
        try {
            setSelectedRows([]);
            setLoading(true);
            setError(null);
            const shipByDate = format(selectedDate, 'yyyy-MM-dd');
            const filters = {
                shipByDate: shipByDate,
                limit: 20,
            }
            const response = await getImportedPurchaseOrders(userRole, userId, filters);
            const transformedOrders = transformPurchaseOrderData(response?.data || []);
            setPurchaseOrders(transformedOrders);
        } catch (err) {
            console.error('[ActivePurchaseOrders] Error fetching orders:', err);
            setError(err instanceof Error ? err : new Error('Failed to fetch active orders'));
        } finally {
            setLoading(false);
        }
    }, [userId, selectedDate]);

    useEffect(() => {
        if (userId) {
            fetchActiveOrders();
        }
    }, [userId, fetchActiveOrders, selectedDate]);

    // Handle approve action from DataChart
    const handleApprove = useCallback(async (data: ActionData) => {
        if (!userId || !userRole) return;
        try {
            setLoading(true);
            const response = await approvePurchaseOrder(data.id, data.comment, userId, userRole);
            
            toast.success(response.message);
            await fetchActiveOrders();
        } catch (err) {
            console.error('[ActivePurchaseOrders] Error approving PO:', err);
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
            console.error('[ActivePurchaseOrders] Error rejecting PO:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to reject purchase order');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole, fetchActiveOrders]);

    // Handle bulk approve
    const handleBulkApprove = useCallback(async () => {
        if (!userId || !userRole || selectedRows.length === 0) return;

        try {
            setLoading(true);
            // Process each selected row
            for (const row of selectedRows) {
                const actionData: ActionData = {
                    id: row.id,
                    odooId: row.odooId,
                    comment: 'Bulk approval'
                };
                await approvePurchaseOrder(actionData.id, actionData.comment, userId, userRole);
            }
            
            toast.success('Successfully approved selected purchase orders');
            await fetchActiveOrders();
        } catch (err) {
            console.error('[ActivePurchaseOrders] Error bulk approving POs:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to approve purchase orders');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole, selectedRows, fetchActiveOrders]);

    // Handle bulk reject
    const handleBulkReject = useCallback(async () => {
        if (!userId || !userRole || selectedRows.length === 0) return;

        try {
            setLoading(true);
            // Process each selected row
            for (const row of selectedRows) {
                const actionData: ActionData = {
                    id: row.id,
                    odooId: row.odooId,
                    comment: 'Bulk rejection'
                };
                await rejectPurchaseOrder(actionData.id, actionData.comment, userId, userRole);
            }
            
            toast.success('Successfully rejected selected purchase orders');
            await fetchActiveOrders();
        } catch (err) {
            console.error('[ActivePurchaseOrders] Error bulk rejecting POs:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to reject purchase orders');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole, selectedRows, fetchActiveOrders]);

    // Handle selection change
    const handleSelectionChange = useCallback((selected: TransformedPurchaseOrder[]) => {
        console.log('[ActivePurchaseOrders] Selection changed:', selected);
        setSelectedRows(selected);
    }, []);

    // Use useMemo for data transformation to prevent unnecessary recalculations
    const transformedData = useMemo(() => {
        console.log('[ActivePurchaseOrders] Transforming data:', purchaseOrders);
        return purchaseOrders;
    }, [purchaseOrders]);

    // Get columns from utility function
    const columns = useMemo(() => getPurchaseOrderColumns(), []);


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
                        height="auto"
                        showTotals={false}
                        selectable={false}
                     
                    />
                    {selectedRows.length > 0 && (
                    <AcceptRejectButton 
                        onAccept={handleBulkApprove}
                        onReject={handleBulkReject}
                    />
                    )}
                </>
            )}
        </div>
    );
} 