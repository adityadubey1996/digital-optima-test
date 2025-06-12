"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
// or wherever you import your Shadcn dialog from
import { Button } from "@/components/ui/button";
import React, { useState, useRef, useEffect } from "react";
import DocumentList from "./DocumentationListUpload";

import { ThemedSonnerToaster } from "@/components/ui/toasterComponent";
import { useTheme } from "@/context/ThemeContext";
import useResponsiveSize from "@/hooks/useResponsiveSize";
import { useIsMobile } from "@/hooks/useMobile";
import { PODocumentType } from "@/api/purchaseOrders";
import { usePODocuments } from "@/hooks/usePODocuments";
import { toast } from "sonner";
import FullPageSpinner from "../ui/FullPageSpinner";
import { Upload as UploadIcon } from 'lucide-react'; 

interface DocumentsDialogExampleProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  showDownloadButton?: boolean;
  poId?: string | null;
  setOpenedRow?: (value: string | null) => void;
  name?: string | null;
}

export function DocumentsDialogExample({
  open,
  setOpen,
  showDownloadButton = false,
  poId = '6832b9f2c3dab88ea871358f',
  setOpenedRow,
  name = 'XYZ'
}: DocumentsDialogExampleProps) {
  const { theme } = useTheme();
  const isMobile = useIsMobile();
  const [isDragging, setIsDragging] = useState(false);
  const [enableUpload, setEnableUpload] = useState(false);
  const [documentType, setDocumentType] = useState<PODocumentType>('BOOKING_CONFIRMATION');
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const { refreshDocuments, uploadDocument, downloadDocument, documents, isLoadingDocuments: loading, isUploading, isDownloading, } = usePODocuments(poId)

  useEffect(() => {
    // Find the close button element after dialog mounts
    const closeButton = document.querySelector('[data-state="open"] button[aria-label="Close"]') as HTMLButtonElement;
    if (closeButton) {
      closeButtonRef.current = closeButton;
    }
  }, [open]);

  const handleDocumentUpload = async (file: File, documentType: PODocumentType) => {
      if (!poId) return;
      try {
          await uploadDocument(poId, file, documentType);
          toast.success('Document uploaded successfully');
          // setIsDocumentListupload(false);
          await refreshDocuments(poId);
      } catch (error) {
          toast.error('Failed to upload document');
          console.error('Upload error:', error);
      }
  };

  const handleDocumentDownload = async (documentId: string) => {
      if (!poId) return;
      try {
          await downloadDocument(documentId);
      } catch (error) {
          toast.error('Failed to download document');
          console.error('Download error:', error);
      }
  };

  const handleDialogClose = (newOpenState: boolean) => {
    if (!newOpenState) {
      // Dialog is closing
      if(setOpenedRow) { setOpenedRow(null);}
      setEnableUpload(false); // Reset upload state
      // Add any additional cleanup or state reset logic here
    }
    setOpen(newOpenState);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const files = event.dataTransfer.files;
    if (files.length > 0) {
      //onFileUpload(files[0]);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      //onFileUpload(files[0]);
    }
  };

  const documentTypes: { type: PODocumentType; title: string }[] = [
    { type: "COMMERCIAL_INVOICE", title: "Commercial Invoice" },
    { type: "MARKS_AND_NUMBERS", title: "Marks and Numbers" },
    { type: "BOOKING_CONFIRMATION", title: "Booking Confirmation" },
  ];

  const getDocumentStatus = (type: string) => {
    const doc = documents.find((d) => d.type === type);
    return {
      exists: !!doc,
      submissionDate: doc?.uploadedAt
        ? new Date(doc.uploadedAt).toLocaleDateString()
        : "Not uploaded",
      count: doc ? 1 : 0,
      id: doc?.id || '',
    };
  };

  return isMobile ? (
    <>
      <Dialog open={open} onOpenChange={handleDialogClose}>
        <DialogContent
          className="w-[90%] h-[90%] overflow-auto"
          style={{
            backgroundColor: theme.colors.thertiary,
            borderRadius: 25,
            zIndex: 999,
            padding: "1rem 0rem 0rem 0rem",
            height: "fit-content",
            zIndex: 9999999999999,
          }}
        >
          <DialogHeader onClick={() => console.log("clicked")}>
            <span
              style={{
                fontSize: `${useResponsiveSize(1.05, 1.25)}`,
                fontWeight: 650,
              }}
            >
              PO {name}
            </span>
          </DialogHeader>

          <div
            className="my-4"
            style={{ background: theme.colors.thertiary, padding: "1rem" }}
          >
            {loading ? (
              <div className="flex justify-center items-center p-4">
                <FullPageSpinner message="Loading documents..." />
              </div>
            ) : (
              <DocumentList
                documents={documentTypes.map(({ type, title }) => {
                  const status = getDocumentStatus(type);
                  return {
                    title,
                    submissionDate: status.submissionDate,
                    count: status.count,
                    onUpload: (file: File) => handleDocumentUpload(file, type),
                    onDownload: () => handleDocumentDownload(status.id),
                    exists: status.exists,
                    showDownloadButton: status.exists,
                    handleUploadClick: () => {
                        setEnableUpload(true)
                        setDocumentType(type)
                    }
                  };
                })}
                showDownloadButton={showDownloadButton}
                isUploading={isUploading}
                isDownloading={isDownloading}
              />
            )}
          </div>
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
        {enableUpload ? (
          <DialogContent
            className="sm:max-w-md"
            style={{ background: "#E2E2FC", borderRadius: "25px" }}
          >
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold">
                PO {poId}
              </DialogTitle>
              <p className="text-sm text-neutral-700">{documentType}</p>
            </DialogHeader>

            
              <p className="text-red-500 text-sm text-center">
                You will be over writing earlier submitted document
              </p>
            

            <div
              className={`flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-md ${
                isDragging ? "border-blue-500" : "border-neutral-300"
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <UploadIcon size={48} className="text-blue-600 mb-2" />
              <p className="text-neutral-700 mb-1">Drag and Drop Files</p>
              <p className="text-neutral-500 text-sm">Or</p>
              <input
                type="file"
                className="hidden"
                id="file-upload"
                onChange={handleFileSelect}
              />
              <label htmlFor="file-upload">
                <Button asChild className="mt-2">
                  <span>Browse</span>
                </Button>
              </label>
            </div>
          </DialogContent>
        ) : (
          <DialogContent
            className="sm:max-w-full w-[90%] h-[90%] overflow-auto"
            style={{
              backgroundColor: theme.colors.thertiary,
              borderRadius: 25,
              zIndex: 9999999999999,
              width: "80vw",
            }}
          >
            <DialogHeader>
              <span
                style={{
                  fontSize: `${useResponsiveSize(1.05, 1.25)}`,
                  fontWeight: 650,
                }}
              >
                PO {name}
              </span>
            </DialogHeader>

            <div
              className="my-4"
              style={{ background: theme.colors.thertiary, padding: "1rem" }}
            >
              {loading ? (
                <div className="flex justify-center items-center p-4">
                  <FullPageSpinner message="Loading documents..." />
                </div>
              ) : (
                <DocumentList
                  documents={documentTypes.map(({ type, title }) => {
                    const status = getDocumentStatus(type);
                    return {
                      title,
                      submissionDate: status.submissionDate,
                      count: status.count,
                      onUpload: (file: File) => handleDocumentUpload(file, type),
                      onDownload: () => handleDocumentDownload(status.id),
                      exists: status.exists,
                    };
                  })}
                  showDownloadButton={showDownloadButton}
                  isUploading={isUploading}
                  isDownloading={isDownloading}
                />
              )}
            </div>
          </DialogContent>
        )}
      </Dialog>
      <ThemedSonnerToaster
        toastBgColor="white"
        toastTextColor="black"
        position="top-right"
      />
    </>
  );
}
