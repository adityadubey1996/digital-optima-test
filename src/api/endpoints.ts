const ENDPOINTS = {
    users: '/users/:tenantid',
    tenants: '/tenants',
    purchaseOrders: '/purchase-orders',
    logistics: '/logistic/timeline',
    logisticsGetOverallData: '/logistic/getOverallData',
    // Document endpoints
    files: {
        upload: '/documents/upload',
        list: '/documents/purchase-order/:purchaseOrderId',
        download: '/documents/download/:documentId',
        view: '/documents/url/:documentId',
        count: '/getDocumentCount',
        getAll: '/documents/getAll'
    },
    updateLabels: '/updateLabes',
    // Packing list endpoints
    packingList: {
        get: '/purchaseData',
        update: '/updatePos',
        getPoByStatus: '/getPoByStatus'
    },
    // Email approval endpoints
    emailApproval: {
        approve: '/emailApprove'
    }
}

export default ENDPOINTS;