import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { requestService } from '../services/requestService';
import PageHeader from '../components/shared/PageHeader';
import StatusBadge from '../components/shared/StatusBadge';
import ErrorState from '../components/shared/ErrorState';
import UserAvatar from '../components/shared/UserAvatar';
import { formatDate, formatPrice } from '../utils';

export default function RequestDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    requestService.getRequestById(id)
      .then((r) => setRequest(r.data.data))
      .catch((e) => setError(e.response?.data?.message || 'Failed to load request.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex justify-center h-48 items-center"><div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (error) return <ErrorState message={error} />;
  if (!request) return null;

  const PartyCard = ({ label, user }) => (
    <div className="card p-4">
      <p className="text-xs text-surface-500 mb-3 uppercase tracking-wider">{label}</p>
      <div className="flex items-center gap-3 mb-3">
        <UserAvatar user={user} size="md" />
        <div>
          <button onClick={() => navigate(`/admin/users/${user?._id}`)} className="text-sm font-medium text-brand-400 hover:underline">{user?.name || '—'}</button>
          <p className="text-xs text-surface-500">{user?.email}</p>
        </div>
      </div>
      {user?.verificationStatus && <StatusBadge status={user.verificationStatus} />}
    </div>
  );

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader title="Connect Request Detail" backTo="/admin/requests" />

      {/* Status banner */}
      <div className="card p-4 flex items-center gap-3">
        <StatusBadge status={request.status} />
        <span className="text-xs text-surface-500">
          Created {formatDate(request.createdAt, true)} · Updated {formatDate(request.updatedAt, true)}
        </span>
      </div>

      {/* Buyer & Seller */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <PartyCard label="Buyer" user={request.buyer} />
        <PartyCard label="Seller" user={request.seller} />
      </div>

      {/* Listing */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-surface-200 mb-3">Listing</h3>
        <div className="flex items-start gap-4">
          {request.listing?.images?.[0] && (
            <img src={request.listing.images[0]} alt="" className="w-16 h-16 rounded-lg object-cover bg-surface-800 shrink-0" />
          )}
          <div>
            <button onClick={() => navigate(`/admin/listings/${request.listing?._id}`)} className="text-sm font-medium text-brand-400 hover:underline">
              {request.listing?.title || '—'}
            </button>
            <p className="text-sm text-surface-400 mt-0.5">{formatPrice(request.listing?.price)}</p>
            {request.listing?.status && <StatusBadge status={request.listing.status} />}
          </div>
        </div>
      </div>

      {/* Messages */}
      {(request.message || request.responseNote) && (
        <div className="card p-5 space-y-3">
          {request.message && (
            <div>
              <p className="text-xs text-surface-500 mb-1">Buyer's Message</p>
              <p className="text-sm text-surface-300 bg-surface-800 rounded-lg p-3">{request.message}</p>
            </div>
          )}
          {request.responseNote && (
            <div>
              <p className="text-xs text-surface-500 mb-1">Seller's Response</p>
              <p className="text-sm text-surface-300 bg-surface-800 rounded-lg p-3">{request.responseNote}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
