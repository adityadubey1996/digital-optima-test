import React, { createContext, useState, useContext, ReactNode, useMemo } from "react";
import { format, parseISO, addDays, isBefore } from 'date-fns';
import { PurchaseOrderTimeline } from '@/api/purchaseOrders';
import moment from 'moment';

export interface ShipByDateFilters {
    startDate?: string;
    endDate?: string;
    format?: string;
}

type ShipDateContextType = {
    selectedDate: Date;
    timeLineData: any | null;

    setSelectedDate: (date: Date) => void;
    updateShipByDate: (newDate: Date) => void;
    getDateRange: (date?: Date) => {
        startDate: string;
        endDate: string;
    };
    updateTheTimeLineValue: (newDate: any) => void;
    refreshTimelineData: () => Promise<void>;
    formatShipByDate: (date: string | Date, formatString?: string) => string;
    getDateRangeFilter: (filters: ShipByDateFilters) => Record<string, string>;
    setIsoDate: (isoDate: Date) => string;
    fetchTimelineData: (isoDate: string) => Promise<any>;
};

const ShipDateContext = createContext<ShipDateContextType | undefined>(undefined);

export const ShipDateProvider = ({ children }: { children: ReactNode }) => {
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [timeLineData, setTimelineData] = useState(null);

    // const [selectedDate, setSelectedDate] = useState<Date>(addDays(new Date(), 21));


   const updateTheTimeLineValue = (newDate: any) => {
        const transformedData = newDate.map((item: any) => ({
            ...item,
            id: item._id,
            
        }))
        setTimelineData(transformedData);
    };

    const fetchTimelineData = async (isoDate: string) => {
        const response = await PurchaseOrderTimeline({
            "givenDate": isoDate
        });
      return response?.data;
    }

    const setIsoDate = (isoDate: Date) => {
       return moment.utc(isoDate)
       .add(1, 'day')
       .set({ hour: 23, minute: 50, second: 50, millisecond: 0 })
       .toISOString();
    }


    const refreshTimelineData = async () => {
        try {
            const isoDate = setIsoDate(selectedDate);

            const response = await fetchTimelineData(isoDate);
            
            updateTheTimeLineValue(response);
        } catch (error) {
            console.error('Error refreshing timeline data:', error);
        }
    };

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
                timeLineData,
                setSelectedDate,
                updateTheTimeLineValue,
                refreshTimelineData,
                updateShipByDate,
                getDateRange,
                formatShipByDate,
                getDateRangeFilter,
                setIsoDate,
                fetchTimelineData,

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