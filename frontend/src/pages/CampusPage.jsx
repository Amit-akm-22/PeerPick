import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, X, ChevronRight } from 'lucide-react';
import { SHOP_TAGS, SHOP_LOCS } from '../constants/index';
import { shopService } from '../services/index';
import VerifyBanner from '../components/shared/VerifyBanner';
import EmptyState from '../components/ui/EmptyState';
import Badge from '../components/ui/Badge';

const FALLBACK_SHOP_IMG = 'https://images.pexels.com/photos/29911351/pexels-photo-29911351.jpeg?auto=compress&cs=tinysrgb&w=400';

export default function CampusPage() {
  const navigate = useNavigate();
  const [campusTags, setCampusTags] = useState([]);
  const [campusLocs, setCampusLocs] = useState([]);
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    shopService.getAll()
      .then(res => setShops(res.data.data || []))
      .catch(() => setShops([]))
      .finally(() => setLoading(false));
  }, []);

  const toggleTag = (tag) => setCampusTags(p => p.includes(tag) ? p.filter(t => t !== tag) : [...p, tag]);
  const toggleLoc = (loc) => setCampusLocs(p => p.includes(loc) ? p.filter(l => l !== loc) : [...p, loc]);

  const filteredShops = useMemo(() => {
    return shops.filter(s => {
      const tagOk = !campusTags.length || campusTags.some(t => (s.tags || []).includes(t));
      const locOk = !campusLocs.length || campusLocs.includes(s.location);
      return tagOk && locOk;
    });
  }, [shops, campusTags, campusLocs]);

  return (
    <div className="flex flex-col flex-1 pb-4 pt-1">
      <VerifyBanner />

      <p className="text-[13px] text-ink-soft px-4 py-3">
        Just arrived? These nearby shops cover you until student listings show up.
      </p>

      {/* ── Filter Panel ── */}
      <div className="mb-4 space-y-2">
        {/* Type filter */}
        <div className="flex gap-2 overflow-x-auto scrollbar-none px-4 pb-1">
          {SHOP_TAGS.map(t => (
            <button
              key={t}
              onClick={() => toggleTag(t)}
              className={`px-3 py-1.5 rounded-[7px] text-[13px] font-medium border transition-all duration-150 shrink-0
                ${campusTags.includes(t)
                  ? 'bg-ink text-white border-ink shadow-md'
                  : 'bg-white text-ink border-ink/10 hover:border-ink/30 hover:bg-ink/5'}`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Location filter */}
        <div className="flex gap-2 overflow-x-auto scrollbar-none px-4 pb-1">
          {SHOP_LOCS.map(t => (
            <button
              key={t}
              onClick={() => toggleLoc(t)}
              className={`px-3 py-1.5 rounded-[7px] text-[13px] flex items-center gap-1.5 font-medium border transition-all duration-150 shrink-0
                ${campusLocs.includes(t)
                  ? 'bg-ink text-white border-ink shadow-md'
                  : 'bg-white text-ink border-ink/10 hover:border-ink/30 hover:bg-ink/5'}`}
            >
              <MapPin size={12} className="shrink-0 text-rust" /> {t}
            </button>
          ))}
        </div>

        {/* Clear all */}
        {(campusTags.length > 0 || campusLocs.length > 0) && (
          <div className="px-4 flex justify-end">
            <button
              onClick={() => { setCampusTags([]); setCampusLocs([]); }}
              className="flex items-center gap-1 text-[12px] font-semibold text-rust hover:text-rust/80 transition-colors"
            >
              <X size={12} strokeWidth={2.5} />
              Clear filters
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="px-4 pt-2">
          <div className="flex flex-col gap-3">
            {[1,2,3,4].map(i => (
              <div key={i} className="flex items-center gap-3 bg-white border border-ink/10 rounded-[10px] p-3 animate-pulse">
                <div className="w-[80px] h-[80px] rounded-[10px] bg-ink-faint/50 shrink-0" />
                <div className="flex flex-col gap-2 flex-1">
                  <div className="h-4 bg-ink-faint/50 rounded w-2/3" />
                  <div className="flex gap-2 mt-1">
                    <div className="h-[22px] bg-ink-faint/50 rounded-full w-16" />
                    <div className="h-[22px] bg-ink-faint/50 rounded-full w-20" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : filteredShops.length > 0 ? (
        <div className="px-4 pt-2">
          <div className="flex flex-col gap-3">
            {filteredShops.map(s => (
              <button
                key={s._id}
                onClick={() => navigate(`/shop/${s._id}`)}
                className="flex items-start p-3 gap-3.5 bg-white border border-ink/10 rounded-[10px] hover:border-ink/30 hover:shadow-sm transition-all text-left group"
              >
                {/* Image */}
                <img 
                  src={s.imageUrl || FALLBACK_SHOP_IMG} 
                  alt={s.name} 
                  className="w-[80px] h-[80px] object-cover rounded-[10px] shrink-0 border border-ink/5" 
                />

                {/* Content */}
                <div className="flex flex-col gap-1.5 flex-1 w-full min-w-0 pt-0.5">
                  <div className="flex items-start justify-between gap-2 w-full">
                    <p className="font-semibold text-[15px] text-ink leading-snug truncate">{s.name}</p>
                    <ChevronRight size={16} className="text-ink-soft shrink-0 mt-0.5" />
                  </div>
                  
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {(s.tags || []).map(tag => (
                      <span key={tag} className="px-2 py-0.5 rounded-full bg-surface-50 text-ink-soft text-[12px] font-medium border border-ink/10">
                        {tag}
                      </span>
                    ))}
                    <span className="px-2 py-0.5 rounded-full bg-moss/5 text-moss text-[12px] font-medium border border-moss/20 flex items-center gap-1">
                      <MapPin size={10} className="text-rust" />
                      {s.location || 'Campus'}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <EmptyState title="No shops match these filters" message="Try removing a product or location chip." mark="?" />
      )}
    </div>
  );
}
