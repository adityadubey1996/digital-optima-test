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
import { useLocation, useNavigate, useParams } from "react-router-dom";
import VendorHeader from "../../../../components/mobile/VendorDetails";
import SpecialButton from "./CustomButton";
import inProgress from "@/assets/In Progress.svg";
import { DataTableForPo } from "./DataTable";
import changeRequest from "@/assets/Delivery and online parcel tracking.svg";
import { GuageComponetForPo } from "./GuageComponentForPo";
import Building from "@assets/boxes_with_labels.svg";
import DataTableForPo2 from "./DataTableForPo2";
import DocumentListPro from "@/components/ui/documentListNew";
import { CheckCircle, Loader2, XCircle } from "lucide-react";
import { useEffect, useLayoutEffect, useState } from "react";
import { usePackingList } from "@/hooks/usePackingList";
import FullPageSpinner from "@/components/ui/FullPageSpinner";
import { ConfirmModal } from "@/components/shared/ConfirmRejectModal";
import toast from "react-hot-toast";
import SectionLoader from "@/components/ui/SectionLoader";
import { formatDate } from "@/utils/dateUtils";
import { usePODocuments } from "@/hooks/usePODocuments";
import { PODocumentType } from "@/api/purchaseOrders";
import { useShipDate } from "@/context/ShipDateContext";

