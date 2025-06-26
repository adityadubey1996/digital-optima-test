import DashboardLayout from "@/components/mobile/layout";
import StatusDashboard from "@/components/mobile/statusDashboardMobile";
import PoBookingCard from "@/components/desktop/PoBookingCard";
import StatusCardContainer from "@/components/desktop/statusCardContainer";
import UrgentTask from "@assets/urgentTask.svg";
import Document from "@assets/document.svg";
import { useTheme } from "@/context/ThemeContext";
import NotificationCard from "@/components/desktop/NotificationCardDesktop";
import Slider from "@/components/ui/slider";
import { DocumentList } from "@/components/ui/documentList";
import ProgressChart from "@/components/ui/progressChart";
import DataChartMobile from "@/components/mobile/DataChartMobile";

import DataChart from "@/components/desktop/dataChart";
import { useNavigate } from "react-router-dom";
import DocumentListPro from "@/components/ui/documentListNew";
import WorldMap from "@/components/ui/MapComponent";
import Vector from "@/assets/Vector.svg";
import Hazard from "@/assets/fluent_approvals-app-24-filled.svg";
import checkbox from "@/assets/ic_twotone-pending-actions.svg";
import DocumentHeader from "@/components/mobile/sectionHeaderMobile";
import Building from "@assets/boxes_with_labels.svg";
import styled from "styled-components";
import { useEffect, useState } from "react";
import { useShipDate } from "@/context/ShipDateContext";
import UrgentBookingTable from "./UrgentBookingTable";
import PendingBookingTable from "./PendingBookingTable";
import { useAuth } from "@/context/AuthContext";
import FullPageSpinner from "@/components/ui/FullPageSpinner";
import { usePackingList } from "@/hooks/usePackingList";
import { format } from "date-fns";
import moment from "moment";
import CancelledPoList from "../../../buyer/mobile/BuyerHomeMobile/CancelledPoList";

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
  const { selectedDate, setSelectedDate, timeLineData, refreshTimelineData } =
    useShipDate();
  const [EnableView, setEnableView] = useState(false);
  const [statusCards, setStatusCards] = useState([]);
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

  type StatusType = "error" | "success" | "warning";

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
      console.log(
        "timeLineDatatimeLineData",
        timeLineData[1],
        EnableView,
        statusCards
      );
    }
  }, [timeLineData, EnableView]);

  const ShippingDetails = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    flex-grow: 1;
    justify-content: space-around;
  `;

  const InfoBox = styled.div`
    display: flex;
    flex-direction: column;
    padding: 0.75rem 0.3rem;
    border: 1px solid #2563eb;
    border-radius: 0.75rem;
    text-align: center;
  `;

  const Label = styled.span<{ $fontSize?: string; $fontWeight?: string }>`
    color: #666;
    font-size: ${(props) => props.$fontSize || "0.875rem"};
    font-weight: ${(props) => props.$fontWeight || "400"};
    margin-bottom: 0.25rem;
  `;

  const Value = styled.span<{ $fontSize?: string; $fontWeight?: string }>`
    color: #333;
    font-size: ${(props) => props.$fontSize || "1rem"};
    font-weight: ${(props) => props.$fontWeight || "600"};
  `;
  const fontSize = {
    label: "0.575rem",
    value: "0.8rem",
    title: "0.8rem",
    titleValeu: "0.8rem",
  };
  const fontWeight = {
    label: "400",
    value: "600",
    title: "400",
    titleValeu: "500",
  };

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

  return (
    <DashboardLayout subtitle="Command Center Overview" title="Command Center">
      {/* Today's Status Section Placeholder */}
      <section className="mb-1 p-4" style={{ paddingBottom: "0px" }}>
        <StatusDashboard showAddPoButton={false} />
      </section>

      {/* Metrics Section Placeholder */}
      <section className="mb-1 p-4" style={{ paddingBottom: "6rem" }}>
        <WorldMap vendors={vendors} height="400px" />
      </section>

      <section className="mb-2">
        <div className="w-full max-w-7xl mx-auto ">
          <div className=" p-4">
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
          </div>
          <div
            style={{
              background: theme.colors.secondary,
              borderRadius: "25px",
              paddingTop: "1.5rem",
              marginTop: "1rem",
            }}
          >
            <UrgentBookingTable
              timelineData={timeLineData}
              onRefresh={refreshTimelineData}
            />
          </div>
        </div>
      </section>

      <section className="mb-2">
        <div className="w-full max-w-7xl mx-auto ">
          <div className=" p-4">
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
          </div>
          <div
            style={{
              background: theme.colors.secondary,
              borderRadius: "25px",
              paddingTop: "1.5rem",
              marginTop: "1rem",
            }}
          >
            <PendingBookingTable
              timelineData={timeLineData}
              onRefresh={refreshTimelineData}
            />
          </div>
        </div>
      </section>

      {/** Cancelled PO section */}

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
            title="Cancelled/declined POs"
            subtitle="PO's declined by vendor"
            showSeeMore={false}
            onSeeMoreClick={() => console.log("See More clicked")}
          />
          <CancelledPoList
            data={[...poByStatus['rejected'], ...poByStatus['cancelled']]}
          />
        </div>
      </section>

      <section className="mb-2">
        <div className="w-full max-w-7xl mx-auto">
          <div style={{ marginBottom: "0.75rem" }}>
            <DocumentHeader
              Icon={<img />}
              title="Cargo Ready Overview 24 Mar 25"
              subtitle="Cargo Ready Booking Overview for Ship-by-Date 24 Mar 25"
              showSeeMore={false}
              onSeeMoreClick={() => console.log("See More clicked")}
            />
          </div>
          <div style={{ borderRadius: "25px" }}>
            <StatusCardContainer
              cards={[
                {
                  value: 16,
                  status: "success" as const,
                  title: "Total vendors",
                  subtitle: "",
                  width: "170px",
                },
                {
                  value: 4,
                  status: "warning" as const,
                  title: "Pending",
                  subtitle: "",
                  width: "170px",
                },
                {
                  value: 0,
                  status: "error" as const,
                  title: "Total Urgent",
                  subtitle: "",
                  additionalInfo: "Congratulations, No Urgent tasks for today",
                  widthError: "362px",
                },
              ]}
            />
            <div style={{ marginBottom: "0.75rem" }}></div>
            <div
              style={{ display: "flex", alignItems: "center", padding: "1rem" }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  fontSize: "1.05rem",
                  fontWeight: "600",
                  lineHeight: "1.25rem",
                }}
              >
                <span>Cargo Ready Bookings</span>
                <span>vs Capacity</span>
              </div>
              <ShippingDetails>
                <InfoBox
                  style={{ padding: "0.7rem 0.5rem", textAlign: "center" }}
                >
                  <Label
                    $fontSize={fontSize.label}
                    $fontWeight={fontWeight.label}
                  >
                    Country Of Origin
                  </Label>
                  <Value
                    $fontSize={fontSize.value}
                    $fontWeight={fontWeight.value}
                  >
                    China
                  </Value>
                </InfoBox>
              </ShippingDetails>
            </div>

            <DataChartMobile />
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}
