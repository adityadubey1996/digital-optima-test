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
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { usePackingList } from "@/hooks/usePackingList";
import SectionLoader from "@/components/ui/SectionLoader";
import moment from "moment";
import { format } from "date-fns";

type POStatusType = "pending_approval" | "rejected" | "approved";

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
  const { isLoadingPoByStatus, getPurchaseOrdersByStatus } = usePackingList("");
  const [pendingApprovalPOs, setPendingApprovalPOs] = useState<
    PendingApprovalPO[]
  >([]);
  const { userId } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    getPurchaseOrdersByStatus(userId || "", "pending_approval")
      .then((data) => {
        // Assuming the data returned by getPoByStatus is in the format expected by PurchaseOrderTableExample
        setPendingApprovalPOs(transformPoByStatusData(data));
      })
      .catch((err) => {
        console.error("Failed to fetch pending approval POs:", err);
        setError("Failed to fetch PO's");
      });
  }, [getPurchaseOrdersByStatus]);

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
        poNumber: item.odooId || "-",
        brand: item.brand || "-",
        shipByDate: formattedDate,
        changeRequest: item.description || "-",
        status: POSTATUS[item.po_status as keyof typeof POSTATUS] || "-",
        action: "Send Reminder",
        origin: item.origin || "-",
        destination: item.destination || "-",
      };
    });
  };

  return (
    <DashboardLayout headerName="Vendors Ship-By-Date Overview">
      {/* Today's Status Section Placeholder */}
      <section className="mb-8">
        <StatusDashboard />
      </section>

      {/* Task Card Section Placeholder */}
      <section className="mb-16">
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
            title="Urgent Tasks"
            subtitle="Actions these PO's to avoid any delays to the shipment    "
            onSeeMoreClick={() => console.log("See More clicked")}
          />
          <div
            className="app"
            style={{
              width: "100%",
              margin: "0 auto",
              padding: "20px",
              background: theme.colors.thertiary,
              borderRadius: "15px",
            }}
          >
            {isLoadingPoByStatus ? (
              <SectionLoader />
            ) : error ? (
              <div className="text-red-500 p-4">{error}</div>
            ) : pendingApprovalPOs.length === 0 ? (
              <div className="text-gray-500 p-4">No urgent tasks found</div>
            ) : (
              <Slider>
                {pendingApprovalPOs.map((task) => (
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
                      navigate(`/buyer/poDetails/${task.id}`, { state: { isPendingApprovalPO : true}});
                    }}
                  />
                ))}
              </Slider>
            )}
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}
