import DashboardLayout from "@/components/mobile/layout";
import StatusDashboard from "@/components/mobile/statusDashboardMobile";
import PoBookingCard from "@/components/mobile/PoBookingCardMobile";
import StatusCardContainer from "@/components/mobile/statusContainerMobile";
import DocumentHeader from "@/components/mobile/sectionHeaderMobile";
import UrgentTask from "@assets/urgentTask.svg";
import Document from "@assets/document.svg";
import { useTheme } from "@/context/ThemeContext";
import NotificationCard from "@/components/mobile/NotificationCardMobile";
import Slider from "@/components/ui/slider";
import { DocumentList } from "@/components/ui/documentList";
import ProgressChart from "@/components/ui/progressChart";
import DataChart from "@/components/desktop/dataChart";
import { Button } from "@/components/ui/button";
import IconButton from "@/components/ui/IconButton";
import { QuantityTable } from "@/components/mobile/quantityTableMobile";
import ShipDateGauge from "@/components/mobile/shipDaysGauage";
import { useNavigate } from "react-router-dom";
import DocumentListPro from "@/components/ui/documentListNew";
import VendorOptions from "@/components/mobile/VendorOptionsMobile";
import ExampleScrollableTable from "@/components/desktop/DataChartForShipper";
import { DataTableForPo } from "./CargoReadyDateBooking";
import AcceptRejectButton from "@/components/ui/AcceptRejectButton";
import { UrgentDataTableForPo } from "./UrgentCargoReadyDateBooking";
import { useEffect, useMemo } from "react";
import { useState } from "react";
import { PurchaseOrderTimeline } from "@/api/purchaseOrders";
import { useAuth } from "@/context/AuthContext";
import { useShipDate } from "@/context/ShipDateContext";
import { PendingDataTableForPo } from "./PendingCargoReadyDateBooking";
import { usePurchaseOrders } from "@/hooks/usePurchaseOrders";
import { usePackingList } from "@/hooks/usePackingList";
import { addDays, format, subDays } from "date-fns";
import moment from "moment";
import FullPageSpinner from "@/components/ui/FullPageSpinner";
import SectionLoader from "@/components/ui/SectionLoader";
import { useFetchOverallData } from "@/hooks/useFetchOverallData";

type StatusType = "error" | "success" | "warning";

type POStatusType = "pending_approval" | "rejected" | "approved";

export default function Home() {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { selectedDate, setSelectedDate } = useShipDate();
  const [EnableView, setEnableView] = useState(false);
  const [statusCards, setStatusCards] = useState([]);
  const { formatShipByDate, updateShipByDate } = useShipDate();
  const { timeLineData, refreshTimelineData } = useShipDate();

  const { userId, isLoading: isAuthLoading } = useAuth();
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

  const { isLoadingPoByStatus, getPurchaseOrdersByStatus } = usePackingList("");
  const [pendingApprovalPOs, setPendingApprovalPOs] = useState([]);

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
      };
    });
  };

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
    <DashboardLayout subtitle="Cargo Ready Date Booking" title="Vendor">
      {/* Today's Status Section Placeholder */}
      <section className="mb-1 p-4" style={{ paddingBottom: "0px" }}>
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
        <div className="w-full max-w-7xl mx-auto ">
          <div className="p-4">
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
          </div>
          <div
            style={{ background: theme.colors.secondary, borderRadius: "35px" }}
          >
            <DataTableForPo timelineData={timeLineData} />
          </div>
        </div>
      </section>

      <section className="mb-2">
        <div className="w-full max-w-7xl mx-auto">
          <div className="p-4">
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
          </div>
          <UrgentDataTableForPo timelineData={timeLineData} />
        </div>
      </section>

      <section className="mb-2">
        <div className="w-full max-w-7xl mx-auto">
          <div className="p-4">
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
              subtitle="Send reminders to the stakeholders for pending actions"
              showSeeMore={false}
              onSeeMoreClick={() => console.log("See More clicked")}
              headerTextStyle={{ color: theme.colors.yellowHeaderText }}
              colorTheme={theme.colors.yellowHeaderText}
            />
          </div>
          <PendingDataTableForPo timelineData={timeLineData} />
        </div>
      </section>
      {/* <section className="mb-2">
        <div className="w-full max-w-7xl mx-auto">
          <div className="p-4">
            <DocumentHeader
              Icon={
                <img
                  src={Document}
                  alt="Ship illustration"
                  className="w-10 h-10 object-contain"
                />
              }
              title="PO Change Requests Pending Documents"
              subtitle="Send reminders to the stakeholders for pending actions"
              showSeeMore={false}
              onSeeMoreClick={() => console.log("See More clicked")}
              // headerTextStyle={{ color: theme.colors.yellowHeaderText }}
              // colorTheme={theme.colors.yellowHeaderText}
            />
          </div>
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
          <div className="w-full max-w-7xl mx-auto">
            <div className="p-4">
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
                // headerTextStyle={{ color: theme.colors.yellowHeaderText }}
                // colorTheme={theme.colors.yellowHeaderText}
              />
            </div>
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
