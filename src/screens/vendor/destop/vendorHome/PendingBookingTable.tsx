import React, { useState, useEffect, useCallback, useMemo } from 'react';
import DataChart from "@/components/desktop/dataChart"
import { useAuth } from '@/context/AuthContext';
import FullPageSpinner from '@/components/ui/FullPageSpinner';
import { getPendingBookings } from '@/api/purchaseOrders';
import { TransformedPurchaseOrder } from '@/types/purchaseOrder';
import { approvePurchaseOrder, rejectPurchaseOrder } from '@/utils/purchaseOrderActions';
import { toast } from 'sonner';
import { transformPurchaseOrderData, getPurchaseOrderColumns } from '@/utils/purchaseOrderTableUtils';

interface ActionData {
    id: string;
    comment: string;
    odooId: string;
}

export default function PendingBookingTable() {
    const [purchaseOrders, setPurchaseOrders] = useState<TransformedPurchaseOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const [selectedRows, setSelectedRows] = useState<TransformedPurchaseOrder[]>([]);
    const { userId, userRole } = useAuth();

    const fetchPendingBookings = useCallback(async () => {
        if (!userId) return;

        try {
            setLoading(true);
            setError(null);
            const response = await getPendingBookings(userId);
            const transformedOrders = transformPurchaseOrderData(response as TransformedPurchaseOrder[]);
            setPurchaseOrders(transformedOrders);
        } catch (err) {
            console.error('Error fetching pending bookings:', err);
            setError(err instanceof Error ? err : new Error('Failed to fetch pending bookings'));
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        if (userId) {
            fetchPendingBookings();
        }
    }, [userId, fetchPendingBookings]);

    // Handle approve action from DataChart
    const handleApprove = useCallback(async (data: ActionData) => {
        if (!userId || !userRole) return;

        try {
            setLoading(true);
            const response = await approvePurchaseOrder(data.odooId, data.comment, userId, userRole);
            
            toast.success(response.message);
            await fetchPendingBookings();
        } catch (err) {
            console.error('Error approving PO:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to approve purchase order');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole, fetchPendingBookings]);

    // Handle reject action from DataChart
    const handleReject = useCallback(async (data: ActionData) => {
        if (!userId || !userRole) return;

        try {
            setLoading(true);
            const response = await rejectPurchaseOrder(data.id, data.comment, userId, userRole);
            
            toast.success(response.message);
            await fetchPendingBookings();
        } catch (err) {
            console.error('Error rejecting PO:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to reject purchase order');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole, fetchPendingBookings]);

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
            await fetchPendingBookings();
        } catch (err) {
            console.error('Error bulk approving POs:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to approve purchase orders');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole, selectedRows, fetchPendingBookings]);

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
            await fetchPendingBookings();
        } catch (err) {
            console.error('Error bulk rejecting POs:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to reject purchase orders');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole, selectedRows, fetchPendingBookings]);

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

    if (loading) {
        return <FullPageSpinner message="Loading pending bookings..." />;
    }

    if (error) {
        return <div className="text-red-500">Error: {error.message}</div>;
    }

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <DataChart
             actionFlag={"ship_by_date_booking"}
                columns={columns}
                data={transformedData}
       
                fixedColumns={[]}
                isLoading={loading}
                onSelectionChange={handleSelectionChange}
                onApprove={handleApprove}
                onReject={handleReject}
            />
            {/* {selectedRows.length > 0 && (
                <div className="mt-4 flex justify-end">
                    <button
                        onClick={handleBulkApprove}
                        className="bg-green-500 text-white px-4 py-2 rounded mr-2 hover:bg-green-600"
                    >
                        Approve Selected
                    </button>
                    <button
                        onClick={handleBulkReject}
                        className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                    >
                        Reject Selected
                    </button>
                </div>
            )} */}
        </div>
    );
} 