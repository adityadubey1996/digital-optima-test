import DashboardLayout from "@/components/mobile/layout"
import StatusDashboard from '@/components/mobile/statusDashboardMobile'
// import PoBookingCard from '@/components/mobile/PoBookingCardMobile'
import StatusCardContainer from '@/components/mobile/statusContainerMobile'
import DocumentHeader from "@/components/mobile/sectionHeaderMobile"
import UrgentTask from "@assets/urgentTask.svg";
import Document from "@assets/document.svg";
import { useTheme } from "@/context/ThemeContext"
import NotificationCard from "@/components/mobile/NotificationCardMobile"
import Slider from "@/components/ui/slider"
import { DocumentList } from "@/components/ui/documentList"
import ProgressChart from "@/components/ui/progressChart"
import DataChart from "@/components/desktop/dataChart"
import { Button } from "@/components/ui/button"
import IconButton from "@/components/ui/IconButton"
import { QuantityTable } from "@/components/mobile/quantityTableMobile"
import ShipDateGauge from "@/components/mobile/shipDaysGauage"
import { useNavigate } from "react-router-dom"
import DocumentListPro from "@/components/ui/documentListNew"
import VendorOptions from '@/components/mobile/VendorOptionsMobile'
import PoBookingCard from './PoBookingCard'
import AcceptRejectButton from '../vendorHome/AcceptRejectButton'

import Vector from "@/assets/Vector.svg"
import Hazard from "@/assets/fluent_approvals-app-24-filled.svg"
import checkbox from "@/assets/ic_twotone-pending-actions.svg"

