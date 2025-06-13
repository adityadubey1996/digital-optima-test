import { Button } from "@/components/ui/button"
import { useTheme } from "@/context/ThemeContext"
import { useIsMobile } from "@/hooks/useMobile"
import { CSSProperties } from "react"

interface AcceptRejectButtonProps {
    onApproveClick?: () => void
    onRejectClick?: () => void
    approveText?: string
    rejectText?: string
    isDisabled?: boolean
    showApprove?: boolean
    showReject?: boolean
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
}: AcceptRejectButtonProps) {
    const { theme } = useTheme()
    const isMobile = useIsMobile()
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

    return isMobile ? <div
        style={{
            display: "flex",
            justifyContent: "center",
            gap: "1rem",
            alignItems: "center",
            flexDirection: "row",
            height: "fit-content",
            padding: "0.5rem",
            width: "100%",
        }}
    >
        {showApprove && (
            <div style={{ paddingBottom: "0.5rem", width: "50%" }}>
                <Button
                    size="desktop"
                    style={{
                        ...buttonStyle,
                        backgroundColor: theme.colors.success,
                    }}
                    onClick={onApproveClick}
                    disabled={isDisabled}
                >
                    {approveText}
                </Button>
            </div>
        )}

        {showReject && (
            <div style={{ paddingBottom: "0.5rem", width: "50%" }}>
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
    </div> :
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
                            backgroundColor: theme.colors.success,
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
}