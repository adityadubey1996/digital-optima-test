"use client"

import React, { useState } from "react"
import { useTheme } from "@/context/ThemeContext"
import Paper from "@/assets/paper.svg"
import { useIsMobile } from "@/hooks/useMobile"
import { toast } from "sonner" // Using Sonner from Shadcn
import { Button } from '@/components/ui/button'
import useResponsiveSize from "@/hooks/useResponsiveSize"
import { Loader2 } from "lucide-react" // Import the spinner icon

interface DocumentItem {
    id?: string
    title: string
    submissionDate: string
    onDownload?: () => void
    onView?: () => void
    onUpload?: (file: File) => void
    count?: number
    exists?: boolean
}

interface DocumentListProps {
    documents?: DocumentItem[]
    maxHeight?: string
    styles?: {
        backgroundColor?: string
        textColor?: string
        borderColor?: string
        buttonBackground?: string
        iconColor?: string
        countColor?: string
        fontSize?: {
            title?: {
                mobile?: string
                desktop?: string
            }
            date?: {
                mobile?: string
                desktop?: string
            }
            count?: {
                mobile?: string
                desktop?: string
            }
        }
        fontWeight?: {
            title?: {
                mobile?: string
                desktop?: string
            }
            date?: {
                mobile?: string
                desktop?: string
            }
            count?: {
                mobile?: string
                desktop?: string
            }
        }
        padding?: {
            container?: string
            item?: string
            iconContainer?: string
        }
        borderRadius?: {
            container?: string
            iconContainer?: string
        }
    }
    showIcons?: boolean
    showSubmittedText?: boolean
    showDownloadButton?: boolean
    isUploading?: boolean
    isDownloading?: boolean
}

const defaultStyles = {
    backgroundColor: "#E2E2FC",
    textColor: "#1E1E1E",
    borderColor: "#D1D5DB",
    buttonBackground: "#E5E7EB",
    iconColor: "#2563EB",
    countColor: "#1E1E1E",

    padding: {
        container: "1rem",
        item: "1rem",
        iconContainer: "0.5rem",
    },
    borderRadius: {
        container: "1rem",
        iconContainer: "0.625rem",
    },
}

