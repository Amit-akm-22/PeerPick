import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { userService } from '../services/userService';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/ui/Toast';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import PageHeader from '../components/shared/PageHeader';
import StatusBadge from '../components/shared/StatusBadge';
import UserAvatar from '../components/shared/UserAvatar';
import ErrorState from '../components/shared/ErrorState';
import LoadingSkeleton from '../components/shared/LoadingSkeleton';
import { formatDate } from '../utils';
import { UserX, UserCheck, ShoppingBag, GitPullRequestArrow } from 'lucide-react';

export default function UserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, action: null });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchUser = async () => {
    setLoading(true); setError(null);
    try {
      const res = await userService.getUserById(id);
      setUser(res.data.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load user.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUser(); }, [id]);

  const handleAction = async () => {
    setActionLoading(true);
    try {
      if (confirm.action === 'deactivate') {
        await userService.deactivateUser(id);
        toast.success('User deactivated.');
      } else {
        await userService.reactivateUser(id);
        toast.success('User reactivated.');
      }
      setConfirm({ open: false });
      fetchUser();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Action failed.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="space-y-4"><LoadingSkeleton rows={4} /></div>;
  if (error) return <ErrorState message={error} onRetry={fetchUser} />;
  if (!user) return null;

  const isDeactivated = user.verificationStatus === 'deactivated';

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title={user.name}
        backTo="/admin/users"
        actions={
          isDeactivated ? (
            <button onClick={() => setConfirm({ open: true, action: 'reactivate' })} className="btn-secondary gap-2">
              <UserCheck size={15} /> Reactivate
            </button>
          ) : (
            <button onClick={() => setConfirm({ open: true, action: 'deactivate' })} className="btn-danger gap-2">
              <UserX size={15} /> Deactivate
            </button>
          )
        }
      />

      {/* Profile card */}
      <div className="card p-6 flex items-start gap-5">
        <UserAvatar user={user} size="xl" />
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
          {[
            { label: 'Email', value: user.email },
            { label: 'Phone', value: user.phone || '—' },
            { label: 'Enrollment No.', value: user.enrollmentNumber || '—' },
            { label: 'Department', value: user.department || '—' },
            { label: 'Year', value: user.year ? `Year ${user.year}` : '—' },
            { label: 'Auth Provider', value: user.authProvider },
            { label: 'Joined', value: formatDate(user.createdAt, true) },
            { label: 'Status', value: <StatusBadge status={user.verificationStatus} /> },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-xs text-surface-500 mb-0.5">{label}</p>
              <div className="text-sm text-surface-200">{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Listings */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-surface-200 flex items-center gap-2 mb-4">
          <ShoppingBag size={15} className="text-brand-400" /> Recent Listings
        </h3>
        {user.recentListings?.length ? (
          <div className="space-y-2">
            {user.recentListings.map((l) => (
              <div key={l._id} className="flex items-center justify-between py-2 border-b border-surface-800 last:border-0">
                <div>
                  <button onClick={() => navigate(`/admin/listings/${l._id}`)} className="text-sm text-surface-200 hover:text-brand-400 transition-colors text-left">
                    {l.title}
                  </button>
                  <p className="text-xs text-surface-500">{l.category?.name} · {formatDate(l.createdAt)}</p>
                </div>
                <StatusBadge status={l.status} />
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-surface-500">No listings yet.</p>}
      </div>

      {/* Recent Requests */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-surface-200 flex items-center gap-2 mb-4">
          <GitPullRequestArrow size={15} className="text-brand-400" /> Recent Connect Requests
        </h3>
        {user.recentRequests?.length ? (
          <div className="space-y-2">
            {user.recentRequests.map((r) => (
              <div key={r._id} className="flex items-center justify-between py-2 border-b border-surface-800 last:border-0">
                <div>
                  <p className="text-sm text-surface-300">{r.listing?.title || 'Listing removed'}</p>
                  <p className="text-xs text-surface-500">{formatDate(r.createdAt)}</p>
                </div>
                <StatusBadge status={r.status} />
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-surface-500">No requests yet.</p>}
      </div>

      <ConfirmDialog
        isOpen={confirm.open}
        onClose={() => setConfirm({ open: false })}
        onConfirm={handleAction}
        loading={actionLoading}
        title={confirm.action === 'deactivate' ? 'Deactivate User?' : 'Reactivate User?'}
        message={confirm.action === 'deactivate'
          ? 'This will deactivate their account. They cannot log in or post listings.'
          : 'This will restore the account to active_unverified status.'}
        confirmLabel={confirm.action === 'deactivate' ? 'Deactivate' : 'Reactivate'}
        danger={confirm.action === 'deactivate'}
      />
      <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
    </div>
  );
}
