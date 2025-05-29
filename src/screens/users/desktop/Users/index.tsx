import DashboardLayout from "@/components/desktop/Layout"
import DocumentHeader from "@/components/desktop/sectionHeader"
import { useTheme } from "@/context/ThemeContext"
import { useNavigate } from "react-router-dom"
import Vector from "@/assets/Vector.svg"
import UsersList from "./usersList"
import { useEffect, useState } from "react"
import { Select } from "@radix-ui/react-select"
import { SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getTenants, getUsers, updateUserRole, deleteUser } from "@/services/userService"
import { ROLES } from "@/constants/roles"
import { useAuth } from "@/context/AuthContext"
import { ROUTES } from "@/constants/routes"
import { toast } from "sonner"
import { UserData } from "@/types/user"

interface TenantsData {
    id: string,
    name: string
}

export default function Users() {
    const { theme } = useTheme()
    const navigate = useNavigate()
    const { userRole } = useAuth()
    const [tenant, setTenant] = useState('1');
    const [users, setUsers] = useState<UserData[]>([]);
    const [tenants, setTenants] = useState<TenantsData[]>([]);
    const [isLoadingUsers, setIsLoadingUsers] = useState(false);

    // Fetch tenants for super_admin
    useEffect(() => {
        const fetchTenants = async () => {
            if (userRole === ROLES.SUPER_ADMIN) {
                try {
                    const tenantsData = await getTenants();
                    console.log('Raw tenants data:', tenantsData);
                    
                    // Transform and validate the data
                    const transformedTenants = Array.isArray(tenantsData) ? tenantsData.map(tenant => ({
                        id: tenant.id || '',
                        name: tenant.name || ''
                    })) : [];
                    
                    console.log('Transformed tenants:', transformedTenants);
                    setTenants(transformedTenants);
                    
                    if (transformedTenants.length > 0) {
                        console.log('Setting initial tenant:', transformedTenants[0]);
                        setTenant(transformedTenants[0].id);
                    }
                } catch (error) {
                    console.error('Error fetching tenants:', error);
                    toast.error('Failed to fetch tenants');
                    setTenants([]); // Set empty array on error
                }
            }
        };

        fetchTenants();
    }, [userRole]);

    // Fetch users when tenant changes
    useEffect(() => {
        const fetchUsers = async () => {
            try {
                setIsLoadingUsers(true);
                const response = await getUsers(tenant);
                console.log('Raw users data from API:', response);
                
                // Extract the data array from the response
                const usersData = response || [];
                
                // Transform and validate the data
                const transformedUsers = Array.isArray(usersData) ? usersData.map(user => ({
                    id: user.id || '',
                    name: user.name || '',
                    email: user.email || '',
                    roles: user.roles || '',
                    status: user.status || 'active',
                    documents: user.documents || {}
                })) : [];
                
                console.log('Transformed users data:', transformedUsers);
                setUsers(transformedUsers);
            } catch (error) {
                console.error('Error fetching users:', error);
                toast.error('Failed to fetch users');
                setUsers([]); // Set empty array on error
            } finally {
                setIsLoadingUsers(false);
            }
        };

        fetchUsers();
    }, [tenant]);

    // Redirect non-admin users
    useEffect(() => {
        if (userRole !== ROLES.SUPER_ADMIN && userRole !== ROLES.TENANT_ADMIN) {
            switch (userRole) {
                case ROLES.BUYER:
                    navigate(ROUTES.BUYER.HOME);
                    break;
                case ROLES.VENDOR:
                    navigate(ROUTES.SHIPPER.HOME);
                    break;
                case ROLES.CONTROL_TOWER:
                    navigate(ROUTES.CONTROL_TOWER.HOME);
                    break;
                case ROLES.CONSIGNEE:
                    navigate(ROUTES.CONSIGNEE.COUNTRY_BY_PORT);
                    break;
                default:
                    navigate(ROUTES.LOGIN);
            }
        }
    }, [userRole, navigate]);

    const handleTenantChange = (value: string) => {
        setTenant(value);
    }

    const handleRoleChange = async (userId: string, newRole: string) => {
        try {
            await updateUserRole(userId, newRole);
            toast.success('User role updated successfully');
            // Refresh users list
            const usersData = await getUsers(tenant);
            const transformedUsers = Array.isArray(usersData) ? usersData.map(user => ({
                id: user.id || '',
                name: user.name || '',
                email: user.email || '',
                roles: user.roles || '',
                status: user.status || 'active',
                documents: user.documents || {}
            })) : [];
            setUsers(transformedUsers);
        } catch (error) {
            console.error('Error updating user role:', error);
            toast.error('Failed to update user role');
        }
    }

    const handleDeleteUser = async (userId: string) => {
        try {
            await deleteUser(userId);
            toast.success('User deleted successfully');
            // Refresh users list
            const usersData = await getUsers(tenant);
            const transformedUsers = Array.isArray(usersData) ? usersData.map(user => ({
                id: user.id || '',
                name: user.name || '',
                email: user.email || '',
                roles: user.roles || '',
                status: user.status || 'active',
                documents: user.documents || {}
            })) : [];
            setUsers(transformedUsers);
        } catch (error) {
            console.error('Error deleting user:', error);
            toast.error('Failed to delete user');
        }
    }

    return (
        <DashboardLayout headerName={'User Management Overview'}>
            <section className="mb-2">
                <div className="flex flex-col space-y-4">
                    <div className="flex justify-between items-center">
                        <DocumentHeader
                            Icon={<img src={Vector} alt="Users illustration" className="w-5 h-10 object-contain" />}
                            title="User Management"
                            subtitle="Users can be managed from here"
                            showSeeMore={false}
                            onSeeMoreClick={() => console.log('See More clicked')}
                            headerTextStyle={{ color: theme.colors.redHeaderText }}
                            colorTheme={theme.colors.redHeaderText}
                        />
                        {/* Tenant dropdown for Super-Admin */}
                        {userRole === ROLES.SUPER_ADMIN && (
                            <div className="flex flex-col space-y-4">
                                <label className="text-sm font-medium" style={{ color: '#000' }}>
                                    Select Your Tenant
                                </label>
                                <Select value={tenant} onValueChange={handleTenantChange}>
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="Select Tenant">
                                            {tenants.find(t => t.id === tenant)?.name || 'Select Tenant'}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {tenants.length > 0 ? (
                                            tenants.map((t) => (
                                                <SelectItem key={t.id} value={t.id}>
                                                    {t.name}
                                                </SelectItem>
                                            ))
                                        ) : (
                                            <SelectItem value="0" disabled>
                                                No tenants available
                                            </SelectItem>
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <section className="mb-2">
                <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                    {isLoadingUsers ? (
                        <div className="p-6 text-center">Loading users...</div>
                    ) : (
                        <>
                            {console.log('Rendering UsersList with data:', users)}
                            <UsersList 
                                height="400px" 
                                actionFlag="send_reminder_with_shipping_information" 
                                showDownloadButton 
                                data={users}
                                onRoleChange={handleRoleChange}
                                onDeleteUser={handleDeleteUser}
                            />
                        </>
                    )}
                </div>
            </section>
        </DashboardLayout>
    )
}

