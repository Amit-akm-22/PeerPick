import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { listingService } from '../services/listingService';
import { categoryService } from '../services/categoryService';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/ui/Toast';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import PageHeader from '../components/shared/PageHeader';
import SearchBar from '../components/shared/SearchBar';
import FilterDropdown from '../components/shared/FilterDropdown';
import DataTable from '../components/shared/DataTable';
import Pagination from '../components/shared/Pagination';
import StatusBadge from '../components/shared/StatusBadge';
import { formatDate, formatPrice } from '../utils';
import { Eye, Trash2, RefreshCw } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'sold', label: 'Sold' },
  { value: 'removed', label: 'Removed' },
];
const CONDITION_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'like_new', label: 'Like New' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
  { value: 'poor', label: 'Poor' },
];
const SORT_OPTIONS = [
  { value: '', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

export default function ListingsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [condition, setCondition] = useState('');
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState({ open: false, id: null, action: null, title: '' });
  const [actionLoading, setActionLoading] = useState(false);
  const debouncedSearch = useDebounce(search, 400);

  const fetchListings = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await listingService.getListings({ search: debouncedSearch, status, category, condition, sort, page, limit: 20 });
      setData(res.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load listings.');
    } finally { setLoading(false); }
  }, [debouncedSearch, status, category, condition, sort, page]);

  useEffect(() => { fetchListings(); }, [fetchListings]);
  useEffect(() => { setPage(1); }, [debouncedSearch, status, category, condition, sort]);
  useEffect(() => {
    categoryService.getCategories().then((r) => setCategories(r.data.data || []));
  }, []);

  const handleAction = async () => {
    setActionLoading(true);
    try {
      if (confirm.action === 'remove') {
        await listingService.removeListing(confirm.id);
        toast.success('Listing removed.');
      } else {
        await listingService.restoreListing(confirm.id);
        toast.success('Listing restored.');
      }
      setConfirm({ open: false });
      fetchListings();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Action failed.');
    } finally { setActionLoading(false); }
  };

  const catOptions = categories.map((c) => ({ value: c._id, label: c.name }));

  const columns = [
    {
      key: 'image', label: '', render: (row) => (
        <div className="w-10 h-10 rounded-lg bg-surface-800 overflow-hidden shrink-0">
          {row.images?.[0] ? <img src={row.images[0]} alt={row.title} className="w-full h-full object-cover" /> : <div className="w-full h-full" />}
        </div>
      )
    },
    { key: 'title', label: 'Title', render: (row) => <span className="font-medium text-surface-200 max-w-[180px] truncate block">{row.title}</span> },
    { key: 'seller', label: 'Seller', render: (row) => <span className="text-surface-400 text-xs">{row.seller?.name || '—'}</span> },
    { key: 'price', label: 'Price', render: (row) => <span className="text-surface-300 font-medium">{formatPrice(row.price)}</span> },
    { key: 'category', label: 'Category', render: (row) => <span className="text-surface-400">{row.category?.name || '—'}</span> },
    { key: 'condition', label: 'Condition', render: (row) => <StatusBadge status={row.condition} /> },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'createdAt', label: 'Posted', render: (row) => <span className="text-surface-500 text-xs">{formatDate(row.createdAt)}</span> },
    {
      key: 'actions', label: '', render: (row) => (
        <div className="flex items-center gap-1">
          <button onClick={() => navigate(`/admin/listings/${row._id}`)} className="btn-ghost p-1.5" title="View"><Eye size={15} /></button>
          {row.status !== 'removed' ? (
            <button onClick={() => setConfirm({ open: true, id: row._id, action: 'remove', title: row.title })} className="btn-ghost p-1.5 hover:text-red-400" title="Remove">
              <Trash2 size={15} />
            </button>
          ) : (
            <button onClick={() => setConfirm({ open: true, id: row._id, action: 'restore', title: row.title })} className="btn-ghost p-1.5 hover:text-emerald-400" title="Restore">
              <RefreshCw size={15} />
            </button>
          )}
        </div>
      )
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader title="Listings" description={`${data?.pagination?.total ?? '—'} total listings`} />
      <div className="flex flex-wrap gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search listings…" className="flex-1 min-w-48" />
        <FilterDropdown value={status} onChange={setStatus} options={STATUS_OPTIONS} placeholder="All statuses" className="w-40" />
        <FilterDropdown value={category} onChange={setCategory} options={catOptions} placeholder="All categories" className="w-44" />
        <FilterDropdown value={condition} onChange={setCondition} options={CONDITION_OPTIONS} placeholder="All conditions" className="w-40" />
        <FilterDropdown value={sort} onChange={setSort} options={SORT_OPTIONS} placeholder="Sort" className="w-44" />
      </div>
      <DataTable columns={columns} data={data?.data ?? []} loading={loading} error={error} onRetry={fetchListings} emptyMessage="No listings found." />
      <Pagination pagination={data?.pagination} onChange={setPage} />
      <ConfirmDialog
        isOpen={confirm.open}
        onClose={() => setConfirm({ open: false })}
        onConfirm={handleAction}
        loading={actionLoading}
        title={confirm.action === 'remove' ? 'Remove Listing?' : 'Restore Listing?'}
        message={confirm.action === 'remove'
          ? `Remove "${confirm.title}"? This will close any pending connect requests for it.`
          : `Restore "${confirm.title}" to active status?`}
        confirmLabel={confirm.action === 'remove' ? 'Remove Listing' : 'Restore Listing'}
        danger={confirm.action === 'remove'}
      />
      <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
    </div>
  );
}
