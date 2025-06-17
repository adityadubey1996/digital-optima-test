import React, { useState, useEffect, useCallback, useMemo } from 'react';
import DataChart from "@/components/desktop/dataChart"
import { useAuth } from '@/context/AuthContext';
import FullPageSpinner from '@/components/ui/FullPageSpinner';
import { ActivePurchaseOrder, TransformedPurchaseOrder } from '@/types/purchaseOrder';
import { approvePurchaseOrder, rejectPurchaseOrder, bookCargoPurchaseOrder } from '@/utils/purchaseOrderActions';
import { toast } from 'sonner';
import { format, addDays } from "date-fns"
import { getAllAcceptedOrders } from "@/api/purchaseOrders"
import { transformPurchaseOrderData, getPurchaseOrderColumns } from '@/utils/purchaseOrderTableUtils';

import { useShipDate } from '@/context/ShipDateContext';

interface ActionData {
    id: string;
    comment: string;
    odooId: string;
    cargoReadyDate?: Date;
}

interface TimelineData {
    _id: string;
    group1Count: number;
    otherCount: number;
    allItems: {
        group: string;
        count: number;
        items: ActivePurchaseOrder[];
    }[];
}

interface UrgentBookingTableProps {
    timelineData: any;
}

export default function UrgentBookingTable({ timelineData }: UrgentBookingTableProps) {
    const [purchaseOrders, setPurchaseOrders] = useState<TransformedPurchaseOrder[]>([]);
    const { selectedDate, setSelectedDate } = useShipDate()
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [selectedRows, setSelectedRows] = useState<TransformedPurchaseOrder[]>([]);
    const { userId, userRole } = useAuth();

    useEffect(() => {
        if (timelineData) {
            try {
                // Filter for olderThan16Days and po_status is imported
                const urgentOrders = timelineData
                    .find((data: any) => data._id === 'olderThan16Days')
                    ?.allItems?.[0]?.items
                    .filter((po: any) => po.po_status === 'imported') || [];
                
                const transformedOrders = transformPurchaseOrderData(urgentOrders);
            setPurchaseOrders(transformedOrders);
        } catch (err) {
                console.error('Error processing timeline data:', err);
                setError(err instanceof Error ? err : new Error('Failed to process timeline data'));
            }
        }
    }, [timelineData]);

   // Handle approve action from DataChart
   const handleApprove = useCallback(async (data: ActionData) => {
    if (!userId || !userRole || !selectedDate) return;

    try {
        setSelectedRows([]);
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
        
        // Refresh the list after successful booking
        const formattedDate = format(new Date(selectedDate), 'yyyy-MM-dd')
        const ordersResponse = await getAllAcceptedOrders(userRole, userId, {
            shipByDate: formattedDate
        } as any)
        console.log('ordersResponse from here', ordersResponse)
        const orders = ordersResponse?.data || []
        const transformedOrders = orders?.map((order: ActivePurchaseOrder) => ({
            ...order,
            key: order.id,
            expanded: false,
            status: order.status || 'pending'
        })) as TransformedPurchaseOrder[]
        setPurchaseOrders(transformPurchaseOrderData(transformedOrders))
    } catch (err) {
        console.error('Error booking cargo:', err);
        toast.error(err instanceof Error ? err.message : 'Failed to book cargo');
    } finally {
        setLoading(false);
    }
}, [userId, userRole, selectedDate]);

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
        <div className="bg-white rounded-lg shadow p-6">
            <DataChart
             height="400px" actionFlag={"ship_by_date_booking"}
                columns={columns}
                data={transformedData}
                
                fixedColumns={[]}
                isLoading={loading}
                onSelectionChange={handleSelectionChange}
                onApprove={handleApprove}
                onReject={handleReject}
            />
         
        </div>
    );
} 