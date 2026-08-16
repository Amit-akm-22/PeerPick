import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { requestService } from '../services/requestService';
import { useDebounce } from '../hooks/useDebounce';
import PageHeader from '../components/shared/PageHeader';
import FilterDropdown from '../components/shared/FilterDropdown';
import DataTable from '../components/shared/DataTable';
import Pagination from '../components/shared/Pagination';
import StatusBadge from '../components/shared/StatusBadge';
import { formatDate } from '../utils';
import { Eye } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'closed_sold', label: 'Closed (Sold)' },
  { value: 'closed_removed', label: 'Closed (Removed)' },
];

export default function RequestsPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const fetchRequests = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await requestService.getRequests({ status, page, limit: 20 });
      setData(res.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load requests.');
    } finally { setLoading(false); }
  }, [status, page]);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);
  useEffect(() => { setPage(1); }, [status]);

  const columns = [
    { key: 'buyer', label: 'Buyer', render: (r) => <span className="text-surface-300">{r.buyer?.name || '—'}</span> },
    { key: 'seller', label: 'Seller', render: (r) => <span className="text-surface-300">{r.seller?.name || '—'}</span> },
    { key: 'listing', label: 'Listing', render: (r) => <span className="text-surface-400 max-w-[160px] truncate block">{r.listing?.title || '—'}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'createdAt', label: 'Created', render: (r) => <span className="text-surface-500 text-xs">{formatDate(r.createdAt)}</span> },
    { key: 'updatedAt', label: 'Updated', render: (r) => <span className="text-surface-500 text-xs">{formatDate(r.updatedAt)}</span> },
    {
      key: 'actions', label: '', render: (r) => (
        <button onClick={() => navigate(`/admin/requests/${r._id}`)} className="btn-ghost p-1.5" title="View">
          <Eye size={15} />
        </button>
      )
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader title="Connect Requests" description={`${data?.pagination?.total ?? '—'} total requests`} />
      <div className="flex gap-3">
        <FilterDropdown value={status} onChange={setStatus} options={STATUS_OPTIONS} placeholder="All statuses" className="w-48" />
      </div>
      <DataTable columns={columns} data={data?.data ?? []} loading={loading} error={error} onRetry={fetchRequests} emptyMessage="No connect requests found." />
      <Pagination pagination={data?.pagination} onChange={setPage} />
    </div>
  );
}
