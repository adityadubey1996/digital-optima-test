import DashboardLayout from "@/components/mobile/layout"
import StatusDashboard from '@/components/mobile/statusDashboardMobile'
import PoBookingCard from '@/components/mobile/PoBookingCardMobile'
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
import ExampleScrollableTable from '@/components/desktop/DataChartForShipper'
import { DataTableForPo } from './CargoReadyDateBooking'
import AcceptRejectButton from "@/components/ui/AcceptRejectButton"
import { UrgentDataTableForPo } from "./UrgentCargoReadyDateBooking"
import { useEffect } from "react"
import { useState } from "react"
import { PurchaseOrderTimeline } from "@/api/purchaseOrders"
import { useAuth } from "@/context/AuthContext"
import { useShipDate } from "@/context/ShipDateContext"
import { PendingDataTableForPo } from "./PendingCargoReadyDateBooking"



export default function Home() {
    const { theme } = useTheme()
    const navigate = useNavigate()
    const { selectedDate } = useShipDate()
    const { userId } = useAuth()
    const [timelineData, setTimelineData] = useState<any>(null)

    useEffect(() => {
        const fetchTimelineData = async () => {
            try {
                const response = await PurchaseOrderTimeline({
                    "givenDate": selectedDate
                });
                setTimelineData(response?.data);
            } catch (error) {
                console.error('Error fetching timeline data:', error);
            }
        };

        if (userId) {
            fetchTimelineData();
        }
    }, [userId, selectedDate]);

    console.log('timelineData', timelineData)

    return (
        <DashboardLayout subtitle="Cargo Ready Date Booking" title="Vendor">
            {/* Today's Status Section Placeholder */}
            <section className="mb-1 p-4" style={{ paddingBottom: '0px' }}>
                <StatusDashboard />
            </section>

            <section className="mb-1 p-4">
                <VendorOptions defaultSelectedIndex={1} />

            </section>

            {/* Metrics Section Placeholder */}
            {/* <section className="mb-1 p-4">
                <PoBookingCard />

            </section> */}

            {/* Tasks Section Placeholder */}
            {/* <section className="mb-1 p-4">

                <StatusCardContainer cards={[
                    {
                        value: 80,
                        status: "success",
                        title: "Good To-go",
                        subtitle: "",
                        width: "170px",
                    },
                    {
                        value: 20,
                        status: "warning",
                        title: "Pending",
                        subtitle: "",
                        width: "170px",
                    },
                    {
                        value: 20,
                        status: "error",
                        title: "Urgent",
                        subtitle: "",
                        additionalInfo: "20 PO's at risk Need Action",
                        widthError: "362px",
                    },
                ]} />
            </section> */}


            <section className="mb-2">
                <div className="w-full max-w-7xl mx-auto "  >
                    <div className="p-4">
                        <DocumentHeader
                            Icon={<img src={UrgentTask} alt="Ship illustration" style={{ height: '6rem', width: '6rem' }} className="w-10 h-10 object-contain" />}
                            title="Cargo Ready Date Booking"
                            subtitle="Book delivery to CFS site"
                            showSeeMore={false}
                            onSeeMoreClick={() => console.log('See More clicked')}

                            subTitleTextStyle={{}}
                            containerStyle={{ borderRadius: '25px' }}
                        />
                    </div>
                    <div style={{ background: theme.colors.secondary, borderRadius: '35px' }}>
                        <DataTableForPo timelineData={timelineData} />
                       
                    </div>

                </div>

            </section>

            <section className="mb-2">
                <div className="w-full max-w-7xl mx-auto"  >
                    <div className="p-4">
                        <DocumentHeader
                            Icon={<img src={UrgentTask} alt="Ship illustration" style={{ height: '6rem', width: '6rem' }} className="w-10 h-10 object-contain" />}
                            title="Cargo Ready Date URGENT Booking"
                            subtitle="Action these POs to avoid any delay to the shipment"
                            showSeeMore={false}
                            onSeeMoreClick={() => console.log('See More clicked')}
                            headerTextStyle={{ color: theme.colors.yellowHeaderText }}
                            subTitleTextStyle={{}}
                            colorTheme={theme.colors.redHeaderText}
                        />
                    </div>
                   <UrgentDataTableForPo timelineData={timelineData} />

                </div>


            </section>

            <section className="mb-2">
                <div className="w-full max-w-7xl mx-auto"  >
                    <div className="p-4">
                        <DocumentHeader
                            Icon={<img src={UrgentTask} alt="Ship illustration" style={{ height: '6rem', width: '6rem' }} className="w-10 h-10 object-contain" />}
                            title="Cargo Ready Date Pending Booking"
                            subtitle="Send reminders to the stakeholders for pending actions"
                            showSeeMore={false}
                            onSeeMoreClick={() => console.log('See More clicked')}
                            headerTextStyle={{ color: theme.colors.yellowHeaderText }}
                            colorTheme={theme.colors.yellowHeaderText}
                        />
                    </div>
                   <PendingDataTableForPo timelineData={timelineData} />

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
                        // headerTextStyle={{ color: theme.colors.yellowHeaderText }}
                        // colorTheme={theme.colors.yellowHeaderText}
                        />
                    </div>
                    <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                        <ExampleScrollableTable showDocumentsSubcolumns={true} showDocuments={false}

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
                        // headerTextStyle={{ color: theme.colors.yellowHeaderText }}
                        // colorTheme={theme.colors.yellowHeaderText}
                        />
                    </div>
                    <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                        <ExampleScrollableTable showDocuments={true} showDocumentsSubcolumns={true}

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
                        // headerTextStyle={{ color: theme.colors.yellowHeaderText }}
                        // colorTheme={theme.colors.yellowHeaderText}
                        />
                    </div>
                    <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                        <ExampleScrollableTable showDocuments={true} showDocumentsSubcolumns={true}

                        />


                    </div>

                </div>

            </section>


        </DashboardLayout>
    )
}

