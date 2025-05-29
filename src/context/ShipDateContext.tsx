import React, { createContext, useState, useContext, ReactNode, useMemo } from "react";
import { format, parseISO, addDays, isBefore } from 'date-fns';

export interface ShipByDateFilters {
    startDate?: string;
    endDate?: string;
    format?: string;
}

type ShipDateContextType = {
    selectedDate: Date;
    setSelectedDate: (date: Date) => void;
    defaultShipByDate: {
        startDate: string;
        endDate: string;
    };
    updateShipByDate: (newDate: Date) => void;
    getDateRange: (date?: Date) => {
        startDate: string;
        endDate: string;
    };
    formatShipByDate: (date: string | Date, formatString?: string) => string;
    getDateRangeFilter: (filters: ShipByDateFilters) => Record<string, string>;
};

const ShipDateContext = createContext<ShipDateContextType | undefined>(undefined);

export const ShipDateProvider = ({ children }: { children: ReactNode }) => {
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());

    const defaultShipByDate = useMemo(() => {
        const today = new Date();
        return {
            startDate: format(today, 'yyyy-MM-dd'),
            endDate: format(addDays(today, 21), 'yyyy-MM-dd')
        };
    }, []);

    const updateShipByDate = (newDate: Date) => {
        if (isBefore(newDate, new Date())) {
            console.warn('Selected date cannot be in the past');
            return;
        }
        setSelectedDate(newDate);
    };

    const getDateRange = (date: Date = selectedDate) => {
        return {
            startDate: format(date, 'yyyy-MM-dd'),
            endDate: format(addDays(date, 21), 'yyyy-MM-dd')
        };
    };

    const formatShipByDate = (date: string | Date, formatString: string = 'MMM dd, yyyy'): string => {
        try {
            const parsedDate = typeof date === 'string' ? parseISO(date) : date;
            return format(parsedDate, formatString);
        } catch (error) {
            console.error('Error formatting date:', error);
            return 'Invalid Date';
        }
    };

    const getDateRangeFilter = (filters: ShipByDateFilters) => {
        const dateFilter: Record<string, string> = {};
        
        if (filters.startDate) {
            dateFilter.startDate = formatShipByDate(filters.startDate, 'yyyy-MM-dd');
        }
        
        if (filters.endDate) {
            dateFilter.endDate = formatShipByDate(filters.endDate, 'yyyy-MM-dd');
        }

        return dateFilter;
    };

    return (
        <ShipDateContext.Provider 
            value={{ 
                selectedDate, 
                setSelectedDate,
                defaultShipByDate,
                updateShipByDate,
                getDateRange,
                formatShipByDate,
                getDateRangeFilter
            }}
        >
            {children}
        </ShipDateContext.Provider>
    );
};

export const useShipDate = () => {
    const context = useContext(ShipDateContext);
    if (!context) {
        throw new Error("useShipDate must be used within a ShipDateProvider");
    }
    return context;
};