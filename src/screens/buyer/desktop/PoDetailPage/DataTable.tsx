import DataChart from "@/components/desktop/dataChart"
import OrderHeader from "../../../../components/desktop/DataTableInfoSection"
import { useTheme } from "@/context/ThemeContext"
import { useAuth } from "@/context/AuthContext"
import { formatDate } from "@/utils/dateUtils"
import { useShipDate } from "@/context/ShipDateContext"


export const DataTableForPo = ({ height, totalData, handleChange, showDetailedPackingList = false, data, columns, selectable, showActions, showTotals }: any) => {
    const { theme } = useTheme()
    const { name } = useAuth()
    const { selectedDate } = useShipDate()

    const orderDetails = {
        totalPoQuantity: totalData?.quantity || '-',
        totalPackedQuantity: totalData?.packed_quantity || '-',
        netWeight: '-',
        grossWeight: '-',
        cartonQuantity: totalData?.material_quantity || '-',
        cartonMeasurement: 20,
    }



    return (
        <div style={{ background: theme.colors.thertiary, borderRadius: '25px' }}>
            <OrderHeader
                poNumber={data && data.length ? data[0]?.odooId : "-"}
                buyer={name || "-"}
                brand={data && data.length && data[0].brand ? data[0].brand : "-"}
                productName={data && data.length && data[0]?.name ? data[0].name : "-"}
                vendor={data && data.length && data[0]?.vendorName ? data[0].vendorName : "-"}
                shipByDate={formatDate(selectedDate) || "-"}
                color="Navy"
                showActionButton={data && data.length && data[0]?.approvalStatus ==='pending_approval'}

                colors={["Navy", "Black", "White", "Red"]}
                orderDetails={orderDetails}
                onAction={() => console.log("Action clicked")}
                styles={{
                    backgroundColor: theme.colors.dataTableBackground,
                    textColor: "#1E1E1E",
                    fontSize: "16px",
                    fontWeight: "400",
                    actionButtonColor: "#FFE5E5",
                    actionButtonTextColor: "#1E1E1E",
                }}
            />
            <DataChart height={height} totalData={totalData} handleChange={handleChange} showTotals={showTotals} showActions={showActions} selectable={selectable} data={data} columns={columns}/>
        </div>
    )
}