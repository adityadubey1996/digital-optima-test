import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import DataChart from '@/components/desktop/dataChart';
import FullPageSpinner from '@/components/ui/FullPageSpinner';
import { getChangeRequests } from '@/api/purchaseOrders';

const ChangeRequestsTable: React.FC = () => {
    const { theme } = useTheme();
    const { userId , userRole } = useAuth();
    const [purchaseOrders, setPurchaseOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const fetchChangeRequests = useCallback(async () => {
        if (!userId) return;

        try {
            setLoading(true);
            setError(null);
            const response:any = await getChangeRequests(userRole, userId);
            setPurchaseOrders(response?.data || []);
        } catch (err) {
            console.error('Error fetching change requests:', err);
            setError(err instanceof Error ? err : new Error('Failed to fetch change requests'));
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        if (userId) {
            fetchChangeRequests();
        }
    }, [userId, fetchChangeRequests]);

    if (loading) {
        return <FullPageSpinner message="Loading change requests..." />;
    }

    if (error) {
        return <div className="p-4 text-center text-red-500">Error loading change requests: {error.message}</div>;
    }

    return (
        <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
            <DataChart 
                height="400px" 
                actionFlag="change_requests"
                data={purchaseOrders}
            />
        </div>
    );
};

export default ChangeRequestsTable; 