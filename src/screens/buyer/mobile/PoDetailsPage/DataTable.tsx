import DataChart from "@/components/desktop/dataChart"
import OrderHeader from "./OrderHeader"
import { useTheme } from "@/context/ThemeContext"
import { AcceptRejectButton } from './AcceptRejectButton'


export const DataTableForPo = ({ height, totalData, handleChange, showDetailedPackingList = false, data, columns, selectable, showActions, showTotals }: any) => {
    const { theme } = useTheme()



    return (
        <div style={{ background: theme.colors.dataTableBackground }}>
            <OrderHeader
                totalPoQuantity={totalData?.quantity || '-'}
                totalPackedQuantity={totalData?.packed_quantity || '-'}
            />
            <DataChart height={height} totalData={totalData} handleChange={handleChange} showTotals={showTotals} showActions={showActions} selectable={selectable} data={data} columns={columns}/>
            <AcceptRejectButton />
        </div>
    )
}