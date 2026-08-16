import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../services/userService';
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
import UserAvatar from '../components/shared/UserAvatar';
import { formatDate } from '../utils';
import { Eye, UserX, UserCheck } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'active_verified', label: 'Verified' },
  { value: 'active_unverified', label: 'Unverified' },
  { value: 'deactivated', label: 'Deactivated' },
];

export default function UsersPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState({ open: false, userId: null, action: null, name: '' });
  const [actionLoading, setActionLoading] = useState(false);

  const debouncedSearch = useDebounce(search, 400);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await userService.getUsers({ search: debouncedSearch, status, page, limit: 20 });
      setData(res.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);
  useEffect(() => { setPage(1); }, [debouncedSearch, status]);

  const openConfirm = (userId, action, name) => setConfirm({ open: true, userId, action, name });

  const handleAction = async () => {
    setActionLoading(true);
    try {
      if (confirm.action === 'deactivate') {
        await userService.deactivateUser(confirm.userId);
        toast.success(`${confirm.name} has been deactivated.`);
      } else {
        await userService.reactivateUser(confirm.userId);
        toast.success(`${confirm.name} has been reactivated.`);
      }
      setConfirm({ open: false });
      fetchUsers();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Action failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    {
      key: 'user', label: 'User', render: (row) => (
        <div className="flex items-center gap-3">
          <UserAvatar user={row} size="sm" />
          <div>
            <p className="font-medium text-surface-200 text-sm">{row.name}</p>
            <p className="text-xs text-surface-500">{row.email}</p>
          </div>
        </div>
      )
    },
    { key: 'phone', label: 'Phone', render: (row) => <span className="text-surface-400">{row.phone || '—'}</span> },
    { key: 'verificationStatus', label: 'Status', render: (row) => <StatusBadge status={row.verificationStatus} /> },
    { key: 'listingCount', label: 'Listings', render: (row) => <span className="text-surface-400">{row.listingCount ?? 0}</span> },
    { key: 'createdAt', label: 'Joined', render: (row) => <span className="text-surface-500 text-xs">{formatDate(row.createdAt)}</span> },
    {
      key: 'actions', label: '', render: (row) => (
        <div className="flex items-center gap-1">
          <button onClick={() => navigate(`/admin/users/${row._id}`)} className="btn-ghost p-1.5" title="View">
            <Eye size={15} />
          </button>
          {row.verificationStatus !== 'deactivated' ? (
            <button onClick={() => openConfirm(row._id, 'deactivate', row.name)} className="btn-ghost p-1.5 hover:text-red-400" title="Deactivate">
              <UserX size={15} />
            </button>
          ) : (
            <button onClick={() => openConfirm(row._id, 'reactivate', row.name)} className="btn-ghost p-1.5 hover:text-emerald-400" title="Reactivate">
              <UserCheck size={15} />
            </button>
          )}
        </div>
      )
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader title="Users" description={`${data?.pagination?.total ?? '—'} total users`} />

      <div className="flex flex-wrap gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search name, email, phone…" className="flex-1 min-w-48" />
        <FilterDropdown value={status} onChange={setStatus} options={STATUS_OPTIONS} placeholder="All statuses" className="w-44" />
      </div>

      <DataTable columns={columns} data={data?.data ?? []} loading={loading} error={error} onRetry={fetchUsers} emptyMessage="No users found." />
      <Pagination pagination={data?.pagination} onChange={setPage} />

      <ConfirmDialog
        isOpen={confirm.open}
        onClose={() => setConfirm({ open: false })}
        onConfirm={handleAction}
        loading={actionLoading}
        title={confirm.action === 'deactivate' ? 'Deactivate User?' : 'Reactivate User?'}
        message={confirm.action === 'deactivate'
          ? `This will deactivate ${confirm.name}'s account. They will not be able to log in or create listings.`
          : `This will restore ${confirm.name}'s account to active_unverified status.`}
        confirmLabel={confirm.action === 'deactivate' ? 'Deactivate' : 'Reactivate'}
        danger={confirm.action === 'deactivate'}
      />
      <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
    </div>
  );
}
