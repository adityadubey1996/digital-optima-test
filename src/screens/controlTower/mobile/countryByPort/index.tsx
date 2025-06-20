import DashboardLayout from "@/components/mobile/layout"
import StatusDashboard from '@/components/mobile/statusDashboardMobile'
import DocumentHeader from "@/components/mobile/sectionHeaderMobile"
import StatusCardContainer from '@/components/mobile/statusContainerMobile'
import PoBookingCard from '@/components/mobile/PoBookingCardNew'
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
import checkbox from "@/assets/ic_twotone-pending-actions.svg"
import Vector from "@/assets/Vector.svg"
import Hazard from "@/assets/fluent_approvals-app-24-filled.svg"
import OrderHeader from "./CargoReadyBookingHeader"
import ExampleScrollableTable, { POData } from '@/components/desktop/DataChartForShipper'

import PurchaseOrderTableExample from '../../../vendor/mobile/vendorHome/ChangeRequestPendingApproval'
import { useEffect, useState } from "react"
import { useShipDate } from "@/context/ShipDateContext"
import { useAuth } from "@/context/AuthContext"
import PendingBookingTable from "./PendingBookingTable"
import UrgentBookingTable from "./UrgentBookingTable"

type StatusType = "error" | "success" | "warning";

type POStatusType = 'pending_approval' | 'rejected' | 'approved';


