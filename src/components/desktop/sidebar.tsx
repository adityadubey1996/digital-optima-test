import { useLocation, Link, useNavigate } from 'react-router-dom'
import { Home, LayoutList, File, ClipboardList, CircleCheck, Settings, Menu, Globe, HelpCircle, Files, TextSearch, Clipboard, LogOut } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetClose } from '@/components/ui/sheet'
import ProfileDialog from '../ui/profilePage'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'react-hot-toast'
import { getNavItems } from '@/utils/navigation'
import { Avatar, AvatarFallback, AvatarImage } from '@radix-ui/react-avatar'
import { getNameAbbreviation } from '@/utils'

// A simple hook to get window size
function useWindowSize() {
    const [windowSize, setWindowSize] = useState<{ width?: number; height?: number }>({ width: undefined, height: undefined });
    useEffect(() => {
        function handleResize() {
            setWindowSize({ width: window.innerWidth, height: window.innerHeight });
        }
        window.addEventListener("resize", handleResize);
        handleResize(); // set initial size
        return () => window.removeEventListener("resize", handleResize);
    }, []);
    return windowSize;
}

export default function Sidebar() {
    const { pathname } = useLocation()
    const location = useLocation()
    const navigate = useNavigate()
    const { theme } = useTheme()
    const { width } = useWindowSize()
    const [opnProfile, setOpenProfile] = useState(false)
    const { logout, name } = useAuth()
    const navItems = getNavItems(location.pathname, navigate, "home")

    // We'll show the static sidebar only if the width is 1200px or more.
    const isHamburger = width !== undefined && width < 1200

    const handleLogout = async () => {
        try {
            await logout()
            toast.success('Logged out successfully')
        } catch (error) {
            console.error('Logout failed:', error)
            toast.error('Failed to logout')
        }
    }

    // User profile section with logout button
    const UserProfileSection = () => (
        <div className="w-full">
            <div className="flex bg items-center space-x-3 mb-3 cursor-pointer"
            //  onClick={() => setOpenProfile(true)}
             >
                <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
                    {getNameAbbreviation(name || '')}
                </div>
                <div>
                    <p className="font-medium">{name ? name : 'N/A'}</p>
                </div>
            </div>
            <Button
                onClick={handleLogout}
                className="w-full flex gap-2  hover:bg-grey text-black"
                style={{ borderRadius: "6px", justifyContent: 'flex-start' }}
            >
                <LogOut size={16} />
                <span>Logout</span>
            </Button>
        </div>
    )

    return (
        <>
            {/* Static Sidebar for screens 1200px and larger */}
            {!isHamburger && (
                <aside
                    className="w-64 bg-[#E2E2FC] border-r border-[#E5E1FF] flex-shrink-0 h-full"
                    style={{
                        margin: '10px',
                        borderRadius: theme.borderRadius.borderRadius,
                        backgroundColor: theme.colors.thertiary,
                    }}
                >
                    <div className="p-4 space-y-4">
                        <nav className="space-y-1">
                            {navItems.map((item) => {
                                const isActive = pathname === item.href
                                return (<Link
                                    key={item.label}
                                    to={item.href!}
                                    onClick={item.onClick}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "0.75rem",
                                        padding: "0.5rem 1rem",
                                        borderRadius: "8px",
                                        backgroundColor: isActive ? theme.colors.primary : "transparent",
                                        color: isActive ? "white" : "#333",
                                        textDecoration: "none",
                                        marginBottom: "0.5rem",
                                    }}
                                >
                                    <item.icon className="w-5 h-5" />
                                    <span>{item.label}</span>
                                </Link>)
                            })}
                        </nav>
                    </div>
                    <div className="absolute bottom-0 w-full p-4 border-t border-[#E5E1FF]" 
                    // onClick={() => {
                    //     setOpenProfile(true)
                    // }}
                    >
                        <UserProfileSection />
                    </div>
                </aside>
            )}

            {/* Hamburger menu (Sheet) for screens smaller than 1200px */}
            {isHamburger && (
                <div className="p-2">
                    <Sheet>
                        <SheetTrigger asChild>
                            <button className="p-2 rounded-md bg-gray-200 hover:bg-gray-300">
                                <Menu className="w-6 h-6" />
                            </button>
                        </SheetTrigger>
                        <SheetContent side="left" className="w-64" style={{ borderRadius: theme.borderRadius.borderRadius, zIndex: 9999999999999 }}>
                            <SheetHeader>
                                <SheetTitle>Menu</SheetTitle>
                                <SheetClose />
                            </SheetHeader>
                            <div className="p-4 space-y-4">
                                <nav className="space-y-1">
                                    {navItems.map((item) => {
                                        const isActive = pathname === item.href
                                        return (<Link
                                            key={item.label}
                                            to={item.href!}
                                            onClick={item.onClick}
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "0.75rem",
                                                padding: "0.5rem 1rem",
                                                borderRadius: "8px",
                                                backgroundColor: isActive ? theme.colors.primary : "transparent",
                                                color: isActive ? "white" : "#333",
                                                textDecoration: "none",
                                                marginBottom: "0.5rem",
                                            }}
                                        >
                                            <item.icon className="w-5 h-5" />
                                            <span>{item.label}</span>
                                        </Link>)
                                    }
                                    )}
                                </nav>
                            </div>
                            <div className="absolute bottom-0 w-full p-4">
                                <UserProfileSection />
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            )}

            {opnProfile && <ProfileDialog open={opnProfile} setOpen={setOpenProfile} />}
        </>
    )
}