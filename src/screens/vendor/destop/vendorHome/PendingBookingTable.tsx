import React, { useState, useEffect, useCallback, useMemo } from 'react';
import DataChart from "@/components/desktop/dataChart"
import { useAuth } from '@/context/AuthContext';
import FullPageSpinner from '@/components/ui/FullPageSpinner';
import { TransformedPurchaseOrder } from '@/types/purchaseOrder';
import { bookCargoPurchaseOrder, rejectPurchaseOrder } from '@/utils/purchaseOrderActions';
import { toast } from 'sonner';
import { transformPurchaseOrderData, getPurchaseOrderColumns } from '@/utils/purchaseOrderTableUtils';
import { ShipDateProvider, useShipDate } from '@/context/ShipDateContext';
import { format } from 'date-fns';

interface ActionData {
    id: string;
    comment: string;
    odooId: string;
    cargoReadyDate?: Date;
}

interface PendingBookingTableProps {
    data: any;
    onRefresh?: () => Promise<void>;
}

export default function PendingBookingTable({ data, onRefresh }: PendingBookingTableProps) {
    const [purchaseOrders, setPurchaseOrders] = useState<TransformedPurchaseOrder[]>([]);
    const [loading, setLoading] = useState(false);
    const { selectedDate } = useShipDate()
    const [error, setError] = useState<Error | null>(null);
    const [selectedRows, setSelectedRows] = useState<TransformedPurchaseOrder[]>([]);
    const { userId, userRole } = useAuth();
        const { timeLineData, updateTheTimeLineValue } = useShipDate()
    

    useEffect(() => {
        if (timeLineData) {
            try {
                // Filter for withinLast16Days and po_status is imported
                const pendingOrders = timeLineData
                    .find((entry: any) => entry._id === 'withinLast16Days')
                    ?.allItems.find((groupItem: any) => groupItem.group === 'group1')
                    ?.items || [];
                    
                    // const pendingOrders = getPendingOrders(timeLineData);
                const transformedOrders = transformPurchaseOrderData(pendingOrders);
            setPurchaseOrders(transformedOrders);
        } catch (err) {
                console.error('Error processing timeline data:', err);
                setError(err instanceof Error ? err : new Error('Failed to process timeline data'));
            }
        }
    }, [timeLineData]);

    // Handle approve action from DataChart
    const handleApprove = useCallback(async (data: ActionData) => {
        if (!userId || !userRole || !selectedDate) return;

        try {
            setLoading(true);
            const bookingPayload = {
                shipByDate: format(new Date(selectedDate), 'yyyy-MM-dd'),
                dateBooked: format(data.cargoReadyDate || new Date(), 'yyyy-MM-dd'),
                notes: data.comment
            };

            const bookingResponse = await bookCargoPurchaseOrder(
                data.id,
                bookingPayload,
                userId,
                userRole
            );
            toast.success(bookingResponse.message);
            
            // Call refresh callback to update timeline data
            if (onRefresh) {
                await onRefresh();
            }
            
            
        } catch (err) {
            console.error('Error booking cargo:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to book cargo');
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
                columns={columns}
                data={transformedData}
                actionFlag="ship_by_date_booking"
                fixedColumns={[]}
                isLoading={loading}
                onSelectionChange={handleSelectionChange}
                onApprove={handleApprove}
                onReject={handleReject}
                height='auto'
                showTotals={false}
                selectable={false}
            />
        </>
    );
} 