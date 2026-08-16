import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { BookOpen, Zap, Armchair, Bike, Package, Store, ChevronRight } from 'lucide-react';
import { IMGS_FALLBACK } from '../constants/index';

/* ── Price Tag ── */
const Gold = ({ price }) => (
  <span className="inline-block bg-[#D9A441] text-white font-bold text-[13px] px-2 py-0.5 rounded-[4px]">
    ₹{price.toLocaleString('en-IN')}
  </span>
);

/* ── Category data with Lucide icons ── */
const CATS_HOME = [
  { Icon: BookOpen, label: 'Books',       count: 128, to: '/buy',    color: '#4A6B4D', bg: 'rgba(74,107,77,0.11)'  },
  { Icon: Zap,      label: 'Electronics', count: 74,  to: '/buy',    color: '#D9A441', bg: 'rgba(217,164,65,0.15)' },
  { Icon: Armchair, label: 'Furniture',   count: 41,  to: '/buy',    color: '#B5533C', bg: 'rgba(181,83,60,0.11)'  },
  { Icon: Bike,     label: 'Cycles',      count: 23,  to: '/buy',    color: '#2563EB', bg: 'rgba(37,99,235,0.10)'  },
  { Icon: Package,  label: 'Hostel Kit',  count: 66,  to: '/buy',    color: '#7C3AED', bg: 'rgba(124,58,237,0.09)' },
  { Icon: Store,    label: 'Local Shops', count: 18,  to: '/campus', color: '#0891B2', bg: 'rgba(8,145,178,0.10)'  },
];

/* ── How it works steps ── */
const STEPS = [
  {
    num: '01',
    title: 'Verify with your college mail',
    desc: 'One tap with your @mitsgwl.ac.in account. Only real students get in — no outsiders, no spam listings.',
  },
  {
    num: '02',
    title: 'List it in under a minute',
    desc: 'Photo, price, pickup spot. That\'s it. Your kettle finds a junior before the mess closes.',
  },
  {
    num: '03',
    title: 'Meet at the gate. Done.',
    desc: 'Chat, agree, hand it over on campus. No delivery fee, no platform cut, no waiting for payouts.',
  },
];

/* ── Shops to feature on homepage ── */
const FEATURED_SHOPS = [
  { name: 'Fresh Bites Tiffin Centre', tag: 'Monthly veg tiffin', price: 2600 },
  { name: 'Campus Mart General Store', tag: 'Bucket + mug set',   price: 220  },
  { name: 'Gate 3 Cycle Works',        tag: 'Full service + tyres', price: 380 },
];

