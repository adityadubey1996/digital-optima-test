import { useState, useEffect } from 'react';
import { startOfDay, addDays, isBefore, isAfter } from 'date-fns';

interface BookingWindowConfig {
    minDaysBeforeShipDate: number;
    maxDaysBeforeShipDate: number;
}

// Default values that can be overridden by API
const DEFAULT_BOOKING_WINDOW: BookingWindowConfig = {
    minDaysBeforeShipDate: 11, // -11 days
    maxDaysBeforeShipDate: 6,  // -6 days
};

export const useBookingWindow = () => {
    const [bookingWindow, setBookingWindow] = useState<BookingWindowConfig>(DEFAULT_BOOKING_WINDOW);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    // This function can be used to fetch booking window config from API
    const fetchBookingWindowConfig = async () => {
        try {
            setIsLoading(true);
            // TODO: Replace with actual API call
            // const response = await api.getBookingWindowConfig();
            // setBookingWindow(response.data);
            
            // For now, using default values
            setBookingWindow(DEFAULT_BOOKING_WINDOW);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to fetch booking window config'));
        } finally {
            setIsLoading(false);
        }
    };

    // Calculate available dates based on ship-by-date
    const getAvailableDates = (shipByDate: Date): Date[] => {
        console.log('shipByDate', shipByDate)
        const availableDates: Date[] = [];
        const today = startOfDay(new Date()); // Start from beginning of current day
        const maxDate = addDays(today, 30); // Look ahead 30 days

        // Calculate the valid date range for booking
        const minBookingDate = addDays(shipByDate, -bookingWindow.minDaysBeforeShipDate);
        const maxBookingDate = addDays(shipByDate, -bookingWindow.maxDaysBeforeShipDate);

        // Generate dates for the next 30 days
        for (let i = 0; i < 30; i++) {
            const currentDate = addDays(today, i);
            
            // Skip if the date is before today or after maxDate
            if (isBefore(currentDate, today) || isAfter(currentDate, maxDate)) {
                continue;
            }

            // Check if the date falls within the booking window
            if (!isBefore(currentDate, minBookingDate) && !isAfter(currentDate, maxBookingDate)) {
                availableDates.push(currentDate);
            }
        }

        return availableDates;
    };

    // Calculate blocked dates based on ship-by-date
    const getBlockedDates = (shipByDate: Date): Date[] => {
        const blockedDates: Date[] = [];
        const today = startOfDay(new Date()); // Start from beginning of current day
        const maxDate = addDays(today, 30); // Look ahead 30 days

        // Calculate the valid date range for booking
        const minBookingDate = addDays(shipByDate, -bookingWindow.minDaysBeforeShipDate);
        const maxBookingDate = addDays(shipByDate, -bookingWindow.maxDaysBeforeShipDate);

        // Generate dates for the next 30 days
        for (let i = 0; i < 30; i++) {
            const currentDate = addDays(today, i);
            
            // Skip if the date is before today or after maxDate
            if (isBefore(currentDate, today) || isAfter(currentDate, maxDate)) {
                continue;
            }

            // Check if the date falls outside the booking window
            if (isBefore(currentDate, minBookingDate) || isAfter(currentDate, maxBookingDate)) {
                blockedDates.push(currentDate);
            }
        }

        return blockedDates;
    };

    return {
        bookingWindow,
        isLoading,
        error,
        fetchBookingWindowConfig,
        getAvailableDates,
        getBlockedDates
    };
}; 