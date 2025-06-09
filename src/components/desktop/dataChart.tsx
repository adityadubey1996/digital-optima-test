"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { ScrollableDataTable } from "@/components/ui/scrollable-ui"
import GenericInput from "../ui/InputField"
import { Button } from "../ui/button"
import { useTheme } from "@/context/ThemeContext"
import useResponsiveSize from "@/hooks/useResponsiveSize"
import { ConfirmModal } from "../shared/ConfirmRejectModal"
import { CheckCircle, XCircle } from 'lucide-react'
import { useIsMobile } from "@/hooks/useMobile"
import { CargoDateModal } from './CargoDateModal'
import { SelectionMode } from '@/components/ui/calenderProps'
import { CargoDateModalMultipalPO } from '@/components/desktop/CargoDateModalMultiplePo';
import { DocumentsDialogExample } from "@/components/desktop/uploadDocumentModal"
import { CreateLabelModalComponent } from "./CreateLabalComponentDesktop"
import { RequestByAir } from './RequestByAirComponent'
import { UploadPackingListModal } from "./UploadPackinstListModal"
import FullPageSpinner from '@/components/ui/FullPageSpinner'
import { usePODocuments } from '@/hooks/usePODocuments'
import { toast } from 'react-hot-toast'
import { PODocumentType } from "@/api/purchaseOrders"
import { format } from 'date-fns'
import { useBookingWindow } from '@/hooks/useBookingWindow'
import { useShipDate } from '@/context/ShipDateContext'

interface ProductData {
    id: number
    size: string
    poQuantity: number
    vendorQuantity: number
    variation: number
    status: "approved" | "pending"
    sku: string
    color: string
    material: string
    weight: number
    price: number
    inStock: boolean
    lastUpdated: string
    purchseOrderId?: string
    onApprove?: (data: any) => void
    onReject?: (data: any) => void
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
    data?: any[];
    columns?: any[];
    fixedColumns?: string[];
    onSelectionChange?: (selected: any[]) => void;
    isLoading?: boolean;
    onApprove?: (row: any) => void;
    onReject?: (row: any) => void;
    availableDates?: Date[];
    blockedDates?: Date[];
    selectable?:boolean;
    handleChange?: (row: any) => void;
    totalData?: any[];
}

const columns = [
    { header: "SKU Code", accessor: "sku_code", width: "80px", fixed: true },
    { header: "SKU Description", accessor: "sku_description", width: "80px", fixed: true, editable: true, type: 'text' },
    { header: "SKU Attributes", accessor: "sku_attributes", width: "120px", editable: true, type: 'number' },
    { header: "Unit of Measure", accessor: "unit_of_measure", width: "150px", editable: true, type: 'number' },
    { header: "Packaging Type", accessor: "package_type", width: "100px" },
    { header: "PO Quantity", accessor: "quantity_available", width: "150px", editable: true, type: 'text' },
    { header: "Packed Quantity", accessor: "packed_quantity", width: "100px", editable: true, type: 'text' },
    { header: "Quantity Variation", accessor: "quantity_variation", width: "120px", editable: true, type: 'text' },
    { header: "UOM per Carton", accessor: "uom_per_package", width: "120px", editable: true, type: 'number' },
    { header: "Carton Quantity", accessor: "price", width: "100px", editable: true, type: 'number' },
]

// Function to generate random product data
const generateRandomData = (): ProductData => ({
    id: Math.floor(Math.random() * 1000) + 1,
    size: ["XS", "S", "M", "L", "XL"][Math.floor(Math.random() * 5)],
    poQuantity: Math.floor(Math.random() * 1000) + 100,
    vendorQuantity: Math.floor(Math.random() * 1000) + 100,
    variation: Math.floor(Math.random() * 10),
    status: Math.random() > 0.5 ? "approved" : "pending",
    sku: `SKU-${Math.random().toString(36).substr(2, 9)}`,
    color: ["Red", "Blue", "Green", "Yellow", "Black"][Math.floor(Math.random() * 5)],
    material: ["Cotton", "Polyester", "Wool", "Silk", "Linen"][Math.floor(Math.random() * 5)],
    weight: Math.floor(Math.random() * 500) + 100,
    price: Math.floor(Math.random() * 100) + 20,
    inStock: Math.random() > 0.3,
    purchseOrderId: '6832b9f2c3dab88ea871358f',
    lastUpdated: new Date(Date.now() - Math.floor(Math.random() * 10000000000))
        .toISOString()
        .split("T")[0]

})