export default function Home() {
    const { theme } = useTheme()
    const navigate = useNavigate()
    const [statusCards, setStatusCards] = useState([]);
    const [EnableView, setEnableView] = useState(false)
    const [timelineDataForCalenderSelected, setTimelineDataForCalenderSelected] = useState<any>(null)
    const [calendarDate, setCalendarDate] = useState<any>(null)
    const { formatShipByDate, updateShipByDate, refreshTimelineData, timeLineData, selectedDate, setIsoDate, fetchTimelineData } = useShipDate()
    const { userId, isLoading: isAuthLoading } = useAuth();
    const orderDetails = {
        totalPoQuantity: 1545,
        totalPackedQuantity: 1545,
        netWeight: 1545,
        grossWeight: 1545,
        cartonQuantity: 20,
        cartonMeasurement: 20,
    }

    useEffect(() => {
        setEnableView(false)
        //  if (timeLineData) return;
      refreshTimelineData();

      
    }, [isAuthLoading, userId, selectedDate]);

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

    useEffect(() => {
        refreshTimelineData();
  
        
      }, [isAuthLoading, userId, selectedDate]);

    useEffect(() => {

        if (calendarDate) {
            
            const isoDate = setIsoDate(calendarDate);
            fetchTimelineData(isoDate).then((data) => {
                setTimelineDataForCalenderSelected(data);
            });
        }
    }, [calendarDate]);

    const [tableData, setTableData] = useState<POData[]>([
            {
                ssccLabel: "SSCC-001",
                poNumber: "2846395275",
                brand: "Brand",
                shipByDate: "4 Mar 2025",
                mode: "Sea",
                pod: "AU-MEL",
                totalQuantity: 5678,
                documents: { commInvoice: true, marksNumbers: true, bookingConfirm: false },
            },
            {
                ssccLabel: "SSCC-002",
                poNumber: "2846395275",
                brand: "Brand",
                shipByDate: "4 Mar 2025",
                mode: "Sea",
                pod: "SG-SIN",
                totalQuantity: 5678,
                documents: { commInvoice: true, marksNumbers: false, bookingConfirm: true },
            },
            {
                ssccLabel: "SSCC-002",
                poNumber: "2846395275",
                brand: "Brand",
                shipByDate: "4 Mar 2025",
                mode: "Sea",
                pod: "SG-SIN",
                totalQuantity: 5678,
                documents: { commInvoice: true, marksNumbers: false, bookingConfirm: true },
            },
            {
                ssccLabel: "SSCC-002",
                poNumber: "2846395275",
                brand: "Brand",
                shipByDate: "4 Mar 2025",
                mode: "Sea",
                pod: "SG-SIN",
                totalQuantity: 5678,
                documents: { commInvoice: true, marksNumbers: false, bookingConfirm: true },
            },
            {
                ssccLabel: "SSCC-002",
                poNumber: "2846395275",
                brand: "Brand",
                shipByDate: "4 Mar 2025",
                mode: "Sea",
                pod: "SG-SIN",
                totalQuantity: 5678,
                documents: { commInvoice: true, marksNumbers: false, bookingConfirm: true },
            },
            {
                ssccLabel: "SSCC-002",
                poNumber: "2846395275",
                brand: "Brand",
                shipByDate: "4 Mar 2025",
                mode: "Sea",
                pod: "SG-SIN",
                totalQuantity: 5678,
                documents: { commInvoice: true, marksNumbers: false, bookingConfirm: true },
            },
            // ... more rows ...
        ])


    return (
        <DashboardLayout subtitle="Command Center Overview" title="Command Center">
            {/* Today's Status Section Placeholder */}
            <section className="mb-1 p-4" style={{ paddingBottom: '0px' }}>
                <StatusDashboard showAddPoButton={false} />
            </section>

            {/* Metrics Section Placeholder */}
            <section className="mb-1 p-4" style={{ paddingBottom: '1rem' }}>
                {(EnableView) ? <PoBookingCard data={timeLineData} /> : null}       

            </section>

            {/* Tasks Section Placeholder */}
            <section className="mb-2 p-4">

            {(EnableView) ?<StatusCardContainer cards={statusCards} /> : null}
            </section>

            <section className="mb-2">

                <span style={{
                    display: 'flex',

                    justifyContent: 'flex-start',
                    margin: '2rem 0rem 1rem 0.5rem',
                    fontSize: '1.5rem',
                    fontWeight: '700',
                }}>Status by Ship-by-date</span>
            </section>

            <section className="mb-2">
                <div className="w-full max-w-7xl mx-auto "  >
                    <div className=" p-4">
                        <DocumentHeader
                            Icon={<img src={Vector} alt="Ship illustration" className="w-10 h-10 object-contain" />}
                            title="Cargo Ready Date  URGENT Booking"
                            subtitle="Action these POs to avoid any delay to the shipment"
                            showSeeMore={false}
                            onSeeMoreClick={() => console.log('See More clicked')}
                            headerTextStyle={{ color: theme.colors.redHeaderText }}
                            colorTheme={theme.colors.redHeaderText}
                        />
                    </div>
                    <div style={{ background: theme.colors.secondary, borderRadius: '25px', paddingTop: "1.5rem", marginTop: '1rem' }}>
                        <UrgentBookingTable timelineData={timeLineData} onRefresh={refreshTimelineData}/>

                    </div>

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
                        {/* <DataChart height="400px" actionFlag={"send_reminder_with_shipping_information"} showDownloadButton /> */}
                        <PendingBookingTable timelineData={timeLineData} onRefresh={refreshTimelineData}/>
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
                        {/* <PurchaseOrderTableExample /> */}


                    </div>

                </div>

            </section>
            <section className="mb-12">
                <div style={{ background: theme.colors.secondary, borderRadius: '35px' }}>
                    <OrderHeader
                        calendarDate={calendarDate}
                        setCalendarDate={setCalendarDate}
                        timelineDataForCalenderSelected={timelineDataForCalenderSelected}
                        poNumber="2846395275"
                        buyer="Sample Buyer"
                        brand="Sample Brand"
                        productName="Men's Long Sleeve Shirt 100% Cotton"
                        color="Navy"

                        colors={["Navy", "Black", "White", "Red"]}
                        orderDetails={orderDetails}
                        onAction={() => console.log("Action clicked")}
                        ActionButtonText={`Action Required, Approve Ship-By-Date`}
                        styles={{
                            backgroundColor: theme.colors.secondary,
                            textColor: "#1E1E1E",
                            fontSize: "16px",
                            fontWeight: "400",
                            actionButtonColor: "#FFE5E5",
                            actionButtonTextColor: "#1E1E1E",
                        }}
                    />

                </div>
            </section>
            <section className="mb-2">
                <div className="w-full max-w-7xl mx-auto"  >
                    <div className="p-4">
                        <DocumentHeader
                            Icon={<img src={Document} alt="Ship illustration" className="w-10 h-10 object-contain" />}
                            title="PO Change Requests Pending Documents"
                            subtitle="Send reminders to the stakeholders for pending actions"
                            showSeeMore={false}
                            onSeeMoreClick={() => console.log('See More clicked')}
                            headerTextStyle={{ color: theme.colors.yellowHeaderText }}
                            colorTheme={theme.colors.yellowHeaderText}
                        />
                    </div>
                    <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                        <ExampleScrollableTable showDocumentsSubcolumns={true} showDocuments={false} tableData={tableData} setTableData={setTableData} refreshData={() => "void"} selectable={false}

                        />


                    </div>

                </div>

            </section>

            <section className="mb-2">
                <div className="w-full max-w-7xl mx-auto"  >
                    <div className="p-4">
                        <DocumentHeader
                            Icon={<img src={Document} alt="Ship illustration" className="w-10 h-10 object-contain" />}
                            title="POs booked for cargo ready date:"
                            date="24 Feb 25"
                            subtitle="Select Purchase Order to Print or Amend SSCC Labels"
                            showSeeMore={false}
                            onSeeMoreClick={() => console.log('See More clicked')}
                            headerTextStyle={{ color: theme.colors.yellowHeaderText }}
                            colorTheme={theme.colors.yellowHeaderText}
                        />
                    </div>
                    <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                        <ExampleScrollableTable showDocuments={true} showDocumentsSubcolumns={true} tableData={tableData} setTableData={setTableData} refreshData={() => "void"} selectable={false}

                        />


                    </div>

                </div>

            </section>

            <section className="mb-2">
                <div className="w-full max-w-7xl mx-auto"  >
                    <div className="p-4">
                        <DocumentHeader
                            Icon={<img src={Document} alt="Ship illustration" className="w-10 h-10 object-contain" />}
                            title="POs booked for cargo ready date:"
                            date="26 Feb 25"
                            subtitle="Select Purchase Order to Print or Amend SSCC Labels"
                            showSeeMore={false}
                            onSeeMoreClick={() => console.log('See More clicked')}
                            headerTextStyle={{ color: theme.colors.yellowHeaderText }}
                            colorTheme={theme.colors.yellowHeaderText}
                        />
                    </div>
                    <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                        <ExampleScrollableTable showDocuments={true} showDocumentsSubcolumns={true} tableData={tableData} setTableData={setTableData} refreshData={() => "void"} selectable={false}

                        />


                    </div>

                </div>

            </section>



        </DashboardLayout>
    )
}

