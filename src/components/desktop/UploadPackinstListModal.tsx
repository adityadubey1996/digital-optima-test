"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
// or wherever you import your Shadcn dialog from
import { Button } from "@/components/ui/button";
import React, { useEffect, useRef, useState } from "react";
import DocumentList from "./DocumentationListUpload";
import { ThemedSonnerToaster } from "@/components/ui/toasterComponent";
import { useTheme } from "@/context/ThemeContext";
import DocumentHeader from "@/components/desktop/sectionHeader";
import DOcumentHeaderMobile from "@/components/mobile/sectionHeaderMobile";
import scanIcon from "@/assets/Scanning QR code.svg";
import { SSCCLabelForm } from "@/components/ui/CrearLabelForm";
import { toast } from "sonner";
import useResponsiveSize from "@/hooks/useResponsiveSize";
import AcceptRejectButton from "../ui/AcceptRejectButton";
import OrderHeader from "@/components/desktop/DataTableInfoSection";
import DataChart from "@/components/desktop/dataChart";
import Box from "@/assets/box.svg";
import { DataTableForPo } from "@/components/desktop/DataTableForSkuDesktop";
import { DataTableForPoMobile } from "@/components/mobile/DataTableForSkuMobile";
import { useIsMobile } from "@/hooks/useMobile";
import { usePackingList } from "@/hooks/usePackingList";
import FullPageSpinner from "@/components/ui/FullPageSpinner";
import { Loader2, CheckCircle } from "lucide-react";

interface DocumentsDialogExampleProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  poId?: string | number | null;
  setOpenRow: (value: string | null) => void;
  name?: string | null;
}

