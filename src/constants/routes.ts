export const ROUTES = {
  // Auth routes
  LOGIN: '/auth/login',
  SIGNUP: '/auth/signup',
  UNAUTHORIZED: '/unauthorized',
  DEFAULT: '/',

  // Buyer routes
  BUYER: {
    HOME: '/buyer/home',
    DASHBOARD: '/buyer/dashboard',
    SHIPPING: '/buyer/shipping',
  },

  // Shipper routes
  SHIPPER: {
    HOME: '/shipper/home',
    DASHBOARD: '/shipper/dashboard',
    SHIPPING: '/shipper/shipping',
  },

  // Control Tower routes
  CONTROL_TOWER: {
    HOME: '/control-tower/home',
    DASHBOARD: '/control-tower/dashboard',
    SHIPPING: '/control-tower/shipping',
  },

  // Consignee routes
  CONSIGNEE: {
    COUNTRY_BY_PORT: '/consignee/countryByPort',
    DASHBOARD: '/consignee/dashboard',
    SHIPPING: '/consignee/shipping',
  },

  // CFS routes
  CFS: {
    COUNTRY_BY_PORT: '/cfs/countryByPort',
    HOME: '/cfs/home',
    SCAN: '/cfs/scan',
    SHIPPING_INFORMATION: '/cfs/shippingInformation',
  },

  // Admin routes
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    USERS: '/admin/users',
    SETTINGS: '/admin/settings',
  },
} as const; 