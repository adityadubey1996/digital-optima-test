// import { Button } from "@/components/ui/button"
// import { useTheme } from "@/context/ThemeContext"

// export default function AcceptRejectButton({onApproveClick, }) {
//     const { theme } = useTheme()

//     const baseFontSize = 16
//     const headingFontSize = 16
//     return (
//         <div style={{ display: 'flex', justifyContent: "center", gap: '25px', alignItems: "center", flexDirection: "row", height: 'fit-content', padding: '1rem', width: '80%' }}>
//             <div style={{ paddingBottom: '1rem', width: '40%' }}>
//                 <Button

//                     size="desktop"

//                     style={{ fontSize: `${baseFontSize}px`, width: '100%', fontWeight: '600', backgroundColor: theme.colors.success, color: 'white', padding: '0.5rem 2rem' }}
//                 >
//                     Approve
//                 </Button></div>
//             <div style={{ paddingBottom: '1rem', width: '40%' }}>
//                 <Button

//                     size="desktop"

//                     style={{ fontSize: `${baseFontSize}px`, width: '100%', fontWeight: '600', backgroundColor: theme.colors.error, color: 'white', padding: '0.5rem 2rem' }}
//                 >
//                     Reject
//                 </Button>
//             </div>
//         </div>
//     )
// }

import { Button } from "@/components/ui/button"
import { useTheme } from "@/context/ThemeContext"
import { CSSProperties } from "react"

interface AcceptRejectButtonProps {
    onApproveClick?: () => void
    onRejectClick?: () => void
    approveText?: string
    rejectText?: string
    isDisabled?: boolean
    showApprove?: boolean
    showReject?: boolean
    approveTextBgColor?: string
}

/**
 * Displays two buttons side-by-side: "Approve" and "Reject."
 * The parent can pass callbacks to handle each action.
 */
export default function AcceptRejectButton({
    onApproveClick,
    onRejectClick,
    approveText = "Approve",
    rejectText = "Reject",
    isDisabled = false,
    showApprove = true,
    showReject = true,
    approveTextBgColor,
}: AcceptRejectButtonProps) {
    const { theme } = useTheme()
    const baseFontSize = 16

    // If both buttons are hidden, don't render anything
    if (!showApprove && !showReject) {
        return null;
    }

    const buttonStyle: CSSProperties = {
        fontSize: `${baseFontSize}px`,
        width: "100%",
        fontWeight: "600",
        color: "white",
        padding: "0.5rem 2rem",
        opacity: isDisabled ? 0.6 : 1,
        cursor: isDisabled ? "not-allowed" : "pointer",
    }

    return (
        <div
            style={{
                display: "flex",
                justifyContent: "center",
                gap: "25px",
                alignItems: "center",
                flexDirection: "row",
                height: "fit-content",
                padding: "1rem",
                width: "80%",
            }}
        >
            {showApprove && (
                <div style={{ paddingBottom: "1rem", width: "40%" }}>
                    <Button
                        size="desktop"
                        style={{
                            ...buttonStyle,
                            backgroundColor: approveTextBgColor || theme.colors.success,
                        }}
                        onClick={onApproveClick}
                        disabled={isDisabled}
                    >
                        {approveText}
                    </Button>
                </div>
            )}

            {showReject && (
                <div style={{ paddingBottom: "1rem", width: "40%" }}>
                    <Button
                        size="desktop"
                        style={{
                            ...buttonStyle,
                            backgroundColor: theme.colors.error,
                        }}
                        onClick={onRejectClick}
                        disabled={isDisabled}
                    >
                        {rejectText}
                    </Button>
                </div>
            )}
        </div>
    )
}