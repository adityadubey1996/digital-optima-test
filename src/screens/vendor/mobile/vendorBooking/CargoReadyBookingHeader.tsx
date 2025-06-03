"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { ChevronDown } from "lucide-react"
import useResponsiveSize from "@/hooks/useResponsiveSize"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import inProgress from '@/assets/In Progress.svg'
import StatusDashboard from "@/components/mobile/statusContainerMobile"
import { Calendar } from "@/components/ui/calendar"
import { useTheme } from "@/context/ThemeContext"
import AcceptRejectButton from "./AcceptRejectButton"
import { format } from "date-fns"
import { useShipDate } from "@/context/ShipDateContext"
import { useBookingWindow } from "@/hooks/useBookingWindow"
interface OrderHeaderProps {
    poNumber: string
    buyer?: string
    brand?: string
    productName: string
    color: string
    colors?: string[]
    orderDetails: {
        totalPoQuantity: number
        totalPackedQuantity: number
        netWeight: number
        grossWeight: number
        cartonQuantity: number
        cartonMeasurement: number
    }
    onAction?: () => void
    styles?: {
        backgroundColor?: string
        textColor?: string
        fontSize?: string
        fontWeight?: string
        actionButtonColor?: string
        actionButtonTextColor?: string
    },
    ActionButtonText?: string
    setSelectedDateForParent?: (date: Date) => void
    onApproveClickFromCalender?: () => void
    onRejectClickFromCalender?: () => void
}

export default function OrderHeader({
    poNumber,
    buyer,
    brand,
    productName,
    color,
    colors = [],
    orderDetails,
    onAction,
    styles = {},
    ActionButtonText,
    setSelectedDateForParent,
    onApproveClickFromCalender,
    onRejectClickFromCalender
}: OrderHeaderProps) {
    const { theme } = useTheme()
    const [selectedColor, setSelectedColor] = useState(color)
    const fontSize = useResponsiveSize(14, 16)
    const [singleDate, setSingleDate] = useState<Date | undefined>()
    const { selectedDate } = useShipDate()
    const { bookingWindow, getAvailableDates, getBlockedDates } = useBookingWindow()

    // Calculate available and blocked dates based on ship-by-date
    const { availableDates, blockedDates } = useMemo(() => {
        if (!selectedDate) return { availableDates: [], blockedDates: [] };

        const shipByDate = new Date(selectedDate);
        return {
            availableDates: getAvailableDates(shipByDate),
            blockedDates: getBlockedDates(shipByDate)
        };
    }, [selectedDate, getAvailableDates, getBlockedDates]);

    useEffect(() => {
        if (singleDate) {
            setSelectedDateForParent?.(singleDate)
        }
    }, [singleDate])
    const {
        backgroundColor = "#E8EEFF",
        textColor = "#1E1E1E",
        fontSize: customFontSize = `${fontSize}px`,
        fontWeight = "400",
        actionButtonColor = "#FFE5E5",
        actionButtonTextColor = "#1E1E1E",
    } = styles

    return (
        <div
            style={{
                backgroundColor,
                color: textColor,
                fontSize: customFontSize,
                fontWeight,
                padding: "6px",
                borderRadius: "8px",
                position: "relative",
                display: 'flex',
                flexDirection: 'column',

                justifyContent: 'center',
                alignItems: 'center',
                width: '100%',
            }}
        >

            {/* Right Section */}
            <div
                style={{


                    width: '100%',
                    paddingBottom: '1.5rem'

                }}
            >
                <StatusDashboard cards={[
                    {
                        value: 12,
                        status: "success",
                        title: "Booked",
                        subtitle: "CFS Shipment",
                        width: "170px",
                    },
                    {
                        value: 14,
                        status: "warning",
                        title: "Pending",
                        subtitle: "CFS Shipment",
                        width: "170px",
                    },
                    {
                        value: 4,
                        status: "error",
                        title: "Urgent",
                        subtitle: "CFS Shipment",
                        additionalInfo: "20 PO's at risk Need Action",
                        widthError: "362px",
                    },
                ]} />
            </div >
            {/* Left Section */}
            <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px", minWidth: '200px', width: '70%', flexWrap: 'wrap', justifyContent: 'center ' }}>
                    <div className="flex items-center gap-2" style={{ justifyContent: 'center' }}>
                        <div className="w-4 h-4 bg-green-300 rounded" style={{ background: theme.colors.calendarAvailable }} />
                        <span className="text-sm" style={{ fontSize: `${useResponsiveSize(0.85, 1.15)}rem`, fontWeight: 500, color: theme.colors.calendarText }}>Days Available to Book</span>
                    </div>



                    <div className="p-0" style={{}}>

                        <Calendar
                            mode="single"
                            selected={singleDate}
                            onSelect={(val: any) => {
                                if (val instanceof Date) {
                                    setSingleDate(val)
                                }
                            }}
                            blockedDates={blockedDates}
                            // Mark a couple of days in the next 1-2 weeks as "available"
                            availableDates={availableDates}
                        />



                    </div>

                    {/* Show the selected date (or range) below the calendar */}
                    <div className="mt-1 text-center">

                        <>
                            <p className="text-lg text-green-800 font-bold mb-1" style={{ fontSize: `${useResponsiveSize(0.75, 1.05)}rem`, fontWeight: 600 }}>

                                {singleDate ? format(singleDate, "dd MMM yy") : "None"}
                            </p>
                            <p className="text-sm" style={{ fontSize: `${useResponsiveSize(0.75, 1.15)}rem`, fontWeight: 600 }}>Your Selected Cargo Ready Date</p>
                        </>


                    </div>
                    {onApproveClickFromCalender && onRejectClickFromCalender && (
                    <div className="flex justify-center" style={{ width: '100%' }}>
                        <AcceptRejectButton onApproveClick={onApproveClickFromCalender} onRejectClick={onRejectClickFromCalender} />
                    </div>
                 )}
                </div>
            </div>


        </div >
    )
}




