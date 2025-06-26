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
import VendorOptions from "@/components/mobile/VendorOptionsMobile";
import ExampleScrollableTable from "@/components/desktop/DataChartForShipper";
import Hazard from "@/assets/fluent_approvals-app-24-filled.svg";
import PurchaseOrderTableExample from "../vendorHome/ChangeRequestPendingApproval";

import DocumentListPro from "@/components/ui/documentListNew";
import { useEffect, useState } from "react";
import { useShipDate } from "@/context/ShipDateContext";
import { useFetchOverallData } from "@/hooks/useFetchOverallData";
import moment from "moment";
import SectionLoader from "@/components/ui/SectionLoader";
export default function Home() {
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [data, setData] = useState<any>([]);

  const { selectedDate } = useShipDate();

  const { overallData, fetchOverall, loadingOverallData } =
    useFetchOverallData(selectedDate);

  useEffect(() => {
    fetchOverall(selectedDate);
  }, [selectedDate]);

  useEffect(() => {
    if (overallData && overallData.length) {
      const updatedData = transformPoByStatusData(overallData);
      setData(updatedData);
    }
  }, [overallData]);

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

  const transformPoByStatusData = (data: any) => {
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

  return (
    <DashboardLayout subtitle="Bookings Good To-Go" title="Vendor">
      {/* Today's Status Section Placeholder */}
      <section className="mb-1 p-4" style={{ paddingBottom: "0px" }}>
        <StatusDashboard />
      </section>

      {/* Metrics Section Placeholder */}
      <section className="mb-1 p-4">
        <VendorOptions defaultSelectedIndex={2} />
      </section>

      {/* Metrics Section Placeholder */}
      <section className="mb-1 p-4">
        <PoBookingCard />
      </section>
      {/* Tasks Section Placeholder */}
      <section className="mb-1 p-4">
        <StatusCardContainer />
      </section>

      {loadingOverallData ? (
        <SectionLoader />
      ) : data.length === 0 ? (
        <div className="text-gray-500 p-4">No data found</div>
      ) : (
        <>
          {data.map(({ cargoDate, docs }: any) => (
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
                    headerTextStyle={{ color: theme.colors.yellowHeaderText }}
                    colorTheme={theme.colors.yellowHeaderText}
                  />
                </div>
                <div
                  style={{
                    background: theme.colors.secondary,
                    borderRadius: "25px",
                  }}
                >
                  <ExampleScrollableTable
                    showDocuments={true}
                    showDocumentsSubcolumns={true}
                    tableData={docs}
                    setTableData={setData}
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
