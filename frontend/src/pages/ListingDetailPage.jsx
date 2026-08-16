import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { useToast } from '../hooks/useToast';
import { listingService, requestService } from '../services/index';
import { COND_LABELS, IMGS_FALLBACK } from '../constants/index';
import ImageCarousel from '../components/listing/ImageCarousel';
import PriceTag from '../components/ui/PriceTag';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { X, Send, ShieldCheck, MapPin, User, Edit3, ArrowLeft } from 'lucide-react';

const MAX_NOTE = 300;

/* ── Premium Request Modal ──────────────────────────────────────── */
function RequestModal({ isOpen, onClose, listing, onSubmit }) {
  const [note, setNote] = useState('');
  const [consent, setConsent] = useState(false);
  const [sent, setSent] = useState(false);

  if (!isOpen) return null;

  const handleSend = async () => {
    if (!note.trim()) { alert('Please write a message to the seller.'); return; }
    setSent(true);
    try {
      await onSubmit(note.trim());
      setNote('');
    } finally {
      setSent(false);
    }
  };

  const sellerName = typeof listing.seller === 'object' ? listing.seller?.name : listing.seller;
  const imgUrl = (listing.images && listing.images.length > 0) ? listing.images[0] : (listing.img || IMGS_FALLBACK.books);
  const loc = listing.location || listing.loc || 'Campus';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-0 sm:p-4">
      {/* Overlay */}
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

      {/* Sheet */}
      <div
        className="relative w-full max-w-md bg-paper rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Request to Buy"
        style={{ animation: 'slideUp 0.28s cubic-bezier(0.34,1.2,0.64,1) both' }}
      >
        {/* ── Listing preview strip ── */}
        <div className="flex items-center gap-3 px-5 pt-5 pb-4 border-b border-ink-faint">
          <img
            src={imgUrl}
            alt={listing.title}
            className="w-14 h-14 object-cover rounded-[10px] shrink-0 border border-ink-faint"
          />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[14px] text-ink leading-tight line-clamp-1">{listing.title}</p>
            <div className="flex items-center gap-2 mt-1">
              <PriceTag price={listing.price} />
              <Badge variant="cond">{COND_LABELS[listing.condition || listing.cond] || (listing.condition || listing.cond)}</Badge>
            </div>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full hover:bg-ink-faint transition-colors text-ink-soft"
            aria-label="Close"
          >
            <X size={16} strokeWidth={2.5} />
          </button>
        </div>

        {/* ── Body ── */}
        <div className="px-5 py-4 flex flex-col gap-4">

          {/* Seller row */}
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-moss-soft flex items-center justify-center shrink-0">
              <User size={15} className="text-moss" />
            </span>
            <div>
              <p className="text-[13px] font-semibold text-ink">{sellerName}</p>
              <p className="text-[11px] text-ink-soft">Contact shared only after approval</p>
            </div>
          </div>

          {/* Note textarea */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="reqNote" className="text-[13px] font-semibold text-ink">
              Your message
            </label>
            <div className="relative">
              <textarea
                id="reqNote"
                value={note}
                onChange={e => setNote(e.target.value.slice(0, MAX_NOTE))}
                placeholder={`Hi ${sellerName.split(' ')[0]}! Is this still available? I can pick it up this week.`}
                rows={4}
                className="w-full px-3.5 py-3 bg-white border border-ink/20 rounded-[10px] text-[14px] text-ink
                           placeholder:text-ink-soft/60 resize-none focus:outline-none focus:border-moss
                           focus:ring-2 focus:ring-moss/15 transition-all leading-relaxed"
              />
              <span
                className={`absolute bottom-2.5 right-3 text-[11px] font-medium transition-colors ${
                  note.length > MAX_NOTE * 0.85 ? 'text-rust' : 'text-ink-soft/50'
                }`}
              >
                {note.length}/{MAX_NOTE}
              </span>
            </div>
          </div>

          {/* Trust tip */}
          <div className="flex items-start gap-2 bg-moss-soft/60 rounded-[8px] px-3 py-2.5">
            <ShieldCheck size={14} className="text-moss shrink-0 mt-0.5" />
            <p className="text-[12px] text-moss/80 leading-snug">
              Your phone number stays hidden. {sellerName.split(' ')[0]} will only see your name until they approve.
            </p>
          </div>

          {/* Consent checkbox */}
          <label className="flex items-start gap-2.5 bg-ink/5 p-2.5 rounded-[10px] cursor-pointer group mt-2">
            <input 
              type="checkbox" 
              className="mt-0.5 accent-moss w-4 h-4 cursor-pointer"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            <span className="text-[12px] text-ink-soft leading-snug group-hover:text-ink transition-colors">
              I understand that if the seller approves this request, my contact details (phone and email) will be shared with them.
            </span>
          </label>

          {/* Pickup location */}
          <div className="flex items-center gap-1.5 text-[12px] text-ink-soft">
            <MapPin size={12} className="shrink-0 text-ink-soft/70" />
            <span>Pickup: <strong className="text-ink font-medium">{loc}</strong></span>
          </div>
        </div>

        {/* ── Footer buttons ── */}
        <div className="px-5 pb-[calc(20px+env(safe-area-inset-bottom))] sm:pb-5 flex gap-2.5">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-[10px] font-semibold border border-ink/20 text-ink text-[14px]
                       hover:bg-ink/5 active:scale-[0.98] transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            disabled={sent || !consent}
            className={`flex-1 py-3 rounded-[10px] font-semibold text-[14px] flex items-center justify-center gap-2
                        active:scale-[0.98] transition-all duration-200
                        ${(sent || !consent)
                          ? 'bg-moss/80 text-paper cursor-not-allowed opacity-70'
                          : 'bg-moss text-paper hover:bg-[#3c5940] shadow-sm shadow-moss/30'
                        }`}
          >
            {sent ? (
              <>
                <span className="w-4 h-4 border-2 border-paper/40 border-t-paper rounded-full animate-spin" />
                Sending…
              </>
            ) : (
              <>
                <Send size={15} strokeWidth={2.2} />
                Send Request
              </>
            )}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(40px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)    scale(1); }
        }
      `}</style>
    </div>
  );
}

/* ── Main Page ───────────────────────────────────────────────────── */
export default function ListingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { loggedIn, requireLogin, user } = useAppContext();
  const toast = useToast();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [isReqModalOpen, setIsReqModalOpen] = useState(false);
  const [hasRequested, setHasRequested] = useState(false);

  useEffect(() => {
    listingService.getById(id)
      .then(res => setListing(res.data.data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  // Check if current user already sent a request for this listing
  useEffect(() => {
    if (!loggedIn || !id) return;
    requestService.check(id)
      .then(res => { if (res.data.data) setHasRequested(true); })
      .catch(() => {});
  }, [id, loggedIn]);

  if (loading) {
    return (
      <div className="flex flex-col flex-1 pb-4 relative">
        <button
          onClick={() => navigate('/buy')}
          aria-label="Go back"
          className="absolute top-4 left-4 z-10 w-9 h-9 flex items-center justify-center rounded-[7px] border border-ink-faint bg-paper/90 backdrop-blur-sm hover:bg-white transition-colors text-ink"
        >
          <ArrowLeft size={18} strokeWidth={2} />
        </button>
        <div className="animate-pulse space-y-4">
          <div className="w-full aspect-square sm:aspect-[4/3] bg-ink-faint/40" />
          <div className="p-4 space-y-4">
            <div className="h-6 bg-ink-faint/40 rounded w-2/3" />
            <div className="h-4 bg-ink-faint/40 rounded w-1/3" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !listing) {
    return (
      <div className="flex flex-col flex-1 pb-4">
        <div className="p-4 flex items-center border-b border-ink-faint">
          <button
            onClick={() => navigate('/buy')}
            className="w-9 h-9 flex items-center justify-center rounded-[7px] border border-ink-faint hover:bg-ink-faint transition-colors"
          >
            <ArrowLeft size={18} strokeWidth={2} />
          </button>
        </div>
        <div className="pt-8">
          <EmptyState title="Listing removed" message="This listing is no longer available." mark="✕" />
        </div>
      </div>
    );
  }

  const handleRequestClick = () => {
    requireLogin(() => setIsReqModalOpen(true));
  };

  const submitRequest = async (message) => {
    try {
      await requestService.send(id, message);
      setHasRequested(true);
      setIsReqModalOpen(false);
      toast("Request sent! You'll hear back from the seller soon.");
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to send request.';
      toast(msg);
      throw err; // bubble up so modal stays open
    }
  };

  const images = (listing.images && listing.images.length > 0) ? listing.images : (listing.imgs || [listing.img || IMGS_FALLBACK.books]);
  const catName = typeof listing.category === 'object' ? listing.category?.name : (listing.category || listing.cat);
  const sellerName = typeof listing.seller === 'object' ? listing.seller?.name : 'Seller';
  const sellerId = typeof listing.seller === 'object' ? listing.seller?._id : listing.seller;
  const isOwnListing = Boolean(user && sellerId && (sellerId === user._id || sellerId === user.id));

  return (
    <div className="flex flex-col flex-1 pb-[100px]">
      <div className="relative w-full max-w-lg mx-auto">
        <button
          onClick={() => navigate('/buy')}
          aria-label="Go back"
          className="absolute top-4 left-4 z-10 w-9 h-9 flex items-center justify-center rounded-[7px] border border-ink-faint bg-paper/90 backdrop-blur-sm hover:bg-white transition-colors text-ink"
        >
          <ArrowLeft size={18} strokeWidth={2} />
        </button>
        <ImageCarousel images={images} altText={listing.title} />
      </div>

      <div className="flex flex-col gap-3.5 p-4 max-w-lg mx-auto w-full">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-serif text-[21px] font-bold leading-[1.25] text-balance">
            {listing.title}
          </h2>
          <div className="shrink-0 pt-1">
            <PriceTag price={listing.price} lg />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="cond">{COND_LABELS[listing.condition || listing.cond] || (listing.condition || listing.cond)}</Badge>
          <Badge variant="cond">{catName}</Badge>
        </div>

        <p className="text-[15px]">{listing.description || listing.desc}</p>

        <div className="bg-white border border-ink-faint rounded-[7px] p-3 flex flex-col gap-1.5 mt-2">
          <span className="text-[13px] text-ink-soft">
            <strong className="text-ink">Pickup:</strong> {listing.pickupLocation || listing.location || listing.loc || 'Campus'}
          </span>
          <span className="text-[13px] text-ink-soft">
            <strong className="text-ink">Seller:</strong> {sellerName} ·{' '}
            <span className="opacity-80">contact shared only after approval</span>
          </span>
        </div>

        <div className="mt-2">
          {loggedIn && (isOwnListing || listing.mine) ? (
            <button
              onClick={() => navigate(`/profile/listings/${listing._id || id}/edit`)}
              style={{ backgroundColor: 'rgba(74,107,77,0.11)', color: '#4a6b4d', borderColor: 'rgba(74,107,77,0.3)' }}
              className="w-full py-3 rounded-[10px] font-semibold border hover:opacity-80 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <Edit3 size={16} strokeWidth={2.2} />
              Edit Listing
            </button>
          ) : hasRequested ? (
            <button
              style={{ backgroundColor: 'rgba(74,107,77,0.11)', color: '#4a6b4d', borderColor: 'rgba(74,107,77,0.3)' }}
              className="w-full py-3 rounded-[10px] font-semibold border cursor-default flex items-center justify-center gap-2"
              disabled
            >
              <ShieldCheck size={16} strokeWidth={2.2} />
              Request Sent ✓
            </button>
          ) : (
            <button
              onClick={handleRequestClick}
              style={{ backgroundColor: '#4a6b4d', color: '#fff', borderColor: '#4a6b4d' }}
              className="w-full py-3 rounded-[10px] font-semibold border hover:opacity-90 active:scale-[0.98] transition-all shadow-sm flex items-center justify-center gap-2"
            >
              <Send size={16} strokeWidth={2.2} />
              Request to Buy
            </button>
          )}
        </div>
      </div>

      <RequestModal
        isOpen={isReqModalOpen}
        onClose={() => setIsReqModalOpen(false)}
        listing={listing}
        onSubmit={submitRequest}
      />
    </div>
  );
}
