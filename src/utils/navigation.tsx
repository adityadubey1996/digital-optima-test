import { Home, LayoutList, File, ClipboardList, CircleCheck, Settings, Globe, HelpCircle, Files, TextSearch, Clipboard,MapPin } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export interface NavItem {
    icon: React.ElementType
    label: string
    href?: string
    onClick?: () => void
    isActive?: boolean
}

export function getNavItems(
    pathname: string,
    navigate: ReturnType<typeof useNavigate>,
    activeItem: string = "home"
): NavItem[] {
    switch (true) {
        case pathname.startsWith("/auth"):
            return [
                {
                    icon: Home,
                    label: "Auth Home",
                    href: "/auth/home",
                    isActive: activeItem === "authHome",
                    onClick: () => navigate("/auth/home"),
                },
            ]
        case pathname.startsWith("/buyer"):
            return [
                {
                    icon: Home,
                    label: "Dashboard",
                    href: "/buyer/home",
                    isActive: activeItem === "dashboard",
                    onClick: () => navigate("/buyer/home"),
                },
                {
                    icon: LayoutList,
                    label: "View All Urgent Tasks",
                    href: "/buyer/urgentTask",
                    isActive: activeItem === "orders",
                    onClick: () => navigate("/buyer/urgentTask"),
                },
                {
                    icon: File,
                    label: "Documentation Vault",
                    href: "/buyer/documentList",
                    isActive: activeItem === "documentList",
                    onClick: () => navigate("/buyer/documentList"),
                },
               
                {
                    icon: Settings,
                    label: "Settings",
                    href: "/buyer/settings",
                    isActive: activeItem === "settings",
                    onClick: () => navigate("/buyer/settings"),
                },
                {
                    icon: HelpCircle,
                    label: "Help",
                    href: "/buyer/help",
                    isActive: activeItem === "help",
                    onClick: () => navigate("/buyer/help"),
                },
            ]
        case pathname.startsWith("/shipper"):
            return [
                {
                    icon: Files,
                    label: "Accept-Ship-By-Date",
                    href: "/shipper/home",
                    isActive: activeItem === "cargo_ready_date",
                    onClick: () => navigate("/shipper/home"),
                },
                {
                    icon: TextSearch,
                    label: "Book Cargo Ready Date",
                    href: "/shipper/cargo_ready_date",
                    isActive: activeItem === "cargo_ready_date",
                    onClick: () => navigate("/shipper/cargo_ready_date"),
                },
                {
                    icon: CircleCheck,
                    label: "Good-to-go Bookings",
                    href: "/shipper/booking_good_to_go",
                    isActive: activeItem === "booking_good_to_go",
                    onClick: () => navigate("/shipper/booking_good_to_go"),
                },
                {
                    icon: MapPin,
                    label: "PO Tracking",
                    href: "/control-tower/po_tracking",
                    isActive: activeItem === "po_tracking",
                    onClick: () => navigate("/control-tower/po_tracking"),
                },
                {
                    icon: ClipboardList,
                    label: "Reports",
                    href: "/shipper/reports",
                    isActive: activeItem === "reports",
                    onClick: () => navigate("/shipper/reports"),
                },
                {
                    icon: Settings,
                    label: "Settings",
                    href: "/shipper/settings",
                    isActive: activeItem === "settings",
                    onClick: () => navigate("/shipper/settings"),
                },
            ]
        case pathname.startsWith("/control-tower"):
            return [
                {
                    icon: Home,
                    label: "Home",
                    href: "/control-tower/home",
                    isActive: activeItem === "home",
                    onClick: () => navigate("/control-tower/home"),
                },
                {
                    icon: Globe,
                    label: "Country By Port of loading Status",
                    href: "/control-tower/countryByPort",
                    isActive: activeItem === "cargo_ready_date",
                    onClick: () => navigate("/control-tower/countryByPort"),
                },
                {
                    icon: MapPin,
                    label: "PO Tracking",
                    href: "/control-tower/po_tracking",
                    isActive: activeItem === "po_tracking",
                    onClick: () => navigate("/control-tower/po_tracking"),
                },
                {
                    icon: TextSearch,
                    label: "Good-To-Go Shipments",
                    href: "/control-tower/bookingGoodToGo",
                    isActive: activeItem === "booking_good_to_go",
                    onClick: () => navigate("/control-tower/bookingGoodToGo"),
                },
                {
                    icon: Clipboard,
                    label: "Document Status",
                    href: "/control-tower/documentList",
                    isActive: activeItem === "booking_good_to_go",
                    onClick: () => navigate("/control-tower/documentList"),
                },
                // {
                //     icon: ClipboardList,
                //     label: "Reports",
                //     href: "/control-tower/reports",
                //     isActive: activeItem === "reports",
                //     onClick: () => navigate("/control-tower/reports"),
                // },
                {
                    icon: Settings,
                    label: "Settings",
                    href: "/control-tower/settings",
                    isActive: activeItem === "settings",
                    onClick: () => navigate("/control-tower/settings"),
                },
            ]
        case pathname.startsWith("/consignee"):
            return [
                {
                    icon: Home,
                    label: "Home",
                    href: "/consignee/countryByPort",
                    isActive: activeItem === "home",
                    onClick: () => navigate("/consignee/countryByPort"),
                },
                {
                    icon: CircleCheck,
                    label: "Good-to-go Shipments",
                    href: "/consignee/bookingGoodToGo",
                    isActive: activeItem === "bookingGoodToGo",
                    onClick: () => navigate("/consignee/bookingGoodToGo"),
                },
                {
                    icon: Clipboard,
                    label: "Document Status",
                    href: "/consignee/documentList",
                    isActive: activeItem === "documentList",
                    onClick: () => navigate("/consignee/documentList"),
                },
                {
                    icon: ClipboardList,
                    label: "Reports",
                    href: "/consignee/reports",
                    isActive: activeItem === "reports",
                    onClick: () => navigate("/consignee/reports"),
                },
                {
                    icon: Settings,
                    label: "Settings",
                    href: "/consignee/settings",
                    isActive: activeItem === "settings",
                    onClick: () => navigate("/consignee/settings"),
                },
            ]
        case pathname.startsWith("/cfs-receiver"):
            return [
                {
                    icon: Home,
                    label: "CFS Receiver",
                    href: "/cfs-receiver/home",
                    isActive: activeItem === "home",
                    onClick: () => navigate("/cfs-receiver/home"),
                },
                {
                    icon: CircleCheck,
                    label: "Good-to-go Shipments",
                    href: "/cfs-receiver/bookingGoodToGo",
                    isActive: activeItem === "bookingGoodToGo",
                    onClick: () => navigate("/cfs-receiver/bookingGoodToGo"),
                },
                {
                    icon: Clipboard,
                    label: "Document Status",
                    href: "/cfs-receiver/shippingInformation",
                    isActive: activeItem === "documentList",
                    onClick: () => navigate("/cfs-receiver/shippingInformation"),
                },
                {
                    icon: ClipboardList,
                    label: "Reports",
                    href: "/cfs-receiver/reports",
                    isActive: activeItem === "reports",
                    onClick: () => navigate("/cfs-receiver/reports"),
                },
                {
                    icon: Settings,
                    label: "Settings",
                    href: "/cfs-receiver/settings",
                    isActive: activeItem === "settings",
                    onClick: () => navigate("/cfs-receiver/settings"),
                },
            ]
        default:
            return [
                {
                    icon: Home,
                    label: "Default Home",
                    href: "/auth/home",
                    isActive: activeItem === "home",
                    onClick: () => navigate("/auth/home"),
                },
            ]
    }
} 
