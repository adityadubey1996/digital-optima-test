"use client"

import * as React from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import CargoDateCalendar from "@/components/ui/cargoDateCalendar"
import { Calendar } from "@/components/ui/calendar"
import type { CargoDateModalProps } from "@/components/ui/calenderProps"
import type { DateRange } from "react-day-picker"
import { useTheme } from "@/context/ThemeContext"
import { addDays } from "date-fns"
import useResponsiveSize from "@/hooks/useResponsiveSize"
import AcceptRejectButton from "../ui/AcceptRejectButton"
import { format } from 'date-fns'
import { useShipDate } from "@/context/ShipDateContext"

export function CargoDateModal({
    isOpen,
    onClose,
    onConfirm,
    onReject,
    poNumber,
    mode,
    availableDates,
    blockedDates,
}: CargoDateModalProps & { onReject?: () => void }) {
    const { theme } = useTheme()
    const { selectedDate } = useShipDate()

    // Single-date or range selection state
    const [selected, setSelected] = React.useState<Date | DateRange | undefined>(
        mode === "single" ? undefined : { from: undefined, to: undefined }
    )

    
    // For a single date:
    const [singleDate, setSingleDate] = React.useState<Date | undefined>()

    // For range:
    const [rangeValue, setRangeValue] = React.useState<{ from?: Date; to?: Date }>({})

    const handleConfirm = () => {
        onConfirm(singleDate)
        onClose()
    }

    const handleClose = () => {
        onReject?.()
        onClose()
    }


    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            {/* Force full-screen coverage and remove default rounding */}
            <DialogContent
                className="sm:max-w-full"
                style={{
                    backgroundColor: "#E2E2FC", // Lavender-like background
                    borderRadius: 0,
                    zIndex: 9999999999999999999
                }}
            >
                <div className="flex flex-col h-full">
                    {/* Main content: center the PO info, legend, and calendar */}
                    <div className="flex-1 flex flex-col items-center justify-center px-4">
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <h1 className="text-2xl font-bold mb-4">PO: {poNumber}</h1>
                            <h2 className="text-lg font-medium mb-4" style={{ fontSize: `${useResponsiveSize(1.3, 1.7)}rem`, fontWeight: 500, color: theme.colors.calenderHeader }}>
                                Select Cargo ready date for this PO
                            </h2>
                        </div>

                        {/* Legend for "Days Available to Book" */}
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-4 h-4 bg-green-300 rounded" style={{ background: theme.colors.calendarAvailable }} />
                            <span className="text-sm" style={{ fontSize: `${useResponsiveSize(0.85, 1.15)}rem`, fontWeight: 500, color: theme.colors.calendarText }}>Days Available to Book</span>
                        </div>

                        <div className="p-4" style={{}}>
                            <Calendar
                                mode="single"
                                selected={singleDate}
                                onSelect={(val: any) => {
                                    if (val instanceof Date) {
                                        setSingleDate(val)
                                    }
                                }}
                                blockedDates={blockedDates}
                                availableDates={availableDates}
                                selectedDate={selectedDate}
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
                    </div>

                    {/* Footer with Confirm/Cancel */}
                    <div className="flex gap-4 p-4 justify-center">
                        <AcceptRejectButton
                            onApproveClick={handleConfirm}
                            onRejectClick={handleClose}
                        />
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