import NotificationTable from "../vendorHome/NotificationTable"
import PurchaseOrderTableExample from '../vendorHome/ChangeRequestPendingApproval'
import Building from '@/assets/NotificationIcon2.svg'
import Bill from '@/assets/bill.svg'
import { usePurchaseOrders } from '@/hooks/usePurchaseOrders'
import { format } from 'date-fns';
import { useAuth } from '@/context/AuthContext';
import { ShipDateProvider, useShipDate } from '@/context/ShipDateContext';
import { subDays } from 'date-fns';
import { useEffect, useCallback, useMemo, useState } from 'react';
import FullPageSpinner from '@/components/ui/FullPageSpinner'
import ActivePurchaseOrders from "./ActivePurchaseOrders";
import UrgentBookingTable from "./UrgentBookingTable";
import PendingBookingTable from "./PendingBookingTable";
import { PurchaseOrderTimeline } from '@/api/purchaseOrders';
import { usePackingList } from '@/hooks/usePackingList';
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
    const navigate = useNavigate()
    const [timeLineData, setTimelineData] = useState(null)
    const [EnableView, setEnableView] = useState(false)
    const [statusCards, setStatusCards] = useState([]);
    const { userId, isLoading: isAuthLoading } = useAuth()

    const { formatShipByDate, updateShipByDate } = useShipDate()
    const initialFilters = useMemo(() => ({
        vendorId: userId || undefined,
        limit: 20
    }), [userId]);
    
    const { selectedDate,setSelectedDate } = useShipDate()

    const { 
        data: purchaseOrders,
        loading, 
        error,
        refresh
    } = usePurchaseOrders({
        section: 'active_purchase_orders',
        initialFilters
    });

    const { isLoadingPoByStatus, getPurchaseOrdersByStatus } = usePackingList("");
    const [pendingApprovalPOs, setPendingApprovalPOs] = useState([]);

    useEffect(() => {
        //  if (timeLineData) return;
        PurchaseOrderTimeline({
            "givenDate": selectedDate
        }).then(response => {
            setTimelineData(response?.data);
            // getStatusCardValues();
        });

        if (!isAuthLoading && userId) {
            refresh();
            getPurchaseOrdersByStatus(userId, "pending_approval")
                .then(data => {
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
            let formattedDate = "4 Mar 2025"; // Default value
            try {
                if (item.ship_by_date) {
                    // Try date-fns first
                    try {
                        formattedDate = format(new Date(item.ship_by_date), 'dd MMM yy');
                    } catch (dateFnsError) {
                        // If date-fns fails, try moment
                        formattedDate = moment(item.ship_by_date).format('DD MMM YY');
                    }
                }
            } catch (error) {
                console.error('Date formatting error:', error);
                formattedDate = "4 Mar 2025"; // Keep default value on error
            }

            return {
                id: item.id,
                poNumber: "2846395275",
                brand: item.brand || "Brand",
                shipByDate: formattedDate,
                changeRequest: item.description || "Quantity Pending Approval",
                status: POSTATUS[item.po_status as keyof typeof POSTATUS] || 'Pending',
                action: "Send Reminder",
            };
        });
    }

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
                    width: "170px",
                },
                {
                    value: pending,
                    status: "warning" as StatusType,
                    title: "Pending",
                    subtitle: "",
                    width: "170px",
                },
                {
                    value: urgent,
                    status: "error" as StatusType,
                    title: "Urgent",
                    subtitle: "",
                    additionalInfo: `${urgent} PO's at risk Need Action`,
                    widthError: "362px",
                },
            ];
            setStatusCards(cards);
            setEnableView(true);
            console.log("timeLineDatatimeLineData", timeLineData[1], EnableView, statusCards)

        }
    }, [timeLineData, EnableView]);

  




    // Update status card values based on purchase orders
    const getStatusCardValues = () => {
        const goodToGo = purchaseOrders?.filter(po => po.status === 'good_to_go').length;
        const pending = purchaseOrders?.filter(po => po.status === 'pending').length;
        const urgent = purchaseOrders?.filter(po => po.status === 'urgent').length;

        return [
            {
                value: goodToGo,
                status: "success" as StatusType,
                title: "Good To-go",
                subtitle: "",
                width: "170px",
            },
            {
                value: pending,
                status: "warning" as StatusType,
                title: "Pending",
                subtitle: "",
                width: "170px",
            },
            {
                value: urgent,
                status: "error" as StatusType,
                title: "Urgent",
                subtitle: "",
                additionalInfo: `${urgent} PO's at risk Need Action`,
                widthError: "362px",
            },
        ];
    };

    return (
        <DashboardLayout subtitle="Active Purchase Orders" title="Vendor">
            {isAuthLoading ? (
                <FullPageSpinner message="Loading authentication..." />
            ) : !userId ? (
                <div className="p-4 text-center text-red-500">Authentication required</div>
            ) : (
                <>
                    {/* Today's Status Section Placeholder */}
                    <section className="mb-1 p-4" style={{ paddingBottom: '0px' }}>
                        <StatusDashboard />
                    </section>

                    <section className="mb-1 p-4">
                        <VendorOptions defaultSelectedIndex={0} />

                    </section>

                    {/* Metrics Section Placeholder */}
                    <section className="mb-1 p-4">
                        {/* <PoBookingCard /> */}
                         {(EnableView) ? <PoBookingCard data={timeLineData} /> : null}

                    </section>

                    {/* Tasks Section Placeholder */}
                    <section className="mb-1 p-4" style={{ paddingBottom: '0.5rem', paddingTop: "0.5rem" }}>
                    {(EnableView) ?  <StatusCardContainer cards={statusCards} /> : null}
                    </section>



                    {/*Documetn overview section */}
                    <section className="mb-0">
                        <div className="w-full max-w-7xl mx-auto p-4">
                            <DocumentHeader
                                Icon={<img src={Document} alt="Ship illustration" className="w-10 h-10 object-contain" />}
                                title="Active Purchase Order for Ship-By-Date: "
                                date={formatShipByDate(selectedDate, 'dd MMM yy')}
                                subtitle="Approve POs Ship-By-Date, Mode and Quantity"
                                showSeeMore={false}
                                onSeeMoreClick={() => console.log('See More clicked')}
                            />
                            {/* <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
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
                            </div> */}
                            <ActivePurchaseOrders />
                        </div>
                    </section>
                    <section className="mb-2">
                        <div className="w-full max-w-7xl mx-auto "  >
                            <div className=" p-4">
                                <DocumentHeader
                                    Icon={<img src={Vector} alt="Ship illustration" className="w-10 h-10 object-contain" />}
                                    title="Ship-By-Date Urgent Booking"
                                    subtitle="POs which should have cargo booked immediately"
                                    showSeeMore={false}
                                    onSeeMoreClick={() => console.log('See More clicked')}
                                    headerTextStyle={{ color: theme.colors.redHeaderText }}
                                    colorTheme={theme.colors.redHeaderText}
                                />
                            </div>
                                {/* <DataChart height="400px" actionFlag={"ship_by_date_booking"} /> */}
                                <UrgentBookingTable timelineData={timeLineData}/>

                        </div>


                    </section>

                    <section className="mb-2">
                        <div className="w-full max-w-7xl mx-auto "  >
                            <div className=" p-4">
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
                            </div>
                            <div style={{ background: theme.colors.secondary, borderRadius: '25px', paddingTop: "1.5rem", marginTop: '1rem' }}>
                                {/* <DataChart height="400px" actionFlag={"ship_by_date_booking"} /> */}
                                <PendingBookingTable timelineData={timeLineData}/>
                            </div>

                        </div>


                    </section>

                    <section className="mb-12">
                        <div className="w-full max-w-7xl mx-auto "  >
                            <div className=" p-4">
                                <DocumentHeader
                                    Icon={<img src={Hazard} alt="Ship illustration" className="w-10 h-10 object-contain" />}
                                    title="PO Change Requests Pending Approval"
                                    subtitle="Send reminders to the stakeholders for pending actions"
                                    showSeeMore={false}
                                    onSeeMoreClick={() => console.log('See More clicked')}
                                    headerTextStyle={{ color: theme.colors.yellowHeaderText }}
                                    colorTheme={theme.colors.yellowHeaderText}
                                />
                            </div>
                            <div style={{ background: theme.colors.secondary, borderRadius: '25px', paddingTop: "1.5rem", marginTop: '1rem' }}>
                                <PurchaseOrderTableExample data={pendingApprovalPOs} isLoading={isLoadingPoByStatus} />


                            </div>

                        </div>

                    </section>
                    <section className="mb-2"  >
                        <div className="w-full max-w-7xl mx-auto" style={{ borderRadius: '30px', position: 'relative', background: theme.colors.dataTableBackground }}>
                            <div className=" p-4">
                                <DocumentHeader

                                    Icon={<img
                                        src={Building}
                                        alt="Ship illustration"
                                        className="w-20 h-20 object-contain" />}
                                    title="Updates"
                                    // subtitle="Ship mode as approved"
                                    showSeeMore={false}
                                    onSeeMoreClick={() => console.log('See More clicked')}
                                />
                            </div>
                            <div style={{ paddingTop: "0.5rem", marginTop: '0rem' }}>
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
                        </div>
                    </section>



                </>
            )}
        </DashboardLayout>
    )
}

