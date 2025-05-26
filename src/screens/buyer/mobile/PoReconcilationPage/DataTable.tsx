import DataChart from "@/components/desktop/dataChart"
import PackingListSummary from "./OrderHeader"
import { useTheme } from "@/context/ThemeContext"
import { Button } from "@/components/ui/button"
import { usePurchaseOrders } from '@/hooks/usePurchaseOrders'
import { useEffect, useRef, useCallback } from "react"
import FullPageSpinner from '@/components/ui/FullPageSpinner'

const columns = [
    { header: "Vendor ID", accessor: "vendorId", width: "100px", fixed: true },
    { header: "PO ID", accessor: "name", width: "80px" },
    { header: "Vendor Name", accessor: "vendorName", width: "150px" },
    { header: "Total Quantity", accessor: "totalQuantity", width: "120px" },
    { header: "Ship By Date", accessor: "shipByDate", width: "150px" },
];

export const DataTableForPo = () => {
    const { theme } = useTheme()
    const containerRef = useRef<HTMLDivElement>(null)

    const {
        data: transformedData,
        rawData: purchaseOrders,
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
        return <FullPageSpinner message="Loading purchase orders..." />;
    }

    return (
        <div 
            ref={containerRef} 
            style={{ 
                background: theme.colors.dataTableBackground, 
                borderRadius: '30px',
                height: 'calc(100vh - 200px)',
                overflow: 'auto'
            }}
        >
            <PackingListSummary
                totalQuantity={1545}
                cartonQuantity={20}
                netWeight="Kgs"
                grossWeight="kgs"
                cartonMeasurement=""
                styles={{
                    backgroundColor: "#E2E2FC",
                    textColor: "#1E1E1E",
                    headingColor: "#1E1E1E",
                    subheadingColor: "#4A4A4A",
                    labelColor: "#4A4A4A",
                    valueColor: "#1E1E1E",
                    fontSize: {
                        heading: "1.5rem",
                        subheading: "1rem",
                        label: "1rem",
                        value: "1rem",
                    },
                    fontWeight: {
                        heading: "600",
                        subheading: "400",
                        label: "500",
                        value: "400",
                    },
                    padding: "1.5rem",
                    borderRadius: "30px",
                }}
            />
            <div style={{ paddingBottom: '2rem' }}>
                <DataChart 
                    data={transformedData}
                    columns={columns}
                    onSelectionChange={handleSelectionChange}
                />
                {isLoadingMore && <FullPageSpinner message="Loading more purchase orders..." />}
            </div>
            <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                <div style={{ width: '80%', display: 'flex', justifyContent: 'center', paddingBottom: '1rem' }}>
                    <Button 
                        className="w-fit mt-2" 
                        style={{
                            backgroundColor: theme.colors.primary,
                            color: "white",
                            fontSize: "0.8rem",
                            fontWeight: theme.fonts.mobile.body.weight,
                            padding: "8px 24px", 
                            width: '100%'
                        }}
                        onClick={handleImportSelected}
                        disabled={selectedRows.length === 0 || isImporting}
                    >
                        {isImporting ? 'Importing...' : 'Import Selected PO\'s'}
                    </Button>
                </div>
            </div>
        </div>
    )
}