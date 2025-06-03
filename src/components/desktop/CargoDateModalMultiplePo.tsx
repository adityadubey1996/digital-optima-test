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
import DataChartDesktop from "./dataChart"
import { useIsMobile } from "@/hooks/useMobile"
import { format } from 'date-fns'
import { getPurchaseOrderColumns } from '@/utils/purchaseOrderTableUtils'
import { transformPurchaseOrderData } from '@/utils/purchaseOrderTableUtils'

export function CargoDateModalMultipalPO({
    isOpen,
    onClose,
    onConfirm,
    onReject,
    poNumber,
    mode,
    availableDates,
    blockedDates,
    selectedRows = [],
}: CargoDateModalProps & { selectedRows?: any[], onReject?: () => void }) {
    const { theme } = useTheme()

    // Single-date or range selection state
    const [selected, setSelected] = React.useState<Date | DateRange | undefined>(
        mode === "single" ? undefined : { from: undefined, to: undefined }
    )

   

    // For a single date:
    const [singleDate, setSingleDate] = React.useState<Date | undefined>()

    // For range:
    const [rangeValue, setRangeValue] = React.useState<{ from?: Date; to?: Date }>({})
    const isMobile = useIsMobile()

    // Get columns and transform data
    const columns = React.useMemo(() => getPurchaseOrderColumns(), [])
    const transformedData = React.useMemo(() => transformPurchaseOrderData(selectedRows), [selectedRows])
    const handleConfirm = () => {
        onConfirm(singleDate)
        onClose()
    }

    const handleClose = () => {
        onReject?.()
        onClose()
    }

    return isMobile ? <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent
            className="sm:max-w-full w-[90%] h-[90%] overflow-auto"
            style={{
                backgroundColor: "#E2E2FC",
                borderRadius: 0,
                zIndex: 9999999999999999999,
                padding: '0rem'
            }}
        >
            <div className="flex flex-col h-full" style={isMobile ? { width: '100%', display: 'flex', alignItems: 'center' } : {}}>
                <div style={{ width: '80vw' }}>
                    <div className="flex-1 flex flex-col items-center justify-center ">
                        <div className="px-4" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <h1 className="text-2xl font-bold mb-4 mt-4">PO: {poNumber}</h1>
                            <h2 className="text-lg font-medium mb-4" style={{ fontSize: `${useResponsiveSize(1, 1.7)}rem`, fontWeight: 500, color: theme.colors.calenderHeader }}>
                                Select Cargo ready date for this PO
                            </h2>
                        </div>

                        <div className="flex items-center gap-2 mb-4 px-4">
                            <div className="w-4 h-4 bg-green-300 rounded" style={{ background: theme.colors.calendarAvailable }} />
                            <span className="text-sm" style={{ fontSize: `${useResponsiveSize(0.75, 1.15)}rem`, fontWeight: 500, color: theme.colors.calendarText }}>Days Available to Book</span>
                        </div>

                        <div className="p-4">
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
                            />
                        </div>

                        <div className="mt-1 text-center px-4">
                            <>
                                <p className="text-lg text-green-800 font-bold mb-1" style={{ fontSize: `${useResponsiveSize(0.75, 1.05)}rem`, fontWeight: 600 }}>
                                    {singleDate ? format(singleDate, "dd MMM yy") : "None"}
                                </p>
                                <p className="text-sm" style={{ fontSize: `${useResponsiveSize(0.75, 1.15)}rem`, fontWeight: 600 }}>Your Selected Cargo Ready Date</p>
                            </>
                        </div>
                    </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', width: '90vw', paddingTop: '2rem' }}>
                    <DataChartDesktop 
                        height="400px" 
                        actionFlag={"active_purchase_order"}
                        customStyle={{ boxShadow: theme.baseShadows.cardWithSpread, padding: '0rem' }} 
                        customContainerStyle={isMobile ? { width: '100%', padding: '1rem' } : { width: '80%' }}
                        columns={columns}
                        data={transformedData}
                        showActions={false}
                        showTotals={false}
                    />
                </div>

                <div className="flex gap-4 p-4 justify-center" style={{ width: '100%' }}>
                    <AcceptRejectButton
                        onApproveClick={handleConfirm}
                        onRejectClick={handleClose}
                    />
                </div>
            </div>
        </DialogContent>
    </Dialog> : <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent
            className="sm:max-w-full w-[90%] h-[90%] overflow-auto"
            style={{
                backgroundColor: "#E2E2FC",
                borderRadius: 0,
                zIndex: 9999999999999999999,
            }}
        >
            <div className="flex flex-col h-full" style={isMobile ? { width: '80vw' } : {}}>
                <div className="flex-1 flex flex-col items-center justify-center ">
                    <div className="px-4" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <h1 className="text-2xl font-bold mb-4">PO: {poNumber}</h1>
                        <h2 className="text-lg font-medium mb-4" style={{ fontSize: `${useResponsiveSize(1.3, 1.7)}rem`, fontWeight: 500, color: theme.colors.calenderHeader }}>
                            Select Cargo ready date for this PO
                        </h2>
                    </div>

                    <div className="flex items-center gap-2 mb-4 px-4">
                        <div className="w-4 h-4 bg-green-300 rounded" style={{ background: theme.colors.calendarAvailable }} />
                        <span className="text-sm" style={{ fontSize: `${useResponsiveSize(0.85, 1.15)}rem`, fontWeight: 500, color: theme.colors.calendarText }}>Days Available to Book</span>
                    </div>

                    <div className="p-4">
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
                        />
                    </div>

                    <div className="mt-1 text-center px-4">
                        <>
                            <p className="text-lg text-green-800 font-bold" style={{ fontSize: `${useResponsiveSize(0.85, 1.05)}rem`, fontWeight: 600 }}>
                                {singleDate ? format(singleDate, "dd MMM yy") : "None"}
                            </p>
                            <p className="text-sm" style={{ fontSize: `${useResponsiveSize(0.85, 1.15)}rem`, fontWeight: 600 }}>Your Selected Cargo Ready Date</p>
                        </>
                    </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <DataChartDesktop 
                        height="200px" 
                        actionFlag={"active_purchase_order"} 
                        customStyle={{ boxShadow: theme.baseShadows.cardWithSpread }} 
                        customContainerStyle={isMobile ? { width: '100%' } : { width: '80%' }}
                        columns={columns}
                        data={transformedData}
                        showActions={false}
                        showTotals={false}
                    />
                </div>

                <div className="flex gap-4 p-4 justify-center">
                    <AcceptRejectButton
                        onApproveClick={handleConfirm}
                        onRejectClick={handleClose}
                    />
                </div>
            </div>
        </DialogContent>
    </Dialog>
}
