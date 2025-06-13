import DashboardLayout from "@/components/desktop/Layout";
import StatusDashboard from "@/components/desktop/StatusDashboard";
import PoBookingCard from "@/components/desktop/PoBookingCard";
import StatusCardContainer from "@/components/desktop/statusCardContainer";
import DocumentHeader from "@/components/desktop/sectionHeader";
import UrgentTask from "@assets/urgentTask.svg";
import Document from "@assets/document.svg";
import Building from "@assets/boxes_with_labels.svg";
import { useTheme } from "@/context/ThemeContext";
import NotificationCard from "@/components/desktop/NotificationCardDesktop";
import Slider from "@/components/ui/slider";
import { DocumentList } from "@/components/ui/documentList";
import ProgressChart from "@/components/ui/progressChart";
import { useParams } from "react-router-dom";
import VendorHeader from "./vendorDetials";
import { Button } from "@/components/ui/button";
import SpecialButton from "./CustomButton";
import { DataTableForPo } from "./DataTable";
import CircleGauge from "@/components/ui/CircleGuage";
import changeRequest from "@/assets/Delivery and online parcel tracking.svg";
import { GuageComponetForPo } from "./GuageComponentForPo";
import DocumentListPro from "@/components/ui/documentListNew";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { usePackingList } from "@/hooks/usePackingList";
import FullPageSpinner from "@/components/ui/FullPageSpinner";
export default function Home() {
  const { theme } = useTheme();
  const { id } = useParams();

  const [data, setData] = useState<any[]>([]);
  const [totalData, setTotalData] = useState<any>({ package_type: "Total" });

  // Use the packing list hook
  const { items, isLoadingItems, refreshItems } = usePackingList(id || "");

  useEffect(() => {
    if (id) {
      refreshItems(id);
    }
  }, [id, refreshItems]);
  // Sync items with data state
  useEffect(() => {
    if (items.length > 0) {
      let quantity = 0,
        packed_quantity = 0,
        material_quantity = 0,
        quantity_variation = 0;
      const transformedData = items.map((item) => {
        quantity += item.quantity;
        packed_quantity += parseInt(item.packed_quantity);
        material_quantity += parseInt(item.material_quantity);
        quantity_variation += item.quantity_variation;
        return { ...item, status: "-" };
      });
      setData(transformedData);
      setTotalData({
        ...totalData,
        quantity,
        packed_quantity,
        material_quantity,
        quantity_variation,
      });
    }
  }, [items]);

  // Merge table styles
  const defaultStyles = {
    headerFontSize: theme.fonts.web.heading.size,
    headerFontWeight: theme.fonts.web.heading.weight,
    rowFontSize: theme.fonts.web.body.size,
    rowFontWeight: theme.fonts.web.body.weight,
    svgSize: "1rem",
    checkboxSize: "1rem",
  };

  const BoldContent = ({ value }: { value: any }) => {
    return (
      <span
        style={{
          color: "#000",
          fontSize: defaultStyles.rowFontSize,
          fontWeight: "bold",
        }}
      >
        {value}
      </span>
    );
  };

  function StatusCell({ value }: { value: string }) {
    // Use simple background colors for the status pill
    let bgColor = "#ccc";
    if (value === "OK" || value === "Updating") bgColor = "#00C851"; // green
    if (value === "Approval Required") bgColor = "#FF4949"; // red
    if (value === "-") bgColor = "#000"; // red

    return (
      <div
        style={{
          display: "inline-block",
          backgroundColor: bgColor,
          color: "#fff",
          borderRadius: "9999px",
          padding: "0.25rem 0.5rem",
          minWidth: "80px",
          textAlign: "center",
        }}
      >
        {value === "updating" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {value}...
          </>
        ) : (
          value
        )}
      </div>
    );
  }

  function VarianceCell({
    value,
    fontWeight,
  }: {
    value: number;
    fontWeight?: string;
  }) {
    // Use simple background colors for the status pill
    let textColor = "#ccc";
    if (value <= 5) textColor = "#00C851"; // green
    if (value > 5) textColor = "#FF4949"; // red

    return (
      <span
        style={{
          color: textColor,
          fontSize: defaultStyles.rowFontSize,
          fontWeight: fontWeight || defaultStyles.rowFontWeight,
        }}
      >
        {value as React.ReactNode}%
      </span>
    );
  }

  const previewColumns = [
    { header: "SKU Code", accessor: "sku_code", width: "80px", fixed: true },
    {
      header: "SKU Description",
      accessor: "sku_description",
      width: "80px",
      fixed: true,
    },
    {
      header: "SKU Attributes",
      accessor: "sku_attributes",
      width: "120px",
      fixed: true,
    },
    { header: "Unit of Measure", accessor: "uom", width: "150px", fixed: true },
    {
      header: "Packaging Type",
      accessor: "package_type",
      width: "100px",
      renderCellInTotal: (value: any) => <BoldContent value={value} />,
    },
    {
      header: "PO Quantity",
      accessor: "quantity",
      width: "150px",
      fixed: true,
      renderCellInTotal: (value: any) => <BoldContent value={value} />,
    },
    {
      header: "Packed Quantity",
      accessor: "packed_quantity",
      width: "100px",
      fixed: true,
      renderCellInTotal: (value: any) => <BoldContent value={value} />,
    },
    {
      header: "Quantity Variation",
      accessor: "quantity_variation",
      width: "120px",
      fixed: true,
      renderCellInTotal: (value: any) => (
        <VarianceCell value={value} fontWeight="bold" />
      ),
      renderCell: (value: any) => <VarianceCell value={value} />,
    },
    {
      header: "Status",
      accessor: "status",
      width: "120px",
      fixed: true,
      renderCell: (value: any) => <StatusCell value={value} />,
    },
    {
      header: "UOM per Carton",
      accessor: "uom_per_package",
      width: "120px",
      fixed: true,
    },
    {
      header: "Carton Quantity",
      accessor: "material_quantity",
      width: "100px",
      fixed: true,
      renderCellInTotal: (value: any) => <BoldContent value={value} />,
    },
  ];

  const columns = [
    { header: "SKU Code", accessor: "sku_code", width: "80px", fixed: true },
    {
      header: "SKU Description",
      accessor: "sku_description",
      width: "80px",
      fixed: true,
    },
    {
      header: "SKU Attributes",
      accessor: "sku_attributes",
      width: "120px",
      fixed: true,
    },
    { header: "Unit of Measure", accessor: "uom", width: "150px", fixed: true },
    {
      header: "Packaging Type",
      accessor: "package_type",
      width: "100px",
      renderCellInTotal: (value: any) => <BoldContent value={value} />,
    },
    {
      header: "PO Quantity",
      accessor: "quantity",
      width: "150px",
      fixed: true,
      renderCellInTotal: (value: any) => <BoldContent value={value} />,
    },
    {
      header: "Packed Quantity",
      accessor: "packed_quantity",
      width: "100px",
      editable: true,
      type: "number",
      renderCellInTotal: (value: any) => <BoldContent value={value} />,
      //   fixed: true,
      //   renderCell: (value: any) => <EditableCell value={value} />,
    },
    {
      header: "Quantity Variation",
      accessor: "quantity_variation",
      width: "120px",
      fixed: true,
      renderInTotal: true,
      renderCell: (value: any) => <VarianceCell value={value} />,
      renderCellInTotal: (value: any) => (
        <VarianceCell value={value} fontWeight="bold" />
      ),
    },
    {
      header: "Status",
      accessor: "status",
      width: "120px",
      fixed: true,
      renderCell: (value: any) => <StatusCell value={value} />,
    },
    {
      header: "UOM per Carton",
      accessor: "uom_per_package",
      width: "120px",
      fixed: true,
    },
    {
      header: "Carton Quantity",
      accessor: "material_quantity",
      width: "100px",
      editable: true,
      type: "number",
      renderCellInTotal: (value: any) => <BoldContent value={value} />,
      //   fixed: true,
      //   renderCell: (value: any) => <EditableCell value={value} />,
    },
  ];

  return (
    <>
      {isLoadingItems ? (
        <div className="flex justify-center items-center p-4">
          <FullPageSpinner message="Loading documents..." />
        </div>
      ) : (
        <DashboardLayout headerName={`PO#${id} Overview`}>
          {/* Today's Status Section Placeholder */}
          <section className="mb-8">
            <StatusDashboard />
          </section>

          <section className="mb-8">
            <VendorHeader
              vendor="Vendor Name"
              brand="Rubi"
              shipByDate="4 Mar 25"
              cargoReadyDate="26 Feb 25"
              portOfLoading="CN-SHA"
              destination="AU-MEL"
              fontSize={{
                label: theme.fonts.web.venderDetialsPage.infoHeader.size, // 14px
                value: theme.fonts.web.venderDetialsPage.infoDescription.size, // 18px
                title: theme.fonts.web.venderDetialsPage.label.size, // 16px
                titleValeu: theme.fonts.web.venderDetialsPage.value.size,
              }}
              fontWeight={{
                label: theme.fonts.web.venderDetialsPage.infoHeader.weight,
                value: theme.fonts.web.venderDetialsPage.infoDescription.weight,
                title: theme.fonts.web.venderDetialsPage.label.weight,
                titleValeu: theme.fonts.web.venderDetialsPage.value.weight,
              }}
            />
          </section>

          <section className="mb-8 flex" style={{ justifyContent: "center" }}>
            <div>
              <SpecialButton />
            </div>
          </section>
          <section className="mb-8">
            <DocumentHeader
              Icon={
                <img
                  src={Building}
                  alt="Ship illustration"
                  className="w-20 h-20 object-contain"
                />
              }
              title="SKU Change Request"
              subtitle="SKU units are derived from the uploaded PO"
              showSeeMore={false}
              onSeeMoreClick={() => console.log("See More clicked")}
            />
            <DataTableForPo />
          </section>

          <section className="mb-8 mt-8">
            <DocumentHeader
              Icon={
                <img
                  src={changeRequest}
                  alt="Ship illustration"
                  className="w-25 h-25 object-contain"
                />
              }
              title="Ship-by-date Change Request"
              subtitle="Approve or reject the requested ship mode"
              showSeeMore={false}
              onSeeMoreClick={() => console.log("See More clicked")}
            />
            <div>
              <GuageComponetForPo />
            </div>
          </section>

          <section className="mb-8">
            <DocumentHeader
              Icon={
                <img
                  src={Building}
                  alt="Ship illustration"
                  className="w-10 h-10 object-contain"
                />
              }
              title="Ship Mode Change Request"
              subtitle="Approve or reject the requested Ship-by-Date"
              showSeeMore={false}
              onSeeMoreClick={() => console.log("See More clicked")}
            />
            <DataTableForPo />
          </section>

          <section className="mb-8">
            <div
              className="w-full max-w-7xl mx-auto p-4"
              style={{ borderRadius: "12px" }}
            >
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
                onSeeMoreClick={() => console.log("See More clicked")}
              />
              <DocumentListPro
                documents={[
                  {
                    title: "Commercial Invoice",
                    submissionDate: "19 Feb 2025",
                    onDownload: () =>
                      console.log("Downloading Commercial Invoice"),
                    onView: () => console.log("Viewing Commercial Invoice"),
                  },
                  {
                    title: "Marks and Numbers",
                    submissionDate: "19 Feb 2025",
                    onDownload: () =>
                      console.log("Downloading Marks and Numbers"),
                    onView: () => console.log("Viewing Marks and Numbers"),
                  },
                  {
                    title: "Booking Confirmations",
                    submissionDate: "19 Feb 2025",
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
            </div>
          </section>
        </DashboardLayout>
      )}
    </>
  );
}
