import DashboardLayout from "@/components/desktop/Layout"
import DocumentHeader from "@/components/desktop/sectionHeader"
import { useTheme } from "@/context/ThemeContext"
import { useNavigate } from "react-router-dom"
import Vector from "@/assets/Vector.svg"
import UsersList from "./usersList"
import { useEffect, useState } from "react"
import { Select } from "@radix-ui/react-select"
import { SelectContent, SelectItem } from "@/components/ui/select"
import { getTenants, getUsers } from "@/services/userService"

interface UserListProps {
    tenantId?: string | number,
    UserRole?: string
}

interface TenantsData {
    id: string,
    name: string
}

export default function Users() {
    const { theme } = useTheme()
    const navigate = useNavigate()
    const [tenant, setTenant] = useState('1');
    const [users, SetUsers] = useState([]);
    const [tenants, SetTenants] = useState<TenantsData[]>([{id: '1', name: 'Nippon Express'}, {id: '2', name: 'Shiba'}]);

    useEffect(() => {
        getTenants().then(SetTenants)
        getUsers(tenant).then(SetUsers)
    }, [tenant]);

    const handleTenantChange = (value: string) => {
        setTenant(value)
    }


    return (
        <DashboardLayout headerName={'User Management Overview'}>

            <section className="mb-2">
                <div className="w-full max-w-7xl mx-auto p-4"  >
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
                    <div className="space-y-2">
                        <label className="text-sm font-medium" style={{ color: '#000' }}>
                            Select Your Tenant
                        </label>
                        <Select value={tenant} onValueChange={(value) => handleTenantChange(value)}>
                            <SelectContent>
                                {tenants.map((t) => (
                                    <SelectItem key={t.id} value={t.id}>
                                        {t.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div style={{ background: theme.colors.secondary, borderRadius: '25px' }}>
                        <UsersList height="400px" actionFlag={"send_reminder_with_shipping_information"} showDownloadButton />

                    </div>

                </div>


            </section>

        </DashboardLayout>
    )
}

