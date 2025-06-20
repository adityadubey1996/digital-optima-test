import DashboardLayout from "@/components/mobile/layout"

import StatusDashboard from '@/components/mobile/statusDashboardMobile'
import DocumentHeader from "@/components/mobile/sectionHeaderMobile"
import StatusCardContainer from '@/components/desktop/statusCardContainer'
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
import ExampleScrollableTable, { POData } from '@/components/desktop/DataChartForShipper'
import AcceptRejectButton from "@/components/ui/AcceptRejectButton"
import { useState } from "react"

export default function Home() {
    const { theme } = useTheme()
    const navigate = useNavigate()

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
        <DashboardLayout subtitle="CFS Booking good to-go" title="CFS Receiver">
            <section className="mb-1 p-4" style={{ paddingBottom: '0px' }}>
                <StatusDashboard showAddPoButton={false} />
            </section>

            {/* Metrics Section Placeholder */}
            <section className="mb-1 p-4" style={{ paddingBottom: '1rem' }}>
                <PoBookingCard />

            </section>

            {/* Tasks Section Placeholder */}
            <section className="mb-2">

                <StatusCardContainer cards={[
                    {
                        value: 12,
                        status: "success" as const,
                        title: "Total vendors",
                        subtitle: "",
                        width: "172px",
                    },
                    {
                        value: 12,
                        status: "success" as const,
                        title: "POs booked",
                        subtitle: "",
                        width: "172px",
                    },
                    {
                        value: 4,
                        status: "success" as const,
                        title: "Total CBM",
                        subtitle: "",
                        width: "172px",
                    },
                    {
                        value: 12,
                        status: "success" as const,
                        title: "Carton Quantity",
                        subtitle: "",

                        width: "172px",
                    },
                ]} />
            </section>

            {/*Documetn overview section */}

            <section className="mb-2">
                <div className="w-full max-w-7xl mx-auto p-4"  >
                    <DocumentHeader
                        Icon={<img src={Document} alt="Ship illustration" className="w-10 h-10 object-contain" />}
                        title="Sea PO's Booked for Cargo ready date:"
                        date="24 Feb 25"
                        subtitle="Select Purchase Order to Print or Amend SSCC Labels"
                        showSeeMore={false}
                        onSeeMoreClick={() => console.log('See More clicked')}
                    // headerTextStyle={{ color: theme.colors.yellowHeaderText }}
                    // colorTheme={theme.colors.yellowHeaderText}
                    />
                    <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                        <ExampleScrollableTable showDocuments={false} showDocumentsSubcolumns={true} actionFlag={'send_reminder_with_shipping_information'} tableData={tableData} setTableData={setTableData} refreshData={() => "void"} selectable={false}

                        />


                    </div>

                </div>

            </section>

            <section className="mb-2">
                <div className="w-full max-w-7xl mx-auto p-4"  >
                    <DocumentHeader
                        Icon={<img src={Document} alt="Ship illustration" className="w-10 h-10 object-contain" />}
                        title="Sea PO's Booked for Cargo ready date:"
                        date="26 Feb 25"
                        subtitle="Select Purchase Order to Print or Amend SSCC Labels"
                        showSeeMore={false}
                        onSeeMoreClick={() => console.log('See More clicked')}
                    // headerTextStyle={{ color: theme.colors.yellowHeaderText }}
                    // colorTheme={theme.colors.yellowHeaderText}
                    />
                    <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                        <ExampleScrollableTable showDocuments={false} showDocumentsSubcolumns={true} actionFlag={'send_reminder_with_shipping_information'} tableData={tableData} setTableData={setTableData} refreshData={() => "void"} selectable={false}

                        />


                    </div>

                </div>

            </section>

            <section className="mb-2">
                <div className="w-full max-w-7xl mx-auto p-4"  >
                    <DocumentHeader
                        Icon={<img src={Document} alt="Ship illustration" className="w-10 h-10 object-contain" />}
                        title="Air PO's Booked for Delivery:"
                        date="26 Feb 25"
                        subtitle="Overview of the POs"
                        showSeeMore={false}
                        onSeeMoreClick={() => console.log('See More clicked')}
                    // headerTextStyle={{ color: theme.colors.yellowHeaderText }}
                    // colorTheme={theme.colors.yellowHeaderText}
                    />
                    <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                        <ExampleScrollableTable showDocuments={false} showDocumentsSubcolumns={false} showTotals actionFlag={'send_reminder_only'} tableData={tableData} setTableData={setTableData} refreshData={() => "void"} selectable={false}

                        />


                    </div>

                </div>

            </section>






        </DashboardLayout>
    )
}

