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
import DataChart from "@/components/mobile/DataChartMobile";
import { PurchaseOrderTimeline } from "@/api/purchaseOrders";
import { ShipDateProvider, useShipDate } from "@/context/ShipDateContext";
import React, { useState, useEffect, useCallback } from "react";
type StatusType = "error" | "success" | "warning";

import CancelledPoList from "./CancelledPoList";
import { useNavigate } from "react-router-dom";
import DocumentListPro from "@/components/ui/documentListNew";
import { usePackingList } from "@/hooks/usePackingList";
import { getPoByStatus } from "@/api/packingList";
import moment from "moment";
import SectionLoader from "@/components/ui/SectionLoader";
import { useAuth } from "@/context/AuthContext";
import { format } from 'date-fns'
import { usePODocuments } from "@/hooks/usePODocuments";

type POStatus = 'pending_approval' | 'cancelled' | 'rejected';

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
  // const [timeLineData, setTimelineData] = useState(null);
  const { selectedDate, setSelectedDate } = useShipDate();
  const [EnableView, setEnableView] = useState(false);
  const [statusCards, setStatusCards] = useState([]);
    const { timeLineData, refreshTimelineData } = useShipDate();
  const { isLoadingPoByStatus, getPurchaseOrdersByStatus } = usePackingList("");
  const [poByStatus, setPoByStatus] = useState<Record<POStatus, PendingApprovalPO[]>>({
    pending_approval: [],
    cancelled: [],
    rejected: []
  });

  const { userId } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const { theme } = useTheme();
  const navigate = useNavigate();

  const { 
          documentCount,
          isLoadingDocumentCount,
          fetchDocumentCount 
      } = usePODocuments('')

      useEffect(() => {
        fetchDocumentCount()
      }, [])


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
        refreshTimelineData();

  }, [selectedDate]);

  useEffect(() => {
    const fetchAllPOStatuses = async () => {
      const statuses: POStatus[] = ['pending_approval', 'cancelled', 'rejected'];
      const results: Record<POStatus, PendingApprovalPO[]> = {
        pending_approval: [],
        cancelled: [],
        rejected: []
      };

      for (const status of statuses) {
        try {
          const data = await getPurchaseOrdersByStatus(userId || '', status);
          results[status] = transformPoByStatusData(data);
        } catch (err) {
          console.error(`Failed to fetch ${status} POs:`, err);
          setError(`Failed to fetch ${status} POs`);
        }
      }

      setPoByStatus(results);
    };

    fetchAllPOStatuses();
  }, [getPurchaseOrdersByStatus, userId]);

  const transformPoByStatusData = (data: any) => {
        const POSTATUS: Record<POStatus, string> = {
            pending_approval: 'Pending',
            rejected: 'Rejected',
            cancelled: 'Cancelled'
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
                poNumber: item.name || "-",
                brand: item.brand || "-",
                shipByDate: formattedDate,
                changeRequest: item.description || "-",
                status: POSTATUS[item.po_status as keyof typeof POSTATUS] || '-',
                action: "Send Reminder",
                origin: item.origin || "-",
                destination: item.destination || "-",
                vendor: item.vendorName || "-",
                comments: item.notes || "-"
            };
        });
    }

  return (
    <DashboardLayout headerName={"Vendors Ship-By-Date Overview"}>
      {/* Today's Status Section Placeholder */}
      <section className="mb-0">
        <StatusDashboard
          showAddPoButton={true}
          loggedInAstext="Buyer"
          showShipByDate={true}
        />
      </section>

      {/* Metrics Section Placeholder */}
      <section className="mb-0" style={{ padding: "0px" }}>
        {EnableView ? <PoBookingCard data={timeLineData} /> : null}
      </section>

      {/* Tasks Section Placeholder */}
      <section className="mb-0" style={{ padding: "0px" }}>
        <StatusCardContainer cards={statusCards} />
      </section>

      {/* Task Card Section Placeholder */}
      <section className="mb-8" style={{ padding: "0px" }}>
        <div
          className="w-full max-w-7xl mx-auto p-2"
          style={{
            background: theme.colors.thertiary,
            borderRadius: "15px",
            padding: "0rem 1rem 0rem 1rem",
          }}
        >
          <DocumentHeader
            Icon={
              <img
                src={UrgentTask}
                alt="Ship illustration"
                style={{ height: "6rem", width: "6rem" }}
                className="w-13 h-13 object-contain"
              />
            }
            title="Urgent Tasks"
            subtitle="Actions these PO's to avoid any delays to the shipment    "
            showSeeMore
            onSeeMoreClick={() => {
              navigate("/buyer/urgentTask");
              console.log("See More clicked");
            }}
          />
          <div
            className="app"
            style={{
              width: "100%",
              margin: "0 auto",
              padding: "0rem 1rem 1rem 1rem",
            }}
          >
            {isLoadingPoByStatus ? (
                <SectionLoader />
            ) : error ? (
                <div className="text-red-500 p-4">{error}</div>
            ) : poByStatus['pending_approval'].length === 0 ? (
                <div className="text-gray-500 p-4">No urgent tasks found</div>
            ) : (
            <Slider>
                {poByStatus['pending_approval'].map((task) => (
                    <NotificationCard
                        key={task.id}
                        poNumber={task.poNumber}
                        shipByDate={task.shipByDate}
                        fromLocation={task.origin}
                        toLocation={task.destination}
                        actionRequired={task.changeRequest}
                        requestFrom="Vendor"
                        urgent={true}
                        onGoToPO={() => {
                      navigate(`/buyer/poDetails/${task.id}`, { state: { isPendingApprovalPO : true}})
                        }}
                    />
                ))}
            </Slider>)}
          </div>
        </div>
      </section>
      {/*Documetn overview section */}

      <section className="mb-8">
        <div className="w-full max-w-7xl mx-auto p-4">
          <DocumentHeader
            Icon={
              <img
                src={Document}
                alt="Ship illustration"
                className="w-10 h-10 object-contain"
              />
            }
            title="Documentation Overview"
            subtitle="Documents uploaded in the portal"
            showSeeMore
            onSeeMoreClick={() => console.log("See More clicked")}
          />
          {isLoadingDocumentCount ? (
                <SectionLoader />
            ) : (
              <DocumentListPro
            documents={[
              {
                title: "Commercial Invoice",
                submissionDate: "",
                count: documentCount?.commercialInvoice || 0,
                onDownload: () => console.log("Downloading Commercial Invoice"),
                onView: () => console.log("Viewing Commercial Invoice"),
              },
              {
                title: "Marks and Numbers",
                submissionDate: "19 Feb 2025",
                count: documentCount?.marks_Numbers || 0,
                onDownload: () => console.log("Downloading Marks and Numbers"),
                onView: () => console.log("Viewing Marks and Numbers"),
              },
              {
                title: "Booking Confirmations",
                submissionDate: "19 Feb 2025",
                count: documentCount?.bookingConfirmations || 0,
                onDownload: () =>
                  console.log("Downloading Booking Confirmations"),
                onView: () => console.log("Viewing Booking Confirmations"),
              },
            ]}
            showIcons={false}
            showSubmittedText={false}
            styles={{
              backgroundColor: "#E2E2FC",
              textColor: "#1E1E1E",
              borderColor: "#D1D5DB",
              buttonBackground: theme.colors.secondary,
              iconColor: "#2563EB",
              fontSize: {
                title: {
                  mobile: "1rem",
                  desktop: "1.125rem",
                },
                date: {
                  mobile: "0.75rem",
                  desktop: "0.875rem",
                },
              },
              fontWeight: {
                title: {
                  mobile: "550",
                  desktop: "550",
                },
                date: {
                  mobile: "300",
                  desktop: "300",
                },
              },
              padding: {
                iconContainer: "0.5rem",
              },
            }}
          />
            )}
        </div>
      </section>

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
            data={[...poByStatus['rejected'], ...poByStatus['cancelled']]}
          />
        </div>
      </section>
      <section className="mb-1 ">
        <div
          className="w-full max-w-7xl mx-auto"
          style={{ paddingBottom: "0rem" }}
        >
          <DocumentHeader
            Icon={<></>}
            title="Cargo Ready Overview"
            subtitle="Cargo Ready Overview for Ship-By-Date 04 March 25"
            showSeeMore={false}
            onSeeMoreClick={() => {
              console.log("testing");
              navigate("/buyer/documentList");
            }}
            containerStyle={{ paddingBottom: "0rem" }}
          />
        </div>
        <section
          className="mb-1"
          style={{ paddingBottom: "0rem", paddingTop: "0.5rem" }}
        >
          <StatusDashboard />
        </section>

        {/* Tasks Section Placeholder */}
        <section
          className="mb-1"
          style={{ paddingBottom: "0.5rem", paddingTop: "0.5rem" }}
        >
          <StatusCardContainer />
        </section>
        <DataChart />
      </section>
    </DashboardLayout>
  );
}
