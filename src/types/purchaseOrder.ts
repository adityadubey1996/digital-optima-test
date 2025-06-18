// Base interfaces
export interface ProductDetails {
    [key: string]: any;
}

export interface POLine {
    id: string;
    name: string;
    productName: string;
    productDetails: ProductDetails;
    quantity: number;
    quantityReceived: number;
    quantityInvoiced: number;
    quantityRemaining: number;
    priceUnit: number;
    priceSubtotal: number;
    priceTotal: number;
    priceTax: number;
    uom: string;
    datePlanned: string;
    currency: string;
    state: string;
}

export interface TotalQuantities {
    ordered: number;
    received: number;
    invoiced: number;
    remaining: number;
}

export interface ActivePurchaseOrder {
    id: string;
    odooId: string;
    name: string;
    state: string;
    po_status: string;
    dateOrder: string;
    dateApprove: string | null;
    datePlanned: string;
    dateBooked?: string;
    amountUntaxed: number;
    amountTax: number;
    amountTotal: number;
    currency: string;
    notes: string;
    origin: string;
    invoiceStatus: string;
    status: string;
    vendorId: string;
    vendorName: string;
    paymentTermId?: number;
    paymentTerm?: string;
    incoterm?: string;
    user: string;
    receiptStatus: string;
    isShipped: boolean;
    poLines: POLine[];
    totalQuantities: TotalQuantities;
    createdBy: {
        name: string;
    };
    createdAt: string;
    updatedAt: string;
    urgency?: 'urgent' | 'normal' | 'pending';
}

// Transformed interfaces for UI
export interface TransformedPurchaseOrder extends ActivePurchaseOrder {
    key: string;
    expanded?: boolean;
}

// Action related types
export interface POActionPayload {
    notes: string;
    vendorId?: string;
    buyerId?: string;
    shipByDate?: string;
    dateBooked?: string;
}

export interface POActionResponse {
    success: boolean;
    message: string;
    data?: any;
}

export type POActionType = 'approve' | 'reject' | 'book_cargo' | 'book'; 