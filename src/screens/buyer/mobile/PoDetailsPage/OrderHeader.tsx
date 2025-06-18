interface OrderHeaderProps {
    poNumber?: string | number | null,
    shipByDate?: string | number | null,
    shipper?: string | number | null,
    buyer?: string | number | null,
    brand?: string | number | null,
    styles?: {
        backgroundColor?: string
        textColor?: string
        fontSize?: string
        fontWeight?: string
        actionButtonColor?: string
        actionButtonTextColor?: string
    },
}

export default function OrderHeader({ poNumber = '-', shipByDate = '-', buyer = '-', brand = '-', shipper = '-'}: OrderHeaderProps) {

    return (

        <div className="p-6" style={{paddingTop: 0, paddingBottom: 0}}>
            <div
                style={{
                    backgroundColor: "#D0D7FF",
                    color: "#1E1E1E",
                    fontSize: `${16}px`,
                    padding: "12px",
                    borderRadius: "8px",
                    position: "relative",
                    // display: 'flex',
                    // justifyContent: 'center'
                }}
            >
                {/* Left Section */}
                <div style={{ display: "flex", flexDirection: "row", gap: "16px", flexWrap: 'wrap', justifyContent: 'space-between' }}>

                    <div style={{ display: "flex", flexDirection: "row", gap: "8px", fontWeight: 700, }}>
                        <p>PO : {poNumber}</p>
                    </div>
                    <div style={{ display: "flex", flexDirection: "row", gap: "8px", }}>
                        <p>Ship-by-Date: <span style={{fontWeight: 700,}}>{shipByDate}</span></p>
                    </div>

                </div>
                <div style={{ display: "flex", flexDirection: "row", gap: "16px", flexWrap: 'wrap', justifyContent: 'space-between', fontSize: `${12}px`, }}>

                    <div style={{ display: "flex", flexDirection: "row", gap: "8px" }}>
                        <p>Shipper : {shipper}</p>
                    </div>
                    <div style={{ display: "flex", flexDirection: "row", gap: "8px", }}>
                        <p>Buyer: {buyer}</p>
                    </div>
                    <div style={{ display: "flex", flexDirection: "row", gap: "8px", }}>
                        <p>Brand: {brand}</p>
                    </div>

                </div>
            </div>


        </div>
    )
}