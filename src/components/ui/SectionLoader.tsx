import React from 'react';
import { useTheme } from '@/context/ThemeContext';
import { Loader2 } from 'lucide-react';

interface SectionLoaderProps {
    message?: string;
    overlayColor?: string;
    spinnerColor?: string;
    textColor?: string;
    height?: string;
    width?: string;
    className?: string;
}

const SectionLoader: React.FC<SectionLoaderProps> = ({
    message = 'Loading...',
    overlayColor,
    spinnerColor,
    textColor,
    height = '100%',
    width = '100%',
    className = ''
}) => {
    const { theme } = useTheme();

    return (
        <div
            className={`flex flex-col items-center justify-center ${className}`}
            style={{
                position: 'relative',
                height,
                width,
                backgroundColor: overlayColor || 'rgba(255, 255, 255, 0.8)',
                borderRadius: 'inherit',
                zIndex: 10,
            }}
        >
            <div
                style={{
                    width: '40px',
                    height: '40px',
                    border: `3px solid ${spinnerColor || theme.colors.primary}`,
                    borderTop: `3px solid transparent`,
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                }}
            />
            {message && (
                <p
                    style={{
                        marginTop: '0.75rem',
                        color: textColor || theme.colors.textPrimary,
                        fontSize: '0.875rem',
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

export default SectionLoader; 