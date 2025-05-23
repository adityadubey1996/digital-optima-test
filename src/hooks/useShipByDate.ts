import { format, parseISO, subDays, addDays, isAfter, isBefore } from 'date-fns';
import { useMemo, useState } from 'react';

export interface ShipByDateFilters {
    startDate?: string;
    endDate?: string;
    format?: string;
}

export const useShipByDate = () => {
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

    return {
        formatShipByDate,
        getDateRangeFilter,
        defaultShipByDate,
        selectedDate,
        updateShipByDate,
        getDateRange
    };
}; 