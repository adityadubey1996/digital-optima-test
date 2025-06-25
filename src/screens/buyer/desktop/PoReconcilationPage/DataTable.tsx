import DataChart from "@/components/desktop/dataChart"
import OrderHeader from "./DataTableInfoSection"
import { useTheme } from "@/context/ThemeContext"
import SpecialButton from "./CutomButton"
import { useEffect, useRef, useCallback, useState, useMemo } from "react"
import FullPageSpinner from '@/components/ui/FullPageSpinner'
import { getPurchaseOrders, importPurchaseOrder, getUnimportedPurchaseOrders } from '@/api/purchaseOrders'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'sonner'
import { format, parseISO } from 'date-fns'
import { useEmailApprove } from '@/hooks/useEmailApprove'
import { Button } from "@/components/ui/button"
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
    const containerRef = useRef<HTMLDivElement>(null)
    const { userId } = useAuth()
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
                limit: ITEMS_PER_PAGE,
                page: pageNum,
            };

            try {
                const res = await getUnimportedPurchaseOrders(filters);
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

    /* ───────────── UI  ─────────────────────────────────────── */
    return (
        <div  style={{ height: 'auto', overflow: 'auto' }}>
            <OrderHeader
                styles={{
                    backgroundColor: theme.colors.dataTableBackground,
                    textColor: "#1E1E1E",
                    fontSize: "16px",
                    fontWeight: "400",
                    actionButtonColor: "#FFE5E5",
                    actionButtonTextColor: "#1E1E1E",
                }} 
                color={""} 
            />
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
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', paddingBottom: '1rem' }}>
                <SpecialButton
                    onClick={handleImport}
                    disabled={!selected.length || importing}
                />
                <Button
                    onClick={handleEmailApprove}
                    disabled={!selected.length || isApprovingEmails}
                    style={{
                        backgroundColor: theme.colors.primary,
                        color: "white",
                        fontSize: "0.8rem",
                        fontWeight: theme.fonts.mobile.body.weight,
                        padding: "8px 24px",
                    }}
                >
                    {isApprovingEmails ? 'Approving...' : 'Approve Via Email'}
                </Button>
            </div>
        </div>
    );
}