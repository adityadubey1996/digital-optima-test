import { useState, useEffect, useCallback } from 'react'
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

type StatusType = "error" | "success" | "warning";

export default function Home() {
    const { theme } = useTheme()
    const navigate = useNavigate();
    const [timeLineData, setTimelineData] = useState(null)
    const { selectedDate, setSelectedDate } = useShipDate()
    const [EnableView, setEnableView] = useState(false)
    const [statusCards, setStatusCards] = useState([]);

    const { userId, isLoading: isAuthLoading } = useAuth()
    const {
        purchaseOrders,
        loading,
        error,
        totalCount,
        filters,
        fetchPurchaseOrders,
        updateFilters
    } = usePurchaseOrders();

    useEffect(() => {
        if (timeLineData) {
            // console.log(timeLineData)
            let Data: any = timeLineData;
            let filterRange: any = Data.filter((data: any) => { return data?._id == 'olderThan16Days' });
            let filterRange2: any = Data.filter((data: any) => { return data?._id == 'withinLast16Days' });
            

            const goodToGo = (filterRange.length) ? filterRange[0]['otherCount'] : 0;
            const pending = (filterRange2.length) ? filterRange2[0]['group1Count'] : 0;
            const urgent = (filterRange.length) ? filterRange[0]['group1Count'] : 0;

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
    }, [timeLineData,EnableView]);

    useEffect(() => {
        //  if (timeLineData) return;
        PurchaseOrderTimeline({
            "givenDate": selectedDate
        }).then(response => {

            setTimelineData(response?.data);
            // getStatusCardValues();

        });



        if (!isAuthLoading && userId) {
            const newFilters = {
                status: 'active',
                limit: 20,
                page: 1,
                vendorId: userId,
                startDate: format(subDays(new Date(), 21), 'yyyy-MM-dd'),
                endDate: format(new Date(), 'yyyy-MM-dd'),
                search: ""
            };
            fetchPurchaseOrders(newFilters);
        }
    }, [isAuthLoading, userId, selectedDate]);

    // Handle filter changes
    const handleFilterChange = useCallback((newFilters: Partial<typeof filters>) => {
        if (!userId) return; // Don't update if no userId
        fetchPurchaseOrders({ ...filters, ...newFilters });
    }, [userId, filters, fetchPurchaseOrders]);

    // Handle date range changes
    const handleDateRangeChange = (range: [Date | undefined, Date | undefined]) => {
        const [start, end] = range;
        handleFilterChange({
            startDate: start ? format(start, 'yyyy-MM-dd') : undefined,
            endDate: end ? format(end, 'yyyy-MM-dd') : undefined
        });
    };

    // Handle search
    const handleSearch = (searchTerm: string) => {
        handleFilterChange({ search: searchTerm });
    };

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
                      {(EnableView) ?  <PoBookingCard data={timeLineData} /> : null}
                    </section>

                    {/* Tasks Section Placeholder */}
                    {<section className="mb-0">
                        <StatusCardContainer cards={statusCards} />
                    </section>}

                    <section className="mb-0">
                        <div className="w-full max-w-7xl mx-auto p-4">
                            <DocumentHeader
                                Icon={<img src={Document} alt="Ship illustration" className="w-10 h-10 object-contain" />}
                                title="Active Purchase Order for Ship-By-Date: "
                                date={filters.startDate ? format(new Date(filters.startDate), 'dd MMM yy') : 'All'}
                                dateColor='black'
                                subtitle="Approve POs Ship-By-Date, Mode and Quantity"
                                showSeeMore={false}
                                onSeeMoreClick={() => console.log('See More clicked')}
                            />
                            <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                                {loading ? (
                                    <FullPageSpinner message="Loading purchase orders..." />
                                ) : error ? (
                                    <div className="p-4 text-center text-red-500">Error loading purchase orders: {error.message}</div>
                                ) : (
                                    <>
                                        <DataChart
                                            height="1200px"
                                            actionFlag={'active_purchase_order'}
                                            data={purchaseOrders}
                                        />
                                        <AcceptRejectButton />
                                    </>
                                )}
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
                                <DataChart height="400px" actionFlag={"ship_by_date_booking"} />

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
                                headerTextStyle={{ color: theme.colors.yellowHeaderText }}
                                subTitleTextStyle={{}}
                                colorTheme={theme.colors.yellowHeaderText}
                            />
                            <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                                <DataChart height="400px" actionFlag={"ship_by_date_booking"} />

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
                                headerTextStyle={{ color: theme.colors.yellowHeaderText }}
                                colorTheme={theme.colors.yellowHeaderText}
                            />
                            <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                                <PurchaseOrderTableExample />


                            </div>

                        </div>

                    </section>
                    <section className="mb-2"  >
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

