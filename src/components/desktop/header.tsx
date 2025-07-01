import useResponsiveSize from '../../hooks/useResponsiveSize'
"use client"

import { useState, useEffect, useMemo } from "react";
import { Bell, Filter, ChevronDown, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/context/ThemeContext";
import Digital from '@/assets/Digital.png';
import SelectUser from '@/assets/select_user.svg';
import VendorIcon from '@/assets/vendor.svg';
import CFSReceiver from '@/assets/CFS_receiver.svg';
import Consignee from '@/assets/consignee.svg';
import BuyerIcon from '@/assets/buyer_icon.svg';
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import CottonOn from "@/assets/cotton-on-logo-freelogovectors.net_ 1.svg"
import { roleService } from "@/services/roleService";
import { getNavItems } from '@/utils/navigation';
import { useLocation, useNavigate } from 'react-router-dom';
import { ROLES } from '@/constants/roles';
import { useAuth } from '@/context/AuthContext';

export default function Header({ pageName = 'Vendors Ship-By-Date Overview' }) {
    const { theme } = useTheme();
    const location = useLocation();
    const { userRole, isAuthenticated, isLoading: authLoading } = useAuth();
    const navigate = useNavigate();

    // Memoize the role-based UI elements
    const roleBasedUI = useMemo(() => {
        console.log('[Desktop Header] Computing role-based UI with role:', userRole);
        return {
            isControlTower: userRole === ROLES.CONTROL_TOWER,
            isControlTowerPath: location.pathname.startsWith("/control-tower")
        };
    }, [userRole, location.pathname]);

    const [selectedImage, setSelectedImage] = useState<string>(Digital)
    const [selectedRole, setSelectedRole] = useState<string>("Select User");
    const [roles, setRoles] = useState<Array<{ id: string; role: string }>>([]);
    const [isLoadingRoles, setIsLoadingRoles] = useState(false);

    // Fetch roles on component mount
    useEffect(() => {
        const fetchRoles = async () => {
            setIsLoadingRoles(true);
            try {
                const rolesData = await roleService.getRoles();
                setRoles(rolesData);
            } catch (err) {
                console.error('Error fetching roles:', err);
            } finally {
                setIsLoadingRoles(false);
            }
        };

        fetchRoles();
    }, []);

    // Compute responsive sizes (these values are in rem units)
    const logoFontSize = useResponsiveSize(1.25, 2); // Logo font scales from 1.5rem (min) to 2rem (max)
    const logoImageSize = useResponsiveSize(1.25, 2);
    const titleFontSize = useResponsiveSize(1, 1.75); // Header title scales from 1.5rem to 1.75rem
    const inputFontSize = useResponsiveSize(0.75, 1.125); // Input font scales from 0.9rem to 1.125rem
    
    // Adjust input style with the computed responsive font size.
    const baseInputStyle = {
        width: '100%',
        backgroundColor: 'white',
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
        border: `1px solid ${theme.colors.primary}`,
        borderRadius: theme.borderRadius.borderRadius,
        height: '3rem',
        padding: '0 3rem 0 1.25rem', // Extra right padding for the icon
        fontSize: `${inputFontSize}rem`,
        fontWeight: theme.fonts.web.authPage.inputFont.weight,
    };

    const handleSelect = (image: string) => {
        setSelectedImage(image)
    }

    const handleRoleSelect = (role: string) => {
        setSelectedRole(role);
        const [roleName, page] = role.split(' - ');
        const path = `/${roleName.toLowerCase().replace(' ', '-')}/${page.toLowerCase().replace(' ', '-')}`;
        navigate(path);
    };

    const getRoleItems = (role: string) => {
        const path = `/${role.toLowerCase().replace(' ', '-')}`;
        return getNavItems(path, navigate, "home").map(item => ({
            label: item.label,
            onClick: item.onClick
        }));
    };

    // Show loading state if auth is still loading
    if (authLoading) {
        return <div>Loading...</div>;
    }

    return (
        <div
            className="bg-[#E2E2FC] px-6 py-4 flex flex-nowrap items-center gap-4 border-b border-[#E5E1FF]"
            style={{
                boxShadow: theme.baseShadows.card,
                borderRadius: theme.borderRadius.borderRadius,
                width: "calc(100% - 20px)",
                margin: "10px",
            }}
        >
            {/* Logo */}
            <div className="flex-shrink-0">
                {roleBasedUI.isControlTowerPath ? 
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="icon" size="mobile" className="">
                            <img src={selectedImage} alt="Selected" style={{ height: "30px", width: "100px" }} />
                            <ChevronDown />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" style={{ width: "180px" }} className="bg-gray-200 text-black border-none">
                        <DropdownMenuItem
                            onClick={() => handleSelect(Digital)}
                            className="hover:bg-gray-300 focus:bg-gray-300 cursor-pointer"
                        >
                            <img src={Digital} alt="Digital Optima" style={{ height: "30px", width: "100px" }} />
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="my-1 border-gray-400" />
                        <DropdownMenuItem
                            onClick={() => handleSelect(CottonOn)}
                            className="hover:bg-gray-300 focus:bg-gray-300 cursor-pointer"
                        >
                            <img src={CottonOn} alt="Cotton On" style={{ height: "30px", width: "100px" }} />
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu> : 
                <img src={Digital} style={{ height: '30px', width: '100px' }} />}
            </div>

            {/* Search Bar */}
            <div className="flex-shrink-0" style={{ width: '320px' }}>
                <Input
                    type="text"
                    placeholder="Search"
                    className="w-full h-10 px-4 rounded-lg border-2 border-[#E5E1FF] focus:border-[#4318FF] focus:ring-1 focus:ring-[#4318FF]"
                    style={baseInputStyle}
                />
            </div>

            {/* <div className="flex-grow" /> */}
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', width : '100%'}}>
            <div style={{display: 'flex', alignItems: 'center', width : '100%', justifyContent: 'center' }}>
            {/* Title */}
            <div className="flex-shrink-0">
                <h1
                    className="whitespace-nowrap"
                    style={{
                        fontSize: `${titleFontSize}rem`,
                        fontWeight: 600,
                        color: theme.colors.headerColor,
                    }}
                >
                    {pageName}
                </h1>
            </div>
            </div>
            {/* Action Icons */}
            <div className="flex items-center gap-4 flex-shrink-0">
                <button className="p-3 bg-white rounded-lg hover:bg-gray-50 transition-colors">
                    <Bell className="w-8 h-8 text-gray-600" style={{ height: `${useResponsiveSize(1, 2)}rem`, width: `${useResponsiveSize(1, 2)}rem` }} />
                    <span className="sr-only">Notifications</span>
                </button>
                <button className="p-3 bg-white rounded-lg hover:bg-gray-50 transition-colors">
                    <Filter className="w-8 h-8 text-gray-600" style={{ height: `${useResponsiveSize(1, 2)}rem`, width: `${useResponsiveSize(1, 2)}rem` }} />
                    <span className="sr-only">Filters</span>
                </button>
                {roleBasedUI.isControlTower ?
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            className="bg-white hover:bg-gray-50 border border-gray-300 px-3 py-2 h-10 text-gray-700 text-sm"
                        >
                            {selectedRole}
                            <ChevronDown className="w-4 h-4 ml-2" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="end"
                        className="w-48 border p-0"
                        style={{
                            backgroundColor: theme.colors.thertiary,
                            borderColor: theme.colors.thertiary,
                            zIndex: 999999
                        }}
                    >
                        <div className="p-3">
                            <div className="flex items-center gap-2 px-2 py-2 text-sm font-medium text-gray-800 mb-2">
                                <img src={SelectUser} alt="Select User" className="w-4 h-4" />
                                Select User
                            </div>

                            {/* Buyer with nested menu */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <div className="flex items-center justify-between px-3 py-2 text-sm rounded cursor-pointer text-gray-800 transition-colors hover:bg-secondary">
                                        <div className="flex items-center gap-3">
                                            <img src={BuyerIcon} alt="Buyer" className="w-4 h-4" />
                                            Buyer
                                        </div>
                                        <ChevronRight className="w-4 h-4" />
                                    </div>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent side="right" className="w-52 border p-2" style={{ backgroundColor: theme.colors.thertiary, borderColor: theme.colors.thertiary }}>
                                    {getRoleItems('Buyer').map((item) => (
                                        <DropdownMenuItem 
                                            key={item.label}
                                            className="cursor-pointer text-gray-800 justify-between px-3 py-2 rounded transition-colors"
                                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = theme.colors.secondary)}
                                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                                            onClick={item.onClick}
                                        >
                                            <span className="flex items-center gap-3">
                                                <span className="w-4"></span>
                                                {item.label}
                                            </span>
                                            <ChevronRight className="w-4 h-4" />
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>

                            {/* Shipper */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <div className="flex items-center justify-between px-3 py-2 text-sm rounded cursor-pointer text-gray-800 transition-colors hover:bg-secondary">
                                        <div className="flex items-center gap-3">
                                            <img src={VendorIcon} alt="Vendor" className="w-4 h-4" />
                                            Shipper
                                        </div>
                                        <ChevronRight className="w-4 h-4" />
                                    </div>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent side="right" className="w-52 border p-2" style={{ backgroundColor: theme.colors.thertiary, borderColor: theme.colors.thertiary }}>
                                    {getRoleItems('Shipper').map((item) => (
                                        <DropdownMenuItem 
                                            key={item.label}
                                            className="cursor-pointer text-gray-800 justify-between px-3 py-2 rounded transition-colors"
                                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = theme.colors.secondary)}
                                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                                            onClick={item.onClick}
                                        >
                                            <span className="flex items-center gap-3">
                                                <span className="w-4"></span>
                                                {item.label}
                                            </span>
                                            <ChevronRight className="w-4 h-4" />
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>

                            {/* Control Tower */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <div className="flex items-center justify-between px-3 py-2 text-sm rounded cursor-pointer text-gray-800 transition-colors hover:bg-secondary">
                                        <div className="flex items-center gap-3">
                                            <img src={CFSReceiver} alt="CFS Receiver" className="w-4 h-4" />
                                            Control Tower
                                        </div>
                                        <ChevronRight className="w-4 h-4" />
                                    </div>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent side="right" className="w-52 border p-2" style={{ backgroundColor: theme.colors.thertiary, borderColor: theme.colors.thertiary }}>
                                    {getRoleItems('Control Tower').map((item) => (
                                        <DropdownMenuItem 
                                            key={item.label}
                                            className="cursor-pointer text-gray-800 justify-between px-3 py-2 rounded transition-colors"
                                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = theme.colors.secondary)}
                                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                                            onClick={item.onClick}
                                        >
                                            <span className="flex items-center gap-3">
                                                <span className="w-4"></span>
                                                {item.label}
                                            </span>
                                            <ChevronRight className="w-4 h-4" />
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>

                            {/* Consignee */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <div className="flex items-center justify-between px-3 py-2 text-sm rounded cursor-pointer text-gray-800 transition-colors hover:bg-secondary">
                                        <div className="flex items-center gap-3">
                                            <img src={Consignee} alt="Consignee" className="w-4 h-4" />
                                            Consignee
                                        </div>
                                        <ChevronRight className="w-4 h-4" />
                                    </div>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent side="right" className="w-52 border p-2" style={{ backgroundColor: theme.colors.thertiary, borderColor: theme.colors.thertiary }}>
                                    {getRoleItems('Consignee').map((item) => (
                                        <DropdownMenuItem 
                                            key={item.label}
                                            className="cursor-pointer text-gray-800 justify-between px-3 py-2 rounded transition-colors"
                                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = theme.colors.secondary)}
                                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                                            onClick={item.onClick}
                                        >
                                            <span className="flex items-center gap-3">
                                                <span className="w-4"></span>
                                                {item.label}
                                            </span>
                                            <ChevronRight className="w-4 h-4" />
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </DropdownMenuContent>
                </DropdownMenu>
                : null}
            </div>
            </div>
        </div>
    );
}

