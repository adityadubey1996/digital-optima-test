import React from 'react';
import { useTheme } from '@/context/ThemeContext';

interface FullPageSpinnerProps {
    message?: string;
    overlayColor?: string;
    spinnerColor?: string;
    textColor?: string;
}

const FullPageSpinner: React.FC<FullPageSpinnerProps> = ({
    message = 'Loading...',
    overlayColor,
    spinnerColor,
    textColor
}) => {
    const { theme } = useTheme();

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: overlayColor || 'rgba(255, 255, 255, 0.9)',
                zIndex: 9999,
            }}
        >
            <div
                style={{
                    width: '50px',
                    height: '50px',
                    border: `4px solid ${spinnerColor || theme.colors.primary}`,
                    borderTop: `4px solid transparent`,
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                }}
            />
            {message && (
                <p
                    style={{
                        marginTop: '1rem',
                        color: textColor || theme.colors.textPrimary,
                        fontSize: '1rem',
                        fontWeight: 500,
                    }}
                >
                    {message}
                </p>
            )}
            <style>
                {`
                    @keyframes spin {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                    }
                `}
            </style>
        </div>
    );
};

export default FullPageSpinner; 