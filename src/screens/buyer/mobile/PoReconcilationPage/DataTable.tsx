import DataChart from "@/components/desktop/dataChart"
import { useTheme } from "@/context/ThemeContext"

import { useEffect, useRef, useCallback, useState, useMemo } from "react"
import FullPageSpinner from '@/components/ui/FullPageSpinner'
import { getPurchaseOrders, importPurchaseOrder } from '@/api/purchaseOrders'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'sonner'
import { format, parseISO } from 'date-fns'
import PackingListSummary from "@/components/mobile/requestByAirOrderHeader"
import { Button } from "@/components/ui/button"
import useResponsiveSize from "@/hooks/useResponsiveSize"
import { useEmailApprove } from '@/hooks/useEmailApprove'
import { formatDateToDDMMMYYYY } from "@/utils/dateUtils"

interface DataTableForPoProps {
    showTotal?: boolean;
    showActions?: boolean;
    data?: any[];
}

const ITEMS_PER_PAGE = 10;

const columns = [
    { header: "Vendor ID", accessor: "vendorId", width: "100px", fixed: true },
    { header: "PO ID", accessor: "name", width: "80px" },
    { header: "Vendor Name", accessor: "vendorName", width: "150px" },
    { header: "Total Quantity", accessor: "totalQuantity", width: "120px" },
    { header: "Ship By Date (DD-MMM-YYYY)", accessor: "shipByDate", width: "150px" },
];

