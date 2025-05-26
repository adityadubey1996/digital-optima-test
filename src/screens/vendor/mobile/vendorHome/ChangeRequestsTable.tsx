import React, { useState, useEffect, useCallback, useMemo } from 'react';
import DataChart from "@/components/desktop/dataChart"
import { useAuth } from '@/context/AuthContext';
import FullPageSpinner from '@/components/ui/FullPageSpinner';
import { getChangeRequests } from '@/api/purchaseOrders';
import { TransformedPurchaseOrder } from '@/types/purchaseOrder';
import { approvePurchaseOrder, rejectPurchaseOrder } from '@/utils/purchaseOrderActions';
import { toast } from 'sonner';
import { transformPurchaseOrderData, getPurchaseOrderColumns } from '@/utils/purchaseOrderTableUtils';

interface ActionData {
    id: string;
    comment: string;
    odooId: string;
}

export default function ChangeRequestsTable() {
    const [purchaseOrders, setPurchaseOrders] = useState<TransformedPurchaseOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const [selectedRows, setSelectedRows] = useState<TransformedPurchaseOrder[]>([]);
    const { userId, userRole } = useAuth();

    const fetchChangeRequests = useCallback(async () => {
        if (!userId) return;

        try {
            setLoading(true);
            setError(null);
            const response = await getChangeRequests(userId);
            const transformedOrders = transformPurchaseOrderData(response as TransformedPurchaseOrder[]);
            setPurchaseOrders(transformedOrders);
        } catch (err) {
            console.error('Error fetching change requests:', err);
            setError(err instanceof Error ? err : new Error('Failed to fetch change requests'));
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        if (userId) {
            fetchChangeRequests();
        }
    }, [userId, fetchChangeRequests]);

    // Handle approve action from DataChart
    const handleApprove = useCallback(async (data: ActionData) => {
        if (!userId || !userRole) return;

        try {
            setLoading(true);
            const response = await approvePurchaseOrder(data.odooId, data.comment, userId, userRole);
            
            toast.success(response.message);
            await fetchChangeRequests();
        } catch (err) {
            console.error('Error approving change request:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to approve change request');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole, fetchChangeRequests]);

    // Handle reject action from DataChart
    const handleReject = useCallback(async (data: ActionData) => {
        if (!userId || !userRole) return;

        try {
            setLoading(true);
            const response = await rejectPurchaseOrder(data.id, data.comment, userId, userRole);
            
            toast.success(response.message);
            await fetchChangeRequests();
        } catch (err) {
            console.error('Error rejecting change request:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to reject change request');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole, fetchChangeRequests]);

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
        return <FullPageSpinner message="Loading change requests..." />;
    }

    if (error) {
        return <div className="text-red-500">Error: {error.message}</div>;
    }

    return (
        <div className="bg-white rounded-lg shadow p-4">
            <DataChart
                columns={columns}
                data={transformedData}
                actionFlag="change_requests"
                fixedColumns={[]}
                isLoading={loading}
                onSelectionChange={handleSelectionChange}
                onApprove={handleApprove}
                onReject={handleReject}
            />
        </div>
    );
} 