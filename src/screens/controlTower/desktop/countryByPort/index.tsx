import DashboardLayout from "@/components/desktop/Layout"
import StatusDashboard from '@/components/desktop/StatusDashboard'
import PoBookingCard from '@/components/desktop/PoBookingCardNew'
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
import VendorHeader from "./vendorDetials"
import Vector from "@/assets/Vector.svg"
import Hazard from "@/assets/fluent_approvals-app-24-filled.svg"
import checkbox from "@/assets/ic_twotone-pending-actions.svg"
import PurchaseOrderTableExample from './ChangeRequestPendingApproval'
import OrderHeader from "./CargoReadyBookingHeader"
import ExampleScrollableTable, { POData } from '@/components/desktop/DataChartForShipper'
import UrgentBookingTable from "./UrgentBookingTable"
import PendingBookingTable from "./PendingBookingTable"
import { useShipDate } from "@/context/ShipDateContext"
import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"

type StatusType = "error" | "success" | "warning";

type POStatusType = 'pending_approval' | 'rejected' | 'approved';


export default function Home() {
    const { theme } = useTheme()
    const navigate = useNavigate()
    const [statusCards, setStatusCards] = useState([]);
    const [EnableView, setEnableView] = useState(false)
    const [timelineDataForCalenderSelected, setTimelineDataForCalenderSelected] = useState<any>(null)
    const [calendarDate, setCalendarDate] = useState<any>(null)
    const orderDetails = {  
        totalPoQuantity: 1545,
        totalPackedQuantity: 1545,
        netWeight: 1545,
        grossWeight: 1545,
        cartonQuantity: 20,
        cartonMeasurement: 20,
    }
    const { formatShipByDate, updateShipByDate,refreshTimelineData , timeLineData,  selectedDate, setIsoDate, fetchTimelineData} = useShipDate()
    const { userId, isLoading: isAuthLoading } = useAuth();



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
                    widthError: "500px",
                },
            ];
            setStatusCards(cards);
            setEnableView(true);
            console.log("timeLineDatatimeLineData", timeLineData[1], EnableView, statusCards)

        }
    }, [timeLineData, EnableView]);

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
        <DashboardLayout headerName={'Country by Port of Loading Status'}>

            {/* Today's Status Section Placeholder */}
            <section className="mb-2">
                <StatusDashboard showAddPoButton={false} showShipByDate={true} loggedInAstext="Command Center" />
            </section>
            <section className="mb-2 w-full max-w-7xl mx-auto p-0" style={{ paddingBottom: '0px' }}>
                <VendorHeader
                    vendor="Vendor Name"
                    brand="Rubi"
                    shipByDate="4 Mar 25"
                    cargoReadyDate="26 Feb 25"
                    portOfLoading="CN-SHA"
                    destination="AU-MEL"
                    fontSize={{
                        label: theme.fonts.web.venderDetialsPage.infoHeader.size,    // 14px
                        value: theme.fonts.web.venderDetialsPage.infoDescription.size,    // 18px
                        title: theme.fonts.web.venderDetialsPage.label.size,         // 16px
                        titleValeu: theme.fonts.web.venderDetialsPage.value.size,
                    }}
                    fontWeight={{
                        label: theme.fonts.web.venderDetialsPage.infoHeader.weight,
                        value: theme.fonts.web.venderDetialsPage.infoDescription.weight,
                        title: theme.fonts.web.venderDetialsPage.label.weight,
                        titleValeu: theme.fonts.web.venderDetialsPage.value.weight,
                    }}
                    showVendroBrandDetail={false}
                />
            </section>



            <section className="mb-2">
                  {(EnableView) ? <PoBookingCard data={timeLineData} /> : null}




            </section>
            <section className="mb-2">
            {(EnableView) ?  <StatusCardContainer cards={statusCards} /> : null}




            </section>
            <section className="mb-2 p-4" style={{ fontSize: "1.7rem", fontWeight: '700', paddingBottom: '0px', paddingTop: '0px' }}>Status by Ship-by-Date</section>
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
                        <UrgentBookingTable timelineData={timeLineData} onRefresh={refreshTimelineData}/>
                        {/* <DataChart height="400px" actionFlag="send_reminder_with_shipping_information" /> */}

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
                        <PendingBookingTable timelineData={timeLineData} onRefresh={refreshTimelineData}/>
                        {/* <DataChart height="400px" actionFlag="send_reminder_with_shipping_information" /> */}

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
            <section>
                <span style={{ fontSize: "1.7rem", fontWeight: '700' }}>Status by Cargo Ready Dates</span>
            </section>
            <section>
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
            </section>
            <section className="mb-2">
                <div className="w-full max-w-7xl mx-auto"  >
                    <div className="p-4">
                        <DocumentHeader
                            Icon={<img src={UrgentTask} alt="Ship illustration" style={{ height: '6rem', width: '6rem' }} className="w-13 h-13 object-contain" />}
                            title="Cargo Ready Date URGENT Booking"
                            subtitle="Actions these POs to avoid delay to the shipment"
                            showSeeMore={false}
                            onSeeMoreClick={() => console.log('See More clicked')}
                            headerTextStyle={{ color: theme.colors.redHeaderText }}
                            colorTheme={theme.colors.redHeaderText}
                        />
                    </div>
                    <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                        <ExampleScrollableTable showDocumentsSubcolumns={true} showDocuments={false} actionFlag="send_reminder_with_shipping_information" tableData={tableData} setTableData={setTableData} refreshData={() => "void"} selectable={false}

                        />


                    </div>

                </div>

            </section>

            <section className="mb-2">
                <div className="w-full max-w-7xl mx-auto"  >
                    <div className="p-4">
                        <DocumentHeader
                            Icon={<img src={UrgentTask} alt="Ship illustration" style={{ height: '6rem', width: '6rem' }} className="w-13 h-13 object-contain" />}
                            title="Cargo Ready Date Pending Booking"

                            subtitle="Actions these POs to avoid delay to the shipment"
                            showSeeMore={false}
                            onSeeMoreClick={() => console.log('See More clicked')}
                            headerTextStyle={{ color: theme.colors.yellowHeaderText }}
                            colorTheme={theme.colors.yellowHeaderText}
                        />
                    </div>
                    <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                        <ExampleScrollableTable showDocuments={true} showDocumentsSubcolumns={true} actionFlag="send_reminder_with_shipping_information" tableData={tableData} setTableData={setTableData} refreshData={() => "void"} selectable={false}

                        />


                    </div>

                </div>

            </section>

            <section className="mb-2">
                <div className="w-full max-w-7xl mx-auto"  >
                    <div className="p-4">
                        <DocumentHeader
                            Icon={<img src={Document} alt="Ship illustration" className="w-10 h-10 object-contain" />}
                            title="Cargo Ready Date Pending Documents"

                            subtitle="Upload Pending documents"
                            showSeeMore={false}
                            onSeeMoreClick={() => console.log('See More clicked')}
                            headerTextStyle={{ color: theme.colors.yellowHeaderText }}
                            colorTheme={theme.colors.yellowHeaderText}
                        />
                    </div>
                    <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                        <ExampleScrollableTable showDocuments={true} showDocumentsSubcolumns={true} actionFlag="send_reminder_with_shipping_information" tableData={tableData} setTableData={setTableData} refreshData={() => "void"} selectable={false}

                        />


                    </div>

                </div>

            </section>


        </DashboardLayout>
    )
}

