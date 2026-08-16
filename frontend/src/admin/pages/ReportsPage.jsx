import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportService } from '../services/reportService';
import PageHeader from '../components/shared/PageHeader';
import FilterDropdown from '../components/shared/FilterDropdown';
import DataTable from '../components/shared/DataTable';
import Pagination from '../components/shared/Pagination';
import StatusBadge from '../components/shared/StatusBadge';
import { formatDate } from '../utils';
import { Eye } from 'lucide-react';
import { REPORT_STATUS } from '../constants';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'dismissed', label: 'Dismissed' },
];

export default function ReportsPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const fetchReports = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await reportService.getReports({ status, page, limit: 20 });
      setData(res.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load reports.');
    } finally { setLoading(false); }
  }, [status, page]);

  useEffect(() => { fetchReports(); }, [fetchReports]);
  useEffect(() => { setPage(1); }, [status]);

  const columns = [
    { key: 'targetType', label: 'Type', render: (r) => <span className="uppercase text-xs font-semibold text-surface-400">{r.targetType}</span> },
    { key: 'reason', label: 'Reason', render: (r) => <span className="text-surface-300 font-medium capitalize">{r.reason.replace(/_/g, ' ')}</span> },
    { key: 'reporter', label: 'Reporter', render: (r) => <span className="text-surface-400 text-xs">{r.reporter?.name || '—'}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'createdAt', label: 'Reported', render: (r) => <span className="text-surface-500 text-xs">{formatDate(r.createdAt)}</span> },
    {
      key: 'actions', label: '', render: (r) => (
        <button onClick={() => navigate(`/admin/reports/${r._id}`)} className="btn-ghost p-1.5" title="View"><Eye size={15} /></button>
      )
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader title="Moderation Reports" description={`${data?.pagination?.total ?? '—'} total reports`} />
      <div className="flex gap-3">
        <FilterDropdown value={status} onChange={setStatus} options={STATUS_OPTIONS} placeholder="All statuses" className="w-48" />
      </div>
      <DataTable columns={columns} data={data?.data ?? []} loading={loading} error={error} onRetry={fetchReports} emptyMessage="No reports found." />
      <Pagination pagination={data?.pagination} onChange={setPage} />
    </div>
  );
}
