import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { listingService } from '../services/listingService';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/ui/Toast';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import PageHeader from '../components/shared/PageHeader';
import StatusBadge from '../components/shared/StatusBadge';
import ErrorState from '../components/shared/ErrorState';
import { formatDate, formatPrice } from '../utils';
import { Trash2, RefreshCw, ExternalLink } from 'lucide-react';

export default function ListingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, action: null });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchListing = async () => {
    setLoading(true); setError(null);
    try {
      const res = await listingService.getListingById(id);
      setListing(res.data.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load listing.');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchListing(); }, [id]);

  const handleAction = async () => {
    setActionLoading(true);
    try {
      if (confirm.action === 'remove') {
        await listingService.removeListing(id);
        toast.success('Listing removed.');
      } else {
        await listingService.restoreListing(id);
        toast.success('Listing restored.');
      }
      setConfirm({ open: false });
      fetchListing();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Action failed.');
    } finally { setActionLoading(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (error) return <ErrorState message={error} onRetry={fetchListing} />;
  if (!listing) return null;

  const isRemoved = listing.status === 'removed';

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title={listing.title}
        backTo="/admin/listings"
        actions={
          isRemoved ? (
            <button onClick={() => setConfirm({ open: true, action: 'restore' })} className="btn-secondary gap-2">
              <RefreshCw size={15} /> Restore
            </button>
          ) : listing.status === 'active' ? (
            <button onClick={() => setConfirm({ open: true, action: 'remove' })} className="btn-danger gap-2">
              <Trash2 size={15} /> Remove
            </button>
          ) : null
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Images */}
        <div className="lg:col-span-1">
          {listing.images?.length ? (
            <div className="grid grid-cols-2 gap-2">
              {listing.images.map((img, i) => (
                <img key={i} src={img} alt={`Image ${i + 1}`} className="w-full h-32 object-cover rounded-xl bg-surface-800" />
              ))}
            </div>
          ) : (
            <div className="w-full h-48 bg-surface-800 rounded-xl flex items-center justify-center text-surface-600 text-sm">No images</div>
          )}
        </div>

        {/* Details */}
        <div className="lg:col-span-2 card p-5">
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Price', value: formatPrice(listing.price) },
              { label: 'Status', value: <StatusBadge status={listing.status} /> },
              { label: 'Condition', value: <StatusBadge status={listing.condition} /> },
              { label: 'Category', value: listing.category?.name || '—' },
              { label: 'Pickup Location', value: listing.pickupLocation || '—' },
              { label: 'Posted', value: formatDate(listing.createdAt, true) },
              { label: 'Updated', value: formatDate(listing.updatedAt, true) },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-xs text-surface-500 mb-0.5">{label}</p>
                <div className="text-sm text-surface-200">{value}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-surface-800">
            <p className="text-xs text-surface-500 mb-1">Description</p>
            <p className="text-sm text-surface-300 leading-relaxed">{listing.description}</p>
          </div>
        </div>
      </div>

      {/* Seller */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-surface-200 mb-3">Seller</h3>
        <div className="flex items-center gap-3">
          <div>
            <button onClick={() => navigate(`/admin/users/${listing.seller?._id}`)} className="text-sm font-medium text-brand-400 hover:underline">
              {listing.seller?.name}
            </button>
            <p className="text-xs text-surface-500">{listing.seller?.email}</p>
          </div>
          {listing.seller && <StatusBadge status={listing.seller.verificationStatus} />}
        </div>
      </div>

      {/* Related requests */}
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-surface-200 mb-3">Connect Requests ({listing.relatedRequests?.length ?? 0})</h3>
        {listing.relatedRequests?.length ? (
          <div className="space-y-2">
            {listing.relatedRequests.map((r) => (
              <div key={r._id} className="flex items-center justify-between py-2 border-b border-surface-800 last:border-0">
                <div>
                  <p className="text-sm text-surface-300">{r.buyer?.name} → {r.seller?.name}</p>
                  <p className="text-xs text-surface-500">{formatDate(r.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={r.status} />
                  <button onClick={() => navigate(`/admin/requests/${r._id}`)} className="btn-ghost p-1"><ExternalLink size={13} /></button>
                </div>
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-surface-500">No connect requests.</p>}
      </div>

      {isRemoved && listing.removedBy && (
        <div className="card p-4 border-red-900/50 bg-red-950/20">
          <p className="text-xs text-red-400">Removed by {listing.removedBy.name} on {formatDate(listing.removedAt, true)}</p>
          {listing.removalReason && <p className="text-xs text-surface-500 mt-1">Reason: {listing.removalReason}</p>}
        </div>
      )}

      <ConfirmDialog
        isOpen={confirm.open}
        onClose={() => setConfirm({ open: false })}
        onConfirm={handleAction}
        loading={actionLoading}
        title={confirm.action === 'remove' ? 'Remove Listing?' : 'Restore Listing?'}
        message={confirm.action === 'remove' ? 'This will remove the listing and close all pending requests.' : 'This will restore the listing to active status.'}
        confirmLabel={confirm.action === 'remove' ? 'Remove Listing' : 'Restore'}
        danger={confirm.action === 'remove'}
      />
      <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
    </div>
  );
}
