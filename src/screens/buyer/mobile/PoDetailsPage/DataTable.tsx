import DataChart from "@/components/desktop/dataChart"
import OrderHeader from "./OrderHeader"
import { useTheme } from "@/context/ThemeContext"
import { AcceptRejectButton } from './AcceptRejectButton'
import { useAuth } from "@/context/AuthContext"
import { formatDate } from "@/utils/dateUtils"
import { useShipDate } from "@/context/ShipDateContext"


export const DataTableForPo = ({ height, totalData, handleChange, showDetailedPackingList = false, data, columns, selectable, showActions, showTotals, isPendingApprovalPO, onApprove, onReject }: any) => {
    const { theme } = useTheme()
    const { name } = useAuth()
    const { selectedDate } = useShipDate();



    return (
        <div style={{ background: theme.colors.dataTableBackground }}>
            <OrderHeader
                poNumber={data && data.length && data[0]?.odooId ? data[0]?.odooId : "-"}
                shipByDate={formatDate(selectedDate) || "-"}
                shipper={data && data.length && data[0]?.vendorName ? data[0]?.vendorName : "-"}
                buyer={name || "-"}
                brand={data && data.length && data[0]?.brand ? data[0]?.brand : "-"}
            />
            <DataChart height={height} totalData={totalData} handleChange={handleChange} showTotals={showTotals} showActions={showActions} selectable={selectable} data={data} columns={columns}/>
            {isPendingApprovalPO && <AcceptRejectButton onApprove={onApprove} onReject={onReject} approveText="Approve" rejectText="Reject" />}
        </div>
    )
}