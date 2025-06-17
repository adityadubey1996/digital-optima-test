import React, { useState, useEffect, useCallback, useMemo } from 'react';
import DataChart from "@/components/desktop/dataChart"
import { useAuth } from '@/context/AuthContext';
import FullPageSpinner from '@/components/ui/FullPageSpinner';
import { ActivePurchaseOrder, TransformedPurchaseOrder } from '@/types/purchaseOrder';
import { toast } from 'sonner';
import { format, addDays } from "date-fns"
import { transformPurchaseOrderData, getPurchaseOrderColumns } from '@/utils/purchaseOrderTableUtils';
import { ShipDateProvider, useShipDate } from '@/context/ShipDateContext';
import { getAllAcceptedOrders } from '@/api/purchaseOrders';
import { approvePurchaseOrder, rejectPurchaseOrder, bookCargoPurchaseOrder } from '@/utils/purchaseOrderActions'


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

interface ActionData {
    id: string;
    comment: string;
    odooId: string;
    cargoReadyDate?: Date;
}

export default function UrgentBookingTable({ timelineData }: { timelineData: TimelineData[] }) {
    const [purchaseOrders, setPurchaseOrders] = useState<TransformedPurchaseOrder[]>([]);
    const { selectedDate, setSelectedDate } = useShipDate()
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [selectedRows, setSelectedRows] = useState<TransformedPurchaseOrder[]>([]);
    const { userId, userRole } = useAuth();
    const { timeLineData, updateTheTimeLineValue } = useShipDate()

    useEffect(() => {
        console.log(purchaseOrders, "UrgentBookingTable data", timeLineData);
        if (timeLineData) {
            try {
                // Filter for olderThan16Days and po_status is imported
                const urgentOrders = timeLineData
                    .find((entry: any) => entry._id === 'olderThan16Days')
                    ?.allItems.find((groupItem: any) => groupItem.group === 'group1')
                    ?.items || [];


                // console.log(urgentOrders, "urgentOrders")
                const transformedOrders = (urgentOrders || [])?.map((order: ActivePurchaseOrder) => ({
                    ...order,
                    key: order.id,
                    expanded: false,
                })) as TransformedPurchaseOrder[]
               
                setPurchaseOrders(transformPurchaseOrderData(transformedOrders));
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
    const transformedData = purchaseOrders;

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
            />
        </>
    );
} 