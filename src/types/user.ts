export interface UserData {
    id: string;
    name: string;
    email: string;
    roles: string;
    status: string;
    documents?: {
        commInvoice?: boolean;
        marksNumbers?: boolean;
        bookingConfirm?: boolean;
    };
} 