import DataChart from "@/components/desktop/dataChart"
import OrderHeader from "./CargoReadyBookingHeader"
import { useTheme } from "@/context/ThemeContext"
import DocumentHeader from "@/components/desktop/sectionHeader"
import { useShipDate } from "@/context/ShipDateContext"
import { format, addDays } from "date-fns"
import { useEffect, useState, useCallback, useMemo } from "react"
import { getPurchaseOrders } from "@/api/purchaseOrders"
import { useAuth } from "@/context/AuthContext"
import { TransformedPurchaseOrder, ActivePurchaseOrder } from "@/types/purchaseOrder"
import { transformPurchaseOrderData, getPurchaseOrderColumns } from '@/utils/purchaseOrderTableUtils'
import { approvePurchaseOrder, rejectPurchaseOrder } from '@/utils/purchaseOrderActions'
import { toast } from 'sonner'
import FullPageSpinner from '@/components/ui/FullPageSpinner'
import AcceptRejectButton from "@/components/ui/AcceptRejectButton"

interface ActionData {
    id: string;
    comment: string;
    odooId: string;
}

export const ApprovedDataTableForPo = ({ showDetailedPackingList = false }: { showDetailedPackingList?: boolean }) => {
    const { theme } = useTheme()
    const { selectedDate, setSelectedDate } = useShipDate()
    const { userId, userRole } = useAuth()
    const [purchaseOrders, setPurchaseOrders] = useState<TransformedPurchaseOrder[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<Error | null>(null)
    const [selectedRows, setSelectedRows] = useState<TransformedPurchaseOrder[]>([])

    // Fetch POs when selectedDate changes
    useEffect(() => {
        const fetchPurchaseOrders = async () => {
            if (!selectedDate || !userId) return

            try {
                setLoading(true)
                setError(null)
                const formattedDate = format(new Date(selectedDate), 'yyyy-MM-dd')
                const response = await getPurchaseOrders(userRole, {
                    vendorId: userId,
                    limit: 20,
                    section: 'approved_booking',
                    shipByDate: formattedDate
                } as any)
                console.log('response from here', response)
                // Transform the data to include required fields
                const transformedOrders = (response.data || []).map((order: ActivePurchaseOrder) => ({
                    ...order,
                    key: order.id,
                    expanded: false,
                    status: order.status || 'approved'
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
            const response = await approvePurchaseOrder(data.odooId, data.comment, userId, userRole);
            toast.success(response.message);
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
        } catch (err) {
            console.error('Error rejecting PO:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to reject purchase order');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole]);

    // Handle bulk approve action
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
                await approvePurchaseOrder(actionData.odooId, actionData.comment, userId, userRole);
            }
            
            toast.success('Successfully approved selected purchase orders');
            // Refresh the list
            const response = await getPurchaseOrders(userRole, {
                vendorId: userId,
                limit: 20,
                section: 'approved_booking',
                shipByDate: format(new Date(selectedDate), 'yyyy-MM-dd')
            } as any)
            const transformedOrders = (response.data || []).map((order: ActivePurchaseOrder) => ({
                ...order,
                key: order.id,
                expanded: false,
                status: order.status || 'approved'
            })) as TransformedPurchaseOrder[]
            setPurchaseOrders(transformPurchaseOrderData(transformedOrders))
        } catch (err) {
            console.error('Error bulk approving POs:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to approve purchase orders');
        } finally {
            setLoading(false);
        }
    }, [userId, userRole, selectedRows, selectedDate]);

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
                    comment: 'Bulk rejection'
                };
                await rejectPurchaseOrder(actionData.id, actionData.comment, userId, userRole);
            }
            
            toast.success('Successfully rejected selected purchase orders');
            // Refresh the list
            const response = await getPurchaseOrders(userRole, {
                vendorId: userId,
                limit: 20,
                section: 'approved_booking',
                shipByDate: format(new Date(selectedDate), 'yyyy-MM-dd')
            } as any)
            const transformedOrders = (response.data || []).map((order: ActivePurchaseOrder) => ({
                ...order,
                key: order.id,
                expanded: false,
                status: order.status || 'approved'
            })) as TransformedPurchaseOrder[]
            setPurchaseOrders(transformPurchaseOrderData(transformedOrders))
        } catch (err) {
            console.error('Error bulk rejecting POs:', err);
            toast.error(err instanceof Error ? err.message : 'Failed to reject purchase orders');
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
            <OrderHeader
                poNumber="2846395275"
                buyer="Sample Buyer"
                brand="Sample Brand"
                productName="Men's Long Sleeve Shirt 100% Cotton"
                color="Navy"
                colors={["Navy", "Black", "White", "Red"]}
                orderDetails={orderDetails}
                onAction={() => console.log("Action clicked")}
                ActionButtonText={`Action Required, Approve Ship-By-Date`}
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
                title={`Select PO's for Cargo Delivery: ${formattedShipDate}`}
                showSeeMore={false}
                onSeeMoreClick={() => console.log('See More clicked')}
                subTitleTextStyle={{}}
                containerStyle={{ borderRadius: '25px' }}
            />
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
            {selectedRows.length > 0 && (
                <AcceptRejectButton
                    onApproveClick={handleBulkApprove}
                    onRejectClick={handleBulkReject}
                />
            )}
        </div>
    )
} 