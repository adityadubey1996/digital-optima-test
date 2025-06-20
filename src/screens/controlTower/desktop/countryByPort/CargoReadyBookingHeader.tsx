"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { ChevronDown } from "lucide-react"
import useResponsiveSize from "@/hooks/useResponsiveSize"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import inProgress from '@/assets/In Progress.svg'
import StatusDashboard from "@/components/desktop/statusCardContainer"
import { Calendar } from "@/components/ui/calendar"
import { useTheme } from "@/context/ThemeContext"
import { format } from "date-fns"
import { useBookingWindow } from "@/hooks/useBookingWindow"
import { useShipDate } from "@/context/ShipDateContext"

// Add CSS animation for loading spinner
const spinAnimation = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

type StatusType = "error" | "success" | "warning";

type POStatusType = 'pending_approval' | 'rejected' | 'approved';
interface OrderHeaderProps {
    poNumber: string
    calendarDate: Date
    setCalendarDate: (date: Date) => void
    timelineDataForCalenderSelected: any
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
}

export default function OrderHeader({
    calendarDate,
    setCalendarDate,
    timelineDataForCalenderSelected,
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
}: OrderHeaderProps) {
    const { theme } = useTheme()
    const { selectedDate, setSelectedDate } = useShipDate()
    const [selectedColor, setSelectedColor] = useState(color)
    const [statusCards, setStatusCards] = useState([]);
    const [EnableView, setEnableView] = useState(false)
    const fontSize = useResponsiveSize(14, 16)
    const availableDates: Date[] = []
    const blockedDates: Date[] = [] 
    // const { bookingWindow, getAvailableDates, getBlockedDates } = useBookingWindow()

    //  // Calculate available and blocked dates based on ship-by-date
    //  const { availableDates, blockedDates } = useMemo(() => {
    //     if (!selectedDate) return { availableDates: [], blockedDates: [] };

    //     const shipByDate = new Date(selectedDate);
    //     return {
    //         availableDates: getAvailableDates(shipByDate),
    //         blockedDates: getBlockedDates(shipByDate)
    //     };
    // }, [selectedDate, getAvailableDates, getBlockedDates]);
    

    const {
        backgroundColor = "#E8EEFF",
        textColor = "#1E1E1E",
        fontSize: customFontSize = `${fontSize}px`,
        fontWeight = "400",
        actionButtonColor = "#FFE5E5",
        actionButtonTextColor = "#1E1E1E",
    } = styles

    useEffect(() => {
        if (timelineDataForCalenderSelected) {
            console.log("timelineDataForCalenderSelected", timelineDataForCalenderSelected)
            let Data: any = timelineDataForCalenderSelected;
            const older = Data.find((d: any) => d?._id === 'olderThan16Days');
            const recent = Data.find((d: any) => d?._id === 'withinLast16Days');

            const goodToGo =
                (older?.otherCount || 0) + (recent?.otherCount || 0);

            const pending =
                recent?.group1Count || 0;

            const urgent =
                older?.group1Count || 0;

            const cards: any = [
                {
                    value: goodToGo,
                    status: "success" as StatusType,
                    title: "Good To-go",
                    subtitle: "CFS Deliveries",
                    width: "300px",
                },
                {
                    value: pending,
                    status: "warning" as StatusType,
                    title: "Pending",
                    subtitle: "CFS Booking",
                    width: "300px",
                },
                {
                    value: urgent,
                    status: "error" as StatusType,
                    title: "Urgent",
                    subtitle: "CFS Booking",
                    additionalInfo: `${urgent} PO's at risk Need Action`,
                    widthError: "520px",
                },
            ];
            setStatusCards(cards);
            setEnableView(true);
            console.log("timeLineDatatimeLineData", timelineDataForCalenderSelected[1], EnableView, statusCards)

        }
    }, [timelineDataForCalenderSelected])

    return (
        <>
            <style>{spinAnimation}</style>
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
                    flexDirection: 'row',

                    justifyContent: 'center',
                    alignItems: 'center',
                    width: '100%',
                }}
            >

                <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "16px", minWidth: '200px', width: '70%', flexWrap: 'wrap', justifyContent: 'center ' }}>
                        <div className="flex items-center gap-2" style={{ justifyContent: 'center' }}>
                            <div className="w-4 h-4 bg-green-300 rounded" style={{ background: theme.colors.calendarAvailable }} />
                            <span className="text-sm" style={{ fontSize: `${useResponsiveSize(0.85, 1.15)}rem`, fontWeight: 500, color: theme.colors.calendarText }}>Days Available to Book</span>
                        </div>



                        <div className="p-0" style={{}}>

                            <Calendar
                                mode="single"
                                selected={calendarDate}
                                onSelect={(val: any) => {
                                    if (val instanceof Date) {
                                        setCalendarDate(val)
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

                                    {calendarDate ? format(calendarDate, "dd MMM yy") : "None"}
                                </p>
                                <p className="text-sm" style={{ fontSize: `${useResponsiveSize(0.75, 1.15)}rem`, fontWeight: 600 }}>Your Selected Cargo Ready Date</p>
                            </>


                        </div>


                    </div>
                </div>
                {/* Right Section */}
                <div
                    style={{
                        width: '100%',
                        paddingBottom: '1.5rem',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        minHeight: '200px'
                    }}
                >
                    {calendarDate ? (
                        EnableView ? (
                            <StatusDashboard cards={statusCards} />
                        ) : (
                            <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '12px',
                                padding: '24px',
                                borderRadius: '12px',
                                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                                border: '1px solid rgba(0, 0, 0, 0.1)',
                                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
                            }}>
                                <div style={{
                                    width: '32px',
                                    height: '32px',
                                    border: '3px solid #e5e7eb',
                                    borderTop: '3px solid #3b82f6',
                                    borderRadius: '50%',
                                    animation: 'spin 1s linear infinite'
                                }} />
                                <span style={{
                                    fontSize: '16px',
                                    fontWeight: '500',
                                    color: '#6b7280',
                                    textAlign: 'center'
                                }}>
                                    Loading dashboard data...
                                </span>
                            </div>
                        )
                    ) : (
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            minHeight: '200px'
                        }}>
                            <span style={{
                                fontSize: '18px',
                                fontWeight: '500',
                                color: '#6b7280',
                                textAlign: 'center'
                            }}>
                                Select a date
                            </span>
                        </div>
                    )}
                </div>
                {/* Left Section */}



            </div >
        </>
    )
}




