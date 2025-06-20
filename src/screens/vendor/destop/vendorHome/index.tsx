import { useState, useEffect, useCallback, useMemo } from 'react'
import DashboardLayout from "@/components/desktop/Layout"
import StatusDashboard from '@/components/desktop/StatusDashboard'
import PoBookingCard from './PoBookingCard'
import StatusCardContainer from '@/components/desktop/statusCardContainer'
import DocumentHeader from "@/components/desktop/sectionHeader"
import UrgentTask from "@assets/urgentTask.svg";
import Document from "@assets/document.svg";
import { useTheme } from "@/context/ThemeContext"
import NotificationCard from "@/components/desktop/NotificationCardDesktop"
import Slider from "@/components/ui/slider"
import { DocumentList } from "@/components/ui/documentList"
import ProgressChart from "@/components/ui/progressChart"
import DataChart from "@/components/desktop/dataChart"
import { useNavigate } from "react-router-dom"
import DocumentListPro from '@/components/ui/documentListNew'
import VendorOptions from '../../../../components/desktop/vendorOptions'
import AcceptRejectButton from "./AcceptRejectButton"
import Vector from "@/assets/Vector.svg"
import Hazard from "@/assets/fluent_approvals-app-24-filled.svg"
import checkbox from "@/assets/ic_twotone-pending-actions.svg"
import { CustomActions } from './CustomActions'
import { addDays, format, subDays } from 'date-fns';
import useResponsiveSize from '@/hooks/useResponsiveSize'
import NotificationTable from "./NotificationTable"
import PurchaseOrderTableExample from './ChangeRequestPendingApproval'
import NotificationIcon from '@/assets/NotificationIcon2.svg'
import { usePurchaseOrders } from '@/hooks/usePurchaseOrders'
import { PurchaseOrderTimeline } from '@/api/purchaseOrders';
import { useAuth } from '@/context/AuthContext';
import FullPageSpinner from '@/components/ui/FullPageSpinner'
import { ShipDateProvider, useShipDate } from '@/context/ShipDateContext';
import ActivePurchaseOrders from './ActivePurchaseOrders'
import UrgentBookingTable from './UrgentBookingTable'
import PendingBookingTable from './PendingBookingTable'
import { usePackingList } from '@/hooks/usePackingList'
import moment from 'moment'

type StatusType = "error" | "success" | "warning";

type POStatusType = 'pending_approval' | 'rejected' | 'approved';

interface POStatusItem {
    id: string;
    po_status: POStatusType;
    brand?: string;
    ship_by_date?: string;
    description?: string;
}

