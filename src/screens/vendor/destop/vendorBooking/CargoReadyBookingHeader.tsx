"use client"

import { useState, useMemo, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ChevronDown } from "lucide-react"
import useResponsiveSize from "@/hooks/useResponsiveSize"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import inProgress from '@/assets/In Progress.svg'
import StatusDashboard from "@/components/desktop/statusCardContainer"
import { Calendar } from "@/components/ui/calendar"
import { useTheme } from "@/context/ThemeContext"
import AcceptRejectButton from "./AcceptRejectButton"
import { format } from 'date-fns'
import DocumentHeader from "@/components/desktop/sectionHeader"
import { useShipDate } from "@/context/ShipDateContext"
import { useBookingWindow } from "@/hooks/useBookingWindow"
import { ActivePurchaseOrder } from "@/types/purchaseOrder"
import { toast } from "react-hot-toast"
type StatusType = "error" | "success" | "warning";

interface TimelineData {
    _id: string;
    group1Count: number;
    otherCount: number;
    allItems: {
        group: string;
        count: number;
        items: ActivePurchaseOrder[];
    }[];
}

interface OrderHeaderProps {
    color: string
    setSelectedDateForParent?: (date: Date) => void
    
    timelineData: TimelineData[]
    styles?: {
        backgroundColor?: string
        textColor?: string
        fontSize?: string
        fontWeight?: string
        actionButtonColor?: string
        actionButtonTextColor?: string
    },
    ActionButtonText?: string
    onApproveClickFromCalender?: () => void
    onRejectClickFromCalender?: () => void
}

export default function OrderHeader({
  
    color,
   
    styles = {},
    setSelectedDateForParent,
    onApproveClickFromCalender,
    onRejectClickFromCalender
}: OrderHeaderProps) {
    const { theme } = useTheme()
    const [timeLineData, setTimeLineData] = useState<any>(null)
    const { fetchTimelineData, selectedDate, setIsoDate } = useShipDate()
    const [statusCards, setStatusCards] = useState([]);
    const [EnableView, setEnableView] = useState(false)
    const [selectedColor, setSelectedColor] = useState(color)
    const fontSize = useResponsiveSize(14, 16)
    const [singleDate, setSingleDate] = useState<Date | undefined>()
    const [isDateConfirmed, setIsDateConfirmed] = useState(false)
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

    // Reset confirmation when date changes
    useEffect(() => {
        setIsDateConfirmed(false)
    }, [singleDate])

    // Handle approve click
    const handleApproveClick = () => {
        if (!singleDate) {
            toast.error('Please select a date first')
            return
        }
        setIsDateConfirmed(true)
        onApproveClickFromCalender?.()
    }

    // Handle reject click
    const handleRejectClick = () => {
        if (!singleDate) {
            toast.error('Please select a date first')
            return
        }
        setIsDateConfirmed(false)
        onRejectClickFromCalender?.()
    }

    useEffect(() => {
        if (singleDate) {
            setSelectedDateForParent?.(singleDate)
        }
    }, [singleDate])

    useEffect(() => {
        if (timeLineData) {
            let Data: any = timeLineData;
            const older = Data.find((d: any) => d?._id === 'olderThan16Days');
            const recent = Data.find((d: any) => d?._id === 'withinLast16Days');

            const goodToGo =
                (older?.otherCount || 0) + (recent?.otherCount || 0);

            const pending =
                recent?.group1Count || 0;

            const urgent =
                older?.group1Count || 0;

        

           const cards :any =  [
                {
                    value: goodToGo,
                    status: "success" as const,
                    title: "Booked",
                    subtitle: "CFS Deliveries",
                    width: "300px",
                },
                {
                    value: pending,
                    status: "warning" as const,
                    title: "Pending",
                    subtitle: "CFS Booking",
                    width: "300px",
                },
                {
                    value: urgent,
                    status: "error" as const,
                    title: "Urgent",
                    subtitle: "CFS Booking",
                    additionalInfo: '',
                    widthError: "300px",
                },
            ]
            setStatusCards(cards);
            setEnableView(true);
            console.log("timeLineDatatimeLineData", timeLineData[1], EnableView, statusCards)

        }
    }, [timeLineData, EnableView]);

    useEffect(() => {
        if (singleDate) {
            const isoDate = setIsoDate(singleDate);
            fetchTimelineData(isoDate).then((data) => {
                console.log("data from here", data)
                setTimeLineData(data);
            });
        }
    }, [singleDate]);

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
                padding: "24px",
                borderRadius: "8px",
                position: "relative",
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-start',
                width: '100%',
            }}
        >
            {/* Left Section */}
            <div style={{ width: '40%', display: 'flex', justifyContent: 'center' }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px", minWidth: '200px', width: '70%', flexWrap: 'wrap', justifyContent: 'center ' }}>
                    <div className="flex items-center gap-2" style={{ justifyContent: 'center' }}>
                        <div className="w-4 h-4 bg-green-300 rounded" style={{ background: theme.colors.calendarAvailable }} />
                        <span className="text-sm" style={{ fontSize: `${useResponsiveSize(0.85, 1.15)}rem`, fontWeight: 500, color: theme.colors.calendarText }}>Days Available to Book</span>
                    </div>

                    <div className="p-0">
                        <Calendar
                            mode="single"
                            selected={singleDate}
                            onSelect={(val: any) => {
                                if (val instanceof Date) {
                                    setSingleDate(val)
                                }
                            }}
                            selectedDate={selectedDate}
                            blockedDates={blockedDates}
                            availableDates={availableDates}
                        />
                    </div>
                    <>
                    {/* Show the selected date and ship-by-date */}
                    <div className="mt-1 text-center">
                        <>
                            <p className="text-lg text-green-800 font-bold mb-1" style={{ fontSize: `${useResponsiveSize(0.75, 1.05)}rem`, fontWeight: 600 }}>
                                {singleDate ? format(singleDate, "dd MMM yy") : "None"}
                            </p>
                            <p className="text-sm" style={{ fontSize: `${useResponsiveSize(0.75, 1.15)}rem`, fontWeight: 600 }}>
                                {!singleDate ? 'Kindly select Cargo Ready Date' : 
                                 !isDateConfirmed ? 'Kindly confirm the selected date' :
                                 'Date confirmed for bulk operation'}
                            </p>
                         
                        </>
                    </div>
                 {onApproveClickFromCalender && onRejectClickFromCalender && (
                    <div className="flex justify-center" style={{ width: '100%' }}>
                        <AcceptRejectButton 
                            approveText="Confirm"
                            showReject={false}
                            isDisabled={!singleDate || isDateConfirmed}
                            onApproveClick={handleApproveClick} 
                            onRejectClick={handleRejectClick} 
                        />
                    </div>
                 )}
                    </>
                </div>
            </div>

            {/* Right Section */}
            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "22px",
                    alignItems: "flex-start",
                    width: '60%',
                    paddingTop: '25px',
                }}
            >
              {statusCards && statusCards.length > 0 ?  <StatusDashboard 
                cards={statusCards}
              
                 />
                 : singleDate ?  <div style={{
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
            
         : 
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
                    
                </span>
            </div>
        }
            </div>
        </div>
    )
}