export default function ExampleScrollableTable({ 
    showActions = true,
    showTotals = true,
    height = "400px",
    customActions = () => null,
    actionFlag,
    customStyle,
    customContainerStyle,
    showDownloadButton,
    data,
    columns,
    fixedColumns,
    onSelectionChange,
    isLoading = false,
    onApprove,
    onReject,
    selectable = true,
    handleChange,
    totalData
}: ExampleScrollableTableProps): React.ReactElement {
    const { theme } = useTheme()
    const isMobile = useIsMobile()
    const { selectedDate } = useShipDate()
    const { getAvailableDates, getBlockedDates } = useBookingWindow()
    const { refreshDocuments, uploadDocument, downloadDocument, documents, isLoadingDocuments: documentsLoading, isUploading, isDownloading, } = usePODocuments('')

    // Calculate available and blocked dates using the hook
    const availableDates = React.useMemo(() => {
      
        return getAvailableDates(new Date(selectedDate));
    }, [selectedDate, getAvailableDates]);

    const blockedDates = React.useMemo(() => {
       
        return getBlockedDates(new Date(selectedDate));
    }, [selectedDate, getBlockedDates]);

    const [tableData, setTableData] = useState<any[]>([]);
    const [selectedRows, setSelectedRows] = useState<any[]>([]);
    const [showAcceptModel, setShowAcceptModel] = useState(false);
    const [showRejectModel, setShowRejectModel] = useState(false);
    const [openedRow, setOpenedRow] = useState<any>(null);
    const [isBookCargoModalOpen, setIsBookCargoModalOpen] = useState(false);
    const [isMultiplBookingModalOpen, setIsMultiplBookingModalOpen] = useState(false);
    const [selectionMode, setSelectionMode] = useState<SelectionMode>("single");
    const [selectedPoId, setSelectedPoId] = useState<string | null>(null);
    const [isDocumentListupload, setIsDocumentListupload] = useState(false);
    const [isCreateLabelModalComponent, setIsCreateLabelModalComponent] = useState(false);
    const [isRequestAir, setIsrequestAir] = useState(false);
    const [uploadPackinglistModal, setUploadPackinglistModal] = useState(false);
  
    useEffect(() => {
        if ((data && data.length > 0 && (!columns || columns.length === 0)) || (!data && columns && columns.length > 0)) {
            return;
        }
        if (data && data.length === 0) {
            return;
        }
        const transformedData = data && data.length > 0 ? data : Array(20).fill(null).map(generateRandomData);
        setTableData(transformedData);
    }, [data, columns]);

    useEffect(() => {
        if(!isDocumentListupload) {
            document.body.removeAttribute("style");
        }
      }, [isDocumentListupload]);

    const handleRowChange = (updatedRow: any) => {
        if (handleChange) {
            handleChange(updatedRow);
        } else {
            setTableData((prevData) =>
                prevData.map((row) => (row.id === updatedRow.id ? updatedRow : row))
            );
        }
    };

    const handleApprove = (row: any) => {
        setOpenedRow(row);
        setShowAcceptModel(true);
    };

    const handleReject = (row: any) => {
        setOpenedRow(row);
        setShowRejectModel(true);
    };

    const handleConfirmAction = (comment: string, isReject: boolean) => {
        if (isReject) {
            onReject?.({ ...openedRow, comment });
        } else {
            onApprove?.({ ...openedRow, comment });
        }
        setShowAcceptModel(false);
        setShowRejectModel(false);
        setOpenedRow(null);
    };

    const rowFontSize = useResponsiveSize(10, 15);
    const headerFontSize = useResponsiveSize(10, 16);
    const totals = {
        poQuantity: 1545,
        vendorQuantity: 1593,
        variation: 3,
        // ... etc for any numeric columns
    };

    const handleSelectionChange = (selected: any[]) => {
        setSelectedRows(selected);
        onSelectionChange?.(selected);
    };

    const handleDocumentUpload = async (file: File, documentType: PODocumentType) => {
        if (!selectedPoId) return;
        try {
            await uploadDocument(selectedPoId, file, documentType);
            toast.success('Document uploaded successfully');
            // setIsDocumentListupload(false);
            await refreshDocuments(selectedPoId);
        } catch (error) {
            toast.error('Failed to upload document');
            console.error('Upload error:', error);
        }
    };

    const handleDocumentDownload = async (documentId: string) => {
        if (!selectedPoId) return;
        try {
            await downloadDocument(documentId);
        } catch (error) {
            toast.error('Failed to download document');
            console.error('Download error:', error);
        }
    };

    const handleSubmitDocsClick = async (row: any) => {
        const { purchseOrderId } = row;
        setOpenedRow(row)
        setIsDocumentListupload(true)
        setSelectedPoId(purchseOrderId)
        refreshDocuments(purchseOrderId);
    };

    if (isLoading) {
        return <FullPageSpinner message="Loading data..." />;
    }

    if ((data && data.length > 0 && (!columns || columns.length === 0)) || (!data && columns && columns.length > 0)) {
        return <div>Error: Both data and columns must be provided together.</div>;
    }

    if (data && data.length === 0) {
        return <div className="bg-white rounded-lg shadow p-6">No data available.</div>;
    }
    console.log('columns',columns)

    return (
        <div className="p-6" style={isMobile ? {
            borderRadius: "15px",
            paddingTop: '0px',
            ...customContainerStyle,
        } : {
            borderRadius: "15px",
            ...customContainerStyle,
        }}>
            <ScrollableDataTable
                columns={columns && columns.length > 0 ? columns : columns as any}
                data={tableData.map((data: any) => ({
                    
                        ...data, onApprove: (row: any) => {
                            console.log('onApprovedsfsdfsfsdfsdfsdfs', row)
                            setOpenedRow(row)
                            setShowAcceptModel(true)
                        },
                        onReject: (row: any) => {
                            console.log('onRejectsdfsdfsdfsdfsdfds', row)
                            setOpenedRow(row)
                            setShowRejectModel(true)
                        },
                        View: (row: any) => {
                            console.log('Viewefdsfsdfsd', row)
                            setOpenedRow(row)
                        },
                        Download: (row: any) => {
                            console.log('Downloadfsdfsdf', row)
                            setOpenedRow(row)
                        },
                        SubmitDocs: (row: any) => {
                            console.log('SubmitDocs', row)
                            handleSubmitDocsClick(row)
                        },
                        PrintSSCC: (row: any) => {
                            console.log('PrintSSCC', row)
                            setOpenedRow(row)
                            setIsCreateLabelModalComponent(true)
                        },
                        RequestAirShipment: (row: any) => {
                            console.log('RequestAirShipment', row)
                            setOpenedRow(row)
                            setIsrequestAir(true)
                        },
                        UploadPackingList: (row: any) => {
                            console.log('UploadPackingList', row)
                            setOpenedRow(row)
                            setUploadPackinglistModal(true)
                        },
                        BookCargo: (row: any) => {
                            console.log('BookCargo', row)
                            setOpenedRow(row)
                            if (selectedRows.length > 1) {
                                setIsMultiplBookingModalOpen(true)
                            }
                            else {
                                setIsBookCargoModalOpen(true)
                            }
                        },
                    
                }))}
                height={height}
                width="100%"
                selectable={selectable}
                showActions={showActions}
                showTotals={showTotals}
                totalsData={totalData || totals}
                onSelectionChange={handleSelectionChange}
                tableStyles={{
                    headerFontSize: `${headerFontSize}px`,
                    headerFontWeight: "600",
                    rowFontSize: `${rowFontSize}px`,
                    rowFontWeight: "400",
                    svgSize: "1.2rem",
                    checkboxSize: "1.1rem",
                    ...customStyle,
                }}
                actionFlag={actionFlag}
                onRowChange={handleRowChange}
                customActions={customActions}
                fixedColumns={fixedColumns}
                customEditComponent={(value, row, column, onSave, onCancel) => {
                    // Define a custom editor component for the cell
                    const CustomEditor = () => {
                        const [editVal, setEditVal] = useState(String(value))
                        return (
                            <div className="flex items-center space-x-2">
                                <GenericInput
                                    autoFocus
                                    value={editVal}
                                    onChange={(e) => setEditVal(e.target.value)}
                                    onBlur={() => onSave(editVal)}
                                    type={column.type === "number" ? "number" : "text"}
                                    className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    isForDataTable
                                    style={{ fontSize: `${rowFontSize}px` }}
                                />
                            </div>
                        )
                    }
                    return <CustomEditor />
                }}
            />

            {showAcceptModel && (
                <ConfirmModal
                    showModal={showAcceptModel}
                    title="Are you sure you want to approve this request?"
                    onClose={() => {setShowAcceptModel(false)
                        setOpenedRow(null);
                    }}
                    description="This action cannot be undone."
                    confirmLabel="Approve"
                    confirmVariant="approve"
                    onConfirm={(comment) => handleConfirmAction(comment, false)}
                    headerIcon={<CheckCircle className="h-6 w-6 text-green-600" />}
                />
            )}

            {showRejectModel && (
                <ConfirmModal
                    showModal={showRejectModel}
                    onClose={() => {setShowRejectModel(false)
                        setOpenedRow(null);
                    }}
                    title="Are you sure you want to reject this request?"
                    description="This action cannot be undone."
                    confirmLabel="Reject"
                    confirmVariant="reject"
                    isReject
                    onConfirm={(comment) => handleConfirmAction(comment, true)}
                    headerIcon={<XCircle className="h-6 w-6 text-red-600" />}
                />
            )}

            {isBookCargoModalOpen && (
                <CargoDateModal
                    isOpen={isBookCargoModalOpen}
                    onClose={() => setIsBookCargoModalOpen(false)}
                    onConfirm={(date: any) => {
                        if (openedRow) {
                            onApprove?.({ 
                                ...openedRow, 
                                comment: `Cargo ready date set to ${format(date, 'dd MMM yy')}`,
                                cargoReadyDate: date
                            });
                        }
                        setIsBookCargoModalOpen(false);
                    }}
                    poNumber={openedRow?.name || ""}
                  
                    onReject={() => {
                        onReject?.({
                            ...openedRow,
                            comment: 'Cargo booking cancelled'
                        });
                        setIsBookCargoModalOpen(false);
                    }}
                    mode={selectionMode}
                    availableDates={availableDates}
                    blockedDates={blockedDates}
                />
            )}

            {isMultiplBookingModalOpen && (
                <CargoDateModalMultipalPO
                    isOpen={isMultiplBookingModalOpen}
                    onClose={() => setIsMultiplBookingModalOpen(false)}
                    onConfirm={(date: any) => {
                        console.log('date from here',date)
                        if (selectedRows.length > 0) {
                            selectedRows.forEach(row => {
                                onApprove?.({
                                    ...row,
                                    comment: `Cargo ready date set to ${format(date, 'dd MMM yy')}`,
                                    cargoReadyDate: date
                                });
                            });
                        }
                        setIsMultiplBookingModalOpen(false);
                    }}
                    onReject={() => {
                        if (selectedRows.length > 0) {
                            selectedRows.forEach(row => {
                                onReject?.({
                                    ...row,
                                    comment: 'Cargo booking cancelled'
                                });
                            });
                        }
                    }}
                    poNumber={selectedRows.map(row => row.name).join(", ")}
                    mode={selectionMode}
                    availableDates={availableDates}
                    blockedDates={blockedDates}
                    selectedRows={selectedRows}
                />
            )}
            {isDocumentListupload && (
                <DocumentsDialogExample 
                    open={isDocumentListupload} 
                    setOpen={setIsDocumentListupload}
                    poId={selectedPoId}
                    documents={documents}
                    onUpload={handleDocumentUpload}
                    onDownload={handleDocumentDownload}
                    loading={documentsLoading}
                    setSelectedPoId={(v) => setSelectedPoId(v)}
                    isUploading={isUploading}
                    isDownloading={isDownloading}
                    showDownloadButton={true}
                />
            )}

            {isCreateLabelModalComponent && (
                <CreateLabelModalComponent open={isCreateLabelModalComponent} setOpen={setIsCreateLabelModalComponent} />
            )}

            {isRequestAir && (
                <RequestByAir open={isRequestAir} setOpen={setIsrequestAir} />
            )}

            {uploadPackinglistModal && (
                <UploadPackingListModal poId={selectedPoId} open={uploadPackinglistModal} setOpen={setUploadPackinglistModal} />
            )}
        </div>
    )
}