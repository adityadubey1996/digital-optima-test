

import { useState, useEffect } from 'react';
import {
  startOfDay, addDays, isBefore, isAfter, isSunday, differenceInCalendarDays
} from 'date-fns';

interface BookingWindowConfig {
  minDaysBeforeShipDate: number;
  maxDaysBeforeShipDate: number;
}
const LOOK_AHEAD_DAYS = 90;  

const DEFAULT_BOOKING_WINDOW: BookingWindowConfig = {
  minDaysBeforeShipDate: 12, // –11 days
  maxDaysBeforeShipDate: 5   // –6 days
};

export const useBookingWindow = () => {
  const [bookingWindow, setBookingWindow] =
    useState<BookingWindowConfig>(DEFAULT_BOOKING_WINDOW);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  /* ---------- 1️⃣ helper that produces ONE final window ---------- */
  const resolveWindow = (shipByDate: Date) => {
    const baseStart = addDays(shipByDate, -bookingWindow.minDaysBeforeShipDate);
    const baseEnd   = addDays(shipByDate, -bookingWindow.maxDaysBeforeShipDate);

    // Count Sundays inside the original window
    let sundayCount = 0;
    for (let d = baseStart; !isAfter(d, baseEnd); d = addDays(d, 1)) {
      if (isSunday(d)) sundayCount += 1;
    }

    // Extend backwards by that many days
    let start = addDays(baseStart, -sundayCount);

    // If the new start is still a Sunday, keep stepping back
    while (isSunday(start)) start = addDays(start, -1);

    return { start, end: baseEnd };
  };

  /* ---------- 2️⃣ available & blocked based on that window ---------- */
  const buildCalendars = (shipByDate: Date) => {
    const { start, end } = resolveWindow(shipByDate);
    const today = startOfDay(new Date());
    const horizonEnd = addDays(today, LOOK_AHEAD_DAYS);          // hard 30-day look-ahead
    const available: Date[] = [];
    const blocked  : Date[] = [];

    for (let d = today; !isAfter(d, horizonEnd); d = addDays(d, 1)) {
      const withinWindow = !isBefore(d, start) && !isAfter(d, end);

      if (!isSunday(d) && withinWindow) {
        available.push(d);
      } else {
        blocked.push(d);             // every other day is blocked
      }
    }

    return { available, blocked };
  };

  /* ---------- public helpers ---------- */
  const getAvailableDates = (shipByDate: Date) =>
    buildCalendars(shipByDate).available;

  const getBlockedDates = (shipByDate: Date) =>
    buildCalendars(shipByDate).blocked;

  /* ---------- (unchanged) config fetch ---------- */
  const fetchBookingWindowConfig = async () => {
    try {
      setIsLoading(true);
      // TODO fetch real config
      setBookingWindow(DEFAULT_BOOKING_WINDOW);
    } catch (err) {
      setError(err instanceof Error ? err
        : new Error('Failed to fetch booking window config'));
    } finally {
      setIsLoading(false);
    }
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