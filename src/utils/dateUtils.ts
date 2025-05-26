import { parse, format, isValid, parseISO } from 'date-fns';

/**
 * Formats a date string to MM-DD-YYYY format
 * @param dateString - The date string to format (supports multiple formats)
 * @returns Formatted date string in MM-DD-YYYY format or 'N/A' if invalid
 */
export const formatDateToMMDDYYYY = (dateString: string | null | undefined): string => {
    if (!dateString) return 'N/A';
    
    try {
        // Try parsing as ISO format first
        let date = parseISO(dateString);
        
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

        return isValid(date) ? format(date, 'MM-dd-yyyy') : 'Invalid Date';
    } catch (err) {
        return 'Invalid Date';
    }
}; 