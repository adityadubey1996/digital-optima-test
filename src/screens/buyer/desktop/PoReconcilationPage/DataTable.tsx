import DataChart from "@/components/desktop/dataChart"
import OrderHeader from "./DataTableInfoSection"
import { useTheme } from "@/context/ThemeContext"
import SpecialButton from "./CutomButton"
import { useEffect, useState, useRef, useCallback } from "react"
import { getPurchaseOrders } from "@/api/purchaseOrders"

interface DataTableForPoProps {
    showTotal?: boolean;
    showActions?: boolean;
    data?: any[];
}

const columns = [
    { header: "ID", accessor: "id", width: "80px", fixed: true },
    { header: "Vendor ID", accessor: "vendorId", width: "100px", fixed: true },
    { header: "PO ID", accessor: "name", width: "80px" },
    { header: "Vendor Name", accessor: "vendorName", width: "150px" },
    { header: "Total Quantity", accessor: "totalQuantity", width: "120px" },
    { header: "Ship By Date", accessor: "shipByDate", width: "150px" },
];

const transformData = (data: any[]) => {
    if (!Array.isArray(data)) {
        return [];
    }
    return data.map(item => ({
        id: item.id,
        name: item.name,
        vendorId: item.vendor.id,
        vendorName: item.vendor.name,
        totalQuantity: item.totalQuantities.ordered,
        shipByDate: item.datePlanned,
    }));
};

export const DataTableForPo = ({
    showTotal,
    showActions,
    data = [],
}: DataTableForPoProps) => {
    const { theme } = useTheme()
    const [purchaseOrders, setPurchaseOrders] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [transformedData, setTransformedData] = useState<any[]>([])
    const [selectedRows, setSelectedRows] = useState<any[]>([])
    const [page, setPage] = useState(1)
    const [hasMore, setHasMore] = useState(true)
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const containerRef = useRef<HTMLDivElement>(null)
    const ITEMS_PER_PAGE = 10

    const fetchPurchaseOrders = useCallback(async (pageNum: number, isNewSearch: boolean = false) => {
        try {
            setIsLoadingMore(true)
            const response = await getPurchaseOrders({ page: pageNum, limit: ITEMS_PER_PAGE })
            const newData = response?.data || []
            
            if (isNewSearch) {
                setPurchaseOrders(newData)
            } else {
                setPurchaseOrders(prev => [...prev, ...newData])
            }
            
            setHasMore(newData.length === ITEMS_PER_PAGE)
        } catch (error) {
            console.error('Error fetching purchase orders:', error)
        } finally {
            setLoading(false)
            setIsLoadingMore(false)
        }
    }, [])

    useEffect(() => {
        fetchPurchaseOrders(1, true)
    }, [])

    useEffect(() => {
        console.log('purchaseOrders', purchaseOrders)
        console.log('transformedData', transformData(purchaseOrders))
        setTransformedData(transformData(purchaseOrders))
    }, [purchaseOrders])

    const handleScroll = useCallback(() => {
        if (!containerRef.current || loading || isLoadingMore || !hasMore) return

        const { scrollTop, scrollHeight, clientHeight } = containerRef.current
        if (scrollHeight - scrollTop <= clientHeight * 1.5) {
            setPage(prev => prev + 1)
            fetchPurchaseOrders(page + 1)
        }
    }, [loading, isLoadingMore, hasMore, page, fetchPurchaseOrders])

    useEffect(() => {
        const container = containerRef.current
        if (container) {
            container.addEventListener('scroll', handleScroll)
            return () => container.removeEventListener('scroll', handleScroll)
        }
    }, [handleScroll])

    const handleSelectionChange = (selected: any[]) => {
        console.log('Selected POs:', selected.map(row => row.name))
        setSelectedRows(selected)
    }

    const handleImportSelected = () => {
        console.log('Importing selected POs:', selectedRows.map(row => row.name))
        // TODO: Add API call here to update the selected POs
    }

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
                {isLoadingMore && <div style={{ textAlign: 'center', padding: '1rem' }}>Loading more...</div>}
            </div>
            <SpecialButton 
                onClick={handleImportSelected}
                disabled={selectedRows.length === 0}
            />
        </div>
    )
}