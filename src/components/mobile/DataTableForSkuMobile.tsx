import DataChart from "@/components/desktop/dataChart"
import ShippingDetailsHeader from "./DetailPackingListSkuMobile"
import OrderHeader from "@/components/mobile/DataTableInfoSectionDetailPackingListMobile"
import { useTheme } from "@/context/ThemeContext"


export const DataTableForPoMobile = ({ height, totalData, handleChange, showDetailedPackingList = false, data, columns, selectable, showActions, showTotals, name, poNumber }: any) => {
    const { theme } = useTheme()

    const { packed_quantity, material_quantity } = totalData

    const orderDetails = {
        totalPoQuantity: 1545,
        totalPackedQuantity: 1545,
        netWeight: 1545,
        grossWeight: 1545,
        cartonQuantity: 20,
        cartonMeasurement: 20,
    }



    return (
        <div style={{ background: theme.colors.secondary, borderRadius: '35px' }}>
            {showDetailedPackingList ? <ShippingDetailsHeader
                buyer={data.length && data[0].buyer ? data[0].buyer : '-'}
                brand={data.length && data[0].brand ? data[0].brand : '-'}

                packedQuantity={packed_quantity}
                cartonQuantity={material_quantity}



                styles={{
                    backgroundColor: theme.colors.dataTableBackground,
                    textColor: "#1E1E1E",

                }} /> :
                <OrderHeader
                    poNumber={poNumber || "-"}
                    buyer={data.length && data[0].buyer ? data[0].buyer : '-'}
                    brand={data.length && data[0].brand ? data[0].brand : '-'}
                    productName={name || '-'}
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
            }
            <DataChart height={height} totalData={totalData} handleChange={handleChange} showTotals={showTotals} showActions={showActions} selectable={selectable} data={data} columns={columns}/>
        </div>
    )
}