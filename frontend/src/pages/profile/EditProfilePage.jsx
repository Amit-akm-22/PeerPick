import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { useToast } from '../../hooks/useToast';
import TopBar from '../../components/layout/TopBar';
import { userService } from '../../services/index';
import { Camera, Loader2 } from 'lucide-react';

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

export default function EditProfilePage() {
  const navigate = useNavigate();
  const { user, setUser } = useAppContext();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name:  user?.name  || '',
    phone: user?.phone || '',
  });
  const [profileImage, setProfileImage] = useState(user?.profileImage || null);
  const [uploading, setUploading]       = useState(false);
  const [saving, setSaving]             = useState(false);

  // ── Image upload ──────────────────────────────────────────────────────────
  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('upload_preset', UPLOAD_PRESET);
      fd.append('folder', 'campus-market');

      const res = await fetch(UPLOAD_URL, { method: 'POST', body: fd });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error?.message || `Cloudinary error ${res.status}`);
      }
      const data = await res.json();
      setProfileImage(data.secure_url);
    } catch (err) {
      toast('Image upload failed. Try again.');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  // ── Save ──────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name:  form.name.trim(),
        phone: form.phone.trim(),
        profileImage,
      };
      const res = await userService.update(payload);
      setUser(res.data.data);
      toast('Profile updated!');
      navigate('/profile');
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const initial = form.name?.charAt(0).toUpperCase() || '?';

  return (
    <div className="flex flex-col flex-1 pb-4 bg-paper min-h-screen">
      <TopBar title="Edit Profile" showBack onBack={() => navigate('/profile')} />

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4 max-w-lg mx-auto w-full pt-6">

        {/* Avatar */}
        <div className="flex flex-col items-center mb-4">
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            {uploading ? (
              <div className="w-24 h-24 rounded-full bg-ink/10 flex items-center justify-center border-2 border-white shadow-sm">
                <Loader2 size={28} className="animate-spin text-moss" />
              </div>
            ) : profileImage ? (
              <img
                src={profileImage}
                alt=""
                className="w-24 h-24 rounded-full object-cover bg-ink-faint border-2 border-white shadow-sm"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-moss to-[#2c422f] border-2 border-white shadow-sm flex items-center justify-center">
                <span className="text-white text-3xl font-serif font-bold">{initial}</span>
              </div>
            )}
            {/* Overlay */}
            <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera size={22} className="text-white" />
            </div>
            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>
          <span className="text-[12px] text-ink-soft mt-2">Tap to change photo</span>
        </div>

        {/* Name */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="edit-name" className="text-[13px] font-semibold text-ink">Full Name</label>
          <input
            id="edit-name"
            value={form.name}
            onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
            className="w-full px-3 py-2 bg-white border border-ink/25 rounded-[7px] focus-visible:border-moss font-medium outline-none"
            required
          />
        </div>

        {/* Phone */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="edit-phone" className="text-[13px] font-semibold text-ink">Phone Number</label>
          <input
            id="edit-phone"
            type="tel"
            value={form.phone}
            onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
            placeholder="+91 XXXXX XXXXX"
            className="w-full px-3 py-2 bg-white border border-ink/25 rounded-[7px] focus-visible:border-moss font-medium outline-none"
          />
          <p className="text-xs text-ink-soft">
            Only shared with buyers/sellers when you approve their connect request.
          </p>
        </div>

        {/* Email (read-only) */}
        <div className="flex flex-col gap-1.5 opacity-60 pointer-events-none">
          <label className="text-[13px] font-semibold text-ink">Email</label>
          <input
            disabled
            value={user?.email || ''}
            className="w-full px-3 py-2 bg-white border border-ink/25 rounded-[7px] font-medium"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-4">
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="flex-1 py-2.5 rounded-[7px] font-semibold border-2 border-ink/15 text-ink hover:bg-ink/5 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="flex-1 py-2.5 rounded-[7px] font-semibold bg-moss text-paper hover:bg-[#3c5940] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {saving ? <><Loader2 size={16} className="animate-spin" /> Saving…</> : 'Save Changes'}
          </button>
        </div>

      </form>
    </div>
  );
}
