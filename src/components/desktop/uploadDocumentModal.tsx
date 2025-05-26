"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
// or wherever you import your Shadcn dialog from
import { Button } from "@/components/ui/button"
import React from "react"
import DocumentList from "./DocumentationListUpload"

import { ThemedSonnerToaster } from "@/components/ui/toasterComponent"
import { useTheme } from "@/context/ThemeContext"
import useResponsiveSize from "@/hooks/useResponsiveSize"
import { useIsMobile } from "@/hooks/useMobile"
import { DocumentMetadata } from '@/api/purchaseOrders'
import { usePODocuments } from '@/hooks/usePODocuments'
import { toast } from 'sonner'
import FullPageSpinner from "../ui/FullPageSpinner"

interface DocumentsDialogExampleProps {
    open: boolean
    setOpen: React.Dispatch<React.SetStateAction<boolean>>
    showDownloadButton?: boolean
    poId: string
    documents?: DocumentMetadata[]
    onUpload: (file: File, documentType: string) => Promise<void>
    onDownload: (documentType: string) => Promise<void>
    loading?: boolean
}

export function DocumentsDialogExample({ 
    open, 
    setOpen, 
    showDownloadButton = false,
    poId,
    documents = [],
    onUpload,
    onDownload,
    loading = false
}: DocumentsDialogExampleProps) {
    const { theme } = useTheme()
    const isMobile = useIsMobile()

    const documentTypes = [
        { type: 'commercial_invoice', title: 'Commercial Invoice' },
        { type: 'marks_and_numbers', title: 'Marks and Numbers' },
        { type: 'booking_confirmation', title: 'Booking Confirmation' }
    ];

    const getDocumentStatus = (type: string) => {
        const doc = documents.find(d => d.type === type);
        return {
            exists: !!doc,
            submissionDate: doc?.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : 'Not uploaded',
            count: doc ? 1 : 0
        };
    };

    return isMobile ? (
        <>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent
                    className="w-[90%] h-[90%] overflow-auto"
                    style={{
                        backgroundColor: theme.colors.thertiary,
                        borderRadius: 25,
                        zIndex: 9999999999999999999,
                        padding: '1rem 0rem 0rem 0rem',
                        height: 'fit-content'
                    }}
                >
                    <DialogHeader>
                        <span style={{ fontSize: `${useResponsiveSize(1.05, 1.25)}`, fontWeight: 650 }}>
                            PO {poId}
                        </span>
                    </DialogHeader>

                    <div className="my-4" style={{ background: theme.colors.thertiary, padding: '1rem' }}>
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
                                        onUpload: (file: File) => onUpload(file, type),
                                        onDownload: () => onDownload(type),
                                        exists: status.exists
                                    };
                                })}
                                showDownloadButton={showDownloadButton}
                            />
                        )}
                    </div>
                </DialogContent>
            </Dialog>
            <ThemedSonnerToaster toastBgColor="#333" toastTextColor="#fff" position="top-right" />
        </>
    ) : (
        <>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent
                    className="sm:max-w-full w-[90%] h-[90%] overflow-auto"
                    style={{
                        backgroundColor: theme.colors.thertiary,
                        borderRadius: 25,
                        zIndex: 9999999999999999999,
                        width: '80vw'
                    }}
                >
                    <DialogHeader>
                        <span style={{ fontSize: `${useResponsiveSize(1.05, 1.25)}`, fontWeight: 650 }}>
                            PO {poId}
                        </span>
                    </DialogHeader>

                    <div className="my-4" style={{ background: theme.colors.thertiary, padding: '1rem' }}>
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
                                        onUpload: (file: File) => onUpload(file, type),
                                        onDownload: () => onDownload(type),
                                        exists: status.exists
                                    };
                                })}
                                showDownloadButton={showDownloadButton}
                            />
                        )}
                    </div>
                </DialogContent>
            </Dialog>
            <ThemedSonnerToaster toastBgColor="white" toastTextColor="black" position="top-right" />
        </>
    );
}