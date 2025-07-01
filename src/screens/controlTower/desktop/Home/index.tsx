import DashboardLayout from "@/components/desktop/Layout";
import StatusDashboard from "@/components/desktop/StatusDashboard";
import PoBookingCard from "@/components/desktop/PoBookingCard";
import StatusCardContainer from "@/components/desktop/statusCardContainer";
import DocumentHeader from "@/components/desktop/sectionHeader";
import UrgentTask from "@assets/urgentTask.svg";
import Document from "@assets/document.svg";
import { useTheme } from "@/context/ThemeContext";
import NotificationCard from "@/components/desktop/NotificationCardDesktop";
import Slider from "@/components/ui/slider";
import { DocumentList } from "@/components/ui/documentList";
import ProgressChart from "@/components/ui/progressChart";
import DataChart from "@/components/desktop/dataChart";
import DataChartDesktop from "@/components/mobile/DataChartMobile";
import { useNavigate } from "react-router-dom";
import DocumentListPro from "@/components/ui/documentListNew";
import WorldMap from "@/components/ui/MapComponent";
import Vector from "@/assets/Vector.svg";
import PurchaseOrderTableExample from "./ChangeRequestPendingApproval";
import Hazard from "@/assets/fluent_approvals-app-24-filled.svg";
import checkbox from "@/assets/ic_twotone-pending-actions.svg";
import Building from "@assets/boxes_with_labels.svg";
import { useEffect, useState } from "react";
import UrgentBookingTable from "./UrgentBookingTable";
import PendingBookingTable from "./PendingBookingTable";
import { useShipDate } from "@/context/ShipDateContext";
import { useAuth } from "@/context/AuthContext";
import { PurchaseOrderTimeline } from "@/api/purchaseOrders";
import FullPageSpinner from "@/components/ui/FullPageSpinner";
import CancelledPoList from "../../../buyer/desktop/BuyerHomeDesktop/CancelledPoList";
import { usePackingList } from "@/hooks/usePackingList";
import moment from "moment";
import { format } from 'date-fns'

type StatusType = "error" | "success" | "warning";
type POStatus = "pending_approval" | "cancelled" | "rejected";
interface PendingApprovalPO {
  id: string;
  poNumber: string;
  brand: string;
  shipByDate: string;
  changeRequest: string;
  status: string;
  action: string;
  origin: string;
  destination: string;
}

