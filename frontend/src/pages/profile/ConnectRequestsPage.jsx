import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../../components/layout/TopBar';
import EmptyState from '../../components/ui/EmptyState';
import { useToast } from '../../hooks/useToast';
import { requestService } from '../../services/index';
import { Check, X, Phone, Mail, MessageCircle, Clock, Loader2, RefreshCw } from 'lucide-react';

/* ── Avatar ── */
function Avatar({ initial, color }) {
  const COLORS = ['#4A6B4D','#B5533C','#2563EB','#D9A441','#6B7280','#7C3AED','#DB2777'];
  const bg = color || COLORS[initial?.charCodeAt(0) % COLORS.length] || '#4A6B4D';
  return (
    <span
      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-[15px] shrink-0"
      style={{ background: bg }}
    >
      {initial || '?'}
    </span>
  );
}

/* ── Status badge ── */
function StatusBadge({ status }) {
  const map = {
    pending:  'bg-amber-50 text-amber-700 border-amber-200',
    accepted: 'bg-moss/10 text-moss border-moss/30',
    rejected: 'bg-red-50 text-red-600 border-red-200',
    closed_sold:    'bg-ink/5 text-ink-soft border-ink/10',
    closed_removed: 'bg-ink/5 text-ink-soft border-ink/10',
  };
  const label = {
    pending:  'Pending',
    accepted: 'Approved',
    rejected: 'Rejected',
    closed_sold:    'Sold Out',
    closed_removed: 'Listing Deleted',
  };
  return (
    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${map[status] || 'bg-ink/5 text-ink-soft border-ink/10'}`}>
      {label[status] || status}
    </span>
  );
}

/* ── Received Request Card ── */
function ReceivedCard({ r, onAccept, onReject, actionLoading }) {
  const [consent, setConsent] = useState(false);
  const busy = actionLoading === r._id;
  return (
    <div className="bg-white border border-ink/5 rounded-[16px] p-4 shadow-[0_2px_12px_rgba(0,0,0,0.04)] flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Avatar initial={r.buyer?.initial} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-ink text-[15px]">{r.buyer?.name || 'Unknown'}</span>
            {r.buyer?.verified
              ? <span className="flex items-center gap-0.5 text-[11px] text-moss font-bold bg-moss/10 px-2 py-0.5 rounded-full"><Check size={10} strokeWidth={3} /> Verified</span>
              : <span className="text-[11px] text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">Unverified</span>
            }
          </div>
          <p className="text-[12.5px] text-ink-soft mt-0.5 truncate">
            For: <strong className="text-ink font-semibold">{r.listing?.title}</strong>
          </p>
        </div>
        <div className="flex items-center gap-1 text-[11px] text-ink-soft shrink-0">
          <Clock size={11} />
          {r.time}
        </div>
      </div>

      {/* Message */}
      {r.message && (
        <div className="relative pl-4 before:content-[''] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-[3px] before:bg-moss/30 before:rounded-full">
          <p className="text-[13.5px] text-ink italic leading-relaxed">"{r.message}"</p>
        </div>
      )}

      {/* Accepted state */}
      {r.status === 'accepted' && (
        <div className="bg-moss/10 border border-moss/20 rounded-[12px] p-3.5 flex flex-col gap-2 mt-1">
          <p className="text-[12px] font-bold text-moss uppercase tracking-wide flex items-center gap-1">
            <Check size={14} strokeWidth={2.5} /> Approved
          </p>
          <p className="text-[13px] text-moss font-medium leading-snug">
            Your contact details were shared, and the buyer's contact info is below:
          </p>
          <div className="flex flex-col gap-1.5 mt-1">
            {r.buyer?.phone && (
              <div className="flex items-center gap-2 text-[14px] text-ink font-semibold">
                <Phone size={14} className="text-moss" />
                {r.buyer.phone}
              </div>
            )}
            {r.buyer?.email && (
              <div className="flex items-center gap-2 text-[14px] text-ink font-semibold">
                <Mail size={14} className="text-moss" />
                {r.buyer.email}
              </div>
            )}
            {!r.buyer?.phone && !r.buyer?.email && (
              <p className="text-[13px] text-ink-soft">Buyer hasn't added contact info yet.</p>
            )}
          </div>
        </div>
      )}

      {/* Actions for pending (only if listing is active) */}
      {r.status === 'pending' && r.listing?.status === 'active' && (
        <div className="flex flex-col gap-3 mt-1">
          <label className="flex items-start gap-2.5 bg-moss-soft/30 p-2.5 rounded-[10px] cursor-pointer group">
            <input 
              type="checkbox" 
              className="mt-0.5 accent-moss w-4 h-4 cursor-pointer"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            <span className="text-[12px] text-ink-soft leading-snug group-hover:text-ink transition-colors">
              I understand that approving this request will share my contact details (phone and email) with the buyer.
            </span>
          </label>
          <div className="flex gap-2">
          <button
            onClick={() => onReject(r._id)}
            disabled={busy}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-[10px] font-bold text-[13px]
                       border border-red-200 text-red-600 hover:bg-red-50 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {busy ? <Loader2 size={14} className="animate-spin" /> : <X size={14} strokeWidth={2.5} />}
            Reject
          </button>
          <button
            onClick={() => onAccept(r._id)}
            disabled={busy || !consent}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-[10px] font-bold text-[13px]
                       bg-gradient-to-b from-moss to-[#38543c] text-white shadow-md shadow-moss/20
                       hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {busy ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} strokeWidth={2.5} />}
            Approve
          </button>
          </div>
        </div>
      )}

      {/* Status badge for non-pending or deleted/sold listings */}
      {r.status !== 'pending' ? (
        <div className="flex justify-end">
          <StatusBadge status={r.status} />
        </div>
      ) : r.listing?.status === 'deleted' ? (
        <div className="flex justify-end">
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full border bg-ink/5 text-ink-soft border-ink/10">Listing Deleted</span>
        </div>
      ) : r.listing?.status === 'sold' ? (
        <div className="flex justify-end">
           <span className="text-[11px] font-bold px-2.5 py-1 rounded-full border bg-ink/5 text-ink-soft border-ink/10">Sold Out</span>
        </div>
      ) : null}
    </div>
  );
}

/* ── Sent Request Card ── */
function SentCard({ r }) {
  return (
    <div className="bg-white border border-ink/5 rounded-[16px] p-4 shadow-[0_2px_12px_rgba(0,0,0,0.04)] flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Avatar initial={r.seller?.initial} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-ink text-[15px]">To {r.seller?.name || 'Seller'}</span>
            {r.seller?.verified
              ? <span className="flex items-center gap-0.5 text-[11px] text-moss font-bold bg-moss/10 px-2 py-0.5 rounded-full"><Check size={10} strokeWidth={3} /> Verified</span>
              : <span className="text-[11px] text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">Unverified</span>
            }
          </div>
          <p className="text-[12.5px] text-ink-soft mt-0.5 truncate">
            For: <strong className="text-ink font-semibold">{r.listing?.title}</strong>
          </p>
        </div>
        <div className="flex items-center gap-1 text-[11px] text-ink-soft shrink-0">
          <Clock size={11} />
          {r.time}
        </div>
      </div>

      {/* Message */}
      {r.message && (
        <div className="relative pl-4 before:content-[''] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-[3px] before:bg-ink/15 before:rounded-full">
          <p className="text-[13.5px] text-ink italic leading-relaxed">"{r.message}"</p>
        </div>
      )}

      {/* Contact revealed after acceptance */}
      {r.status === 'accepted' && (
        <div className="bg-moss/10 border border-moss/20 rounded-[12px] p-3.5 flex flex-col gap-2">
          <p className="text-[12px] font-bold text-moss uppercase tracking-wide">Contact revealed 🎉</p>
          {r.seller?.phone && (
            <div className="flex items-center gap-2 text-[14px] text-ink font-semibold">
              <Phone size={14} className="text-moss" />
              {r.seller.phone}
            </div>
          )}
          {r.seller?.email && (
            <div className="flex items-center gap-2 text-[14px] text-ink font-semibold">
              <Mail size={14} className="text-moss" />
              {r.seller.email}
            </div>
          )}
          {!r.seller?.phone && !r.seller?.email && (
            <p className="text-[13px] text-ink-soft">Seller hasn't added contact info yet.</p>
          )}
        </div>
      )}

      {/* Status badge */}
      <div className="flex justify-end">
        {r.status === 'pending' && r.listing?.status === 'deleted' ? (
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full border bg-ink/5 text-ink-soft border-ink/10">Deleted</span>
        ) : r.status === 'pending' && r.listing?.status === 'sold' ? (
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full border bg-ink/5 text-ink-soft border-ink/10">Sold Out</span>
        ) : (
          <StatusBadge status={r.status} />
        )}
      </div>
    </div>
  );
}

/* ── Page ── */
export default function ConnectRequestsPage() {
  const navigate    = useNavigate();
  const toast       = useToast();
  const [tab, setTab]           = useState('Received');
  const [received, setReceived] = useState([]);
  const [sent, setSent]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [actionLoading, setActionLoading] = useState(null); // id of request being actioned

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [recRes, sentRes] = await Promise.all([
        requestService.getReceived(),
        requestService.getSent(),
      ]);
      setReceived(recRes.data.data || []);
      setSent(sentRes.data.data || []);
    } catch (err) {
      toast('Failed to load requests.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleAccept = async (id) => {
    setActionLoading(id);
    try {
      const res = await requestService.accept(id);
      const { buyerEmail, buyerPhone } = res.data.data;
      
      setReceived(prev => prev.map(r => r._id === id ? { 
        ...r, 
        status: 'accepted',
        buyer: { ...r.buyer, email: buyerEmail, phone: buyerPhone }
      } : r));
      toast('Request approved! Your contact was shared with the buyer.');
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to approve request.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id) => {
    setActionLoading(id);
    try {
      await requestService.reject(id);
      setReceived(prev => prev.map(r => r._id === id ? { ...r, status: 'rejected' } : r));
      toast('Request declined.');
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to reject request.');
    } finally {
      setActionLoading(null);
    }
  };

  const pendingCount = received.filter(r => r.status === 'pending').length;

  // Group received by listing title
  const groupedReceived = received.reduce((acc, r) => {
    const key = r.listing?.title || 'Unknown Listing';
    if (!acc[key]) acc[key] = [];
    acc[key].push(r);
    return acc;
  }, {});

  return (
    <div className="flex flex-col flex-1 pb-8 bg-paper/30 min-h-screen">
      <TopBar title="Connect Requests" showBack onBack={() => navigate('/profile')} />

      {/* Tabs */}
      <div className="flex px-4 border-b border-ink/8 bg-white sticky top-0 z-10 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
        {[
          { key: 'Received', label: 'Received', badge: pendingCount },
          { key: 'Sent',     label: 'Sent',     badge: sent.filter(r => r.status === 'pending').length },
        ].map(({ key, label, badge }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex-1 py-3.5 text-[14px] font-bold border-b-2 transition-all flex items-center justify-center gap-2
              ${tab === key ? 'border-moss text-moss' : 'border-transparent text-ink/50 hover:text-ink'}`}
          >
            {label}
            {badge > 0 && (
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center transition-colors
                ${tab === key ? 'bg-moss text-white' : 'bg-ink/10 text-ink-soft'}`}>
                {badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Refresh button */}
      <div className="flex justify-end px-4 pt-3 max-w-2xl mx-auto w-full">
        <button
          onClick={fetchAll}
          disabled={loading}
          className="flex items-center gap-1.5 text-[12px] font-semibold text-ink-soft hover:text-moss transition-colors disabled:opacity-50"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="flex flex-col gap-4 px-4 pt-2 pb-4 max-w-2xl mx-auto w-full">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 size={32} className="animate-spin text-moss" />
            <p className="text-ink-soft font-medium text-[14px]">Loading requests…</p>
          </div>
        ) : tab === 'Received' ? (
          received.length > 0 ? (
            Object.entries(groupedReceived).map(([listingTitle, requests]) => (
              <div key={listingTitle} className="flex flex-col gap-3">
                <div className="flex items-center gap-2 pt-2">
                  <MessageCircle size={14} className="text-ink/40" />
                  <p className="text-[12px] font-bold text-ink/40 uppercase tracking-wider truncate">{listingTitle}</p>
                </div>
                {requests.map(r => (
                  <ReceivedCard
                    key={r._id}
                    r={r}
                    onAccept={handleAccept}
                    onReject={handleReject}
                    actionLoading={actionLoading}
                  />
                ))}
              </div>
            ))
          ) : (
            <EmptyState
              title="No requests received"
              message="When buyers request to buy your listings, they'll appear here."
              mark="📬"
            />
          )
        ) : (
          sent.length > 0 ? (
            <div className="flex flex-col gap-3 pt-2">
              {sent.map(r => (
                <SentCard key={r._id} r={r} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No requests sent"
              message="When you request to buy something, it will appear here."
              mark="✉️"
            />
          )
        )}
      </div>
    </div>
  );
}
