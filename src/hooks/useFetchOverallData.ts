import { useState, useCallback, useEffect } from 'react';
import { getOverallData } from '@/api/purchaseOrders';

// New hook for fetching overall logistic data
type UseFetchOverallDataReturn = {
    overallData: any;
    loadingOverallData: boolean;
    fetchOverall: (date: Date) => Promise<void>;
};

export function useFetchOverallData(date: Date | undefined): UseFetchOverallDataReturn {
    const [overallData, setOverallData] = useState<any>(null);
    const [loadingOverallData, setLoadingOverallData] = useState(false);

    const fetchOverall = useCallback(async (targetDate?: Date) => {
        setLoadingOverallData(true);
        try {
            const dateToSend = (targetDate || date)?.toISOString();
            if (dateToSend) {
                const data = await getOverallData(dateToSend);
                setOverallData(data);
            }
        } catch (err) {
            setOverallData(null);
        } finally {
            setLoadingOverallData(false);
        }
    }, [date]);

    useEffect(() => {
        if (date) {
            fetchOverall(date);
        }
    }, [date, fetchOverall]);

    return { overallData, loadingOverallData, fetchOverall };
} 