import { Button } from "@/components/ui/button"
import { Calendar, Edit2, Plus, CirclePlus, Loader2 } from "lucide-react"
import { useTheme } from "../../context/ThemeContext" // Adjust the import path as needed
import Ship from '@assets/Ship.svg';
import CalendarIcon from '@assets/Calendar.svg';
import useResponsiveSize from "@/hooks/useResponsiveSize";
import { useLocation, useNavigate } from "react-router-dom";
import React, { useEffect, useMemo, useState } from "react";
import { DayPicker } from "react-day-picker";
import { format } from "date-fns";
import moment from 'moment';
import { useShipDate } from "@/context/ShipDateContext";
import { useUser } from "@/context/UserContext";
import { getRoleDisplayText, isPathMatchingRole, ROLES } from "@/constants/roles";
import "react-day-picker/dist/style.css";
import { useAuth } from "@/context/AuthContext";
import { ingestPurchaseOrders, getSyncStatus } from "@/api/purchaseOrders";
import { toast } from "react-hot-toast";
import { Tooltip } from 'react-tooltip';

// import shipIcon from "../assets/ship-icon.png" // Make sure this path is correct

export default function StatusDashboard({ ImportPoButton = false, showAddPoButton = true, showShipByDate = true, loggedInAstext = "Buyer" }: { ImportPoButton?: boolean, showAddPoButton?: boolean, showShipByDate?: boolean, loggedInAstext?: string }) {
    const { theme } = useTheme()
    const navigate = useNavigate()
    const { profile } = useUser()
    const location = useLocation()
    // const SHIP_BY_DATE_CARD_WIDTH = "350px";
    // const DAYS_TO_SHIP_CARD_WIDTH = "500px";
    // const PO_CARD_WIDTH = "160px";
    // const CARD_HEIGHT = "180px";

    // Responsive dimensions (in pixels)
    const SHIP_BY_DATE_CARD_WIDTH = useResponsiveSize(300, 400); // Ship-by-Date card width scales from 350px to 400px
    const DAYS_TO_SHIP_CARD_WIDTH = useResponsiveSize(500, 600);   // Days-to-Ship card width scales from 500px to 600px
    const PO_CARD_WIDTH = useResponsiveSize(160, 120);           // PO card width scales from 160px to 180px
    const CARD_HEIGHT = useResponsiveSize(80, 120);            // Card height scales from 180px to 220px

    const [isEditing, setIsEditing] = useState(false);
    const [remainDate, setRemainDate] = useState(0);
    const [isIngesting, setIsIngesting] = useState(false);
    const [syncStatus, setSyncStatus] = useState<any>(null);
    const [isLoadingSyncStatus, setIsLoadingSyncStatus] = useState(false);
    const { userRole, isAuthenticated, isLoading: authLoading, tenantId } = useAuth()

    const { selectedDate, setSelectedDate } = useShipDate();
console.log('syncStatus from here',syncStatus)
    // Format last sync time for display
    const lastSyncTimeDisplay = syncStatus?.lastSyncAt 
        ? new Date(syncStatus.lastSyncAt).toLocaleString() 
        : null;

console.log(lastSyncTimeDisplay,"lastSyncTimeDisplay fro here")

      // Memoize the role-based UI elements
      const roleBasedUI = useMemo(() => {
        console.log('[Header] Computing role-based UI with role:', userRole);
        return {
            isControlTower: userRole === ROLES.CONTROL_TOWER,
            roleDisplayText: getRoleDisplayText(userRole || ''),
            isPathMatching: isPathMatchingRole(location.pathname, userRole || '')
        };
    }, [userRole, location.pathname]);
    
useEffect(() => {
    if (selectedDate) {
        const isoDate = selectedDate.toISOString();
            const currentDate = moment().startOf('day'); // now

            const diffInDays = moment(isoDate).diff(currentDate, 'days')

            setRemainDate(diffInDays); // Calculate remaining days
    }},[])


    const handleDateSelect = (date: Date | undefined) => {
        if (date) {

            //            const newDate = new Date(date);
            // newDate.setUTCDate(newDate.getUTCDate() + 1); // Add 1 day (in UTC)
            // newDate.setUTCHours(23, 50, 50, 0); // Set time in UTC

            // const _isoDate = newDate.toISOString();
            // console.log(_isoDate,"_isoDate_isoDate");

            const isoDate = date.toISOString();
            // const isoDate = moment.utc(date)
            //     .add(1, 'day')
            //     .set({ hour: 23, minute: 50, second: 50, millisecond: 0 })
            //     .toISOString();

            const currentDate = moment().startOf('day'); // now

            const diffInDays = moment(isoDate).diff(currentDate, 'days')

            setRemainDate(diffInDays); // Calculate remaining days
            setSelectedDate(new Date(isoDate));
            setIsEditing(false);
        }
    };

    const handleIngestPurchaseOrders = async () => {
        if (!tenantId) {
            toast.error('Tenant ID is required for ingestion');
            return;
        }

        setIsIngesting(true);
        try {
            await ingestPurchaseOrders(tenantId);
            toast.success('Purchase orders ingested successfully');
            // Refresh sync status after successful ingestion
            await fetchSyncStatus();
        } catch (error) {
            console.error('Error ingesting purchase orders:', error);
            toast.error('Failed to ingest purchase orders');
        } finally {
            setIsIngesting(false);
        }
    };

    // Fetch sync status
    const fetchSyncStatus = async () => {
        setIsLoadingSyncStatus(true);
        try {
            const status = await getSyncStatus(tenantId || '');
            setSyncStatus(status?.data);
        } catch (error) {
            console.error('Error fetching sync status:', error);
            toast.error('Failed to fetch sync status');
        } finally {
            setIsLoadingSyncStatus(false);
        }
    };

    useEffect(() => {
        fetchSyncStatus();
    }, []);

    return (
        <div className="w-full max-w-7xl mx-auto p-4" style={{ background: 'transparent', justifyContent: 'space-between', paddingBottom: '0px', paddingTop: '0px' }}>
            {/* Header Section */}
            <div className="flex justify-between items-center mb-6">
                <h1
                    style={{
                        color: theme.colors.textPrimary,
                        fontSize: theme.fonts.web.buyerHomePage.statusCard.headerFont.size,
                        fontWeight: theme.fonts.web.buyerHomePage.statusCard.headerFont.weight,
                    }}
                >
                    Today's Status
                </h1>
                <div>

                </div>
                <div>
                    {!roleBasedUI.isPathMatching 
               && (
                <p
                    style={{
                        color: theme.colors.textSecondary,
                        fontSize: theme.fonts.web.buyerHomePage.statusCard.pageHeaderLight.size,
                        fontWeight: theme.fonts.web.buyerHomePage.statusCard.pageHeaderLight.weight,
                    }}
                >

                    {"You are signed in as "}
                    <span style={{ color: theme.colors.textPrimary, fontWeight: theme.fonts.web.buyerHomePage.statusCard.pageHeaderFont.weight, fontSize: theme.fonts.web.buyerHomePage.statusCard.pageHeaderFont.size }}>
                        {getRoleDisplayText(roleBasedUI?.roleDisplayText || '')}
                    </span>
                </p>)}
                <p
                    style={{
                        color: theme.colors.textSecondary,
                        fontSize: theme.fonts.web.buyerHomePage.statusCard.pageHeaderLight.size,
                        fontWeight: theme.fonts.web.buyerHomePage.statusCard.pageHeaderLight.weight,
                    }}
                >
                    {!roleBasedUI.isPathMatching  ? "Now Displaying: " : "You are signed in as "}
                    <span style={{ color: theme.colors.textPrimary, fontWeight: theme.fonts.web.buyerHomePage.statusCard.pageHeaderFont.weight, fontSize: theme.fonts.web.buyerHomePage.statusCard.pageHeaderFont.size }}>
                        {getRoleDisplayText(loggedInAstext)}
                    </span>
                </p>
                </div>
            </div>

            <div className="flex flex-row gap-4" style={{ flexWrap: 'wrap' }}>
                {/* Ship by Date Card */}
                <div
                    style={{
                        backgroundColor: theme.colors.cardBackground,
                        borderRadius: "8px",
                        padding: "1rem",
                        minWidth: SHIP_BY_DATE_CARD_WIDTH,
                        maxWidth: SHIP_BY_DATE_CARD_WIDTH,
                        height: `calc(${CARD_HEIGHT} - 10px)`,
                    }}
                >
                    <div className="flex justify-between items-center h-full relative">
                        <div>
                            <p
                                style={{
                                    color: theme.colors.textPrimary,
                                    fontSize: theme.fonts.web.buyerHomePage.statusCard.shipHeader.size,
                                    fontWeight: theme.fonts.web.buyerHomePage.statusCard.shipHeader.weight,
                                    marginBottom: "8px",
                                }}
                            >
                                For Ship-by-Date:
                            </p>

                            {isEditing ? (
                                <div className="absolute z-999999 bg-white shadow-lg p-2 rounded" style={{ zIndex: 999999 }}    >
                                    <DayPicker
                                        mode="single"
                                        selected={selectedDate ?? undefined}
                                        onSelect={handleDateSelect}
                                        defaultMonth={selectedDate ?? undefined}
                                    />
                                </div>
                            ) : (
                                <p
                                    style={{
                                        color: theme.colors.textPrimary,
                                        fontSize: theme.fonts.web.buyerHomePage.statusCard.dateFont.size,
                                        fontWeight: theme.fonts.web.buyerHomePage.statusCard.dateFont.weight,
                                    }}
                                >
                                    {selectedDate ? format(selectedDate, "d MMM yy") : "-"}
                                </p>
                            )}
                        </div>

                        <Edit2
                            style={{
                                color: theme.colors.textPrimary,
                                height: "20px",
                                width: "20px",
                                cursor: "pointer",
                            }}
                            onClick={() => setIsEditing(!isEditing)}
                        />
                    </div>
                </div>
                {showShipByDate && (

                    <div
                        style={{
                            backgroundColor: "white",
                            border: `1px solid ${theme.colors.secondary}`,
                            borderRadius: "8px",
                            minWidth: DAYS_TO_SHIP_CARD_WIDTH,
                            maxWidth: DAYS_TO_SHIP_CARD_WIDTH,
                            height: CARD_HEIGHT,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "24px 0px 24px 24px",
                        }}
                    >
                        <img
                            src={Ship}
                            alt="Ship illustration"
                            className="object-contain"
                            style={{ height: `${useResponsiveSize(80, 110)}px`, width: `${useResponsiveSize(80, 110)}px` }}
                        />
                        <p
                            style={{
                                color: theme.colors.textSecondary,
                                fontSize: theme.fonts.web.buyerHomePage.statusCard.calendarDescription.size,
                                fontWeight: theme.fonts.web.buyerHomePage.statusCard.calendarDescription.weight,
                                padding: "15px",
                            }}
                        >
                            <span
                                style={{
                                    color: theme.colors.textSecondary,
                                    fontWeight: theme.fonts.web.buyerHomePage.statusCard.calendarDate.weight,
                                    fontSize: theme.fonts.web.buyerHomePage.statusCard.calendarDate.size,
                                }}
                            >
                                {remainDate} days
                            </span>{" "}
                            to Ship-by-Date
                        </p>
                        <div
                            style={{
                                backgroundColor: theme.colors.secondary,
                                height: `calc(${CARD_HEIGHT}- 0px)`,
                                width: `calc(${CARD_HEIGHT}- 10px)`,
                                // padding: "24px",
                                borderRadius: "8px",
                                position: "relative",
                            }}
                        >
                            <img src={CalendarIcon} alt="Calendar Icon" style={{
                                height: `calc(${CARD_HEIGHT}- 15px)`,
                                width: `calc(${CARD_HEIGHT}- 15px)`,
                            }} />
                            <span
                                style={{
                                    position: "absolute",
                                    top: "50%",
                                    left: "50%",
                                    transform: "translate(-50%, -50%)",
                                    color: theme.colors.textPrimary,
                                    fontSize: theme.fonts.web.buyerHomePage.statusCard.calendarFont.size,
                                    fontWeight: theme.fonts.web.buyerHomePage.statusCard.calendarFont.weight,
                                }}
                            >
                                {remainDate}
                            </span>
                        </div>
                    </div>)}

                {/* Calendar and Add PO Card */}
                {showAddPoButton && <div
                    style={{
                        minWidth: PO_CARD_WIDTH,
                        maxWidth: PO_CARD_WIDTH,
                        height: CARD_HEIGHT,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <Button
                     data-tooltip-id="syncTooltip"
                     data-tooltip-content={lastSyncTimeDisplay}
                        className="text-white p-0 rounded-lg flex flex-col items-center justify-center"
                        style={{
                            backgroundColor: theme.colors.primary,
                            width: PO_CARD_WIDTH,
                            height: "100%",
                            borderRadius: theme.borderRadius.borderRadius,
                        }}
                        onClick={() => { 
                            if (!ImportPoButton) {
                                navigate('/buyer/poReconcilation');
                            } else {
                                handleIngestPurchaseOrders();
                            }
                        }}
                        disabled={isIngesting}
                    >
                        {isIngesting ? (
                            <Loader2 
                                className="h-5 w-5 animate-spin" 
                                style={{ height: "25px", width: "25px" }}
                            />
                        ) : (
                            <CirclePlus
                                className="h-5 w-5"
                                style={{ height: "25px", width: "25px" }}
                            />
                        )}
                        <span
                            style={{
                                fontSize: theme.fonts.web.secondaryHeading.size,
                                fontWeight: theme.fonts.web.secondaryHeading.weight,
                            }}
                        >
                            {!ImportPoButton ? `Add PO` : isIngesting ? 'Importing...' : 'Import PO'}
                        </span>
                    </Button>
                    {ImportPoButton && lastSyncTimeDisplay && (   <Tooltip
      id="syncTooltip"
      place="bottom"      // same as before
      variant="dark"      // replaces type="dark"
      float={false}       // solid behavior
      delayShow={200}     // ms
    />)}
                </div>}
            </div>
        </div>
    )
}