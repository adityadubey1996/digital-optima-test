import { Button } from "@/components/ui/button";
import { useTheme } from "@/context/ThemeContext";

interface SpecialButtonProps {
    onClick?: () => void;
    disabled?: boolean;
}

export default function SpecialButton({ onClick, disabled }: SpecialButtonProps) {
    const { theme } = useTheme()

    const buttonStyle: React.CSSProperties = {
        width: "40vw",
        height: "2.5rem",
        backgroundColor: disabled ? "#cccccc" : theme.colors.primary,
        color: "white",
        border: "none",
        borderRadius: "2rem",
        fontSize: theme.fonts.web.venderDetialsPage.shipingButtonFont.size,
        fontWeight: theme.fonts.web.venderDetialsPage.shipingButtonFont.weight,
        padding: '15px 50px',
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "background-color 0.2s ease",
        opacity: disabled ? 0.7 : 1,
    }

    return (
        <Button
            style={buttonStyle}
            onClick={onClick}
            disabled={disabled}
        >
            Import Selected PO's
        </Button>
    )
}


