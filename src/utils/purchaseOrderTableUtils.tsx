import React from 'react';
import { formatDateToMMDDYYYY } from './dateUtils';
import { TransformedPurchaseOrder } from '../types/purchaseOrder';

export const transformPurchaseOrderData = (purchaseOrders: TransformedPurchaseOrder[]) => {
    return purchaseOrders?.map(order => ({
        ...order,
        key: order.id,
        status: order.status || 'pending',
        expanded: false
    }));
};

export const getPurchaseOrderColumns = () => [
    {
        header: 'PO#',
        accessor: 'name',
        fixed: 'left',
        renderCell: (value: any, row: TransformedPurchaseOrder) => (
            <span className="font-medium">{row?.name || 'N/A'}</span>
        )
    },
    {
        header: 'Vendor',
        accessor: 'vendorName',
        renderCell: (value: any, row: TransformedPurchaseOrder) => (
            <span>{row?.vendorName || 'N/A'}</span>
        )
    },
    {
        header: 'Order Date (MM-DD-YYYY)',
        accessor: 'dateOrder',
        renderCell: (value: any, row: TransformedPurchaseOrder) => (
            <span>{formatDateToMMDDYYYY(row?.dateOrder)}</span>
        )
    },
    {
        header: 'Planned Date (MM-DD-YYYY)',
        accessor: 'datePlanned',
        renderCell: (value: any, row: TransformedPurchaseOrder) => (
            <span>{formatDateToMMDDYYYY(row?.datePlanned)}</span>
        )
    },
    {
        header: 'Items',
        accessor: (row: TransformedPurchaseOrder) => row.totalQuantities?.ordered || 0,
        renderCell: (value: any, row: TransformedPurchaseOrder) => (
            <span>{row?.totalQuantities?.ordered || 0} items</span>
        )
    },
    {
        header: 'Amount',
        accessor: 'amountTotal',
        renderCell: (value: any, row: TransformedPurchaseOrder) => (
            <span>{`${(row?.amountTotal || 0).toFixed(2)} ${row?.currency || 'N/A'}`}</span>
        )
    },
    {
        header: 'Status',
        accessor: 'status',
        renderCell: (value: any, row: TransformedPurchaseOrder) => (
            <span className={`capitalize ${row?.status === 'accepted' ? 'text-green-600' : 'text-yellow-600'}`}>
                {row?.po_status || 'N/A'}
            </span>
        )
    },
    {
        header: 'Payment Terms',
        accessor: 'paymentTerm',
        renderCell: (value: any, row: TransformedPurchaseOrder) => (
            <span>{row?.paymentTerm || 'N/A'}</span>
        )
    },
    {
        header: 'Incoterm',
        accessor: 'incoterm',
        renderCell: (value: any, row: TransformedPurchaseOrder) => (
            <span>{row?.incoterm || 'N/A'}</span>
        )
    },
    {
        header: 'Receipt Status',
        accessor: 'receiptStatus',
        renderCell: (value: any, row: TransformedPurchaseOrder) => (
            <span className="capitalize">{row?.receiptStatus || 'N/A'}</span>
        )
    },
    {
        header: 'Invoice Status',
        accessor: 'invoiceStatus',
        renderCell: (value: any, row: TransformedPurchaseOrder) => (
            <span className="capitalize">{row?.invoiceStatus || 'N/A'}</span>
        )
    },
    {
        header: 'Origin',
        accessor: 'origin',
        renderCell: (value: any, row: TransformedPurchaseOrder) => (
            <span>{row?.origin || 'N/A'}</span>
        )
    }
]; 