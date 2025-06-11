import DashboardLayout from "@/components/desktop/Layout"
import StatusDashboard from '@/components/desktop/StatusDashboard'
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
import VendorOptions from '@/components/desktop/vendorOptions'
// import ShipTracking from './ShipTracking'
import ExampleScrollableTable from '@/components/desktop/DataChartForShipper'


export default function Home() {
    const { theme } = useTheme()
    const navigate = useNavigate()

    return (
        <DashboardLayout headerName={'Bookings Good To-Go'} >
            {/* Today's Status Section Placeholder */}
            < section className="mb-0" style={{ paddingBottom: "0px" }} >
                <StatusDashboard showAddPoButton={false} loggedInAstext="Vendor" />
            </section>

            {/* Metrics Section Placeholder
            <section className="mb-8" style={{ paddingBottom: "0px" }} >
                <div className="w-full max-w-7xl mx-auto p-4" style={{ paddingBottom: '0px' }}>
                    <VendorOptions defaultSelectedIndex={2} />
                </div>
            </section> */}

            <section className="w-full h-screen pt-4 px-4">

                <iframe
                    title="DO-Test"
                    src="https://app.powerbi.com/view?r=eyJrIjoiZmY0ZmU2MTctNjRlZC00YjgxLTllOWQtNmUxNjc2N2JmOWYzIiwidCI6ImQ5Y2Q1YjVkLWUxZjctNDc0MS04ZmExLWQ3YjdhMmY1MWU1YSJ9"
                    frameBorder="0"
                    allowFullScreen={true}
                    className="w-full h-full rounded-xl shadow-lg"
                ></iframe>
            </section>




        </DashboardLayout>
    )
}