export default function Home() {
    const { theme } = useTheme()
    const navigate = useNavigate();
    const { selectedDate, setSelectedDate } = useShipDate()
    const [EnableView, setEnableView] = useState(false)
    const [statusCards, setStatusCards] = useState([]);
    const { formatShipByDate, updateShipByDate } = useShipDate()
    const { timeLineData,refreshTimelineData } = useShipDate()

    const { userId, isLoading: isAuthLoading } = useAuth();
    const initialFilters = useMemo(() => ({
        vendorId: userId || undefined,
        limit: 20
    }), [userId]);
    const {
        data: purchaseOrders,
        loading,
        error,
        refresh,
        overallData,
        loadingOverallData
    } = usePurchaseOrders({
        section: 'active_purchase_orders',
        initialFilters
    });

    const { isLoadingPoByStatus, getPurchaseOrdersByStatus } = usePackingList("");
    const [pendingApprovalPOs, setPendingApprovalPOs] = useState([]);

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

            const cards: any = [
                {
                    value: goodToGo,
                    status: "success" as StatusType,
                    title: "Good To-go",
                    subtitle: "",
                    width: "300px",
                },
                {
                    value: pending,
                    status: "warning" as StatusType,
                    title: "Pending",
                    subtitle: "",
                    width: "300px",
                },
                {
                    value: urgent,
                    status: "error" as StatusType,
                    title: "Urgent",
                    subtitle: "",
                    additionalInfo: `${urgent} PO's at risk Need Action`,
                    widthError: "520px",
                },
            ];
            setStatusCards(cards);
            setEnableView(true);
            console.log("timeLineDatatimeLineData", timeLineData[1], EnableView, statusCards)

        }
    }, [timeLineData, EnableView]);

    useEffect(() => {
        setEnableView(false)
       refreshTimelineData();

        if (!isAuthLoading && userId) {
            refresh();
            getPurchaseOrdersByStatus(userId, "pending_approval")
                .then(data => {
                    // Assuming the data returned by getPoByStatus is in the format expected by PurchaseOrderTableExample
                    setPendingApprovalPOs(transformPoByStatusData(data));
                })
                .catch(err => {
                    console.error("Failed to fetch pending approval POs:", err);
                });
        }
    }, [isAuthLoading, userId, selectedDate, refresh, getPurchaseOrdersByStatus]);

    const transformPoByStatusData = (data: any) => {
        const POSTATUS: Record<POStatusType, string> = {
            pending_approval: 'Pending',
            rejected: 'Rejected',
            approved: 'Approved'
        }
        return data?.map((item: any) => {
            let formattedDate = "-";
            try {
                if (item.datePlanned) {
                    // Try date-fns first
                    try {
                        formattedDate = format(new Date(item.datePlanned), 'dd MMM yy');
                    } catch (dateFnsError) {
                        // If date-fns fails, try moment
                        formattedDate = moment(item.datePlanned).format('DD MMM YY');
                    }
                }
            } catch (error) {
                console.error('Date formatting error:', error);
                formattedDate = "-";
            }

            return {
                id: item.odooId,
                poNumber: item.odooId || "-",
                brand: item.brand || "-",
                shipByDate: formattedDate,
                changeRequest: item.description || "-",
                status: POSTATUS[item.po_status as keyof typeof POSTATUS] || '-',
                action: "Send Reminder",
            };
        });
    }

    if (isAuthLoading) {
        return <FullPageSpinner message="Loading authentication..." />;
    }

    if (!userId) {
        return <div className="p-4 text-center text-red-500">Authentication required</div>;
    }

    // Handle date range changesAdd commentMore actions


    // Update status card values based on purchase orders
    // const getStatusCardValues = () => {
    //     console.log(timeLineData, "timeLineData")
    //     const goodToGo = (timeLineData) ? timeLineData[1]['otherCount'] : 0;
    //     const pending = purchaseOrders.filter(po => po.status === 'pending').length;
    //     const urgent = (timeLineData) ? timeLineData[1]['group1Count'] : 0;
    //     setEnableView(true)
    //     return [
    //         {
    //             value: goodToGo,
    //             status: "success" as StatusType,
    //             title: "Good To-go1",
    //             subtitle: "",
    //             width: "300px",
    //         },
    //         {
    //             value: pending,
    //             status: "warning" as StatusType,
    //             title: "Pending",
    //             subtitle: "",
    //             width: "300px",
    //         },
    //         {
    //             value: urgent,
    //             status: "error" as StatusType,
    //             title: "Urgent",
    //             subtitle: "",
    //             additionalInfo: `${urgent} PO's at risk Need Action`,
    //             widthError: "520px",
    //         },
    //     ];
    // };




    const [dateRange, setDateRange] = useState<[Date | undefined, Date | undefined]>([undefined, undefined])
    const availableDates = Array.from({ length: 30 }, (_, i) => addDays(new Date(), i));
    // Colored dates for highlighting (for example, special events)
    const coloredDates = [
        { date: new Date(2025, 3, 19), color: "#A5F3BC" }, // green
        { date: new Date(2025, 3, 27), color: "#FCD7B6" }, // orange
    ]

    // Blocked dates: these dates will be disabled and styled (e.g., red)
    const blockedDates = [
        { date: new Date(2025, 3, 22), color: "#F87171" }, // red
        { date: new Date(2025, 3, 25), color: "#FBBF24" }, // yellow
    ]

    return (
        <DashboardLayout headerName={'Active Purchase Orders'}>
            {isAuthLoading ? (
                <FullPageSpinner message="Loading authentication..." />
            ) : !userId ? (
                <div className="p-4 text-center text-red-500">Authentication required</div>
            ) : (
                <>
                    {/* Today's Status Section Placeholder */}
                    <section className="mb-0" style={{ paddingBottom: "0px" }}>
                        <StatusDashboard showAddPoButton={false} loggedInAstext='Vendor' />
                    </section>

                    <section className="mb-8" style={{ paddingBottom: "0px" }}>
                        <div className="w-full max-w-7xl mx-auto p-4" style={{ paddingBottom: '0px' }}>
                            <VendorOptions defaultSelectedIndex={0} />
                        </div>
                    </section>

                    {/* Metrics Section Placeholder */}
                    <section className="mb-0">
                        {(EnableView) ? <PoBookingCard data={timeLineData} /> : null}
                    </section>

                    {/* --- OVERALL DATA SECTION --- */}
                    <section className="mb-8">
                        <div className="w-full max-w-7xl mx-auto p-4">
                            <h2 className="text-xl font-bold mb-2">Logistics Overview</h2>
                            {loadingOverallData ? (
                                <div>Loading overall data...</div>
                            ) : overallData ? (
                                <pre style={{ background: "#f5f5f5", padding: 16, borderRadius: 8 }}>
                                    {JSON.stringify(overallData, null, 2)}
                                </pre>
                            ) : (
                                <div>No overall data available for this date.</div>
                            )}
                        </div>
                    </section>
                    {/* --- END OVERALL DATA SECTION --- */}

                    {/* Tasks Section Placeholder */}
                    {<section className="mb-0">
                        <StatusCardContainer cards={statusCards} />
                    </section>}
                    <section className="mb-0">
                        <div className="w-full max-w-7xl mx-auto p-4">
                            <DocumentHeader
                                Icon={<img src={Document} alt="Ship illustration" className="w-10 h-10 object-contain" />}
                                title="Active Purchase Order for Ship-By-Date: "
                                date={formatShipByDate(selectedDate, 'dd MMM yy')}
                                dateColor='black'
                                subtitle="Approve POs Ship-By-Date, Mode and Quantity"
                                showSeeMore={false}
                                onSeeMoreClick={() => { }}
                            />
                            <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                                <ActivePurchaseOrders />
                            </div>
                        </div>
                    </section>

                    <section className="mb-2">
                        <div className="w-full max-w-7xl mx-auto p-4"  >
                            <DocumentHeader
                                Icon={<img src={Vector} alt="Ship illustration" className="w-10 h-10 object-contain" />}
                                title="Ship-By-Date Urgent Booking"
                                subtitle="POs which should have cargo booked immediately"
                                showSeeMore={false}
                                onSeeMoreClick={() => console.log('See More clicked')}
                                headerTextStyle={{ color: theme.colors.redHeaderText }}
                                colorTheme={theme.colors.redHeaderText}
                            />
                            <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                                {(EnableView) ? <UrgentBookingTable timelineData={timeLineData} onRefresh={refreshTimelineData} /> : null}
                            </div>
                        </div>
                    </section>

                    <section className="mb-2">
                        <div className="w-full max-w-7xl mx-auto p-4"  >
                            <DocumentHeader
                                Icon={<img src={checkbox} alt="Ship illustration" className="w-10 h-10 object-contain" />}
                                title="Ship-By-Date Pending Booking"
                                subtitle="POs to book cargo"
                                showSeeMore={false}
                                onSeeMoreClick={() => console.log('See More clicked')}
                            />
                            <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                                {(EnableView) ? <PendingBookingTable data={null} onRefresh={refreshTimelineData} /> : null}

                            </div>
                        </div>
                    </section>

                    <section className="mb-2">
                        <div className="w-full max-w-7xl mx-auto p-4"  >
                            <DocumentHeader
                                Icon={<img src={Hazard} alt="Ship illustration" className="w-10 h-10 object-contain" />}
                                title="PO Change Requests Pending Approval"
                                subtitle="Send reminders to the stakeholders for pending actions"
                                showSeeMore={false}
                                onSeeMoreClick={() => console.log('See More clicked')}
                            />
                            <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                                <PurchaseOrderTableExample data={pendingApprovalPOs} isLoading={isLoadingPoByStatus} />
                            </div>
                        </div>
                    </section>

                    <section className="mb-2"  >Add commentMore actions
                        <div className="w-full max-w-7xl mx-auto p-4" style={{ borderRadius: '30px', position: 'relative', background: theme.colors.dataTableBackground }}>
                            <DocumentHeader
                                Icon={<img
                                    src={NotificationIcon}
                                    alt="Ship illustration"
                                    className="w-20 h-20 object-contain" />}
                                title="Updates"
                                // subtitle="Ship mode as approved"
                                showSeeMore={false}
                                onSeeMoreClick={() => console.log('See More clicked')}
                            />
                            <NotificationTable
                                data={[
                                    { date: "13.02.2025", notification: "PO Updated to AIR", user: "Buyer" },
                                    { date: "13.02.2025", notification: "Quantity Updated", user: "Buyer" },
                                    { date: "13.02.2025", notification: "Quantity Updated", user: "Buyer" },
                                    { date: "13.02.2025", notification: "Quantity Updated", user: "Buyer" },
                                    { date: "13.02.2025", notification: "Quantity Updated", user: "Buyer" },
                                    { date: "13.02.2025", notification: "Quantity Updated", user: "Buyer" },
                                    { date: "13.02.2025", notification: "Quantity Updated", user: "Buyer" },

                                ]}
                                headerLabels={{
                                    date: "Date",
                                    notification: "Notification",
                                    user: "User",
                                }}
                                styles={{
                                    containerBackground: "white",
                                    rowBackground: "white",
                                    alternateRowBackground: "white",
                                    separatorColor: "#E5E7EB",
                                    fontSize: {
                                        header: "1rem",
                                        cell: "1rem",
                                    },
                                    fontWeight: {
                                        header: "600",
                                        cell: "400",
                                    },
                                    textColor: {
                                        header: "#1E1E1E",
                                        cell: "#1E1E1E",
                                    },
                                    padding: {
                                        container: "0",
                                        header: "1rem 1rem",
                                        cell: "1rem 1rem",
                                    },
                                    borderRadius: "25px",
                                    showSeparators: true,
                                    columnWidths: {
                                        date: "25%",
                                        notification: "50%",
                                        user: "25%",
                                    },
                                }}
                            />
                        </div>
                    </section>
                </>
            )}
        </DashboardLayout>
    )
}

