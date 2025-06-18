"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import useResponsiveSize from "@/hooks/useResponsiveSize";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import inProgress from "@/assets/In Progress.svg";
import { useTheme } from "@/context/ThemeContext";

interface OrderHeaderProps {
  poNumber: string;
  buyer?: string;
  brand?: string;
  productName: string;
  color?: string;
  colors?: string[];
  orderDetails: {
    totalPoQuantity: number | string | null;
    totalPackedQuantity: number | string | null;
    netWeight: number | string | null;
    grossWeight: number | string | null;
    cartonQuantity: number | string | null;
    cartonMeasurement: number | string | null;
  };
  onAction?: () => void;
  styles?: {
    backgroundColor?: string;
    textColor?: string;
    fontSize?: string;
    fontWeight?: string;
    actionButtonColor?: string;
    actionButtonTextColor?: string;
  };
  ActionButtonText?: string;
  showActionButton?: boolean;
  showPo?: boolean;
  showBrand?: boolean;
  showBuyer?: boolean;
  selectionLabelText?: string;
  selectionLabelStyle?: React.CSSProperties;
  enableDropDown?: false;
  vendor?: string;
  shipByDate?: string;
}

export default function OrderHeader({
  poNumber,
  buyer,
  brand,
  productName,
  color,
  colors = [],
  orderDetails,
  onAction,
  styles = {},
  ActionButtonText,
  showActionButton = true,
  showPo = true,
  showBrand = true,
  showBuyer = true,
  selectionLabelText = undefined,
  selectionLabelStyle,
  enableDropDown = false,
  vendor = '-',
  shipByDate = '-'
}: OrderHeaderProps) {
  const { theme } = useTheme();

  const [selectedColor, setSelectedColor] = useState(color);
  const fontSize = useResponsiveSize(14, 16);
  const fSize = useResponsiveSize(40, 70);

  const {
    backgroundColor = "#E8EEFF",
    textColor = "#1E1E1E",
    fontSize: customFontSize = `${fontSize}px`,
    fontWeight = "400",
    actionButtonColor = "#FFE5E5",
    actionButtonTextColor = "#1E1E1E",
  } = styles;

  return (
    <div
      style={{
        backgroundColor,
        color: textColor,
        fontSize: customFontSize,
        fontWeight,
        padding: "24px",
        borderRadius: "8px",
        position: "relative",
        display: "flex",
        justifyContent: "space-between",
        flexDirection: "column",
      }}
    >
      {/* Top Section */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        {showPo ? (
          <h1 style={{ fontSize: "24px", fontWeight: "700", alignContent: 'center' }}>
            PO: {poNumber}
          </h1>
        ) : null}

        {/* Action Button */}
        {showActionButton && (
          <Button
            variant="primary"
            size="desktop"
            style={{
              backgroundColor: actionButtonColor,
              color: actionButtonTextColor,
              borderRadius: "9999px",
              boxShadow: "0px 28.557px 42.836px 14.279px rgba(0, 0, 0, 0.15)",
              padding: "0px 12px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: "1.35rem",
              maxWidth: "70%",
            }}
            onClick={onAction}
          >
            {/* Icon placeholder - replace with your SVG */}
            <div
              style={{
                width: `${fSize}px`,
                height: `${fSize}px`,
                position: "relative",
              }}
            >
              <img src={inProgress} style={{ height: "100%", width: "100%" }} />
            </div>
            Action Required: <span style={{fontWeight: "600",}}>Approve Quantity Variation</span>
          </Button>
        )}
      </div>
      {/* Bottom Section */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          paddingTop: "20px"
        }}
      >
        <p>Shipper: {vendor}</p>
        <p>Buyer: {buyer}</p>
        <p>Brand: {brand}</p>
        <p>Ship-by-Date: {shipByDate}</p>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <span style={{ color: "#4B5563" }}>{label}:</span>
      <span style={{ fontWeight: "500" }}>{value}</span>
    </div>
  );
}
