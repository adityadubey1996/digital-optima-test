import {
  startOfDay, addDays, isBefore, isAfter, isSunday, differenceInCalendarDays
} from 'date-fns';

export interface BookingWindowConfig {
  minDaysBeforeShipDate: number;
  maxDaysBeforeShipDate: number;
}

export const DEFAULT_BOOKING_WINDOW: BookingWindowConfig = {
  minDaysBeforeShipDate: 12, // –11 days
  maxDaysBeforeShipDate: 6   // –6 days
};

const LOOK_AHEAD_DAYS = 90;

/**
 * Resolves the final booking window by extending it backward to compensate for Sundays
 * @param shipByDate - The target ship date
 * @param config - Booking window configuration
 * @returns Object with start and end dates of the resolved window
 */
export const resolveBookingWindow = (shipByDate: Date, config: BookingWindowConfig = DEFAULT_BOOKING_WINDOW) => {
  const baseStart = addDays(shipByDate, -config.minDaysBeforeShipDate);
  const baseEnd = addDays(shipByDate, -config.maxDaysBeforeShipDate);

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

/**
 * Builds available and blocked date arrays based on the resolved booking window
 * @param shipByDate - The target ship date
 * @param config - Booking window configuration
 * @returns Object with available and blocked date arrays
 */
export const buildBookingCalendars = (shipByDate: Date, config: BookingWindowConfig = DEFAULT_BOOKING_WINDOW) => {
  const { start, end } = resolveBookingWindow(shipByDate, config);
  const today = startOfDay(new Date());
  const horizonEnd = addDays(today, LOOK_AHEAD_DAYS);
  const available: Date[] = [];
  const blocked: Date[] = [];

  for (let d = today; !isAfter(d, horizonEnd); d = addDays(d, 1)) {
    const withinWindow = !isBefore(d, start) && !isAfter(d, end);

    if (!isSunday(d) && withinWindow) {
      available.push(d);
    } else {
      blocked.push(d); // every other day is blocked
    }
  }

  return { available, blocked };
};

/**
 * Gets available dates for booking based on ship date
 * @param shipByDate - The target ship date
 * @param config - Booking window configuration
 * @returns Array of available dates
 */
export const getAvailableDates = (shipByDate: Date, config: BookingWindowConfig = DEFAULT_BOOKING_WINDOW) =>
  buildBookingCalendars(shipByDate, config).available;

/**
 * Gets blocked dates for booking based on ship date
 * @param shipByDate - The target ship date
 * @param config - Booking window configuration
 * @returns Array of blocked dates
 */
export const getBlockedDates = (shipByDate: Date, config: BookingWindowConfig = DEFAULT_BOOKING_WINDOW) =>
  buildBookingCalendars(shipByDate, config).blocked;

/**
 * Checks if a specific date is available for booking
 * @param date - The date to check
 * @param shipByDate - The target ship date
 * @param config - Booking window configuration
 * @returns True if the date is available for booking
 */
export const isDateAvailable = (date: Date, shipByDate: Date, config: BookingWindowConfig = DEFAULT_BOOKING_WINDOW) => {
  const { start, end } = resolveBookingWindow(shipByDate, config);
  const checkDate = startOfDay(date);
  
  return !isSunday(checkDate) && 
         !isBefore(checkDate, start) && 
         !isAfter(checkDate, end);
};

/**
 * Gets the number of available booking days for a given ship date
 * @param shipByDate - The target ship date
 * @param config - Booking window configuration
 * @returns Number of available booking days
 */
export const getAvailableDaysCount = (shipByDate: Date, config: BookingWindowConfig = DEFAULT_BOOKING_WINDOW) => {
  return getAvailableDates(shipByDate, config).length;
}; 