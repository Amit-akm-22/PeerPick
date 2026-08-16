import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useToast } from '../hooks/useToast';
import { CONDS, IMGS_FALLBACK } from '../constants/index';
import { listingService } from '../services/index';
import TopBar from '../components/layout/TopBar';
import VerifyBanner from '../components/shared/VerifyBanner';
import PhotoUploader from '../components/forms/PhotoUploader';
import { Lock, Tag, MapPin, AlignLeft, Camera, LayoutGrid, CheckCircle2 } from 'lucide-react';

export default function SellPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, listings, setListings, loggedIn, categories: ctxCategories } = useAppContext();
  const toast = useToast();

  // Fetch categories directly if context didn't load them (e.g. backend was starting when app loaded)
  const [localCategories, setLocalCategories] = useState([]);
  useEffect(() => {
    if (ctxCategories && ctxCategories.length > 0) {
      setLocalCategories(ctxCategories);
      return;
    }
    import('../services/index').then(({ categoryService }) => {
      categoryService.getAll()
        .then(res => setLocalCategories(res.data.data || []))
        .catch(() => {});
    });
  }, [ctxCategories]);
  const categories = localCategories.length > 0 ? localCategories : (ctxCategories || []);

  const editId = location.state?.editId;
  const existingListing = editId ? listings.find(l => l.id === editId) : null;

  const [images, setImages] = useState(existingListing?.imgs || []);
  const [form, setForm] = useState({
    title: existingListing?.title || '',
    price: existingListing?.price || '',
    desc: existingListing?.desc || '',
    cond: existingListing?.cond || '',
    cat: existingListing?.cat || '',
    loc: existingListing?.loc || ''
  });
  const [error, setError] = useState('');

  // If unverified, they can't sell
  if (user.verificationStatus === 'active_unverified') {
    return (
      <div className="flex flex-col flex-1 pb-4 bg-paper min-h-screen">
        <TopBar title="Sell" showBrand />
        <VerifyBanner />
        
        <div className="flex flex-col items-center justify-center flex-1 px-6 text-center max-w-sm mx-auto fade-up mt-10">
          <div className="relative mb-5">
            <div className="w-16 h-16 bg-gold-soft border border-gold/30 flex items-center justify-center rounded-2xl -rotate-3 shadow-sm">
              <Lock size={26} className="text-[#8a6420] rotate-3" strokeWidth={1.8} />
            </div>
            {/* Decorative dots */}
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-moss-soft border border-moss/20" />
            <span className="absolute -bottom-1 -left-1 w-2 h-2 rounded-full bg-rust-soft border border-rust/20" />
          </div>
          <h2 className="text-[22px] mb-3 font-bold font-serif text-ink leading-tight">Verify to start selling</h2>
          <p className="text-ink-soft mb-8 text-[14px] leading-relaxed">
            Selling is open to verified students only. This ensures our community remains safe and spam-free.
          </p>
          <button 
            onClick={() => navigate('/verify')}
            className="w-full py-3.5 rounded-xl font-bold text-[15px] bg-moss text-paper hover:bg-[#3c5940] active:scale-[0.98] transition-all shadow-md shadow-moss/20"
          >
            Verify College Email
          </button>
        </div>
      </div>
    );
  }
  const handleSubmit = async (e) => {
    e.preventDefault();
    const p = Number(form.price);
    
    if (!form.title.trim()) return setError('Please add a title.');
    if (!form.price || isNaN(p) || p <= 0) return setError('Price must be greater than 0.');
    if (!form.cond) return setError('Please pick a condition.');
    if (!form.cat) return setError('Please pick a category.');
    
    setError('');
    
    try {
      if (existingListing) {
        // Just local state update for now on Edit, API not hooked up yet
        setListings(prev => prev.map(l => l.id === editId ? {
          ...l,
          title: form.title,
          price: p,
          desc: form.desc,
          cond: form.cond,
          cat: form.cat,
          loc: form.loc,
          img: images[0] || l.img,
          imgs: images.length ? images : l.imgs
        } : l));
        toast('Changes saved successfully.');
        navigate('/profile', { state: { tab: 'myListings' } });
      } else {
        const payload = {
          title: form.title,
          price: p,
          description: form.desc || 'No description added.',
          condition: form.cond,
          category: form.cat,
          pickupLocation: form.loc || 'On campus',
          images: images.length ? images : [IMGS_FALLBACK.lamp]
        };
        const res = await listingService.create(payload);
        setListings([res.data.data, ...listings]);
        toast('Listing posted successfully.');
        navigate('/buy');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit listing.');
    }
  };

  return (
    <div className="flex flex-col flex-1 pb-4 bg-paper min-h-screen">
      <TopBar title={existingListing ? 'Edit Listing' : 'Create Listing'} showBrand={!existingListing} showBack={!!existingListing} />
      
      <div className="px-4 w-full">
        <form onSubmit={handleSubmit} className="flex flex-col max-w-xl mx-auto w-full fade-up bg-white border border-ink/10 rounded-xl overflow-hidden mt-6 mb-8 shadow-sm">
          {/* Header */}
          <div className="flex items-center gap-2.5 px-5 py-4 border-b border-ink/10 bg-white">
            <div className="w-3 h-3 bg-moss rounded-[2px]" />
            <h2 className="font-serif text-[20px] font-bold text-ink">
              {existingListing ? 'Edit Listing' : 'Create Listing'}
            </h2>
          </div>

          {/* Body */}
          <div className="p-5 flex flex-col gap-5">
            
            {/* Photos */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[14px] font-bold text-ink">Photos</label>
              <PhotoUploader images={images} setImages={setImages} />
              <p className="text-[13px] text-ink-soft mt-1">Max 5MB per photo. Up to 6 photos.</p>
            </div>

            {/* Title */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="title" className="text-[14px] font-bold text-ink">Title</label>
              <input 
                id="title"
                value={form.title}
                onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Engineering Drawing kit"
                className="w-full px-3.5 py-2.5 bg-white border border-ink/20 rounded-lg font-medium text-[15px] focus:outline-none focus:border-moss transition-all placeholder:font-normal placeholder:text-ink-soft/70"
              />
            </div>

            {/* Price */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="price" className="text-[14px] font-bold text-ink">Price (₹)</label>
              <input 
                id="price"
                type="number"
                inputMode="numeric"
                value={form.price}
                onChange={e => setForm(p => ({ ...p, price: e.target.value }))}
                placeholder="e.g. 300"
                className="w-full px-3.5 py-2.5 bg-white border border-ink/20 rounded-lg font-medium text-[15px] focus:outline-none focus:border-moss transition-all placeholder:font-normal placeholder:text-ink-soft/70"
              />
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="desc" className="text-[14px] font-bold text-ink">Description</label>
              <textarea 
                id="desc"
                value={form.desc}
                onChange={e => setForm(p => ({ ...p, desc: e.target.value }))}
                placeholder="Condition details, what's included, why you're selling..."
                className="w-full px-3.5 py-2.5 bg-white border border-ink/20 rounded-lg text-[15px] min-h-[90px] resize-y focus:outline-none focus:border-moss transition-all placeholder:font-normal placeholder:text-ink-soft/70"
              />
            </div>

            {/* Condition */}
            <div className="flex flex-col gap-2">
              <label className="text-[14px] font-bold text-ink">Condition</label>
              <div className="flex flex-wrap gap-2">
                {CONDS.map(c => {
                  const label = { 'new': 'New', 'like_new': 'Like-new', 'used': 'Used', 'well_used': 'Well-used' }[c] || c;
                  const isActive = form.cond === c;
                  return (
                    <button 
                      key={c}
                      type="button"
                      onClick={() => setForm(p => ({ ...p, cond: c }))}
                      style={isActive ? { backgroundColor: '#4a6b4d', color: '#fff', borderColor: '#4a6b4d' } : {}}
                      className={`px-3.5 py-1.5 rounded-lg text-[14px] font-medium transition-all border
                        ${isActive 
                          ? 'shadow-sm' 
                          : 'bg-white text-ink border-surface-200 hover:border-ink/40'}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category */}
            <div className="flex flex-col gap-2">
              <label className="text-[14px] font-bold text-ink">Category</label>
              <div className="flex flex-wrap gap-2">
                {categories.map(c => c.name).map(c => {
                  const isActive = form.cat === c;
                  return (
                    <button 
                      key={c}
                      type="button"
                      onClick={() => setForm(p => ({ ...p, cat: c }))}
                      style={isActive ? { backgroundColor: '#4a6b4d', color: '#fff', borderColor: '#4a6b4d' } : {}}
                      className={`px-3.5 py-1.5 rounded-lg text-[14px] font-medium transition-all border
                        ${isActive 
                          ? 'shadow-sm' 
                          : 'bg-white text-ink border-surface-200 hover:border-ink/40'}`}
                    >
                      {c}
                    </button>
                  );
                })}
                {categories.length === 0 && (
                  <span className="text-[13px] text-ink-soft italic">No categories available</span>
                )}
              </div>
            </div>

            {/* Location */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="loc" className="text-[14px] font-bold text-ink">Pickup location</label>
              <input 
                id="loc"
                value={form.loc}
                onChange={e => setForm(p => ({ ...p, loc: e.target.value }))}
                placeholder="e.g. Hostel B, Room 12"
                className="w-full px-3.5 py-2.5 bg-white border border-ink/20 rounded-lg font-medium text-[15px] focus:outline-none focus:border-moss transition-all placeholder:font-normal placeholder:text-ink-soft/70"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-[13.5px] font-medium flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                {error}
              </div>
            )}

            {/* Submit */}
            <button 
              type="submit"
              style={{ backgroundColor: '#4a6b4d', color: '#fff', borderColor: '#4a6b4d' }}
              className="w-full py-3 rounded-lg font-bold transition-all mt-2 shadow-sm border hover:opacity-90"
            >
              {existingListing ? 'Save Changes' : 'Post Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
