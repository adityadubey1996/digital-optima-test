import DataChart from "@/components/desktop/dataChart"
import OrderHeader from "./CargoReadyBookingHeader"
import { useTheme } from "@/context/ThemeContext"
import DocumentHeader from "@/components/desktop/sectionHeader"
import { useShipDate } from "@/context/ShipDateContext"
import { format, isBefore, isAfter } from "date-fns"
import { useEffect, useState, useCallback, useMemo } from "react"
import { getAllAcceptedOrders } from "@/api/purchaseOrders"
import { useAuth } from "@/context/AuthContext"
import { TransformedPurchaseOrder, ActivePurchaseOrder } from "@/types/purchaseOrder"
import { transformPurchaseOrderData, getPurchaseOrderColumns } from '@/utils/purchaseOrderTableUtils'
import { bookCargoPurchaseOrder, rejectPurchaseOrder } from '@/utils/purchaseOrderActions'
import { toast } from 'sonner'
import FullPageSpinner from '@/components/ui/FullPageSpinner'
import AcceptRejectButton from "@/components/ui/AcceptRejectButton"
import { useBookingWindow } from "@/hooks/useBookingWindow"

interface ActionData {
    id: string;
    comment: string;
    odooId: string;
    dateBooked?: Date;
    notes?: string;
}

