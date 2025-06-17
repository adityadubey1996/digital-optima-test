export const ROLES = {
    SUPER_ADMIN: "SUPER_ADMIN",
    TENANT_ADMIN: "TENANT_ADMIN",
    BUYER: "BUYER",
    VENDOR: "VENDOR",
    CONTROL_TOWER: "CONTROL_TOWER",
    CONSIGNEE: "CONSIGNEE",
    CFS: "CFS"
};

export const getRoleDisplayText = (role: string): string => {
    const roleDisplayMap: { [key: string]: string } = {
        [ROLES.SUPER_ADMIN]: "Super Admin",
        [ROLES.TENANT_ADMIN]: "Tenant Admin",
        [ROLES.BUYER]: "Buyer",
        [ROLES.VENDOR]: "Vendor",
        [ROLES.CONTROL_TOWER]: "Command Center",
        [ROLES.CONSIGNEE]: "Consignee",
        [ROLES.CFS]: "CFS"
    };

    return roleDisplayMap[role] || role;
};

export const isPathMatchingRole = (pathname: string, role: string): boolean => {
   
    console.log('isPathMatchingRole Debug - Pathname:', pathname);
    console.log('isPathMatchingRole Debug - Role:', role);
    // Special cases for admin roles
    if (role === ROLES.SUPER_ADMIN || role === ROLES.TENANT_ADMIN) {
        return false; 
    }

    // Handle special cases for specific roles
    switch (role) {
        case ROLES.BUYER:
            return pathname.startsWith('/buyer');
        case ROLES.VENDOR:
            return pathname.startsWith('/shipper');
        case ROLES.CONTROL_TOWER:
            return pathname.startsWith('/control-tower');
        case ROLES.CONSIGNEE:
            return pathname.startsWith('/consignee');
        case ROLES.CFS:
            return pathname.startsWith('/cfs-receiver');
        default:
            return false;
    }
};