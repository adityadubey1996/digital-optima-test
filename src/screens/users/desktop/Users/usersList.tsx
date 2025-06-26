"use client"

import { ScrollableDataTable } from "@/components/ui/scrollable-ui"
import { useIsMobile } from "@/hooks/useMobile"
import useResponsiveSize from "@/hooks/useResponsiveSize"
import { useState } from "react"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ROLES } from "@/constants/roles"
import { cn } from "@/lib/utils"
import { UserData } from "@/types/user"

interface ExampleScrollableTableProps {
    showActions?: boolean;
    showTotals?: boolean;
    height?: string;
    customActions?: () => React.ReactElement | null;
    actionFlag?: string;
    customStyle?: React.CSSProperties;
    customContainerStyle?: React.CSSProperties;
    showDownloadButton?: boolean;
    data: UserData[];
    onRoleChange?: (userId: string, newRole: string) => Promise<void>;
    onDeleteUser?: (userId: string) => Promise<void>;
}

const columns = [
    { header: "ID", accessor: "id", width: "80px", fixed: true },
    { header: "Name", accessor: "name", width: "80px", fixed: true, editable: true, type: 'text' },
    { header: "Email", accessor: "email", width: "80px", fixed: true },
    { header: "Role(s)", accessor: "roles", width: "120px" },
    { header: "Status", accessor: "status", width: "150px" },
]

// Available roles for role change (excluding super_admin and tenant_admin)
const availableRoles = [
    { value: ROLES.BUYER, label: 'Buyer' },
    { value: ROLES.VENDOR, label: 'Vendor' },
    { value: ROLES.CONTROL_TOWER, label: 'Command Center' },
    { value: ROLES.CONSIGNEE, label: 'Consignee' },
];

export default function ExampleScrollableTable({
    height = "400px",
    customStyle,
    customContainerStyle,
    data,
    onRoleChange,
    onDeleteUser,
}: ExampleScrollableTableProps): React.ReactElement {
    const isMobile = useIsMobile();
    const rowFontSize = useResponsiveSize(10, 15)
    const headerFontSize = useResponsiveSize(10, 16)

    // Add debugging logs
    console.log('UsersList received data:', data);

    // State for modals
    const [deleteModalOpen, setDeleteModalOpen] = useState(false)
    const [roleModalOpen, setRoleModalOpen] = useState(false)
    const [selectedUser, setSelectedUser] = useState<UserData | null>(null)
    const [newRole, setNewRole] = useState("")
    const [isLoading, setIsLoading] = useState(false)

    // Transform data for the table
    const transformedData = data.map((row) => ({
        ...row,
        onApprove: (row: UserData) => {
            console.log('onApprove', row)
        },
        onReject: (row: UserData) => {
            console.log('onReject', row)
        },
        View: (row: UserData) => {
            console.log('View', row)
        },
        Download: (row: UserData) => {
            console.log('Download', row)
        },
        SubmitDocs: (row: UserData) => {
            console.log('SubmitDocs', row)
        },
        PrintSSCC: (row: UserData) => {
            console.log('PrintSSCC', row)
        },
        RequestAirShipment: (row: UserData) => {
            console.log('RequestAirShipment', row)
        },
        UploadPackingList: (row: UserData) => {
            console.log('UploadPackingList', row)
        },
        BookCargo: (row: UserData) => {
            console.log('BookCargo', row)
        },
        ChangeRole: (row: UserData) => {
            handleRoleChangeClick(row)
        },
        Delete: (row: UserData) => {
            handleDeleteClick(row)
        },
    }));

    console.log('Transformed data for table:', transformedData);

    const handleDeleteClick = (user: UserData) => {
        setSelectedUser(user)
        setDeleteModalOpen(true)
    }

    const handleRoleChangeClick = (user: UserData) => {
        setSelectedUser(user)
        setNewRole(user.roles)
        setRoleModalOpen(true)
    }

    const handleDeleteConfirm = async () => {
        if (!selectedUser || !onDeleteUser) return

        try {
            setIsLoading(true)
            await onDeleteUser(selectedUser.id)
            setDeleteModalOpen(false)
        } catch (error) {
            console.error('Error deleting user:', error)
        } finally {
            setIsLoading(false)
        }
    }

    const handleRoleChangeConfirm = async () => {
        if (!selectedUser || !onRoleChange || !newRole) return

        try {
            setIsLoading(true)
            await onRoleChange(selectedUser.id, newRole)
            setRoleModalOpen(false)
        } catch (error) {
            console.error('Error changing role:', error)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <>
            <div className="p-6" style={isMobile ? {
                borderRadius: "15px",
                paddingTop: '0px',
                ...customContainerStyle,
            } : {
                borderRadius: "15px",
                ...customContainerStyle,
            }}>
                <ScrollableDataTable<UserData>
                    selectable={false}
                    columns={columns as any}
                    data={transformedData}
                    height={height}
                    width="100%"
                    fixedColumns={["id", "name", "email"]}
                    tableStyles={{
                        headerFontSize: `${headerFontSize}px`,
                        headerFontWeight: "600",
                        rowFontSize: `${rowFontSize}px`,
                        rowFontWeight: "400",
                        svgSize: "1.2rem",
                        checkboxSize: "1.1rem",
                        ...customStyle,
                    }}
                />
            </div>

            {/* Delete Confirmation Modal */}
            <AlertDialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
                <AlertDialogContent className={cn(
                    "bg-background border-border",
                    "data-[state=open]:animate-in data-[state=closed]:animate-out",
                    "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
                    "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
                    "data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%]",
                    "data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]",
                    "sm:rounded-lg"
                )}>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete User</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete this user? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteConfirm}
                            disabled={isLoading}
                            className="bg-red-500 hover:bg-red-600"
                        >
                            {isLoading ? 'Deleting...' : 'Delete'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Role Change Modal */}
            <Dialog open={roleModalOpen} onOpenChange={setRoleModalOpen}>
                <DialogContent className={cn(
                    "bg-background border-border",
                    "data-[state=open]:animate-in data-[state=closed]:animate-out",
                    "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
                    "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
                    "data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%]",
                    "data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]",
                    "sm:rounded-lg"
                )}>
                    <DialogHeader>
                        <DialogTitle>Change User Role</DialogTitle>
                        <DialogDescription>
                            Select a new role for this user.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <Select value={newRole} onValueChange={setNewRole}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a role" />
                            </SelectTrigger>
                            <SelectContent>
                                {availableRoles.map((role) => (
                                    <SelectItem key={role.value} value={role.value}>
                                        {role.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="primary"
                            onClick={() => setRoleModalOpen(false)}
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleRoleChangeConfirm}
                            disabled={isLoading}
                        >
                            {isLoading ? 'Updating...' : 'Update Role'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}