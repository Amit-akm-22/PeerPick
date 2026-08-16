import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../../components/layout/TopBar';
import EmptyState from '../../components/ui/EmptyState';
import PriceTag from '../../components/ui/PriceTag';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import { useToast } from '../../hooks/useToast';
import { Edit3, CheckCircle, Trash2, PlusCircle, Loader2 } from 'lucide-react';
import { listingService } from '../../services/index';
import { COND_LABELS, IMGS_FALLBACK } from '../../constants/index';
import { useAppContext } from '../../context/AppContext';

/* ── Confirmation Modal ──────────────────────────────────────────────────── */
function ConfirmModal({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Confirm', danger = true, loading = false }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} description={message}>
      <div className="flex gap-3 mt-6">
        <button
          onClick={onClose}
          disabled={loading}
          className="flex-1 py-3 rounded-[10px] font-bold border-2 border-ink/10 text-ink hover:bg-ink/5 transition-all disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={loading}
          className={`flex-1 py-3 rounded-[10px] font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-60
            ${danger
              ? 'bg-rust text-white shadow-md shadow-rust/20 hover:bg-[#9a4530]'
              : 'bg-[#D9A441] text-white shadow-md hover:bg-[#b8892e]'
            }`}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export default function MyListingsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { setListings, refreshMyListingsCounts } = useAppContext();
  const [tab, setTab] = useState('active');
  const [myListings, setMyListings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [deleteModal,   setDeleteModal]   = useState({ open: false, id: null, busy: false });
  const [soldModal,     setSoldModal]     = useState({ open: false, id: null, busy: false });

  const fetchMine = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listingService.getMyListings();
      setMyListings(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch my listings', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchMine(); }, [fetchMine]);

  const shown       = myListings.filter(l => l.status === tab);
  const activeCount = myListings.filter(l => l.status === 'active').length;
  const soldCount   = myListings.filter(l => l.status === 'sold').length;

  // ── Mark as Sold ──────────────────────────────────────────────────────────
  const handleMarkSoldConfirm = async () => {
    setSoldModal(m => ({ ...m, busy: true }));
    try {
      await listingService.markSold(soldModal.id);
      setMyListings(prev => prev.map(l => l._id === soldModal.id ? { ...l, status: 'sold' } : l));
      refreshMyListingsCounts();
      toast('Listing marked as sold!');
    } catch {
      toast('Failed to mark as sold.');
    } finally {
      setSoldModal({ open: false, id: null, busy: false });
    }
  };

  // ── Delete ────────────────────────────────────────────────────────────────
  const handleDeleteConfirm = async () => {
    setDeleteModal(m => ({ ...m, busy: true }));
    try {
      await listingService.delete(deleteModal.id);
      setMyListings(prev => prev.filter(l => l._id !== deleteModal.id));
      setListings(prev => prev.filter(l => l._id !== deleteModal.id));
      refreshMyListingsCounts();
      toast('Listing deleted.');
    } catch {
      toast('Failed to delete listing.');
    } finally {
      setDeleteModal({ open: false, id: null, busy: false });
    }
  };

  const TABS = [
    { key: 'active', label: 'Active', count: activeCount },
    { key: 'sold',   label: 'Sold',   count: soldCount },
  ];

  return (
    <div className="flex flex-col flex-1 pb-8 bg-paper min-h-screen">
      <TopBar title="My Listings" showBack onBack={() => navigate('/profile')} />

      {/* Tabs */}
      <div className="flex px-4 border-b border-ink/10 bg-white sticky top-0 z-10">
        {TABS.map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex-1 py-3 text-[14px] font-semibold border-b-2 transition-colors flex items-center justify-center gap-1.5
              ${tab === key ? 'border-moss text-moss' : 'border-transparent text-ink-soft hover:text-ink'}`}
          >
            {label}
            <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center
              ${tab === key ? 'bg-moss text-paper' : 'bg-ink/10 text-ink-soft'}`}>
              {count}
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 p-4 max-w-2xl mx-auto w-full">
        {loading ? (
          <div className="py-12 flex justify-center"><Loader2 className="animate-spin text-moss" size={32} /></div>
        ) : shown.length > 0 ? (
          shown.map(l => {
            const imgUrl = l.images?.length > 0 ? l.images[0] : (l.img || IMGS_FALLBACK?.books);
            const conditionLabel = COND_LABELS?.[l.condition] || l.condition;
            return (
              <div
                key={l._id || l.id}
                className="flex gap-3 bg-white border border-ink-faint rounded-xl p-3.5 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow"
              >
                {/* Thumbnail */}
                <div className="w-[88px] h-[88px] shrink-0 bg-[#efe9dd] rounded-[10px] overflow-hidden relative">
                  <img src={imgUrl} alt={l.title} className="w-full h-full object-cover" />
                  {l.status === 'sold' && (
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <span className="bg-rust text-white font-bold text-[10px] py-0.5 px-2 -rotate-2 rounded-sm tracking-wide">
                        SOLD
                      </span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex flex-col flex-1 min-w-0 gap-1.5 py-0.5">
                  <h4 className="font-semibold text-[14.5px] text-ink leading-snug line-clamp-2 pr-1">
                    {l.title}
                  </h4>
                  <div className="flex items-center gap-2 flex-wrap">
                    <PriceTag price={l.price} />
                    {conditionLabel && <Badge variant="cond">{conditionLabel}</Badge>}
                  </div>

                  {/* Action buttons */}
                  {l.status === 'active' ? (
                    <div className="flex gap-2 mt-auto pt-1 flex-wrap">
                      {/* Edit */}
                      <button
                        onClick={() => navigate(`/profile/listings/${l._id}/edit`)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-[12px] font-semibold border border-moss/30 text-moss hover:bg-moss/5 transition-colors"
                      >
                        <Edit3 size={12} strokeWidth={2.5} />
                        Edit
                      </button>
                      {/* Mark as Sold */}
                      <button
                        onClick={() => setSoldModal({ open: true, id: l._id, busy: false })}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-[12px] font-semibold bg-[#D9A441] text-white hover:bg-[#b8892e] transition-colors"
                      >
                        <CheckCircle size={12} strokeWidth={2.5} />
                        Mark as Sold
                      </button>
                      {/* Delete */}
                      <button
                        onClick={() => setDeleteModal({ open: true, id: l._id, busy: false })}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-[12px] font-semibold border border-rust/30 text-rust hover:bg-rust/5 transition-colors"
                      >
                        <Trash2 size={12} strokeWidth={2.5} />
                        Delete
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 mt-auto pt-1">
                      <CheckCircle size={13} className="text-moss" />
                      <span className="text-[12px] text-moss font-medium">Sold successfully</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="pt-8">
            <EmptyState
              title={tab === 'active' ? 'No active listings' : 'No sold listings'}
              message={tab === 'active'
                ? 'Got old books or a cycle to sell? Post it now.'
                : 'Items you mark as sold will appear here.'}
              mark={tab === 'active' ? '+' : '✓'}
            />
            {tab === 'active' && (
              <div className="px-6 mt-4">
                <button
                  onClick={() => navigate('/sell')}
                  className="w-full py-3 rounded-[10px] font-semibold bg-moss text-paper hover:bg-[#3c5940] transition-colors flex items-center justify-center gap-2"
                >
                  <PlusCircle size={16} strokeWidth={2.2} />
                  Post a Listing
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mark as Sold Confirmation */}
      <ConfirmModal
        isOpen={soldModal.open}
        onClose={() => setSoldModal({ open: false, id: null, busy: false })}
        onConfirm={handleMarkSoldConfirm}
        title="Mark as Sold?"
        message="Are you sure you want to mark this listing as sold? It will move to your Sold listings."
        confirmLabel="Mark as Sold"
        danger={false}
        loading={soldModal.busy}
      />

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, id: null, busy: false })}
        onConfirm={handleDeleteConfirm}
        title="Delete Listing?"
        message="Are you sure you want to delete this listing? This action cannot be undone."
        confirmLabel="Delete"
        danger={true}
        loading={deleteModal.busy}
      />
    </div>
  );
}