export const BookCargoBooking = ({ showDetailedPackingList = false }: { showDetailedPackingList?: boolean }) => {
    const { theme } = useTheme()
    const { selectedDate } = useShipDate()
    const { userId, userRole } = useAuth()
    const { getAvailableDates, getBlockedDates, isLoading: isLoadingBookingWindow } = useBookingWindow()
    const [purchaseOrders, setPurchaseOrders] = useState<TransformedPurchaseOrder[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<Error | null>(null)
    const [selectedRows, setSelectedRows] = useState<TransformedPurchaseOrder[]>([])
    const [bookingNotes, setBookingNotes] = useState<string>('')
    const [bookingDate, setBookingDate] = useState<Date>(new Date())

    // Calculate available and blocked dates using the hook
    const availableDates = useMemo(() => {
        if (!selectedDate) return [];
        return getAvailableDates(new Date(selectedDate));
    }, [selectedDate, getAvailableDates]);

    const blockedDates = useMemo(() => {
        if (!selectedDate) return [];
        return getBlockedDates(new Date(selectedDate));
    }, [selectedDate, getBlockedDates]);

    // Calculate order details from selected rows
    const orderDetails = useMemo(() => {
        if (selectedRows.length === 0) {
            return {
                totalPoQuantity: 0,
                totalPackedQuantity: 0,
                netWeight: 0,
                grossWeight: 0,
                cartonQuantity: 0,
                cartonMeasurement: 0,
            }
        }

        return selectedRows.reduce((acc, order) => {
            const quantities = order.totalQuantities || { ordered: 0, received: 0, invoiced: 0, remaining: 0 };
            return {
                totalPoQuantity: acc.totalPoQuantity + quantities.ordered,
                totalPackedQuantity: acc.totalPackedQuantity + quantities.received,
                netWeight: acc.netWeight + (order.amountUntaxed || 0),
                grossWeight: acc.grossWeight + (order.amountTotal || 0),
                cartonQuantity: acc.cartonQuantity + (order.poLines?.length || 0),
                cartonMeasurement: acc.cartonMeasurement + (order.poLines?.length || 0),
            }
        }, {
            totalPoQuantity: 0,
            totalPackedQuantity: 0,
            netWeight: 0,
            grossWeight: 0,
            cartonQuantity: 0,
            cartonMeasurement: 0,
        })
    }, [selectedRows])

    // Fetch POs when selectedDate changes
    useEffect(() => {
        const fetchPurchaseOrders = async () => {
            if (!selectedDate || !userId) return

            try {
                setLoading(true)
                setError(null)
                const formattedDate = format(new Date(selectedDate), 'yyyy-MM-dd')
                const { data: orders } = await getAllAcceptedOrders(userRole, userId, {
                    shipByDate: formattedDate
                } as any)
                // Transform the data to include required fields
                const transformedOrders = orders.map((order: ActivePurchaseOrder) => ({
                    ...order,
                    key: order.id,
                    expanded: false,
                    status: order.status || 'pending'
                })) as TransformedPurchaseOrder[]
                setPurchaseOrders(transformPurchaseOrderData(transformedOrders))
            } catch (err) {
                setError(err instanceof Error ? err : new Error('Failed to fetch purchase orders'))
                console.error('Error fetching purchase orders:', err)
            } finally {
                setLoading(false)
            }
        }

        fetchPurchaseOrders()
    }, [selectedDate, userId])

    // Handle approve action from DataChart
    const handleApprove = useCallback(async (data: ActionData) => {
        if (!userId || !userRole) return;

        try {
            setLoading(true);
            const formattedShipDate = format(new Date(selectedDate), 'yyyy-MM-dd');
            const formattedBookingDate = format(bookingDate, 'yyyy-MM-dd');
            
            const approveResponse = await bookCargoPurchaseOrder(
                data.odooId,
                {
                    shipByDate: formattedShipDate,
                    dateBooked: formattedBookingDate,
                    notes: data.notes || bookingNotes
                },
                userId,
                userRole
            );
            toast.success(approveResponse.message);
            
            // Refresh the list after successful approval
            const { data: orders } = await getAllAcceptedOrders(userRole, userId, {
                shipByDate: formattedShipDate
            } as any)
            const transformedOrders = orders.map((order: ActivePurchaseOrder) => ({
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
    }, [userId, userRole, selectedDate, bookingDate, bookingNotes]);

    // Handle reject action from DataChart
    const handleReject = useCallback(async (data: ActionData) => {
        if (!userId || !userRole) return;

        try {
            setLoading(true);
            const response = await rejectPurchaseOrder(data.id, data.comment, userId, userRole);
            toast.success(response.message);
        } catch (err) {
            console.error('Error rejecting cargo booking:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to reject cargo booking');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole]);

    // Handle bulk approve action
    const handleBulkApprove = useCallback(async () => {
        if (!userId || !userRole || selectedRows.length === 0) return;

        try {
            setLoading(true);
            const formattedShipDate = format(new Date(selectedDate), 'yyyy-MM-dd');
            const formattedBookingDate = format(bookingDate, 'yyyy-MM-dd');
            
            // Process each selected row
            for (const row of selectedRows) {
                await bookCargoPurchaseOrder(
                    row.odooId,
                    {
                        shipByDate: formattedShipDate,
                        dateBooked: formattedBookingDate,
                        notes: bookingNotes
                    },
                    userId,
                    userRole
                );
            }
            
            toast.success('Successfully booked cargo for selected purchase orders');
            // Refresh the list
            const { data: orders } = await getAllAcceptedOrders(userRole, userId, {
                shipByDate: formattedShipDate
            } as any)
            const transformedOrders = orders.map((order: ActivePurchaseOrder) => ({
                ...order,
                key: order.id,
                expanded: false,
                status: order.status || 'pending'
            })) as TransformedPurchaseOrder[]
            setPurchaseOrders(transformPurchaseOrderData(transformedOrders))
        } catch (err) {
            console.error('Error bulk booking cargo:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to book cargo for purchase orders');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole, selectedRows, selectedDate, bookingDate, bookingNotes]);

    // Handle bulk reject action
    const handleBulkReject = useCallback(async () => {
        if (!userId || !userRole || selectedRows.length === 0) return;

        try {
            setLoading(true);
            // Process each selected row
            for (const row of selectedRows) {
                const actionData: ActionData = {
                    id: row.id,
                    odooId: row.odooId,
                    comment: 'Bulk cargo booking rejection'
                };
                await rejectPurchaseOrder(actionData.id, actionData.comment, userId, userRole);
            }
            
            toast.success('Successfully rejected cargo booking for selected purchase orders');
            // Refresh the list
            const formattedDate = format(new Date(selectedDate), 'yyyy-MM-dd')
            const { data: orders } = await getAllAcceptedOrders(userRole, userId, {
                shipByDate: formattedDate
            } as any)
            const transformedOrders = orders.map((order: ActivePurchaseOrder) => ({
                ...order,
                key: order.id,
                expanded: false,
                status: order.status || 'pending'
            })) as TransformedPurchaseOrder[]
            setPurchaseOrders(transformPurchaseOrderData(transformedOrders))
        } catch (err) {
            console.error('Error bulk rejecting cargo booking:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to reject cargo booking for purchase orders');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole, selectedRows, selectedDate]);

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

    const formattedShipDate = selectedDate ? format(new Date(selectedDate), "dd MMM yy") : "Not set"

    if (loading) {
        return <FullPageSpinner message="Processing..." />;
    }

    if (error) {
        return <div className="text-red-500">Error: {error.message}</div>;
    }

    return (
        <div style={{ background: theme.colors.secondary, borderRadius: '35px' }}>
            <OrderHeader
                poNumber={selectedRows.length > 0 ? selectedRows[0].name : "No PO Selected"}
                buyer={selectedRows.length > 0 ? selectedRows[0].vendorName : "No Buyer"}
                brand={selectedRows.length > 0 ? selectedRows[0].origin : "No Brand"}
                productName={selectedRows.length > 0 ? selectedRows[0].poLines?.[0]?.productName : "No Product"}
                color={selectedRows.length > 0 ? selectedRows[0].poLines?.[0]?.productDetails?.color : "No Color"}
                colors={selectedRows.length > 0 ? selectedRows[0].poLines?.map(line => line.productDetails?.color).filter(Boolean) : []}
                orderDetails={orderDetails}
                onAction={() => console.log("Action clicked")}
                ActionButtonText={`Action Required, Book Cargo`}
                styles={{
                    backgroundColor: theme.colors.secondary,
                    textColor: "#1E1E1E",
                    fontSize: "16px",
                    fontWeight: "400",
                    actionButtonColor: "#FFE5E5",
                    actionButtonTextColor: "#1E1E1E",
                }}
            />
            <DocumentHeader
                Icon={<img />}
                title={`Select PO's for Cargo Booking: ${formattedShipDate}`}
                showSeeMore={false}
                onSeeMoreClick={() => console.log('See More clicked')}
                subTitleTextStyle={{}}
                containerStyle={{ borderRadius: '25px' }}
            />
            <div className="p-4">
                <textarea
                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter booking notes (optional)"
                    value={bookingNotes}
                    onChange={(e) => setBookingNotes(e.target.value)}
                    rows={3}
                />
            </div>
            <DataChart 
                columns={columns}
                data={transformedData}
                actionFlag="book_cargo"
                fixedColumns={[]}
                isLoading={loading}
                onSelectionChange={handleSelectionChange}
                onApprove={handleApprove}
                onReject={handleReject}
                availableDates={availableDates}
                blockedDates={blockedDates}
            />
            {selectedRows.length > 0 && (
                <AcceptRejectButton
                    onApproveClick={handleBulkApprove}
                    onRejectClick={handleBulkReject}
                />
            )}
        </div>
    )
} 