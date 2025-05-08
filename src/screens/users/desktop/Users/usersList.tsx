

"use client"

import { useState } from "react"
import { ScrollableDataTable } from "@/components/ui/scrollable-ui"
import { useIsMobile } from "@/hooks/useMobile"
import useResponsiveSize from "@/hooks/useResponsiveSize"
interface UserData {
    name: string
    email: string
    roles: string
    status: string
}

interface ExampleScrollableTableProps {
    showActions?: boolean;
    showTotals?: boolean;
    height?: string;
    customActions?: () => React.ReactElement | null;
    actionFlag?: string;
    customStyle?: React.CSSProperties;
    customContainerStyle?: React.CSSProperties;
    showDownloadButton?: boolean;
}

const columns = [
    { header: "Name", accessor: "name", width: "80px", fixed: true, editable: true, type: 'text' },
    { header: "Email", accessor: "email", width: "80px", fixed: true },
    { header: "Role(s)", accessor: "roles", width: "120px" },
    { header: "Status", accessor: "status", width: "150px" },
]

//test code to generate random users

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function generateRandomName(nameList: any) {
    if (!nameList || nameList.length === 0) {
      return "No names available";
    }
    const randomIndex = Math.floor(Math.random() * nameList.length);
    return nameList[randomIndex];
  }
  
  const firstNames = ["Alice", "Bob", "Charlie", "David", "Emily", "Fiona", "George", "Hannah", "Ian", "Jane"];
  const lastNames = ["Smith", "Jones", "Williams", "Brown", "Davis", "Miller", "Wilson", "Moore", "Taylor", "Anderson"];
  
  function generateUsers():UserData {
      const firstName = generateRandomName(firstNames);
      const lastName = generateRandomName(lastNames);
      return {
        name: `${firstName} ${lastName}`,
        email: `${firstName}.${lastName}`.toLowerCase() + '@example.com',
        roles: Math.random() > 0.5 ? "Nippon Express" : "Shia",
        status: Math.random() > 0.5 ? "Active" : "Inactive",
      };
  }

//test code to generate random users

export default function ExampleScrollableTable({
    height = "400px",
    customStyle,
    customContainerStyle,
}: ExampleScrollableTableProps): React.ReactElement {
    const isMobile = useIsMobile()
    // Generate 20 rows of product data using the generateRandomData function
    const [tableData, setTableData] = useState<UserData[]>(
        Array(20)
            .fill(null)
            .map(generateUsers)
    )

    const rowFontSize = useResponsiveSize(10, 15)
    const headerFontSize = useResponsiveSize(10, 16)

    return (
        <div className="p-6" style={isMobile ? {
            borderRadius: "15px",
            paddingTop: '0px',
            ...customContainerStyle,
        } : {

            // background: theme.colors.dataTableBackground, 
            borderRadius: "15px",
            ...customContainerStyle,
        }}>
            <ScrollableDataTable
                selectable={false}
                columns={columns as any}
                data={tableData.map((data: any) => {
                    return {
                        ...data, onApprove: (row: any) => {
                            console.log('onApprovedsfsdfsfsdfsdfsdfs', row)
                        },
                        onReject: (row: any) => {
                            console.log('onRejectsdfsdfsdfsdfsdfds', row)

                        },
                        View: (row: any) => {
                            console.log('Viewefdsfsdfsd', row)
                        },
                        Download: (row: any) => {
                            console.log('Downloadfsdfsdf', row)
                        },

                        SubmitDocs: (row: any) => {
                            console.log('SubmitDocs', row)
                        },
                        PrintSSCC: (row: any) => {
                            console.log('PrintSSCC', row)

                        },
                        RequestAirShipment: (row: any) => {
                            console.log('RequestAirShipment', row)
                        },

                        UploadPackingList: (row: any) => {
                            console.log('UploadPackingList', row)
                        },


                        BookCargo: (row: any) => {
                            console.log('BookCargo', row)

                        },

                    }
                })}
                height={height}
                width="100%"
                tableStyles={{
                    headerFontSize: `${headerFontSize}px`,
                    headerFontWeight: "600",
                    rowFontSize: `${rowFontSize}px`,
                    rowFontWeight: "400",
                    svgSize: "1.2rem",
                    checkboxSize: "1.1rem",
                    ...customStyle,
                }}
            />
        </div>
    )
}