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
import ExampleScrollableTable from "@/components/desktop/DataChartForShipper";
import { useNavigate } from "react-router-dom";
import DocumentListPro from "@/components/ui/documentListNew";
import VendorOptions from "@/components/desktop/vendorOptions";
import { DataTableForPo } from "./CargoReadyDateBooking";
import { useEffect, useMemo, useState } from "react";
import { useShipDate } from "@/context/ShipDateContext";
import { useAuth } from "@/context/AuthContext";
import { PurchaseOrderTimeline } from "@/api/purchaseOrders";
import { format } from "date-fns";
import { UrgentDataTableForPo } from "./UrgentCargoReadyDateBooking";
import { PendingDataTableForPo } from "./PendingCargoReadyDateBooking";
import moment from "moment";
import FullPageSpinner from "@/components/ui/FullPageSpinner";
import { usePurchaseOrders } from "@/hooks/usePurchaseOrders";
import { usePackingList } from "@/hooks/usePackingList";
import { useFetchOverallData } from "@/hooks/useFetchOverallData";
import SectionLoader from "@/components/ui/SectionLoader";

type StatusType = "error" | "success" | "warning";

type POStatusType = "pending_approval" | "rejected" | "approved";

export default function Home() {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const {
    selectedDate,
    timeLineData,
    updateTheTimeLineValue,
    refreshTimelineData,
  } = useShipDate();
  const [EnableView, setEnableView] = useState(false);
  const [statusCards, setStatusCards] = useState([]);

  const { userId, isLoading: isAuthLoading } = useAuth();

  const { isLoadingPoByStatus, getPurchaseOrdersByStatus } = usePackingList("");
  const [pendingApprovalPOs, setPendingApprovalPOs] = useState([]);

  const initialFilters = useMemo(
    () => ({
      vendorId: userId || undefined,
      limit: 20,
    }),
    [userId]
  );
  const {
    data: purchaseOrders,
    loading,
    error,
    refresh,
  } = usePurchaseOrders({
    section: "active_purchase_orders",
    initialFilters,
  });

  const formatDate = (date: any) => {
    let formattedDate = "-";
    if (date) {
      // Try date-fns first
      try {
        formattedDate = moment(date).format("DD MMM YY");
      } catch (dateFnsError) {
        // If date-fns fails, try moment
        formattedDate = moment(new Date(date), "dd MMM yy").toString();
      }
    }
    return formattedDate;
  };

  const transformPoOverAllData = (data: any) => {
    return data.map((item: any) => {
      let cargoDate = "-";
      let skus = [];
      try {
        if (item.dateBooked) {
          // Try date-fns first
          cargoDate = formatDate(item.dateBooked);
        }
      } catch (error) {
        console.error("Date formatting error:", error);
        cargoDate = "-";
      }
      skus = item?.docs?.map((item: any) => {
        let formattedDate = "-";
        try {
          if (item.datePlanned) {
            // Try date-fns first
            formattedDate = formatDate(item.datePlanned);
          }
        } catch (error) {
          console.error("Date formatting error:", error);
          formattedDate = "-";
        }

        return {
          id: item.odooId,
          odooId: item.odooId,
          poNumber: item.odooId || "-",
          brand: item.brand || "-",
          shipByDate: formattedDate,
          mode: item?.mode || "-",
          pod: item?.mode || "-",
          totalQuantity: item?.totalQuantity || "-",
          documents: {
            commInvoice: item?.commercialInvoice || false,
            marksNumbers: item?.marks_Numbers || false,
            bookingConfirm: item?.bookingConfirmations || false,
            ssccLabel: item?.ssccLabel || false,
            packingList: item?.packingList || false,
          },
        };
      });

      return {
        cargoDate,
        docs: skus,
      };
    });
  };

  const transformPoByStatusData = (data: any) => {
    const POSTATUS: Record<POStatusType, string> = {
      pending_approval: "Pending",
      rejected: "Rejected",
      approved: "Approved",
    };
    return data?.map((item: any) => {
      let formattedDate = "-";
      try {
        if (item.datePlanned) {
          // Try date-fns first
          formattedDate = formatDate(item.datePlanned);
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
        odooId: item.odooId,
      };
    });
  };

  const [overAllTableData, setOverAllTableData] = useState<any>([]);

  const { overallData, fetchOverall, loadingOverallData } =
    useFetchOverallData(selectedDate);

  useEffect(() => {
    fetchOverall(selectedDate);
  }, [selectedDate]);

  useEffect(() => {
    if (overallData && overallData.length) {
      const updatedData = transformPoOverAllData(overallData);
      setOverAllTableData(updatedData);
    }
  }, [overallData]);

  useEffect(() => {
    setEnableView(false);

    refreshTimelineData();

    if (!isAuthLoading && userId) {
      refresh();
      getPurchaseOrdersByStatus(userId, "pending_approval")
        .then((data) => {
          // Assuming the data returned by getPoByStatus is in the format expected by PurchaseOrderTableExample
          setPendingApprovalPOs(transformPoByStatusData(data));
        })
        .catch((err) => {
          console.error("Failed to fetch pending approval POs:", err);
        });
    }
  }, [isAuthLoading, userId, selectedDate, refresh, getPurchaseOrdersByStatus]);

  useEffect(() => {
    if (timeLineData) {
      let Data: any = timeLineData;
      const older = Data.find((d: any) => d?._id === "olderThan16Days");
      const recent = Data.find((d: any) => d?._id === "withinLast16Days");

      const goodToGo = (older?.otherCount || 0) + (recent?.otherCount || 0);

      const pending = recent?.group1Count || 0;

      const urgent = older?.group1Count || 0;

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
      console.log(
        "timeLineDatatimeLineData",
        timeLineData[1],
        EnableView,
        statusCards
      );
    }
  }, [timeLineData, EnableView]);

  console.log("timelineData", timeLineData);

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
    <DashboardLayout headerName={"Cargo Ready Date Booking"}>
      {/* Today's Status Section Placeholder */}
      <section className="mb-0" style={{ paddingBottom: "0px" }}>
        <StatusDashboard showAddPoButton={false} loggedInAstext="Vendor" />
      </section>

      {/* Metrics Section Placeholder */}
      <section className="mb-8" style={{ paddingBottom: "0px" }}>
        <div
          className="w-full max-w-7xl mx-auto p-4"
          style={{ paddingBottom: "0px" }}
        >
          <VendorOptions defaultSelectedIndex={1} />
        </div>
      </section>

      {/* --- OVERALL DATA SECTION --- */}
      {/* <section className="mb-8">
        <div className="w-full max-w-7xl mx-auto p-4">
          <h2 className="text-xl font-bold mb-2">Logistics Overview</h2>
        </div>
      </section> */}
      {/* --- END OVERALL DATA SECTION --- */}

      {/* Metrics Section Placeholder */}
      {/* <section className="mb-2">
                <PoBookingCard />

            </section> */}

      {/* Tasks Section Placeholder */}
      {/* <section className="mb-2">

                <StatusCardContainer cards={[
                    {
                        value: 14,
                        status: "success" as const,
                        title: "Good To-go",
                        subtitle: "",
                        width: "300px",
                    },
                    {
                        value: 4,
                        status: "warning" as const,
                        title: "Pending",
                        subtitle: "",
                        width: "300px",
                    },
                    {
                        value: 2,
                        status: "error" as const,
                        title: "Urgent",
                        subtitle: "",
                        additionalInfo: "20 PO's at risk Need Action",
                        widthError: "520px",
                    },
                ]} />
            </section> */}

      <section className="mb-2">
        <div className="w-full max-w-7xl mx-auto p-4">
          <DocumentHeader
            Icon={
              <img
                src={UrgentTask}
                alt="Ship illustration"
                style={{ height: "6rem", width: "6rem" }}
                className="w-10 h-10 object-contain"
              />
            }
            title="Cargo Ready Date Booking"
            subtitle="Book delivery to CFS site"
            showSeeMore={false}
            onSeeMoreClick={() => console.log("See More clicked")}
            subTitleTextStyle={{}}
            containerStyle={{ borderRadius: "25px" }}
          />

          <div
            style={{ background: theme.colors.secondary, borderRadius: "35px" }}
          >
            <DataTableForPo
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
                src={UrgentTask}
                alt="Ship illustration"
                style={{ height: "6rem", width: "6rem" }}
                className="w-10 h-10 object-contain"
              />
            }
            title="Cargo Ready Date URGENT Booking"
            subtitle="Action these POs to avoid any delay to the shipment"
            showSeeMore={false}
            onSeeMoreClick={() => console.log("See More clicked")}
            headerTextStyle={{ color: theme.colors.yellowHeaderText }}
            subTitleTextStyle={{}}
            colorTheme={theme.colors.redHeaderText}
          />

          <UrgentDataTableForPo
            timelineData={timeLineData}
            onRefresh={refreshTimelineData}
          />
        </div>
      </section>

      <section className="mb-2">
        <div className="w-full max-w-7xl mx-auto p-4">
          <DocumentHeader
            Icon={
              <img
                src={UrgentTask}
                alt="Ship illustration"
                style={{ height: "6rem", width: "6rem" }}
                className="w-10 h-10 object-contain"
              />
            }
            title="Cargo Ready Date Pending Booking"
            subtitle="Action these POs to avoid any delay to the shipment"
            showSeeMore={false}
            onSeeMoreClick={() => console.log("See More clicked")}
            headerTextStyle={{ color: theme.colors.yellowHeaderText }}
            colorTheme={theme.colors.yellowHeaderText}
          />
          <PendingDataTableForPo
            timelineData={timeLineData}
            onRefresh={refreshTimelineData}
            selectable={false}
          />
        </div>
      </section>
      {/* <section className="mb-2">
        <div className="w-full max-w-7xl mx-auto p-4">
          <DocumentHeader
            Icon={
              <img
                src={Document}
                alt="Ship illustration"
                className="w-10 h-10 object-contain"
              />
            }
            title="PO Change Requests Pending Documents"
            subtitle="Upload Pending Documents"
            showSeeMore={false}
            onSeeMoreClick={() => console.log("See More clicked")}
            headerTextStyle={{ color: theme.colors.yellowHeaderText }}
            colorTheme={theme.colors.yellowHeaderText}
          />
          <div
            style={{ background: theme.colors.secondary, borderRadius: "25px" }}
          >
            {loadingOverallData ? (
              <SectionLoader />
            ) : overAllTableData.length === 0 ? (
              <div className="text-gray-500 p-4">No data found</div>
            ) : (
              <ExampleScrollableTable
                showDocuments={false}
                showDocumentsSubcolumns={true}
                tableData={overAllTableData}
                setTableData={setOverAllTableData}
                refreshData={() => fetchOverall(selectedDate)}
                selectable={false}
              />
            )}
          </div>
        </div>
      </section> */}

      {loadingOverallData ? (
        <SectionLoader />
      ) : overAllTableData.length === 0 ? (
        <div className="text-gray-500 p-4">No data found</div>
      ) : (
        <>
          {overAllTableData.map(({ cargoDate, docs }: any) => (
            <section className="mb-2">
              <div className="w-full max-w-7xl mx-auto p-4">
                <DocumentHeader
                  Icon={
                    <img
                      src={Document}
                      alt="Ship illustration"
                      className="w-10 h-10 object-contain"
                    />
                  }
                  title="POs booked for cargo ready date:"
                  date={cargoDate || "-"}
                  subtitle="Select Purchase Order to Print or Amend SSCC Labels"
                  showSeeMore={false}
                  onSeeMoreClick={() => console.log("See More clicked")}
                />
                <div
                  style={{
                    background: theme.colors.secondary,
                    borderRadius: "25px",
                  }}
                >
                  <ExampleScrollableTable
                    showDocumentsAllColumns={true}
                    tableData={docs}
                    setTableData={setOverAllTableData}
                    refreshData={() => fetchOverall(selectedDate)}
                    selectable={false}
                  />
                </div>
              </div>
            </section>
          ))}
        </>
      )}
    </DashboardLayout>
  );
}
