"use client"

import React from "react"
import { useTheme } from "@/context/ThemeContext"
import Paper from "@/assets/paper.svg"
import { useIsMobile } from "@/hooks/useMobile"
import { toast } from "sonner" // Using Sonner from Shadcn
import { Button } from '@/components/ui/button'
import useResponsiveSize from "@/hooks/useResponsiveSize"

interface DocumentItem {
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
        { title: "Commercial Invoice", submissionDate: "19 Feb 2025", count: 95 },
        { title: "Marks and Numbers", submissionDate: "19 Feb 2025", count: 95 },
        { title: "Booking Confirmations", submissionDate: "19 Feb 2025", count: 95 },
    ],
    maxHeight = "400px",
    styles = {},
    // We won't use showIcons in this new version
    showIcons = false,
    showSubmittedText = true,
    showDownloadButton = false,
}: DocumentListProps) {
    const { theme } = useTheme()
    const isMobile = useIsMobile()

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

        // Show uploading toast
        toast.loading('Uploading document...');

        try {
            if (doc.onUpload) {
                await doc.onUpload(file);
                toast.success('Document uploaded successfully');
            }
        } catch (error) {
            toast.error('Failed to upload document');
            console.error('Upload error:', error);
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
                        {doc.exists && showDownloadButton && doc.onDownload && (
                            <Button
                                variant="primary"
                                size="desktop"
                                onClick={doc.onDownload}
                                style={{
                                    backgroundColor: mergedStyles.buttonBackground,
                                    color: mergedStyles.textColor,
                                }}
                            >
                                Download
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
                                />
                                <Button
                                    variant="primary"
                                    size="desktop"
                                    onClick={() => handleUploadClick(index)}
                                    style={{
                                        backgroundColor: mergedStyles.buttonBackground,
                                        color: mergedStyles.textColor,
                                    }}
                                >
                                    Upload
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}