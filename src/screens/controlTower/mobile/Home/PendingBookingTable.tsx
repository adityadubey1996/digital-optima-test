import React, { useState, useEffect, useCallback, useMemo } from 'react';
import DataChart from "@/components/desktop/dataChart"
import { useAuth } from '@/context/AuthContext';
import FullPageSpinner from '@/components/ui/FullPageSpinner';
import { TransformedPurchaseOrder } from '@/types/purchaseOrder';
import { approvePurchaseOrder, rejectPurchaseOrder } from '@/utils/purchaseOrderActions';
import { toast } from 'sonner';
import { transformPurchaseOrderData, getPurchaseOrderColumns } from '@/utils/purchaseOrderTableUtils';

interface ActionData {
    id: string;
    comment: string;
    odooId: string;
}

interface PendingBookingTableProps {
    timelineData: any;
    onRefresh: () => void;
}

export default function PendingBookingTable({ timelineData , onRefresh}: PendingBookingTableProps) {
    const [purchaseOrders, setPurchaseOrders] = useState<TransformedPurchaseOrder[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [selectedRows, setSelectedRows] = useState<TransformedPurchaseOrder[]>([]);
    const { userId, userRole } = useAuth();

    useEffect(() => {
        if (timelineData) {
            try {
                // Filter for withinLast16Days and po_status is imported
                const pendingOrders = timelineData
                    .find((data: any) => data._id === 'withinLast16Days')
                    ?.allItems?.find((groupItem: any) => groupItem.group === 'group1')?.items|| [];

                
                const transformedOrders = transformPurchaseOrderData(pendingOrders);
            setPurchaseOrders(transformedOrders);
        } catch (err) {
                console.error('Error processing timeline data:', err);
                setError(err instanceof Error ? err : new Error('Failed to process timeline data'));
            }
        }
    }, [timelineData]);

    // Handle approve action from DataChart
    const handleApprove = useCallback(async (data: ActionData) => {
        if (!userId || !userRole) return;

        try {
            setLoading(true);
            const response = await approvePurchaseOrder(data.odooId, data.comment, userId, userRole);
            toast.success(response.message);
            if (onRefresh) {
                await onRefresh();
            }
        } catch (err) {
            console.error('Error approving PO:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to approve purchase order');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole]);

    // Handle reject action from DataChart
    const handleReject = useCallback(async (data: ActionData) => {
        if (!userId || !userRole) return;

        try {
            setLoading(true);
            const response = await rejectPurchaseOrder(data.id, data.comment, userId, userRole);
            toast.success(response.message);
            if (onRefresh) {
                await onRefresh();
            }
            } catch (err) {
            console.error('Error rejecting PO:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to reject purchase order');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole]);

    // Handle selection change
    const handleSelectionChange = useCallback((selected: TransformedPurchaseOrder[]) => {
        setSelectedRows(selected);
    }, []);

    // Use useMemo for data transformation to prevent unnecessary recalculations
    const transformedData = useMemo(() => {
        return purchaseOrders;
    }, [purchaseOrders]);

    // Get columns from utility function
    const columns = useMemo(() => getPurchaseOrderColumns(), []);

    if (loading) {
        return <FullPageSpinner message="Processing..." />;
    }

    if (error) {
        return <div className="text-red-500">Error: {error.message}</div>;
    }

    return (
        <>
            <DataChart
                height="400px"
                showDownloadButton
                columns={columns}
                data={transformedData}
                actionFlag="ship_by_date_booking"
                fixedColumns={[]}
                isLoading={loading}
                onSelectionChange={handleSelectionChange}
                onApprove={handleApprove}
                onReject={handleReject}
            />
        </>
    );
} 