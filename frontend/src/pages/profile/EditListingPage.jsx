import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useToast } from '../../hooks/useToast';
import TopBar from '../../components/layout/TopBar';
import { listingService } from '../../services/index';
import { Loader2, Camera, X } from 'lucide-react';

const CONDITIONS = [
  { value: 'new',      label: 'Brand New' },
  { value: 'like_new', label: 'Like New' },
  { value: 'good',     label: 'Good' },
  { value: 'fair',     label: 'Fair' },
];

export default function EditListingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [loading, setLoading]   = useState(true);
  const [saving,  setSaving]    = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    title: '', description: '', price: '', condition: 'good', pickupLocation: '',
  });
  const [images, setImages] = useState([]);

  // Load existing listing data
  useEffect(() => {
    const fetchListing = async () => {
      try {
        const res = await listingService.getById(id);
        const l = res.data.data;
        setForm({
          title:          l.title          || '',
          description:    l.description    || '',
          price:          l.price          ?? '',
          condition:      l.condition      || 'good',
          pickupLocation: l.pickupLocation || '',
        });
        setImages(l.images || []);
      } catch (err) {
        toast('Failed to load listing.');
        navigate('/profile/listings');
      } finally {
        setLoading(false);
      }
    };
    fetchListing();
  }, [id]);

  // Add image via upload
  const handleImageAdd = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await listingService.uploadImage(fd);
      const url = res.data?.url || res.data?.data?.url;
      setImages(prev => [...prev, url]);
    } catch {
      toast('Image upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeImage = (idx) => setImages(prev => prev.filter((_, i) => i !== idx));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim() || form.price === '') {
      toast('Please fill in all required fields.');
      return;
    }
    setSaving(true);
    try {
      await listingService.update(id, {
        ...form,
        price: Number(form.price),
        images,
      });
      toast('Listing updated!');
      navigate('/profile/listings');
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to update listing.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col flex-1 min-h-screen bg-paper">
        <TopBar title="Edit Listing" showBack onBack={() => navigate('/profile/listings')} />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 size={32} className="animate-spin text-moss" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 pb-8 bg-paper min-h-screen">
      <TopBar title="Edit Listing" showBack onBack={() => navigate('/profile/listings')} />

      <form onSubmit={handleSubmit} className="flex flex-col gap-5 p-4 max-w-lg mx-auto w-full pt-5">

        {/* Images */}
        <div className="flex flex-col gap-2">
          <label className="text-[13px] font-semibold text-ink">Photos</label>
          <div className="flex gap-2 flex-wrap">
            {images.map((url, i) => (
              <div key={i} className="relative w-20 h-20 rounded-[10px] overflow-hidden border border-ink/10 bg-ink/5">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute top-0.5 right-0.5 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center"
                >
                  <X size={10} className="text-white" />
                </button>
              </div>
            ))}
            {images.length < 5 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="w-20 h-20 rounded-[10px] border-2 border-dashed border-ink/20 flex flex-col items-center justify-center gap-1 text-ink-soft hover:border-moss hover:text-moss transition-colors disabled:opacity-50"
              >
                {uploading ? <Loader2 size={18} className="animate-spin" /> : <Camera size={18} />}
                <span className="text-[10px] font-semibold">{uploading ? 'Uploading' : 'Add'}</span>
              </button>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageAdd} />
          </div>
        </div>

        {/* Title */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="el-title" className="text-[13px] font-semibold text-ink">Title <span className="text-rust">*</span></label>
          <input
            id="el-title"
            value={form.title}
            onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
            placeholder="e.g. Physics NCERT Part 1"
            className="w-full px-3 py-2.5 bg-white border border-ink/20 rounded-[8px] focus:border-moss outline-none font-medium text-[14px]"
            required
          />
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="el-desc" className="text-[13px] font-semibold text-ink">Description <span className="text-rust">*</span></label>
          <textarea
            id="el-desc"
            value={form.description}
            onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            rows={4}
            placeholder="Describe the condition, edition, what's included…"
            className="w-full px-3 py-2.5 bg-white border border-ink/20 rounded-[8px] focus:border-moss outline-none font-medium text-[14px] resize-none"
            required
          />
        </div>

        {/* Price */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="el-price" className="text-[13px] font-semibold text-ink">Price (₹) <span className="text-rust">*</span></label>
          <input
            id="el-price"
            type="number"
            min="0"
            value={form.price}
            onChange={e => setForm(p => ({ ...p, price: e.target.value }))}
            placeholder="0"
            className="w-full px-3 py-2.5 bg-white border border-ink/20 rounded-[8px] focus:border-moss outline-none font-medium text-[14px]"
            required
          />
        </div>

        {/* Condition */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[13px] font-semibold text-ink">Condition</label>
          <div className="grid grid-cols-2 gap-2">
            {CONDITIONS.map(c => (
              <button
                key={c.value}
                type="button"
                onClick={() => setForm(p => ({ ...p, condition: c.value }))}
                className={`py-2.5 rounded-[8px] font-semibold text-[13px] border-2 transition-all
                  ${form.condition === c.value
                    ? 'border-moss bg-moss/10 text-moss'
                    : 'border-ink/15 bg-white text-ink hover:border-moss/50'
                  }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Pickup Location */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="el-pickup" className="text-[13px] font-semibold text-ink">Pickup Location</label>
          <input
            id="el-pickup"
            value={form.pickupLocation}
            onChange={e => setForm(p => ({ ...p, pickupLocation: e.target.value }))}
            placeholder="e.g. Hostel Block A, Library Gate"
            className="w-full px-3 py-2.5 bg-white border border-ink/20 rounded-[8px] focus:border-moss outline-none font-medium text-[14px]"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/profile/listings')}
            className="flex-1 py-3 rounded-[10px] font-bold border-2 border-ink/15 text-ink hover:bg-ink/5 transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 py-3 rounded-[10px] font-bold bg-moss text-paper hover:bg-[#3c5940] transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {saving ? <><Loader2 size={16} className="animate-spin" /> Saving…</> : 'Save Changes'}
          </button>
        </div>

      </form>
    </div>
  );
}
