import DataChart from "@/components/desktop/dataChart"
import OrderHeader from "./CargoReadyBookingHeader"
import { useTheme } from "@/context/ThemeContext"
import DocumentHeader from "@/components/desktop/sectionHeader"
import { useShipDate } from "@/context/ShipDateContext"
import { format, addDays } from "date-fns"
import { useEffect, useState, useCallback, useMemo } from "react"
import { useAuth } from "@/context/AuthContext"
import { TransformedPurchaseOrder, ActivePurchaseOrder } from "@/types/purchaseOrder"
import { transformPurchaseOrderData, getPurchaseOrderColumns } from '@/utils/purchaseOrderTableUtils'
import { approvePurchaseOrder, rejectPurchaseOrder, bookCargoPurchaseOrder } from '@/utils/purchaseOrderActions'
import { toast } from 'sonner'
import FullPageSpinner from '@/components/ui/FullPageSpinner'
import AcceptRejectButton from "@/components/ui/AcceptRejectButton"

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

interface PendingDataTableForPoProps {
    timelineData: TimelineData[];
}

export const PendingDataTableForPo = ({ timelineData }: PendingDataTableForPoProps) => {
    const { theme } = useTheme()
    const { selectedDate } = useShipDate()
    const { userId, userRole } = useAuth()
    const [purchaseOrders, setPurchaseOrders] = useState<TransformedPurchaseOrder[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<Error | null>(null)
    const [selectedRows, setSelectedRows] = useState<TransformedPurchaseOrder[]>([])

    // Filter pending purchase orders from olderThan16Days
    const filterPendingPurchaseOrders = useCallback((data: TimelineData[]) => {
        const pendingPOs: ActivePurchaseOrder[] = [];
        
        data.forEach(timeline => {
            if (timeline._id === "olderThan16Days") {
                timeline.allItems.forEach(group => {
                    group.items.forEach(po => {
                        if (po.po_status === "approved") {
                            pendingPOs.push(po);
                        }
                    });
                });
            }
        });

        return pendingPOs;
    }, []);

    // Transform and set purchase orders
    useEffect(() => {
        if (!timelineData) return;

        try {
            setLoading(true);
            setError(null);
            
            const pendingPOs = filterPendingPurchaseOrders(timelineData);
            const transformedOrders = pendingPOs.map((order: ActivePurchaseOrder) => ({
                ...order,
                key: order.id,
                expanded: false,
                status: order.status || 'pending'
            })) as TransformedPurchaseOrder[];
            
            setPurchaseOrders(transformPurchaseOrderData(transformedOrders));
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to process purchase orders'));
            console.error('Error processing purchase orders:', err);
        } finally {
            setLoading(false);
        }
    }, [timelineData, filterPendingPurchaseOrders]);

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
                data.odooId,
                bookingPayload,
                userId,
                userRole
            );
            toast.success(bookingResponse.message);
            
            // Update the timeline data locally
            const updatedTimelineData = timelineData.map(timeline => {
                if (timeline._id === "olderThan16Days") {
                    return {
                        ...timeline,
                        allItems: timeline.allItems.map(group => ({
                            ...group,
                            items: group.items.map(po => {
                                if (po.odooId === data.odooId) {
                                    return {
                                        ...po,
                                        po_status: "booked",
                                        dateBooked: data.cargoReadyDate,
                                        notes: data.comment
                                    };
                                }
                                return po;
                            })
                        }))
                    };
                }
                return timeline;
            });

            // Filter and transform the updated data
            const pendingPOs = filterPendingPurchaseOrders(updatedTimelineData);
            const transformedOrders = pendingPOs.map((order: ActivePurchaseOrder) => ({
                ...order,
                key: order.id,
                expanded: false,
                status: order.status || 'pending'
            })) as TransformedPurchaseOrder[];
            
            setPurchaseOrders(transformPurchaseOrderData(transformedOrders));
        } catch (err) {
            console.error('Error booking cargo:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to book cargo');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole, selectedDate, timelineData, filterPendingPurchaseOrders]);

    // Handle reject action from DataChart
    const handleReject = useCallback(async (data: ActionData) => {
        if (!userId || !userRole) return;

        try {
            setLoading(true);
            const response = await rejectPurchaseOrder(data.id, data.comment, userId, userRole);
            toast.success(response.message);
            
            // Update the timeline data locally
            const updatedTimelineData = timelineData.map(timeline => {
                if (timeline._id === "olderThan16Days") {
                    return {
                        ...timeline,
                        allItems: timeline.allItems.map(group => ({
                            ...group,
                            items: group.items.map(po => {
                                if (po.odooId === data.odooId) {
                                    return {
                                        ...po,
                                        po_status: "rejected",
                                        notes: data.comment
                                    };
                                }
                                return po;
                            })
                        }))
                    };
                }
                return timeline;
            });

            // Filter and transform the updated data
            const pendingPOs = filterPendingPurchaseOrders(updatedTimelineData);
            const transformedOrders = pendingPOs.map((order: ActivePurchaseOrder) => ({
                ...order,
                key: order.id,
                expanded: false,
                status: order.status || 'pending'
            })) as TransformedPurchaseOrder[];
            
            setPurchaseOrders(transformPurchaseOrderData(transformedOrders));
        } catch (err) {
            console.error('Error rejecting PO:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to reject purchase order');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole, timelineData, filterPendingPurchaseOrders]);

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

    const orderDetails = {
        totalPoQuantity: 1545,
        totalPackedQuantity: 1545,
        netWeight: 1545,
        grossWeight: 1545,
        cartonQuantity: 20,
        cartonMeasurement: 20,
    }

    const formattedShipDate = selectedDate ? format(new Date(selectedDate), "dd MMM yy") : "Not set"

    if (loading) {
        return <FullPageSpinner message="Processing..." />;
    }

    if (error) {
        return <div className="text-red-500">Error: {error.message}</div>;
    }

    return (
        <div style={{ background: theme.colors.secondary, borderRadius: '35px' }}>
         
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
        </div>
    )
} 