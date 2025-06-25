import { parse, format, isValid, parseISO, startOfDay } from 'date-fns';
import moment from 'moment';

/**
 * Formats a date string to DD-MMM-YYYY format
 * @param dateString - The date string to format (supports multiple formats)
 * @returns Formatted date string in DD-MMM-YYYY format or 'N/A' if invalid
 */
export const formatDateToDDMMMYYYY = (dateString: string | null | undefined): string => {
    if (!dateString) return 'N/A';
    
    try {
        console.log('dateString', dateString);
        // Try parsing as ISO format first
        let date = parseISO(dateString);
        console.log('date', date);
        
        // If not valid, try parsing with different formats
        if (!isValid(date)) {
            const formats = [
                { format: 'dd/MM/yyyy', example: '15/10/2023' },
                { format: 'MM/dd/yyyy', example: '10/15/2023' },
                { format: 'yyyy-MM-dd', example: '2023-10-15' },
                { format: 'dd-MM-yyyy', example: '15-10-2023' }
            ];

            for (const { format: dateFormat } of formats) {
                date = parse(dateString, dateFormat, new Date());
                if (isValid(date)) break;
            }
        }

        return isValid(date) ? format(date, 'dd-MMM-yyyy') : 'Invalid Date';
    } catch (err) {
        return 'Invalid Date';
    }
};

/**
 * Converts a date to UTC start of day
 * @param date - The date to convert
 * @returns Date string in UTC start of day format (YYYY-MM-DD)
 */
export const convertToUTCStartOfDay = (date: Date | string): string => {
    const localDate = typeof date === 'string' ? new Date(date) : date;
    const startOfDayDate = startOfDay(localDate);
    return startOfDayDate.toISOString()
}; 

export const formatDate = (date: any) => {
    let formattedDate = "-";
    if (date) {
      // Try date-fns first
      try {
        formattedDate = moment(date).format("DD MMM YY");
      } catch (dateFnsError) {
        // If date-fns fails, try moment
        formattedDate = moment(new Date(date), "dd MMM yy").toString();
      }
    }
    return formattedDate;
  };