export default function Home() {
  const { theme } = useTheme();
  const { id } = useParams();
  const { state } = useLocation();
  const { selectedDate } = useShipDate();
  const navigate = useNavigate();
  const isPendingApprovalPO = state?.isPendingApprovalPO || false;

  const [data, setData] = useState<any[]>([]);
  const [totalData, setTotalData] = useState<any>({
    quantity: 0,
    packed_quantity: 0,
    material_quantity: 0,
  });
  const [showAcceptModel, setShowAcceptModel] = useState(false);
  const [showRejectModel, setShowRejectModel] = useState(false);

  // Use the packing list hook
  const { items, isLoadingItems, refreshItems, approveItem, rejectItem } =
    usePackingList(id || "");

  const { documents, isLoadingDocuments, downloadDocument, getViewUrl } =
    usePODocuments(id);

  const documentTypes: { type: PODocumentType; title: string }[] = [
    { type: "COMMERCIAL_INVOICE", title: "Commercial Invoice" },
    { type: "MARKS_AND_NUMBERS", title: "Marks and Numbers" },
    { type: "BOOKING_CONFIRMATION", title: "Booking Confirmation" },
  ];

  const handleDownload = async (documentId: string) => {
    try {
      await downloadDocument(documentId);
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  const handleView = async (documentId: string) => {
    try {
      const viewUrl = await getViewUrl(documentId);
      window.open(viewUrl, "_blank");
    } catch (error) {
      console.error("View failed:", error);
    }
  };

  useLayoutEffect(() => {
    if (id) {
      refreshItems(id, isPendingApprovalPO);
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
        return { ...item, sku_name: item?.productDetails?.name || '-', status: "-" };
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

  const handleConfirmAction = (comment: string, isReject: boolean) => {
    if (isReject) {
      rejectItem(id, comment, items);
    } else {
      approveItem(id, comment, items);
    }
    setShowAcceptModel(false);
    setShowRejectModel(false);
    navigate(`/buyer/poDetails/${id}`);
  };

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
      accessor: "sku_name",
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

  return (
    <>
      <DashboardLayout subtitle={`PO#${id} Overview`} title="Buyer">
        {/* Today's Status Section Placeholder */}
        <section className="mb-1 p-4" style={{ paddingBottom: "0px" }}>
          <StatusDashboard />
        </section>

        <section className="mb-1 p-4" style={{ paddingTop: "0px" }}>
          <VendorHeader
            vendor={
              data && data.length && data[0]?.vendorName
                ? data[0].vendorName
                : "-"
            }
            brand={data && data.length && data[0].brand ? data[0].brand : "-"}
            shipByDate={formatDate(selectedDate) || "-"
            }
            cargoReadyDate={
              data && data.length && data[0]?.cargoReadyDate
                ? data[0].cargoReadyDate
                : "-"
            }
            portOfLoading={
              data && data.length && data[0]?.origin ? data[0].origin : "-"
            }
            destination={
              data && data.length && data[0]?.destination
                ? data[0].destination
                : "-"
            }
          />
        </section>

        <section className="mb-1 p-4" style={{ padding: "0rem 1rem 3rem" }}>
          <SpecialButton />
        </section>
        <section
          className="mb-1"
          style={{
            background: theme.colors.thertiary,
            borderRadius: "30px",
            position: "relative",
          }}
        >
          {data &&
            data[0]?.approvalStatus === "pending_approval" && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  height: "30px",
                }}
              >
                <Button
                  variant="primary"
                  size="desktop"
                  style={{
                    backgroundColor: "#FFE5E5",
                    color: "#1E1E1E",
                    borderRadius: "15px",
                    boxShadow: "0px 10px 15px 5px rgba(0, 0, 0, 0.15)",
                    padding: "8px 24px",
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    fontSize: "0.8rem",
                    fontWeight: "600",
                    transform: "translate(0px, -70%)",
                    height: "50px",
                  }}
                  onClick={() => {
                    console.log("on Action click");
                  }}
                >
                  {/* Icon placeholder - replace with your SVG */}
                  <div
                    style={{
                      width: `2.5rem`,
                      height: `2.5rem`,
                      position: "relative",
                    }}
                  >
                    <img
                      src={inProgress}
                      style={{ height: "100%", width: "100%" }}
                    />
                  </div>
                  {`Action Required: Approve Quantity Variation`}
                </Button>
              </div>
            )}
          <DocumentHeader
            Icon={
              <img
                src={Building}
                alt="Ship illustration"
                className="w-10 h-10 object-contain"
              />
            }
            title={
              data &&
              data.length &&
              data[0]?.approvalStatus === "pending_approval"
                ? "SKU Change Request" : data[0]?.approvalStatus === "rejected"
                ? "Cancelled/Rejected PO" : data[0]?.approvalStatus === "approved" ? "SKU Approved Request" : "-"
            }
            subtitle="SKU units are derived from the uploaded PO"
            showSeeMore={false}
            onSeeMoreClick={() => console.log("See More clicked")}
            containerStyle={{
              padding: "0.5rem 1rem 2rem 1rem",
            }}
          />
          {isLoadingItems ? (
            <div className="flex justify-center items-center p-4">
              <SectionLoader message="Loading documents..." />
            </div>
          ) : items.length === 0 ? (
            <div className="text-gray-500 p-4">Sorry no details found</div>
          ) : (
            <>
              <DataTableForPo
                totalData={totalData}
                showTotals={false}
                showActions={false}
                selectable={false}
                data={data}
                columns={previewColumns}
                height="auto"
                isPendingApprovalPO={
                  data &&
                  data.length &&
                  data[0]?.approvalStatus === "pending_approval"
                }
                onApprove={() => setShowAcceptModel(true)}
                onReject={() => setShowRejectModel(true)}
              />
            </>
          )}
        </section>
        <section style={{ height: "50px" }} />

        {/* <section
          className="mb-1"
          style={{ borderRadius: "30px", position: "relative" }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              height: "30px",
            }}
          >
            <Button
              variant="primary"
              size="desktop"
              style={{
                backgroundColor: "#FFE5E5",
                color: "#1E1E1E",
                borderRadius: "15px",
                boxShadow: "0px 10px 15px 5px rgba(0, 0, 0, 0.15)",
                padding: "8px 24px",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                fontSize: "0.8rem",
                fontWeight: "600",
                transform: "translate(0px, -70%)",
                height: "50px",
              }}
              onClick={() => {
                console.log("on Action click");
              }}
            >
              {/* Icon placeholder - replace with your SVG 
              <div
                style={{
                  width: `2.5rem`,
                  height: `2.5rem`,
                  position: "relative",
                }}
              >
                <img
                  src={inProgress}
                  style={{ height: "100%", width: "100%" }}
                />
              </div>
              {`Action Required: Approve Ship-by-Date`}
            </Button>
          </div>
          <DocumentHeader
            Icon={
              <img
                src={changeRequest}
                alt="Ship illustration"
                className="w-10 h-10 object-contain"
              />
            }
            title="Ship-by-date Change Request"
            subtitle="Approve or reject the requested ship mode"
            showSeeMore={false}
            onSeeMoreClick={() => console.log("See More clicked")}
            containerStyle={{
              padding: "0.5rem 1rem 0rem 1rem",
            }}
          />
          <GuageComponetForPo />
        </section>

        <section style={{ height: "50px" }} /> */}

        {/* <section
          className="mb-1"
          style={{ borderRadius: "30px", position: "relative" }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              height: "30px",
            }}
          >
            <Button
              variant="primary"
              size="desktop"
              style={{
                backgroundColor: "#FFE5E5",
                color: "#1E1E1E",
                borderRadius: "15px",
                boxShadow: "0px 10px 15px 5px rgba(0, 0, 0, 0.15)",
                padding: "8px 24px",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                fontSize: "0.8rem",
                fontWeight: "600",
                transform: "translate(0px, -70%)",
                height: "50px",
              }}
              onClick={() => {
                console.log("on Action click");
              }}
            >
              {/* Icon placeholder - replace with your SVG 
              <div
                style={{
                  width: `2.5rem`,
                  height: `2.5rem`,
                  position: "relative",
                }}
              >
                <img
                  src={inProgress}
                  style={{ height: "100%", width: "100%" }}
                />
              </div>
              {`Action Required: Approve Quantity Variation`}
            </Button>
          </div>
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
            containerStyle={{
              padding: "0.5rem 1rem 2rem 1rem",
            }}
          />
          <DataTableForPo2 />
        </section> */}
        <section className="mb-1 p-4">
          <div className="w-full max-w-7xl mx-auto p-2">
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
              showSeeMore={false}
              showSeeMoreIcon
              onSeeMoreClick={() => console.log("See More clicked")}
            />
            {isLoadingDocuments ? (
              <div className="flex justify-center items-center p-4">
                <SectionLoader message="Loading documents..." />
              </div>
            ) : documents.length === 0 ? (
              <div className="text-gray-500 p-4">Sorry no documents found</div>
            ) : (
              <DocumentListPro
                documents={documents.map((doc) => {
                  const docType = documentTypes.find(
                    (d) => d.type === doc.type
                  );
                  return {
                    title: docType?.title || "-",
                    submissionDate: formatDate(doc.uploadedAt),
                    onView: () => handleView(doc.id || ""),
                    onDownload: () => handleDownload(doc.id || ""),
                  };
                })}
                showIcons={true}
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
        {showAcceptModel && (
          <ConfirmModal
            showModal={showAcceptModel}
            title="Are you sure you want to approve this request?"
            onClose={() => {
              setShowAcceptModel(false);
            }}
            description="This action cannot be undone."
            confirmLabel="Approve"
            confirmVariant="approve"
            onConfirm={(comment) => {
              if (comment && comment.length > 0 && comment.trim() !== "") {
                handleConfirmAction(comment, false);
              } else {
                toast.error("Please enter a comment to approve");
              }
            }}
            headerIcon={<CheckCircle className="h-6 w-6 text-green-600" />}
          />
        )}

        {showRejectModel && (
          <ConfirmModal
            showModal={showRejectModel}
            onClose={() => {
              setShowRejectModel(false);
            }}
            title="Are you sure you want to reject this request?"
            description="This action cannot be undone."
            confirmLabel="Reject"
            confirmVariant="reject"
            isReject
            onConfirm={(comment) => {
              if (comment && comment.length > 0 && comment.trim() !== "") {
                handleConfirmAction(comment, true);
              } else {
                toast.error("Please enter a comment to reject");
              }
            }}
            headerIcon={<XCircle className="h-6 w-6 text-red-600" />}
          />
        )}
      </DashboardLayout>
    </>
  );
}
