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
import DocumentListPro from "@/components/ui/documentListNew";
import { usePODocuments } from "@/hooks/usePODocuments";
import { useEffect } from "react";
import { toast } from "sonner";
import SectionLoader from "@/components/ui/SectionLoader";

export default function Home() {
  const { theme } = useTheme();
  const poId = ""; // This should come from your route params or props
  const {
    documents,
    isLoadingAllDocuments,
    downloadDocument,
    getViewUrl,
    fetchAllDocuments,
  } = usePODocuments(poId);

  useEffect(() => {
    fetchAllDocuments();
  }, [poId, fetchAllDocuments]);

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

  // Group documents by odooId
  const groupedDocuments = documents.reduce((acc, doc) => {
    const key = doc.odooId || "Unknown";
    if (!acc[key]) acc[key] = [];
    acc[key].push(doc);
    return acc;
  }, {} as Record<string, typeof documents>);

  return (
    <DashboardLayout title="Buyer">
      {/* Today's Status Section Placeholder */}
      <section className="mb-1 p-4" style={{ paddingBottom: "0px" }}>
        <StatusDashboard />
      </section>
      {isLoadingAllDocuments ? (
        <div className="flex justify-center items-center p-4">
          <SectionLoader message="Loading documents..." />
        </div>
      ) : documents.length === 0 ? (
        <div className="text-gray-500 p-4">Sorry no documents found</div>
      ) : (
        Object.entries(groupedDocuments).map(([odooId, docs]) => (
          <section className="mb-1 p-4">
            <div
              className="w-full max-w-7xl mx-auto p-4"
              style={{
                background: theme.colors.thertiary,
                borderRadius: "15px",
              }}
            >
              <div
                style={{
                  fontSize: "1rem",
                  fontWeight: "700",
                  padding: "0rem 2rem",
                }}
              >
                PO: {odooId}
              </div>
              <DocumentListPro
                documents={docs.map((doc) => ({
                  title: doc.documentType,
                  submissionDate: new Date(doc.uploadedAt).toLocaleDateString(
                    "en-GB",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }
                  ),
                  onDownload: () => handleDownload(doc._id || ""),
                  onView: () => handleView(doc._id || ""),
                }))}
                showIcons={true}
                showSubmittedText={true}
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
                      mobile: "0.65rem",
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
                    container: "0rem",
                  },
                }}
              />
            </div>
          </section>
        ))
      )}
    </DashboardLayout>
  );
}