/* ═══════════════════════════════════════════════════════════════ */
export default function HomePage() {
  const navigate = useNavigate();
  const { listings, fetchListings, requireLogin, listingsLoading } = useAppContext();

  useEffect(() => {
    if (listings.length === 0) {
      fetchListings();
    }
  }, [listings.length, fetchListings]);

  // Pick top 4 recent active listings that aren't the user's own
  const featured = listings
    .filter(l => (l.status === 'active' || l.status === 'Active') && !l.mine)
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 4);

  return (
    <div className="flex flex-col flex-1 pb-20 lg:pb-0" style={{ background: '#F5F0E8' }}>

      {/* ══════════════════════════════════════════════
          § 1  HERO
      ══════════════════════════════════════════════ */}
      <section className="relative overflow-hidden" style={{ background: '#F5F0E8' }}>

        {/* Subtle dot-grid background */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, #c8bfaa 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            opacity: 0.45,
          }}
        />

        <div className="relative z-10 max-w-6xl mx-auto px-6 lg:px-10 pt-10 pb-14 lg:pt-16 lg:pb-20">
          <div className="flex flex-col lg:flex-row lg:items-center lg:gap-16">

            {/* ── Left copy ── */}
            <div className="flex-1">
              {/* Pill badge */}
              <div className="inline-flex items-center gap-2 border border-ink/20 rounded-full px-3 py-1 mb-6 bg-white/60 backdrop-blur-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-moss" />
                <span className="text-[12px] font-semibold tracking-wide text-ink-soft uppercase">Non-profit · MITS Gwalior</span>
              </div>

              {/* Headline */}
              <h1 className="font-serif text-[42px] sm:text-[52px] lg:text-[58px] font-bold text-ink leading-[1.08] mb-5">
                Seniors leave.{' '}
                <br className="hidden sm:block" />
                Their stuff{' '}
                <span className="relative inline-block">
                  <span
                    className="relative z-10 px-3 py-0.5 text-white rounded-[6px]"
                    style={{ background: '#D9A441' }}
                  >
                    stays
                  </span>
                </span>
                <br />
                on campus.
              </h1>

              <p className="text-[15px] text-ink-soft leading-relaxed mb-8 max-w-md">
                A student-to-student marketplace with <strong className="text-ink">zero commission</strong>.{' '}
                Graduating batches pass on books, cycles and hostel kit to juniors — at the price they decide.
              </p>

              {/* CTAs */}
              <div className="flex gap-3 flex-wrap mb-10">
                <button
                  onClick={() => navigate('/buy')}
                  className="flex items-center gap-2 px-5 py-3 rounded-[9px] font-semibold text-[15px] text-paper transition-all active:scale-[0.98]"
                  style={{ background: '#4a6b4d' }}
                >
                  Start browsing →
                </button>
                <button
                  onClick={() => requireLogin(() => navigate('/sell'))}
                  className="flex items-center gap-2 px-5 py-3 rounded-[9px] font-semibold text-[15px] text-ink border border-ink/25 bg-white hover:bg-ink/5 transition-all active:scale-[0.98]"
                >
                  Sell something
                </button>
              </div>

              {/* Stats */}
              <div className="flex gap-8">
                {[
                  { value: '0%',   label: 'commission, ever' },
                  { value: '350+', label: 'items rehomed' },
                  { value: '1',    label: 'campus, verified' },
                ].map(({ value, label }) => (
                  <div key={label}>
                    <p className="font-serif text-[26px] font-bold text-moss leading-none">{value}</p>
                    <p className="text-[12px] text-ink-soft mt-0.5">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Right image ── */}
            <div className="hidden lg:block relative shrink-0 w-[420px] xl:w-[480px]">
              <div className="rounded-2xl overflow-hidden border border-ink/10 shadow-xl">
                <img
                  src={IMGS_FALLBACK.calc}
                  alt="Campus items for sale"
                  className="w-full h-[320px] xl:h-[360px] object-cover"
                />
              </div>

              {/* Floating sold card */}
              <div className="absolute -bottom-5 -left-5 bg-white border border-ink/10 rounded-xl shadow-lg px-4 py-3 min-w-[170px]">
                <p className="text-[11px] text-ink-soft mb-1">Sold in 4 hours</p>
                <p className="font-semibold text-[13.5px] text-ink leading-tight mb-2">Casio FX-991EX</p>
                <Gold price={700} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          § 2  CATEGORIES + LISTINGS
      ══════════════════════════════════════════════ */}
      <section className="py-14 lg:py-20" style={{ background: '#F5F0E8' }}>
        <div className="max-w-6xl mx-auto px-6 lg:px-10">

          {/* Section header */}
          <div className="flex items-end justify-between mb-8">
            <h2 className="font-serif text-[32px] sm:text-[38px] font-bold text-ink leading-tight">
              What juniors are<br />hunting for
            </h2>
            <p className="text-[13px] text-ink-soft hidden sm:block">Updated every evening</p>
          </div>

          {/* Category cards */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-10">
            {CATS_HOME.map(({ Icon, label, count, to, color, bg }) => {
              const dynamicCount = label === 'Local Shops' 
                ? 18 
                : listings.filter(l => 
                    (l.status === 'active' || l.status === 'Active') && 
                    (l.category?.name === label || l.category === label || l.cat === label)
                  ).length;
                  
              const displayCount = listings.length > 0 ? dynamicCount : count;

              return (
                <button
                  key={label}
                  onClick={() => navigate(to)}
                  className="flex flex-col items-start gap-2.5 p-4 bg-white border border-ink/10 rounded-xl hover:shadow-md hover:-translate-y-0.5 transition-all text-left group"
                >
                  <span
                    className="w-10 h-10 rounded-[10px] flex items-center justify-center transition-transform duration-200 group-hover:scale-105"
                    style={{ background: bg }}
                  >
                    <Icon size={20} style={{ color }} strokeWidth={1.8} />
                  </span>
                  <div>
                    <p className="font-semibold text-[13px] text-ink leading-tight">{label}</p>
                    <p className="text-[11px] text-ink-soft">{displayCount} listings</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Listing cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featured.map(l => {
              const id = l._id || l.id;
              const imgUrl = (l.images && l.images.length > 0) ? l.images[0] : (l.img || IMGS_FALLBACK.books);
              const sellerName = typeof l.seller === 'object' ? l.seller?.name : l.seller;
              const loc = l.pickupLocation || l.location || l.loc || 'Campus';
              
              return (
                <button
                  key={id}
                  onClick={() => navigate(`/listing/${id}`)}
                  className="flex flex-col bg-white border border-ink/10 rounded-xl overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all text-left group"
                >
                  {/* Image */}
                  <div className="relative">
                    <img src={imgUrl} alt={l.title} className="w-full h-44 object-cover" />
                    {/* Condition badge */}
                    <span className="absolute top-2.5 left-2.5 bg-white/90 backdrop-blur-sm text-ink-soft text-[11px] font-semibold px-2 py-0.5 rounded-full border border-ink/10 capitalize">
                      {(l.condition || l.cond).replace('_', ' ')}
                    </span>
                    {/* Price badge */}
                    <span className="absolute top-2.5 right-2.5">
                      <Gold price={l.price} />
                    </span>
                  </div>

                  {/* Content */}
                  <div className="p-3.5 flex flex-col gap-1.5">
                    <p className="font-semibold text-[14px] text-ink leading-snug line-clamp-2">{l.title}</p>
                    <p className="text-[12px] text-ink-soft">{loc}</p>
                    <p className="text-[12px] text-ink-soft mt-auto">
                      Listed by{' '}
                      <strong className="text-moss font-semibold">{sellerName}</strong>
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          § 3  HOW IT WORKS
      ══════════════════════════════════════════════ */}
      <section className="py-14 lg:py-20" style={{ background: '#ddd8cc' }}>
        <div className="max-w-6xl mx-auto px-6 lg:px-10">

          <h2 className="font-serif text-[32px] sm:text-[40px] font-bold text-ink leading-tight mb-10 max-w-lg">
            Three steps. No delivery, no<br />payment gateway, no cut.
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {STEPS.map(({ num, title, desc }) => (
              <div key={num} className="bg-white border border-ink/10 rounded-xl p-5 flex flex-col gap-3">
                <span
                  className="self-start text-[11px] font-bold text-white px-2 py-1 rounded-[5px]"
                  style={{ background: '#B5533C' }}
                >
                  {num}
                </span>
                <div>
                  <p className="font-semibold text-[15px] text-ink mb-1.5 leading-snug">{title}</p>
                  <p className="text-[13px] text-ink-soft leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          § 4  CAMPUS SHOPS + TESTIMONIAL
      ══════════════════════════════════════════════ */}
      <section className="py-14 lg:py-20" style={{ background: '#F5F0E8' }}>
        <div className="max-w-6xl mx-auto px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:gap-16 lg:items-start">

            {/* Left: shops list */}
            <div className="flex-1">
              <h2 className="font-serif text-[30px] sm:text-[36px] font-bold text-ink leading-tight mb-3">
                The shops outside Gate 3,<br />indexed
              </h2>
              <p className="text-[14px] text-ink-soft mb-7 max-w-md leading-relaxed">
                Tiffin centres, stationery, cycle repair, general stores — with real prices and phone numbers,
                so no first-year has to guess where to buy a bucket.
              </p>

              <div className="flex flex-col gap-0 border border-ink/10 rounded-xl overflow-hidden bg-white">
                {FEATURED_SHOPS.map(({ name, tag, price }, i) => (
                  <div
                    key={name}
                    className={`flex items-center justify-between px-5 py-4 hover:bg-ink-faint/50 transition-colors cursor-pointer
                      ${i < FEATURED_SHOPS.length - 1 ? 'border-b border-ink/8' : ''}`}
                    onClick={() => navigate('/campus')}
                  >
                    <div>
                      <p className="font-semibold text-[14px] text-ink">{name}</p>
                      <p className="text-[12px] text-ink-soft">{tag}</p>
                    </div>
                    <Gold price={price} />
                  </div>
                ))}
              </div>

              <button
                onClick={() => navigate('/campus')}
                className="mt-4 text-[13px] font-semibold text-moss hover:underline"
              >
                See all campus shops →
              </button>
            </div>

            {/* Right: testimonial */}
            <div className="lg:w-80 xl:w-96 mt-10 lg:mt-12">
              <div className="bg-white border border-ink/10 rounded-2xl p-7 shadow-sm">
                <p className="font-serif text-[20px] font-bold text-ink leading-snug mb-6">
                  "I sold my entire first-year book pile and my kettle in one evening. The junior who bought them lives two rooms away."
                </p>
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-full bg-moss flex items-center justify-center text-white font-bold text-[14px] shrink-0">
                    A
                  </span>
                  <div>
                    <p className="font-semibold text-[13px] text-ink">Aman K.</p>
                    <p className="text-[12px] text-ink-soft">Final year, Mechanical</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          § 5  FINAL CTA (dark green)
      ══════════════════════════════════════════════ */}
      <section className="py-16 lg:py-24 text-center" style={{ background: '#2d4a30' }}>
        <div className="max-w-2xl mx-auto px-6">
          <h2 className="font-serif text-[36px] sm:text-[44px] font-bold text-white leading-tight mb-4">
            Passing out this year?<br />Pass it on.
          </h2>
          <p className="text-white/65 text-[15px] mb-8 leading-relaxed">
            Verify once with your college email and your listing is live for the<br className="hidden sm:block" />
            whole campus in under a minute.
          </p>
          <button
            onClick={() => requireLogin(() => navigate('/sell'))}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-[10px] font-semibold text-[15px] text-ink transition-all active:scale-[0.98] hover:brightness-105"
            style={{ background: '#D9A441' }}
          >
            Continue with college email →
          </button>
        </div>
      </section>

    </div>
  );
}
