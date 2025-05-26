const ENDPOINTS = {
    users: '/users/:tenantid',
    tenants: '/tenants',
    purchaseOrders: '/purchase-orders',
    // Document endpoints
    files: {
        upload: '/api/files/upload',
        list: '/api/files/purchase-order/:purchaseOrderId',
        download: '/api/files/download/:documentId',
        view: '/api/files/url/:documentId'
    }
}

export default ENDPOINTS;