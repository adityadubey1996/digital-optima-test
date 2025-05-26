import { useState, useEffect, useMemo } from 'react'
import DashboardLayout from "@/components/desktop/Layout"
import StatusDashboard from '@/components/desktop/StatusDashboard'
import PoBookingCard from './PoBookingCard'
import StatusCardContainer from '@/components/desktop/statusCardContainer'
import DocumentHeader from "@/components/desktop/sectionHeader"
import Document from "@assets/document.svg";
import { useTheme } from "@/context/ThemeContext"
import { DocumentList } from "@/components/ui/documentList"
import { useNavigate } from "react-router-dom"
import DocumentListPro from '@/components/ui/documentListNew'
import VendorOptions from '../../../../components/desktop/vendorOptions'
import Vector from "@/assets/Vector.svg"
import Hazard from "@/assets/fluent_approvals-app-24-filled.svg"
import checkbox from "@/assets/ic_twotone-pending-actions.svg"
import { addDays, format } from 'date-fns';
import useResponsiveSize from '@/hooks/useResponsiveSize'
import NotificationTable from "./NotificationTable"
import NotificationIcon from '@/assets/NotificationIcon2.svg'
import { usePurchaseOrders } from '@/hooks/usePurchaseOrders'
import { PurchaseOrderTimeline } from '@/api/purchaseOrders';
import { useAuth } from '@/context/AuthContext';
import FullPageSpinner from '@/components/ui/FullPageSpinner'
import ChangeRequestsTable from './ChangeRequestsTable'
import UrgentBookingTable from './UrgentBookingTable'
import PendingBookingTable from './PendingBookingTable'
import ActivePurchaseOrders from './ActivePurchaseOrders'
import { useShipDate } from '@/context/ShipDateContext'
import PurchaseOrderTableExample from './ChangeRequestPendingApproval'
import { ShipDateProvider } from '@/context/ShipDateContext';

type StatusType = "error" | "success" | "warning";

export default function Home() {
    console.log('[Home] Component rendering');
    
    const { theme } = useTheme()
    const navigate = useNavigate();
    const [timeLineData, setTimelineData] = useState(null)
    const { selectedDate, setSelectedDate } = useShipDate()
    const [EnableView, setEnableView] = useState(false)
    const [statusCards, setStatusCards] = useState([]);

    const { userId, isLoading: isAuthLoading } = useAuth()
    const { formatShipByDate, updateShipByDate } = useShipDate()

    // Memoize the initialFilters object
    const initialFilters = useMemo(() => {
        console.log('[Home] Creating initialFilters with userId:', userId);
        return {
            vendorId: userId || undefined,
            limit: 20
        };
    }, [userId]);

    const { 
        data: purchaseOrders,
        loading, 
        error,
        refresh
    } = usePurchaseOrders({
        section: 'active_purchase_orders',
        initialFilters
    });

    console.log('[Home] Purchase Orders state:', { purchaseOrders, loading, error });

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
            console.log('[Home] Triggering refresh');
            refresh();
        }
    }, [isAuthLoading, userId, selectedDate]);

 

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

    console.log('[Home] Rendering with auth state:', { isAuthLoading, userId });

    if (isAuthLoading) {
        console.log('[Home] Showing auth loading spinner');
        return <FullPageSpinner message="Loading authentication..." />;
    }

    if (!userId) {
        console.log('[Home] No userId found, showing auth required message');
        return <div className="p-4 text-center text-red-500">Authentication required</div>;
    }

    return (
        <DashboardLayout headerName={'Active Purchase Orders'}>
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
            <section className="mb-0">
                <StatusCardContainer cards={statusCards} />
            </section>

            {/* Active Purchase Orders Section */}
            <section className="mb-0">
                <div className="w-full max-w-7xl mx-auto p-4">
                    <DocumentHeader
                        Icon={<img src={Document} alt="Ship illustration" className="w-10 h-10 object-contain" />}
                        title="Active Purchase Order for Ship-By-Date: "
                        date={formatShipByDate(selectedDate, 'dd MMM yy')}
                        dateColor='black'
                        subtitle="Approve POs Ship-By-Date, Mode and Quantity"
                        showSeeMore={false}
                        onSeeMoreClick={() => console.log('See More clicked')}
                    />
                    <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                        <ActivePurchaseOrders />
                    </div>
                </div>
            </section>

            {/* Urgent Booking Section */}
            <section className="mb-2">
                <div className="w-full max-w-7xl mx-auto p-4">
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
                        <UrgentBookingTable />
                    </div>
                </div>
            </section>

            {/* Pending Booking Section */}
            <section className="mb-2">
                <div className="w-full max-w-7xl mx-auto p-4">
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
                        <PendingBookingTable />
                    </div>
                </div>
            </section>

            {/* Change Requests Section */}
            <section className="mb-2">
                <div className="w-full max-w-7xl mx-auto p-4">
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

            {/* Updates Section */}
            <section className="mb-2">
                <div className="w-full max-w-7xl mx-auto p-4" style={{ borderRadius: '30px', position: 'relative', background: theme.colors.dataTableBackground }}>
                    <DocumentHeader
                        Icon={<img
                            src={NotificationIcon}
                            alt="Ship illustration"
                            className="w-20 h-20 object-contain" />}
                        title="Updates"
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
        </DashboardLayout>
    );
}