export const DataTableForPo = ({
    showTotal = false,
    showActions = false,
}: DataTableForPoProps) => {
    const { theme } = useTheme()
    const fontSize = useResponsiveSize(8, 10)

    const containerRef = useRef<HTMLDivElement>(null)
    const { userId, userRole } = useAuth()
    const { approvePoViaEmail, isLoading: isApprovingEmails, error: emailError } = useEmailApprove()

    /* ───────────── state ───────────────────────────────────── */
    const [rows, setRows] = useState<any[]>([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [importing, setImporting] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [selected, setSelected] = useState<any[]>([]);

    /* ───────────── helpers ─────────────────────────────────── */
    const transform = (data: any[]) =>
        data.map(d => ({
            id: d.id,
            name: d.name,
            vendorId: d.vendorId,
            vendorName: d.vendorName,
            totalQuantity: d.totalQuantities?.ordered,
            shipByDate: d.datePlanned ? formatDateToDDMMMYYYY(d.datePlanned) : '',
            odooId: d.odooId,
            poLines: d.poLines,
            vendorEmail: d.vendorEmail
        }));

    const fetchPOs = useCallback(
        async (pageNum: number, replace = false) => {
            setError(null);
            pageNum === 1 ? setLoading(true) : setLoadingMore(true);

            const filters = {
                unimportedOnly: true,
                limit: ITEMS_PER_PAGE,
                buyerId: userId,
                page: pageNum
            };

            try {
                const res = await getPurchaseOrders(userRole, filters as any);
                const list = Array.isArray(res.data) ? res.data : [];
                const newRows = transform(list);

                setRows(prev =>
                    replace ? newRows : [...prev, ...newRows]
                );

                const totalPages = Number(res.pagination?.totalPages ?? 1);
                setHasMore(pageNum < totalPages);
            } catch (err: any) {
                setError(err instanceof Error ? err : new Error('Failed to fetch'));
            } finally {
                setLoading(false);
                setLoadingMore(false);
            }
        },
        [userId]
    );

    /* initial load & when userId changes */
    useEffect(() => {
        if (userId) {
            setPage(1);
            fetchPOs(1, true);
        }
    }, [userId, fetchPOs]);

    /* infinite-scroll handler */
    const onScroll = useCallback(() => {
        if (!containerRef.current || loadingMore || loading || !hasMore) return;

        const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
        if (scrollHeight - scrollTop <= clientHeight * 1.5) {
            const next = page + 1;
            setPage(next);
            fetchPOs(next);
        }
    }, [page, hasMore, loading, loadingMore, fetchPOs]);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        el.addEventListener('scroll', onScroll);
        return () => el.removeEventListener('scroll', onScroll);
    }, [onScroll]);

    /* row-selection coming from DataChart */
    const handleSelect = (sel: any[]) => setSelected(sel);

    const handleImport = useCallback(async () => {
        if (!selected.length) return;
      
        setImporting(true);
      
        try {
          /* build one request per selected row */
          const jobs = selected.map(row => {
            const payload = {
              vendorId  : "682d98190da95a60162e282b",
              vendorName: row.vendorName?? "Default Vendor",
              buyerId   : userId,
              tenantId  : "682d977fac796a994eadabc9",
              poLines   : row.poLines,
              notes     : "Imported from PO reconciliation",
              origin    : "PO Reconciliation"
            };
      
            /* ‼️ wrap every promise so we never short-circuit on failure */
            return importPurchaseOrder(row.id, payload)
              .then(res => ({ row, ok: res?.success && res.data?.po_status === 'imported', res }))
              .catch(err => ({ row, ok: false, err }));
          });
      
          const results = await Promise.all(jobs);
      
          /* split successes / failures */
          const succeeded = results.filter(r => r.ok);
          const failed    = results.filter(r => !r.ok);
      
          /* remove succeeded rows from the table */
          setRows(prev =>
            prev.filter(r => !succeeded.some(s => s.row.odooId === r.odooId))
          );
      
          /* leave failed rows selected so user can retry */
          setSelected(failed.map(f => f.row));
      
          /* user feedback */
          if (succeeded.length)
            toast.success(`Imported ${succeeded.length} PO${succeeded.length > 1 ? 's' : ''}`);
          if (failed.length)
            toast.warning(`${failed.length} PO${failed.length > 1 ? 's' : ''} failed – still selected`);
      
        } catch (err) {
          console.error(err);
          toast.error('Unexpected error during import');
        } finally {
          setImporting(false);
        }
      }, [selected, userId]);

      const handleEmailApprove = useCallback(async () => {
        if (!selected.length) return;
        
        try {
            const emailData = selected.map(row => ({
                email: row.vendorEmail || '', // You might need to add this to your data
                vendor: row.vendorName || '',
                poNumber: row.odooId || ''
            }));

            await approvePoViaEmail(emailData);
            toast.success('Emails approved successfully');
            
            // Optionally remove the approved rows from the table
            setRows(prev => prev.filter(r => !selected.some(s => s.id === r.id)));
            setSelected([]);
        } catch (err) {
            console.error('Email approval failed:', err);
            toast.error('Failed to approve emails');
        }
    }, [selected, approvePoViaEmail]);


    const orderDetails = {
        totalPoQuantity: 1545,
        totalPackedQuantity: 1545,
        netWeight: 1545,
        grossWeight: 1545,
        cartonQuantity: 20,
        cartonMeasurement: 20,
    }

    /* ───────────── render guards ───────────────────────────── */
    if (loading) return <FullPageSpinner message="Loading purchase orders..." />;
    if (error) return <div className="text-red-500">Error: {error.message}</div>;
   
    const {
        backgroundColor = "#E8EEFF",
        textColor = "#1E1E1E",
        fontSize: customFontSize = `${fontSize}px`,
        fontWeight = "400",
        actionButtonColor = "#FFE5E5",
        actionButtonTextColor = "#1E1E1E",
    } = {}

    return (
        <div 
            
            style={{ 
                background: theme.colors.dataTableBackground, 
                borderRadius: '30px',
                height: 'auto',
                overflow: 'auto'
            }}
        >
            <div
            style={{
                // backgroundColor,
                color: textColor,
                fontSize: customFontSize,
                fontWeight,
                padding: "24px",
                borderRadius: "8px",
                position: "relative",
                display: 'flex',
                justifyContent: 'space-between'
            }}
        >
            {/* Left Section */}
            <div style={{ display: "flex", flexDirection: "column", gap: "16px", flexWrap: 'wrap', justifyContent: 'space-between' }}>
                <h1 style={{ fontSize: "15px", fontWeight: "700", color: theme.colors.authPageheadingColor }}>Select POs to be imported in to the portal</h1>




            </div>


        </div >
            
            <div style={{ paddingBottom: '2rem' }}>
            <DataChart
                 ref={containerRef as React.RefObject<HTMLDivElement>}
                    showTotals={showTotal}
                    showActions={showActions}
                    data={rows}
                    columns={columns}
                    onSelectionChange={handleSelect}
                />
                {loadingMore && <FullPageSpinner message="Loading more purchase orders..." />}
            </div>
            <div style={{ width: '100%', display: 'flex', justifyContent: 'center', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: '80%', display: 'flex', justifyContent: 'center', paddingBottom: '1rem' }}>
                    <Button 
                        className="w-fit mt-2" 
                        style={{
                            backgroundColor: theme.colors.primary,
                            color: "white",
                            fontSize: "0.8rem",
                            fontWeight: theme.fonts.mobile.body.weight,
                            padding: "8px 24px", 
                            width: '100%'
                        }}
                        onClick={handleImport}
                        disabled={!selected.length || importing}
                    >
                        {importing ? 'Importing...' : 'Import Selected PO\'s'}
                    </Button>
                </div>
                <div style={{ width: '80%', display: 'flex', justifyContent: 'center', paddingBottom: '1rem' }}>
                    <Button
                    onClick={handleEmailApprove}
                    disabled={!selected.length || isApprovingEmails}
                    style={{
                        backgroundColor: theme.colors.primary,
                        color: "white",
                        fontSize: "0.8rem",
                        fontWeight: theme.fonts.mobile.body.weight,
                        padding: "8px 24px",
                        width: '100%'
                    }}
                >
                    {isApprovingEmails ? 'Approving...' : 'Approve Via Email'}
                </Button>
                </div>
            </div>
        </div>
    )
}