export function UploadPackingListModal({
  open,
  setOpen,
  poId = 13,
  setOpenRow,
}: DocumentsDialogExampleProps) {
  const { theme } = useTheme();
  const isMobile = useIsMobile();
  const [enablePreview, setEnablePreview] = useState(false);
  const [enableApprovalReq, setEnableApprovalReq] = useState(false);
  const [enableSubmission, setEnableSubmission] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [data, setData] = useState<any[]>([]);
  const [isSuccess, setIsSuccess] = useState(false);
  const [totalData, setTotalData] = useState<any>({ package_type: "Total" });

  // Use the packing list hook
  const { items, isLoadingItems, isUpdating, error, updateItem, refreshItems } =
    usePackingList(poId || "");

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
        return {
          ...item,
          sku_name: item?.productDetails?.name || '-',
          status:
            Math.abs(item.quantity_variation) > 5 ? "Approval Required" : "OK",
        };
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

  // Fetch data when modal opens and poId changes
  useEffect(() => {
    if (open && poId) {
      refreshItems(poId);
    }
  }, [open, poId, refreshItems]);

  useEffect(() => {
    // Find the close button element after dialog mounts
    const closeButton = document.querySelector(
      '[data-state="open"] button[aria-label="Close"]'
    ) as HTMLButtonElement;
    if (closeButton) {
      closeButtonRef.current = closeButton;
    }
  }, [open]);

  const handleDialogClose = (newOpenState: boolean) => {
    if (!newOpenState) {
      if (setOpenRow) {
        setOpenRow(null);
      }
      setEnablePreview(false);
      setEnableApprovalReq(false);
    }
    setOpen(newOpenState);
  };

  const handleQuantityChange = (updatedRow: any) => {
    // Calculate percentage variation for the updated row
    const per = Math.round(
      (((updatedRow.packed_quantity || 0) - updatedRow.quantity) /
        updatedRow.quantity) *
        100
    );

    // Calculate new totals and update data in a single pass
    let quantity = 0;
    let packed_quantity = 0;
    let material_quantity = 0;
    let quantity_variation = 0;
    let approvalRequired = false;

    const updatedData = data.map((row) => {
      const isUpdatedRow = row._id === updatedRow._id;
      const currentRow = isUpdatedRow
        ? {
            ...updatedRow,
            packed_quantity: updatedRow.packed_quantity || 0,
            material_quantity: updatedRow.material_quantity || 0,
            quantity_variation: per,
            status: Math.abs(per) > 5 ? "Approval Required" : "OK",
          }
        : row;

      // Check if any row needs approval
      if (Math.abs(currentRow.quantity_variation) > 5) {
        approvalRequired = true;
      }

      // Accumulate totals
      quantity += currentRow.quantity || 0;
      packed_quantity += parseInt(currentRow.packed_quantity) || 0;
      material_quantity += parseInt(currentRow.material_quantity) || 0;
      quantity_variation += currentRow.quantity_variation || 0;

      return currentRow;
    });

    // Update approval and submission states
    setEnableApprovalReq(approvalRequired);
    setEnableSubmission(!approvalRequired);
    setData(updatedData);
    setTotalData({
      ...totalData,
      quantity,
      packed_quantity,
      material_quantity,
      quantity_variation,
    });
  };

  const updateQuantity = async (updatedRow: any, enableSuccess: boolean) => {
    if (!poId) return;
    const description = enableSuccess ? "Quantity Pending Approval" : "";
    try {
      await updateItem(updatedRow[0].odooId, enableSuccess, description, data);
      setIsSuccess(true);
      // Note: We don't need to update data state here as it will be updated by the items effect
    } catch (err) {
      // Error is handled by the hook
      console.error("Failed to update item:", err);
      // Revert the local state on error
      refreshItems(poId);
    }
  };

  const mobileHeaderFontSize = "0.8rem";
  const mobileHeaderFontWeight = "600";
  const mobileRowFontSize = "0.7rem";
  const mobileRowFontWeight = "400";

  // Merge table styles
  const defaultStyles = {
    headerFontSize: isMobile
      ? mobileHeaderFontSize
      : theme.fonts.web.heading.size,
    headerFontWeight: isMobile
      ? mobileHeaderFontWeight
      : theme.fonts.web.heading.weight,
    rowFontSize: isMobile ? mobileRowFontSize : theme.fonts.web.body.size,
    rowFontWeight: isMobile ? mobileRowFontWeight : theme.fonts.web.body.weight,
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

  const columns = [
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

  return isMobile ? (
    <>
      <Dialog open={open} onOpenChange={handleDialogClose}>
        <DialogContent
          className="sm:max-w-full w-[90%] h-[90%] overflow-auto"
          style={{
            backgroundColor: theme.colors.thertiary,
            borderRadius: 25,
            display: "flex",
            flexDirection: "column",
            zIndex: 9999999999,
          }}
        >
          {isLoadingItems ? (
            <div className="flex justify-center items-center p-4">
              <FullPageSpinner message="Loading documents..." />
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center px-4">
              {!enablePreview && !isSuccess && (
                <>
                  <section className="mb-8" style={{ width: "85vw" }}>
                    <DOcumentHeaderMobile
                      Icon={
                        <img
                          src={Box}
                          alt="Ship illustration"
                          className="w-10 h-10 object-contain"
                          style={{ height: "3.5rem", width: "3.5rem" }}
                        />
                      }
                      title="SKU Packing List"
                      subtitle="Packing list as uploaded by the vendor"
                      showSeeMore={false}
                      onSeeMoreClick={() => console.log("See More clicked")}
                      containerStyle={{ borderRadius: "35px" }}
                    />
                    <DataTableForPoMobile
                      totalData={totalData}
                      showTotals={true}
                      showActions={false}
                      selectable={false}
                      data={data}
                      columns={columns}
                      handleChange={handleQuantityChange}
                      isLoading={isUpdating}
                      height="auto"
                      name={data.length && data[0].name ? data[0].name : "-"}
                      poNumber={
                        data.length && data[0].odooId ? data[0].odooId : "-"
                      }
                    />
                  </section>
                  <div
                    className="flex gap-4 p-4 justify-center"
                    style={{ width: "100%" }}
                  >
                    {enableApprovalReq && (
                      <AcceptRejectButton
                        approveText="Submit for Approval"
                        approveTextBgColor={theme.colors.primary}
                        enableApprove={true}
                        enableReject={false}
                        onApproveClick={() => setEnablePreview(true)}
                      />
                    )}

                    {enableSubmission && (
                      <AcceptRejectButton
                        approveText={isUpdating ? "Submitting" : "Submit"}
                        approveTextBgColor={theme.colors.primary}
                        enableApprove={true}
                        enableReject={false}
                        onApproveClick={() => updateQuantity(data, false)}
                        disableApprove={isUpdating}
                      />
                    )}
                  </div>
                </>
              )}

              {enablePreview && !isSuccess && (
                <>
                  <section className="mb-8" style={{ width: "80%" }}>
                    <DataTableForPoMobile
                      totalData={totalData}
                      showTotals={true}
                      showActions={false}
                      selectable={false}
                      data={data}
                      columns={previewColumns}
                      handleChange={handleQuantityChange}
                      isLoading={isUpdating}
                      height="auto"
                      showDetailedPackingList={true}
                      name={data.length && data[0].name ? data[0].name : "-"}
                      poNumber={
                        data.length && data[0].odooId ? data[0].odooId : "-"
                      }
                    />
                  </section>
                  <div
                    className="flex gap-4 p-4 justify-center"
                    style={{ width: "100%" }}
                  >
                    <AcceptRejectButton
                      approveText="Submit"
                      rejectText="Cancel"
                      approveTextBgColor={theme.colors.primary}
                      onApproveClick={() => updateQuantity(data, true)}
                      onRejectClick={() => setEnablePreview(false)}
                    />
                  </div>
                </>
              )}

              {isSuccess && (
                <div className="flex flex-col items-center justify-center h-full p-4">
                  <CheckCircle size={96} color="#00C851" />
                  <div className="text-2xl font-bold mt-8 mb-12 text-center">
                    POLine successfully Update
                  </div>
                  <Button
                    size="desktop"
                    style={{
                      fontSize: `16px`,
                      width: "100%",
                      fontWeight: "600",
                      backgroundColor: theme.colors.primary,
                      color: "white",
                      padding: "0.5rem 2rem",
                    }}
                    onClick={() => handleDialogClose(false)}
                  >
                    Go Back
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
      <ThemedSonnerToaster
        toastBgColor="#333"
        toastTextColor="#fff"
        position="top-right"
      />
    </>
  ) : (
    <>
      <Dialog open={open} onOpenChange={handleDialogClose}>
        <DialogContent
          className="sm:max-w-full w-[90%] h-[90%] overflow-auto"
          style={{
            backgroundColor: theme.colors.thertiary,
            borderRadius: 25,
            display: "flex",
            flexDirection: "column",
            zIndex: 9999999999,
          }}
        >
          {isLoadingItems ? (
            <div className="flex justify-center items-center p-4">
              <FullPageSpinner message="Loading documents..." />
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center px-4">
              {!enablePreview && !isSuccess && (
                <>
                  <section className="mb-8" style={{ width: "80%" }}>
                    <DocumentHeader
                      Icon={
                        <img
                          src={Box}
                          alt="Ship illustration"
                          className="w-10 h-10 object-contain"
                          style={{ height: "3.5rem", width: "3.5rem" }}
                        />
                      }
                      title="SKU Packing List"
                      subtitle="Packing list as uploaded by the vendor"
                      showSeeMore={false}
                      onSeeMoreClick={() => console.log("See More clicked")}
                      containerStyle={{ borderRadius: "35px" }}
                    />
                    <DataTableForPo
                      totalData={totalData}
                      showTotals={true}
                      showActions={false}
                      selectable={false}
                      data={data}
                      columns={columns}
                      handleChange={handleQuantityChange}
                      isLoading={isUpdating}
                      height="auto"
                      name={data.length && data[0].name ? data[0].name : "-"}
                      poNumber={
                        data.length && data[0].odooId ? data[0].odooId : "-"
                      }
                    />
                  </section>
                  <div
                    className="flex gap-4 p-4 justify-center"
                    style={{ width: "100%" }}
                  >
                    {enableApprovalReq && (
                      <AcceptRejectButton
                        approveText="Submit for Approval"
                        approveTextBgColor={theme.colors.primary}
                        enableApprove={true}
                        enableReject={false}
                        onApproveClick={() => setEnablePreview(true)}
                      />
                    )}

                    {enableSubmission && (
                      <AcceptRejectButton
                        approveText={isUpdating ? "Submitting" : "Submit"}
                        approveTextBgColor={theme.colors.primary}
                        enableApprove={true}
                        enableReject={false}
                        onApproveClick={() => updateQuantity(data, false)}
                        disableApprove={isUpdating}
                      />
                    )}
                  </div>
                </>
              )}

              {enablePreview && !isSuccess && (
                <>
                  <section className="mb-8" style={{ width: "80%" }}>
                    <DataTableForPo
                      totalData={totalData}
                      showTotals={true}
                      showActions={false}
                      selectable={false}
                      data={data}
                      columns={previewColumns}
                      handleChange={handleQuantityChange}
                      isLoading={isUpdating}
                      height="auto"
                      showDetailedPackingList={true}
                      name={data.length && data[0].name ? data[0].name : "-"}
                      poNumber={
                        data.length && data[0].odooId ? data[0].odooId : "-"
                      }
                    />
                  </section>
                  <div
                    className="flex gap-4 p-4 justify-center"
                    style={{ width: "100%" }}
                  >
                    <AcceptRejectButton
                      approveText="Submit"
                      rejectText="Cancel"
                      approveTextBgColor={theme.colors.primary}
                      onApproveClick={() => updateQuantity(data, true)}
                      onRejectClick={() => setEnablePreview(false)}
                    />
                  </div>
                </>
              )}

              {isSuccess && (
                <div className="flex flex-col items-center justify-center h-full p-4">
                  <CheckCircle size={96} color="#00C851" />
                  <div className="text-2xl font-bold mt-8 mb-12 text-center">
                    POLine successfully Update
                  </div>
                  <Button
                    size="desktop"
                    style={{
                      fontSize: `16px`,
                      width: "100%",
                      fontWeight: "600",
                      backgroundColor: theme.colors.primary,
                      color: "white",
                      padding: "0.5rem 2rem",
                    }}
                    onClick={() => handleDialogClose(false)}
                  >
                    Go Back
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
      <ThemedSonnerToaster
        toastBgColor="#333"
        toastTextColor="#fff"
        position="top-right"
      />
    </>
  );
}
