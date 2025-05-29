const ENDPOINTS = {
    users: '/users/:tenantid',
    tenants: '/tenants',
    purchaseOrders: '/purchase-orders',
    // Document endpoints
    files: {
        upload: '/documents/upload',
        list: '/documents/purchase-order/:purchaseOrderId',
        download: '/documents/download/:documentId',
        view: '/documents/url/:documentId'
    }
}

export default ENDPOINTS;