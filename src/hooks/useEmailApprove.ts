import { useState } from 'react';
import ENDPOINTS from '@/api/endpoints';
import axiosInstance from '@/api/axios';

interface EmailApproveData {
  email: string;
  vendor: string;
  poNumber: string;
}

interface EmailApproveResponse {
  data: EmailApproveData[];
}

interface UseEmailApproveReturn {
  approvePoViaEmail: (data: EmailApproveData[]) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

export const useEmailApprove = (): UseEmailApproveReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const approvePoViaEmail = async (data: EmailApproveData[]): Promise<void> => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await axiosInstance.post<EmailApproveResponse>(
        ENDPOINTS.emailApproval.approve,
        { data }
      );
      
      // You can add additional handling here if needed
      console.log('Email approval successful:', response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while approving emails');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    approvePoViaEmail,
    isLoading,
    error,
  };
}; 