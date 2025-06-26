import { useState, useCallback, useEffect } from 'react';
import { getOverallData } from '@/api/purchaseOrders';
import { useShipDate } from '@/context/ShipDateContext';

// New hook for fetching overall logistic data
type UseFetchOverallDataReturn = {
    overallData: any;
    loadingOverallData: boolean;
    fetchOverall: (date: Date) => Promise<void>;
};

export function useFetchOverallData(date: Date | undefined): UseFetchOverallDataReturn {
    const [overallData, setOverallData] = useState<any>(null);
    const [loadingOverallData, setLoadingOverallData] = useState(false);
    const { setIsoDate } = useShipDate();

    const fetchOverall = useCallback(async (targetDate: Date) => {
        setLoadingOverallData(true);
        try {
            if (targetDate) {
                const data = await getOverallData(setIsoDate(targetDate || date));
                setOverallData(data);
            }
        } catch (err) {
            setOverallData(null);
        } finally {
            setLoadingOverallData(false);
        }
    }, [date]);

    // useEffect(() => {
    //     if (date) {
    //         fetchOverall(date);
    //     }
    // }, [date, fetchOverall]);

    return { overallData, loadingOverallData, fetchOverall };
} 