export default function DocumentList({
    documents = [
        { id:'1',title: "Commercial Invoice", submissionDate: "19 Feb 2025", count: 95 },
        { id:'2',title: "Marks and Numbers", submissionDate: "19 Feb 2025", count: 95 },
        { id:'3',title: "Booking Confirmations", submissionDate: "19 Feb 2025", count: 95 },
    ],
    maxHeight = "400px",
    styles = {},
    // We won't use showIcons in this new version
    showIcons = false,
    showSubmittedText = true,
    showDownloadButton = false,
    isUploading = false,
    isDownloading = false
}: DocumentListProps) {
    const { theme } = useTheme()
    const isMobile = useIsMobile()
    const [loadingStates, setLoadingStates] = useState<{ [key: string]: { upload?: boolean, download?: boolean } }>({})

    // Merge the custom styles
    const mergedStyles = {
        ...defaultStyles,
        ...styles,

        padding: { ...defaultStyles.padding, ...styles.padding },
        borderRadius: { ...defaultStyles.borderRadius, ...styles.borderRadius },
        buttonBackground: theme.colors.primary,
        countColor: "white",
        backgroundColor: 'white',

    }

    const styleObj = {
        fontSize: {
            title: {
                mobile: `1rem`,
                desktop: `${useResponsiveSize(0.85, 1.025)}rem`,
            },
            date: {
                mobile: "0.75rem",
                desktop: `${useResponsiveSize(0.65, 1.05)}rem`,
            },
            count: {
                mobile: "0.875rem",
                desktop: `${useResponsiveSize(0.75, 0.9)}rem`,
            },
        },
        fontWeight: {
            title: {
                mobile: "500",
                desktop: "500",
            },
            date: {
                mobile: "400",
                desktop: "400",
            },
            count: {
                mobile: "600",
                desktop: "600",
            },
        },
    }

    // Get responsive font sizes and weights
    const getFontSize = (type: "title" | "date" | "count") => {

        return isMobile
            ? styleObj.fontSize[type].mobile
            : styleObj.fontSize[type].desktop
    }

    const getFontWeight = (type: "title" | "date" | "count") => {
        return isMobile
            ? styleObj.fontWeight[type].mobile
            : styleObj.fontWeight[type].desktop
    }

    // Create a ref for a hidden file input per document item
    const fileInputRefs = documents.map(() => React.createRef<HTMLInputElement>())

    // Open the hidden file input
    const handleUploadClick = (index: number) => {
        const inputRef = fileInputRefs[index].current
        if (inputRef) {
            inputRef.click()
        }
    }

    // Handle file selection and upload
    const handleFileChange = async (index: number, files: FileList | null) => {
        if (!files || files.length === 0) return;
        const file = files[0];
        const doc = documents[index];

        // Validate file type (PDF only)
        if (file.type !== 'application/pdf') {
            toast.error('Only PDF files are allowed');
            return;
        }

        // Set loading state for this document
        setLoadingStates(prev => ({ ...prev, [doc.title]: { ...prev[doc.title], upload: true } }));

        try {
            if (doc.onUpload) {
                await doc.onUpload(file);
                toast.success('Document uploaded successfully');
            }
        } catch (error) {
            toast.error('Failed to upload document');
            console.error('Upload error:', error);
        } finally {
            // Clear loading state
            setLoadingStates(prev => ({ ...prev, [doc.title]: { ...prev[doc.title], upload: false } }));
        }
    }

    // Handle download with loading state
    const handleDownload = async (doc: DocumentItem) => {
        if (!doc.onDownload) return;

        setLoadingStates(prev => ({ ...prev, [doc.title]: { ...prev[doc.title], download: true } }));

        try {
            await doc.onDownload();
            toast.success('Document downloaded successfully');
        } catch (error) {
            toast.error('Failed to download document');
            console.error('Download error:', error);
        } finally {
            setLoadingStates(prev => ({ ...prev, [doc.title]: { ...prev[doc.title], download: false } }));
        }
    }

    return (
        <div
            style={{
                backgroundColor: mergedStyles.backgroundColor,
                borderRadius: mergedStyles.borderRadius.container,
                padding: mergedStyles.padding.container,
                maxHeight,
                overflow: 'auto'
            }}
        >
            {documents.map((doc, index) => (
                <div
                    key={doc.title}
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: mergedStyles.padding.item,
                        borderBottom: index < documents.length - 1 ? `1px solid ${mergedStyles.borderColor}` : 'none',
                        flexDirection: isMobile ? 'column' : 'row',
                        gap: isMobile ? '0.5rem' : ''
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div
                            style={{
                                backgroundColor: doc.exists ? theme.colors.success : theme.colors.warning,
                                padding: mergedStyles.padding.iconContainer,
                                borderRadius: mergedStyles.borderRadius.iconContainer,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <img src={Paper} alt="Document" style={{ width: '1.5rem', height: '1.5rem' }} />
                        </div>
                        <div>
                            <div
                                style={{
                                    fontSize: getFontSize('title'),
                                    fontWeight: getFontWeight('title'),
                                    color: mergedStyles.textColor,
                                }}
                            >
                                {doc.title}
                            </div>
                            {showSubmittedText && (
                                <div
                                    style={{
                                        fontSize: getFontSize('date'),
                                        fontWeight: getFontWeight('date'),
                                        color: mergedStyles.textColor,
                                        opacity: 0.7,
                                    }}
                                >
                                    {doc.submissionDate}
                                </div>
                            )}
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        {doc.exists && showDownloadButton && (
                            <Button
                                variant="primary"
                                size="desktop"
                                onClick={() => handleDownload(doc)}
                                style={{
                                    backgroundColor: mergedStyles.buttonBackground,
                                    color: mergedStyles.countColor,
                                    padding: '4px 40px',
                                    minWidth: '120px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.5rem'
                                }}
                                disabled={isUploading || isDownloading || loadingStates[doc.title]?.download}
                            >
                                {loadingStates[doc.title]?.download ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Downloading...
                                    </>
                                ) : (
                                    'Download'
                                )}
                            </Button>
                        )}
                        {!doc.exists && doc.onUpload && (
                            <>
                                <input
                                    type="file"
                                    ref={fileInputRefs[index]}
                                    style={{ display: 'none' }}
                                    accept=".pdf"
                                    onChange={(e) => handleFileChange(index, e.target.files)}
                                    disabled={loadingStates[doc.title]?.upload}
                                />
                                <Button
                                    variant="primary"
                                    size="desktop"
                                    onClick={() => handleUploadClick(index)}
                                    disabled={loadingStates[doc.title]?.upload || isUploading || isDownloading}
                                    style={{
                                        backgroundColor: mergedStyles.buttonBackground,
                                        color: mergedStyles.countColor,
                                        padding: '4px 50px',
                                        minWidth: '120px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '0.5rem'
                                    }}
                                >
                                    {loadingStates[doc.title]?.upload ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            Uploading...
                                        </>
                                    ) : (
                                        'Upload'
                                    )}
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}