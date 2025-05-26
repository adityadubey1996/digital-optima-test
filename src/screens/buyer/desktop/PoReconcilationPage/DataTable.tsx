import DataChart from "@/components/desktop/dataChart"
import OrderHeader from "./DataTableInfoSection"
import { useTheme } from "@/context/ThemeContext"
import SpecialButton from "./CutomButton"
import { useEffect, useRef, useCallback } from "react"
import FullPageSpinner from '@/components/ui/FullPageSpinner'
import { usePurchaseOrders } from '@/hooks/usePurchaseOrders'

interface DataTableForPoProps {
    showTotal?: boolean;
    showActions?: boolean;
    data?: any[];
}

const columns = [
    { header: "Vendor ID", accessor: "vendorId", width: "100px", fixed: true },
    { header: "PO ID", accessor: "name", width: "80px" },
    { header: "Vendor Name", accessor: "vendorName", width: "150px" },
    { header: "Total Quantity", accessor: "totalQuantity", width: "120px" },
    { header: "Ship By Date", accessor: "shipByDate", width: "150px" },
];

export const DataTableForPo = ({
    showTotal = false,
    showActions = false,
}: DataTableForPoProps) => {
    const { theme } = useTheme()
    const containerRef = useRef<HTMLDivElement>(null)

    const {
        data: transformedData,
        loading,
        isLoadingMore,
        selectedRows,
        hasMore,
        isImporting,
        handleSelectionChange,
        handleImportSelected,
        loadMore
    } = usePurchaseOrders({
        section: 'active_purchase_orders',
        initialFilters: {
            unimportedOnly: true,
            limit: 10
        }
    });

    const handleScroll = useCallback(() => {
        if (!containerRef.current || loading || isLoadingMore || !hasMore) return

        const { scrollTop, scrollHeight, clientHeight } = containerRef.current
        if (scrollHeight - scrollTop <= clientHeight * 1.5) {
            loadMore()
        }
    }, [loading, isLoadingMore, hasMore, loadMore])

    useEffect(() => {
        const container = containerRef.current
        if (container) {
            container.addEventListener('scroll', handleScroll)
            return () => container.removeEventListener('scroll', handleScroll)
        }
    }, [handleScroll])

    const orderDetails = {
        totalPoQuantity: 1545,
        totalPackedQuantity: 1545,
        netWeight: 1545,
        grossWeight: 1545,
        cartonQuantity: 20,
        cartonMeasurement: 20,
    }

    if (loading) {
        return <div>Loading...</div>;
    }

    return (
        <div ref={containerRef} style={{ height: 'calc(100vh - 200px)', overflow: 'auto' }}>
            {loading ? (
                <FullPageSpinner message="Loading purchase orders..." />
            ) : (
                <>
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
                            backgroundColor: theme.colors.dataTableBackground,
                            textColor: "#1E1E1E",
                            fontSize: "16px",
                            fontWeight: "400",
                            actionButtonColor: "#FFE5E5",
                            actionButtonTextColor: "#1E1E1E",
                        }}
                    />
                    <div style={{ paddingBottom: '2rem' }}>
                        <DataChart 
                            showTotals={showTotal} 
                            showActions={showActions} 
                            data={transformedData} 
                            columns={columns}
                            onSelectionChange={handleSelectionChange}
                        />
                        {isLoadingMore && <FullPageSpinner message="Loading more purchase orders..." />}
                    </div>
                    <SpecialButton 
                        onClick={handleImportSelected}
                        disabled={selectedRows.length === 0 || isImporting}
                    />
                </>
            )}
        </div>
    )
}