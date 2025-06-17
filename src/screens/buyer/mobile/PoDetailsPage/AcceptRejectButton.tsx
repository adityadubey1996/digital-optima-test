import { Button } from "@/components/ui/button"
import { useTheme } from "@/context/ThemeContext"

interface ActionButtonProps {
    onApprove?: () => void
    loading?: boolean
    onReject?: () => void,
    approveText?: string,
    rejectText?: string
}

export function AcceptRejectButton({ onApprove, onReject, approveText = "Approve All", rejectText = "Reject All"} : ActionButtonProps) {
    const { theme } = useTheme()

    const baseFontSize = 16
    const headingFontSize = 16
    return (
        <div style={{ display: 'flex', justifyContent: "center", alignItems: "center", flexDirection: "column", height: 'fit-content' }}>
            <div style={{ width: '90%', paddingBottom: '1rem' }}>
                <Button
                    onClick={onApprove}
                    size="desktop"

                    style={{ fontSize: `${baseFontSize}px`, width: '100%', fontWeight: '600', backgroundColor: theme.colors.success, color: 'white', padding: '5px 15px' }}
                >
                    {approveText}
                </Button></div>
            <div style={{ width: '90%', paddingBottom: '1rem' }}>
                <Button
                    onClick={onReject}
                    size="desktop"

                    style={{ fontSize: `${baseFontSize}px`, width: '100%', fontWeight: '600', backgroundColor: theme.colors.error, color: 'white', padding: '5px 15px' }}
                >
                    {rejectText}
                </Button>
            </div>
        </div>
    )
}