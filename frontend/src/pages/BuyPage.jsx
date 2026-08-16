import { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Search, ChevronDown, X, Check, SlidersHorizontal } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { CONDS } from '../constants/index';
import VerifyBanner from '../components/shared/VerifyBanner';
import ListingCard from '../components/listing/ListingCard';
import EmptyState from '../components/ui/EmptyState';
import SkeletonCard from '../components/ui/SkeletonCard';
import Modal from '../components/ui/Modal';

/* ── Small reusable dropdown ──
   Uses a React portal so the menu is appended to <body> and escapes
   any overflow:hidden/auto ancestor (including the horizontal scroll row). */
function Dropdown({ label, icon: Icon, value, options, onSelect, multiSelect = false, selectedValues = [] }) {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState({});
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  // Position the fixed menu below the trigger button
  const openMenu = () => {
    if (btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      setMenuStyle({
        position: 'fixed',
        top: r.bottom + 6,
        left: Math.min(r.left, window.innerWidth - 180),
        minWidth: Math.max(r.width, 150),
        zIndex: 9999,
      });
    }
    setOpen(true);
  };

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (
        btnRef.current && !btnRef.current.contains(e.target) &&
        menuRef.current && !menuRef.current.contains(e.target)
      ) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Reposition on scroll/resize
  useEffect(() => {
    if (!open) return;
    const reposition = () => {
      if (btnRef.current) {
        const r = btnRef.current.getBoundingClientRect();
        setMenuStyle(s => ({ ...s, top: r.bottom + 6, left: Math.min(r.left, window.innerWidth - 180) }));
      }
    };
    window.addEventListener('scroll', reposition, true);
    window.addEventListener('resize', reposition);
    return () => {
      window.removeEventListener('scroll', reposition, true);
      window.removeEventListener('resize', reposition);
    };
  }, [open]);

  const isActive = multiSelect ? selectedValues.length > 0 : !!value;

  return (
    <div className="relative shrink-0">
      <button
        ref={btnRef}
        onClick={() => open ? setOpen(false) : openMenu()}
        className={`flex items-center gap-1 h-9 sm:h-10 px-2 sm:px-3 rounded-[8px] text-[12px] sm:text-[13px] font-semibold border transition-all duration-150 whitespace-nowrap
          ${isActive
            ? 'bg-moss text-paper border-moss shadow-sm'
            : 'bg-white text-ink border-ink/20 hover:border-moss/50 hover:bg-moss-soft'
          }`}
      >
        {Icon && <Icon size={13} strokeWidth={2} />}
        <span>
          {multiSelect
            ? selectedValues.length > 0 ? `${label} (${selectedValues.length})` : label
            : value || label}
        </span>
        {isActive && !multiSelect ? (
          <X
            size={13}
            className="ml-0.5 opacity-70 hover:opacity-100"
            onClick={(e) => { e.stopPropagation(); onSelect(null); setOpen(false); }}
          />
        ) : (
          <ChevronDown
            size={13}
            className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          />
        )}
      </button>

      {open && createPortal(
        <div
          ref={menuRef}
          style={menuStyle}
          className="bg-white border border-ink/15 rounded-[10px] shadow-xl py-1.5 animate-in"
        >
          {options.map(opt => {
            const selected = multiSelect ? selectedValues.includes(opt) : value === opt;
            return (
              <button
                key={opt}
                onClick={() => {
                  onSelect(opt);
                  if (!multiSelect) setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-[13px] font-medium text-left transition-colors
                  ${selected ? 'text-moss bg-moss-soft' : 'text-ink hover:bg-ink-faint'}`}
              >
                {opt}
                {selected && <Check size={13} strokeWidth={2.5} className="text-moss shrink-0" />}
              </button>
            );
          })}
          {multiSelect && selectedValues.length > 0 && (
            <>
              <div className="border-t border-ink-faint mx-2 my-1" />
              <button
                onClick={() => { onSelect('__clear__'); }}
                className="w-full px-3.5 py-2 text-[12px] font-semibold text-rust hover:bg-rust-soft text-left transition-colors"
              >
                Clear selection
              </button>
            </>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}

function PriceDropdown({ priceRange, setPriceRange }) {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState({});
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  const openMenu = () => {
    if (btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      setMenuStyle({
        position: 'fixed',
        top: r.bottom + 6,
        left: Math.min(r.left, window.innerWidth - 210),
        width: 200,
        zIndex: 9999,
      });
    }
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (
        btnRef.current && !btnRef.current.contains(e.target) &&
        menuRef.current && !menuRef.current.contains(e.target)
      ) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const isActive = priceRange.min || priceRange.max;
  const label = isActive
    ? `₹${priceRange.min || '0'}–${priceRange.max ? '₹' + priceRange.max : '∞'}`
    : 'Price';

  return (
    <div className="relative shrink-0">
      <button
        ref={btnRef}
        onClick={() => open ? setOpen(false) : openMenu()}
        className={`flex items-center gap-1 h-9 sm:h-10 px-2 sm:px-3 rounded-[8px] text-[12px] sm:text-[13px] font-semibold border transition-all duration-150 whitespace-nowrap
          ${isActive
            ? 'bg-moss text-paper border-moss shadow-sm'
            : 'bg-white text-ink border-ink/20 hover:border-moss/50 hover:bg-moss-soft'
          }`}
      >
        <span>{label}</span>
        {isActive ? (
          <X
            size={13}
            className="ml-0.5 opacity-70 hover:opacity-100"
            onClick={(e) => {
              e.stopPropagation();
              setPriceRange({ min: '', max: '' });
              setOpen(false);
            }}
          />
        ) : (
          <ChevronDown
            size={13}
            className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          />
        )}
      </button>

      {open && createPortal(
        <div
          ref={menuRef}
          style={menuStyle}
          className="bg-white border border-ink/15 rounded-[12px] shadow-xl p-3 animate-in flex flex-col gap-2.5"
        >
          <div className="text-[12px] font-bold text-ink-soft">Filter by Price (₹)</div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0"
              placeholder="Min"
              value={priceRange.min}
              onChange={e => setPriceRange(p => ({ ...p, min: e.target.value }))}
              className="w-full h-8 px-2 bg-ink-faint/50 border border-ink/15 rounded-md text-[13px] font-semibold focus:outline-none focus:border-moss"
            />
            <span className="text-ink-soft text-xs">—</span>
            <input
              type="number"
              min="0"
              placeholder="Max"
              value={priceRange.max}
              onChange={e => setPriceRange(p => ({ ...p, max: e.target.value }))}
              className="w-full h-8 px-2 bg-ink-faint/50 border border-ink/15 rounded-md text-[13px] font-semibold focus:outline-none focus:border-moss"
            />
          </div>
          <button
            onClick={() => setOpen(false)}
            className="w-full py-1.5 bg-moss text-white text-[12px] font-bold rounded-md hover:bg-[#3c5940] transition-colors mt-1"
          >
            Apply
          </button>
        </div>,
        document.body
      )}
    </div>
  );
}

export default function BuyPage() {
  const { listings, fetchListings, listingsLoading, categories } = useAppContext();
  const [isLoaded, setIsLoaded] = useState(false);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [selectedCats, setSelectedCats] = useState([]);
  const [selectedCond, setSelectedCond] = useState('');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  // Fetch real listings on mount
  useEffect(() => {
    fetchListings().then(() => setIsLoaded(true));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCatSelect = (val) => {
    if (val === '__clear__') { setSelectedCats([]); return; }
    setSelectedCats(prev =>
      prev.includes(val) ? prev.filter(c => c !== val) : [...prev, val]
    );
  };

  const handleCondSelect = (val) => setSelectedCond(prev => (prev === val ? '' : val));

  const clearAll = () => {
    setSearch('');
    setSelectedCats([]);
    setSelectedCond('');
    setPriceRange({ min: '', max: '' });
    setSort('newest');
  };

  const hasActiveFilters = selectedCats.length > 0 || !!selectedCond || !!priceRange.min || !!priceRange.max;
  const hasFilters = search || hasActiveFilters;

  const filteredListings = useMemo(() => {
    // DB uses status: 'active' (lowercase)
    let arr = listings.filter(l => l.status === 'active');
    if (search.trim()) {
      const q = search.toLowerCase();
      arr = arr.filter(l =>
        l.title.toLowerCase().includes(q) ||
        (l.category?.name || '').toLowerCase().includes(q)
      );
    }
    // category is populated as { name } object from DB
    if (selectedCats.length) arr = arr.filter(l => selectedCats.includes(l.category?.name));
    if (selectedCond) arr = arr.filter(l => l.condition === selectedCond);
    if (priceRange.min) arr = arr.filter(l => l.price >= Number(priceRange.min));
    if (priceRange.max) arr = arr.filter(l => l.price <= Number(priceRange.max));
    if (sort === 'low') arr.sort((a, b) => a.price - b.price);
    else if (sort === 'high') arr.sort((a, b) => b.price - a.price);
    else arr.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return arr;
  }, [listings, search, selectedCats, selectedCond, priceRange, sort]);

  return (
    <div className="flex flex-col flex-1 pb-4">
      <VerifyBanner />

      {/* ── Filter Bar ── */}
      <div className="px-3 sm:px-4 pt-3.5 pb-3 border-b border-ink-faint bg-paper/80 backdrop-blur-sm">

        {/* Row 1: Search */}
        <div className="relative mb-2.5">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft pointer-events-none" />
          <input
            type="search"
            id="listing-search"
            placeholder='Search listings… try "cycle", "books"'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-white border border-ink/20 rounded-[8px] text-[14px]
                       focus:outline-none focus:border-moss focus:ring-2 focus:ring-moss/15 transition-all"
            aria-label="Search listings"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink transition-colors"
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Row 2: Dropdowns */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">

          {/* Filters Button */}
          <button
            onClick={() => setIsFilterModalOpen(true)}
            className="flex items-center gap-2 h-9 sm:h-10 px-3 sm:px-4 rounded-[8px] bg-white border border-ink/20 text-[13px] sm:text-[14px] font-bold text-ink hover:bg-ink-faint transition-colors shrink-0 relative"
          >
            <SlidersHorizontal size={16} className="text-ink-soft" />
            Filters
            {hasActiveFilters && (
              <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-rust rounded-full border-2 border-white" />
            )}
          </button>

          {/* Sort */}
          <div className="shrink-0 ml-auto">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-9 sm:h-10 px-2 sm:px-3 pr-6 sm:pr-7 rounded-[8px] border border-ink/20 bg-white text-[12px] sm:text-[13px] font-semibold text-ink
                         focus:outline-none focus:border-moss appearance-none cursor-pointer"
              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%231F2937' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 8px center' }}
              aria-label="Sort listings"
            >
              <option value="newest">Newest</option>
              <option value="low">₹ Low</option>
              <option value="high">₹ High</option>
            </select>
          </div>

          {/* Clear all */}
          {hasFilters && (
            <button
              onClick={clearAll}
              className="shrink-0 flex items-center gap-1 h-9 sm:h-10 px-2 sm:px-3 rounded-[8px] border border-rust/40 text-rust bg-rust-soft
                         text-[12px] sm:text-[13px] font-semibold hover:bg-rust hover:text-white transition-all"
            >
              <X size={13} strokeWidth={2.5} />
              Clear
            </button>
          )}
        </div>

        {/* Active filter pills */}
        {(selectedCats.length > 0 || selectedCond) && (
          <div className="flex gap-2 mt-2.5 flex-wrap">
            {selectedCats.map(cat => (
              <span
                key={cat}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-moss-soft text-moss text-[12px] font-semibold border border-moss/25"
              >
                {cat}
                <button onClick={() => handleCatSelect(cat)} aria-label={`Remove ${cat}`}>
                  <X size={11} strokeWidth={2.5} />
                </button>
              </span>
            ))}
            {selectedCond && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gold-soft text-ink text-[12px] font-semibold border border-gold/30">
                {selectedCond}
                <button onClick={() => setSelectedCond('')} aria-label="Remove condition filter">
                  <X size={11} strokeWidth={2.5} />
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Count row */}
      {isLoaded && (
        <div className="px-4 pt-3 pb-1">
          <span className="text-[13px] text-ink-soft font-medium">
            {filteredListings.length} listing{filteredListings.length !== 1 ? 's' : ''}
            {hasFilters ? ' found' : ' available'}
          </span>
        </div>
      )}

      {/* Grid */}
      <div className="p-4 pt-3 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
        {!isLoaded ? (
          Array.from({ length: 10 }).map((_, i) => <SkeletonCard key={i} />)
        ) : filteredListings.length > 0 ? (
          filteredListings.map(l => <ListingCard key={l._id} listing={l} />)
        ) : (
          <div className="col-span-full pt-8">
            <EmptyState
              title="No listings match"
              message="Try clearing the search or filters — or check back soon, seniors post new stuff daily."
              mark="?"
            />
          </div>
        )}
      </div>

      {/* ── Filters Modal ── */}
      <Modal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        title="Filters"
        description="Narrow down the noticeboard."
      >
        <div className="flex flex-col">
          {/* Category */}
          <div className="mb-5">
            <label className="block text-[13px] font-bold text-ink mb-2">Category</label>
            <div className="flex flex-wrap gap-2">
              {categories.map(c => {
                const selected = selectedCats.includes(c.name);
                return (
                  <button
                    key={c._id}
                    onClick={() => handleCatSelect(c.name)}
                    className="px-3.5 py-1.5 rounded-[8px] text-[13px] font-medium border transition-colors"
                    style={{
                      backgroundColor: selected ? '#4a6b4d' : '#ffffff',
                      borderColor: selected ? '#4a6b4d' : 'rgba(31,41,55,0.2)',
                      color: selected ? '#ffffff' : '#1f2937'
                    }}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price range */}
          <div className="mb-5">
            <label className="block text-[13px] font-bold text-ink mb-2">Price range (₹)</label>
            <div className="flex items-center gap-2 w-full">
              <input
                type="number"
                placeholder="Min"
                value={priceRange.min}
                onChange={e => setPriceRange(p => ({ ...p, min: e.target.value }))}
                className="flex-1 w-full min-w-0 h-10 px-3 bg-white border border-ink/20 rounded-[8px] text-[14px] focus:outline-none focus:border-moss transition-colors"
              />
              <input
                type="number"
                placeholder="Max"
                value={priceRange.max}
                onChange={e => setPriceRange(p => ({ ...p, max: e.target.value }))}
                className="flex-1 w-full min-w-0 h-10 px-3 bg-white border border-ink/20 rounded-[8px] text-[14px] focus:outline-none focus:border-moss transition-colors"
              />
            </div>
          </div>

          {/* Condition */}
          <div className="mb-6">
            <label className="block text-[13px] font-bold text-ink mb-2">Condition</label>
            <div className="flex flex-wrap gap-2">
              {CONDS.map(cond => {
                const selected = selectedCond === cond;
                const formatCond = (c) => c === 'like_new' ? 'Like-new' : c === 'well_used' ? 'Well-used' : c.charAt(0).toUpperCase() + c.slice(1);
                return (
                  <button
                    key={cond}
                    onClick={() => handleCondSelect(cond)}
                    className="px-3.5 py-1.5 rounded-[8px] text-[13px] font-medium border transition-colors"
                    style={{
                      backgroundColor: selected ? '#4a6b4d' : '#ffffff',
                      borderColor: selected ? '#4a6b4d' : 'rgba(31,41,55,0.2)',
                      color: selected ? '#ffffff' : '#1f2937'
                    }}
                  >
                    {formatCond(cond)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-3 mt-4">
            <button
              onClick={() => { clearAll(); setIsFilterModalOpen(false); }}
              className="flex-1 py-2.5 rounded-[8px] text-[14px] font-bold text-ink border transition-colors"
              style={{
                backgroundColor: '#ffffff',
                borderColor: 'rgba(31,41,55,0.2)'
              }}
            >
              Clear all
            </button>
            <button
              onClick={() => setIsFilterModalOpen(false)}
              className="flex-1 py-2.5 rounded-[8px] text-[14px] font-bold text-white transition-colors shadow-sm"
              style={{ backgroundColor: '#4a6b4d' }}
            >
              Apply
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
