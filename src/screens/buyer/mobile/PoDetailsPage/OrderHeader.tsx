interface OrderHeaderProps {
    totalPoQuantity: string | number | null,
    totalPackedQuantity: string | number | null,
    styles?: {
        backgroundColor?: string
        textColor?: string
        fontSize?: string
        fontWeight?: string
        actionButtonColor?: string
        actionButtonTextColor?: string
    },
}

export default function OrderHeader({ totalPackedQuantity, totalPoQuantity}: OrderHeaderProps) {

    return (

        <div>
            <div
                style={{
                    backgroundColor: "#D0D7FF",
                    color: "#1E1E1E",
                    fontSize: `${16}px`,
                    fontWeight: 700,
                    padding: "12px",
                    borderRadius: "8px",
                    position: "relative",
                    display: 'flex',
                    justifyContent: 'center'
                }}
            >
                {/* Left Section */}
                <div style={{ display: "flex", flexDirection: "row", gap: "16px", flexWrap: 'wrap', justifyContent: 'space-between' }}>

                    <div style={{ display: "flex", flexDirection: "row", gap: "8px", }}>
                        <p>PO Quantity : {totalPackedQuantity}</p>
                    </div>
                    <div style={{ display: "flex", flexDirection: "row", gap: "8px", }}>
                        <p>Vendor Quantity: {totalPoQuantity}</p>
                    </div>

                </div>
            </div>


        </div>
    )
}