export default function Home() {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { selectedDate, setSelectedDate } = useShipDate();
  const [EnableView, setEnableView] = useState(false);
  const [statusCards, setStatusCards] = useState([]);
  const {
    formatShipByDate,
    updateShipByDate,
    refreshTimelineData,
    timeLineData,
  } = useShipDate();
  const { userId, isLoading: isAuthLoading } = useAuth();

  const { isLoadingPoByStatus, getPurchaseOrdersByStatus } = usePackingList("");
  const [poByStatus, setPoByStatus] = useState<
    Record<POStatus, PendingApprovalPO[]>
  >({
    pending_approval: [],
    cancelled: [],
    rejected: [],
  });

  useEffect(() => {
    const fetchAllPOStatuses = async () => {
      const statuses: POStatus[] = [
        "pending_approval",
        "cancelled",
        "rejected",
      ];
      const results: Record<POStatus, PendingApprovalPO[]> = {
        pending_approval: [],
        cancelled: [],
        rejected: [],
      };

      for (const status of statuses) {
        try {
          const data = await getPurchaseOrdersByStatus(userId || "", status);
          results[status] = transformPoByStatusData(data);
        } catch (err) {
          console.error(`Failed to fetch ${status} POs:`, err);
        }
      }

      setPoByStatus(results);
    };

    fetchAllPOStatuses();
  }, [getPurchaseOrdersByStatus, userId]);

  const transformPoByStatusData = (data: any) => {
    const POSTATUS: Record<POStatus, string> = {
      pending_approval: "Pending",
      rejected: "Rejected",
      cancelled: "Cancelled",
    };
    return data?.map((item: any) => {
      let formattedDate = "-";
      try {
        if (item.datePlanned) {
          // Try date-fns first
          try {
            formattedDate = format(new Date(item.datePlanned), "dd MMM yy");
          } catch (dateFnsError) {
            // If date-fns fails, try moment
            formattedDate = moment(item.datePlanned).format("DD MMM YY");
          }
        }
      } catch (error) {
        console.error("Date formatting error:", error);
        formattedDate = "-";
      }

      return {
        id: item.odooId,
        poNumber: item.odooId || "-",
        brand: item.brand || "-",
        shipByDate: formattedDate,
        changeRequest: item.description || "-",
        status: POSTATUS[item.po_status as keyof typeof POSTATUS] || "-",
        action: "Send Reminder",
        origin: item.origin || "-",
        destination: item.destination || "-",
        vendor: item.vendorName || "-",
        comments: item.notes || "-",
      };
    });
  };

  useEffect(() => {
    console.log("Home component mounted");
    console.log("Theme:", theme);
  }, [theme]);

  useEffect(() => {
    if (timeLineData) {
      // console.log(timeLineData)
      let Data: any = timeLineData;
      let filterRange: any = Data.filter((data: any) => {
        return data?._id == "olderThan16Days";
      });
      let filterRange2: any = Data.filter((data: any) => {
        return data?._id == "withinLast16Days";
      });

      const goodToGo = filterRange.length ? filterRange[0]["otherCount"] : 0;
      const pending = filterRange2.length ? filterRange2[0]["group1Count"] : 0;
      const urgent = filterRange.length ? filterRange[0]["group1Count"] : 0;

      const cards: any = [
        {
          value: goodToGo,
          status: "success" as StatusType,
          title: "Good To-go",
          subtitle: "",
          width: "300px",
        },
           {
            id: "11",
            country: "China",
            vendor: "Wuxi",
            lat: 31.57,
            lng: 120.3,
            category: "red",
        },
           {
            id: "12",
            country: "China",
            vendor: "Wuxi",
            lat: 31.57,
            lng: 120.3,
            category: "red",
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
      console.log(
        "timeLineDatatimeLineData",
        timeLineData[1],
        EnableView,
        statusCards
      );
    }
  }, [timeLineData, EnableView]);

  useEffect(() => {
    setEnableView(false);
    //  if (timeLineData) return;
    refreshTimelineData();
  }, [isAuthLoading, userId, selectedDate]);

  if (isAuthLoading) {
    return <FullPageSpinner message="Loading authentication..." />;
  }

  if (!userId) {
    return (
      <div className="p-4 text-center text-red-500">
        Authentication required
      </div>
    );
  }

  // Add error boundary
  if (!theme) {
    console.error("Theme is not available");
    return <div>Loading theme...</div>;
  }

  interface Vendor {
    id?: string;
    country?: string;
    vendor?: string;
    lat?: number;
    lng?: number;
    category?: "red" | "yellow" | "orange";
  }

  const vendors: Vendor[] = [
    {
      id: "1",
      country: "China",
      vendor: "Wuxi",
      lat: 31.57,
      lng: 120.3,
      category: "red",
    },
    {
      id: "2",
      country: "India",
      vendor: "Mumbai",
      lat: 19.07,
      lng: 72.87,
      category: "yellow",
    },
    {
      id: "3",
      country: "USA",
      vendor: "New York",
      lat: 40.71,
      lng: -74.01,
      category: "orange",
    },
  ];

    try {
        return (
            <DashboardLayout headerName={'Command Center Overview'}>
                {/* Today's Status Section Placeholder */}
                <section className="mb-2">
                    <StatusDashboard showAddPoButton={false} loggedInAstext="Command Center" />
                </section>

        <section className="mb-12 w-full max-w-7xl mx-auto p-4">
          <WorldMap vendors={vendors} />
        </section>

        <section className="mb-2">
          <div className="w-full max-w-7xl mx-auto p-4">
            <DocumentHeader
              Icon={
                <img
                  src={Vector}
                  alt="Ship illustration"
                  className="w-10 h-10 object-contain"
                />
              }
              title="Ship-By-Date Urgent Booking"
              subtitle="POs which should have cargo booked immediately"
              showSeeMore={false}
              onSeeMoreClick={() => console.log("See More clicked")}
              headerTextStyle={{ color: theme.colors.redHeaderText }}
              colorTheme={theme.colors.redHeaderText}
            />
            <div
              style={{
                background: theme.colors.secondary,
                borderRadius: "25px",
              }}
            >
              {/* <DataChart height="400px" actionFlag={"send_reminder_with_shipping_information"} showDownloadButton /> */}
              <UrgentBookingTable
                timelineData={timeLineData}
                onRefresh={refreshTimelineData}
              />
            </div>
          </div>
        </section>

        <section className="mb-2">
          <div className="w-full max-w-7xl mx-auto p-4">
            <DocumentHeader
              Icon={
                <img
                  src={checkbox}
                  alt="Ship illustration"
                  className="w-10 h-10 object-contain"
                />
              }
              title="Ship-By-Date Pending Booking"
              subtitle="POs to book cargo"
              showSeeMore={false}
              onSeeMoreClick={() => console.log("See More clicked")}
              headerTextStyle={{ color: theme.colors.yellowHeaderText }}
              subTitleTextStyle={{}}
              colorTheme={theme.colors.yellowHeaderText}
            />
            <div
              style={{
                background: theme.colors.secondary,
                borderRadius: "25px",
              }}
            >
              {/* <DataChart height="400px" actionFlag={"send_reminder_with_shipping_information"} showDownloadButton /> */}
              <PendingBookingTable
                timelineData={timeLineData}
                onRefresh={refreshTimelineData}
              />
            </div>
          </div>
        </section>

        <section className="mb-2">
          <div className="w-full max-w-7xl mx-auto p-4">
            <DocumentHeader
              Icon={
                <img
                  src={Hazard}
                  alt="Ship illustration"
                  className="w-10 h-10 object-contain"
                />
              }
              title="PO Change Requests Pending Approval"
              subtitle="Send reminders to the stakeholders for pending actions"
              showSeeMore={false}
              onSeeMoreClick={() => console.log("See More clicked")}
              headerTextStyle={{ color: theme.colors.yellowHeaderText }}
              colorTheme={theme.colors.yellowHeaderText}
            />
            <div
              style={{
                background: theme.colors.secondary,
                borderRadius: "25px",
              }}
            >
              {/* <PurchaseOrderTableExample /> */}
            </div>
          </div>
        </section>
        {/** * cancelled PO Section */}
        <section className="mb-8">
          <div className="w-full max-w-7xl mx-auto">
            <DocumentHeader
              Icon={
                <img
                  src={Document}
                  alt="Ship illustration"
                  className="w-10 h-10 object-contain"
                />
              }
              title="Cancelled/Declined POs"
              subtitle="PO's declined by vendor"
              showSeeMore={false}
              onSeeMoreClick={() => console.log("See More clicked")}
            />
            <CancelledPoList
              data={[...poByStatus["rejected"], ...poByStatus["cancelled"]]}
            />
          </div>
        </section>

                <section className="mb-2">
                    <div className="w-full max-w-7xl mx-auto p-4"  >
                        <DocumentHeader
                            Icon={<img src={Building} alt="Ship illustration" className="w-10 h-10 object-contain" />}
                            title="Cargo Ready Overview 24 Mar 25"
                            subtitle="Cargo Ready Booking Overview for Ship-by-Date 24 Mar 25"
                            showSeeMore={false}
                            onSeeMoreClick={() => console.log('See More clicked')}
                        // headerTextStyle={{ color: theme.colors.yellowHeaderText }}
                        // colorTheme={theme.colors.yellowHeaderText}
                        />
                        <div style={{ borderRadius: '25px' }}>

                            <StatusDashboard showAddPoButton={false} loggedInAstext="Command Center" />
                            <StatusCardContainer />
                            <DataChartDesktop />

                        </div>

                    </div>

                </section>





            </DashboardLayout>
        )
    } catch (error) {
        console.error('Error rendering Home component:', error)
        return <div>Error loading control tower dashboard</div>
    }
}
