import { useState, useCallback, useEffect, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';

export interface TableFilters {
    vendorId?: string;
    limit?: number;
    status?: string;
    dateRange?: {
        start: Date;
        end: Date;
    };
    // Add other common filter properties
}

export interface TableData<T> {
    data: T[];
    loading: boolean;
    error: Error | null;
    refresh: () => Promise<void>;
    updateFilters: (filters: Partial<TableFilters>) => void;
}

export function useTableData<T>(
    section: string,
    initialFilters: TableFilters = {},
    fetchFunction: (filters: TableFilters) => Promise<T[]>
): TableData<T> {
    const [data, setData] = useState<T[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const [filters, setFilters] = useState<TableFilters>(initialFilters);
    const { userId } = useAuth();

    // Memoize the combined filters
    const combinedFilters = useMemo(() => ({
        ...filters,
        vendorId: userId || undefined,
        section
    }), [filters, userId, section]);

    const fetchData = useCallback(async (isNewSearch: boolean = false) => {
        try {
            setLoading(true);
            setError(null);

            const newData = await fetchFunction(combinedFilters);
            
            if (isNewSearch) {
                setData(newData);
            } else {
                setData(prev => [...prev, ...newData]);
            }
        } catch (error) {
            setError(error instanceof Error ? error : new Error('Failed to fetch data'));
            console.error(`Error fetching ${section} data:`, error);
        } finally {
            setLoading(false);
        }
    }, [combinedFilters, section, fetchFunction]);

    const refresh = useCallback(async () => {
        return fetchData(true);
    }, [fetchData]);

    const updateFilters = useCallback((newFilters: Partial<TableFilters>) => {
        setFilters(prev => ({
            ...prev,
            ...newFilters
        }));
    }, []);

    // Initial fetch
    useEffect(() => {
        if (userId) {
            fetchData(true);
        }
    }, [fetchData, userId]);

    return {
        data,
        loading,
        error,
        refresh,
        updateFilters
    };
} 