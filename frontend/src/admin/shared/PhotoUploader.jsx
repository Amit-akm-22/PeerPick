import { useRef, useState } from 'react';
import { Plus, X, ImagePlus, Loader2, AlertCircle } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

// Direct-to-Cloudinary unsigned upload.
// No backend proxy needed — the browser sends the file straight to Cloudinary.
// Requires an UNSIGNED upload preset created in the Cloudinary dashboard.
const CLOUD_NAME    = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const UPLOAD_URL    = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

const MAX_FILES  = 6;
const MAX_MB     = 1;
const MAX_BYTES  = MAX_MB * 1024 * 1024;

/**
 * Upload a single File directly to Cloudinary and return the secure URL.
 */
async function uploadToCloudinary(file) {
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
  return data.secure_url;
}

export default function PhotoUploader({ images, setImages }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading]   = useState(false);
  const [progress, setProgress]     = useState('');
  const [uploadError, setUploadError] = useState('');
  const toast = useToast();

  const handleAddClick = () => {
    setUploadError('');
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    // Validate count
    const remaining = MAX_FILES - images.length;
    if (remaining <= 0) {
      setUploadError(`Maximum ${MAX_FILES} photos allowed.`);
      return;
    }
    const toUpload = files.slice(0, remaining);

    // Validate sizes
    const oversized = toUpload.filter(f => f.size > MAX_BYTES);
    if (oversized.length) {
      setUploadError(`File too large (max ${MAX_MB} MB): ${oversized.map(f => f.name).join(', ')}`);
      return;
    }

    setUploading(true);
    setUploadError('');

    const urls = [];
    for (let i = 0; i < toUpload.length; i++) {
      setProgress(`Uploading ${i + 1} / ${toUpload.length}…`);
      try {
        const url = await uploadToCloudinary(toUpload[i]);
        urls.push(url);
      } catch (err) {
        console.error('[PhotoUploader] upload failed:', err);
        setUploadError(`Upload failed: ${err.message}`);
        break;
      }
    }

    if (urls.length) {
      setImages(prev => [...prev, ...urls]);
      toast.success(`${urls.length} photo${urls.length > 1 ? 's' : ''} uploaded!`);
    }

    setUploading(false);
    setProgress('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemove = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const canAddMore = images.length < MAX_FILES;

  return (
    <div className="flex flex-col gap-2">
      <input
        type="file"
        multiple
        accept="image/*"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Error banner */}
      {uploadError && (
        <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-[13px]">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span>{uploadError}</span>
        </div>
      )}

      {images.length === 0 ? (
        /* Empty state — big drop zone */
        <button
          type="button"
          onClick={handleAddClick}
          disabled={uploading}
          className="w-full aspect-[2.2/1] rounded-xl border-2 border-dashed border-ink/20 bg-white/50
                     flex flex-col items-center justify-center gap-3 text-ink-soft
                     hover:bg-white hover:border-moss/40 hover:text-moss transition-all group
                     disabled:opacity-50 disabled:pointer-events-none"
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="animate-spin text-moss" size={28} />
              <p className="font-semibold text-ink text-[14px]">{progress || 'Uploading…'}</p>
            </div>
          ) : (
            <>
              <div className="w-12 h-12 rounded-full bg-moss/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <ImagePlus size={24} className="text-moss" strokeWidth={1.5} />
              </div>
              <div className="text-center">
                <p className="font-semibold text-ink text-[14px]">Add photos</p>
                <p className="text-[12px] opacity-80 mt-0.5">Up to {MAX_FILES} photos · {MAX_MB} MB each</p>
              </div>
            </>
          )}
        </button>
      ) : (
        /* Thumbnail strip */
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none snap-x items-center">
          {images.map((src, i) => (
            <div
              key={src}
              className="relative w-[110px] h-[110px] shrink-0 rounded-xl border border-ink/10 overflow-hidden shadow-sm snap-start group bg-white"
            >
              <img src={src} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-ink/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              <button
                type="button"
                onClick={() => handleRemove(i)}
                aria-label={`Remove photo ${i + 1}`}
                className="absolute top-1.5 right-1.5 w-6 h-6 bg-white/95 backdrop-blur-sm text-red-500 rounded-full
                           flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm active:scale-90"
              >
                <X size={14} strokeWidth={2.5} />
              </button>
              {i === 0 && (
                <span className="absolute bottom-1.5 left-1.5 bg-moss/90 backdrop-blur-sm text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                  Cover
                </span>
              )}
            </div>
          ))}

          {/* Add more button */}
          {canAddMore && (
            <button
              type="button"
              onClick={handleAddClick}
              disabled={uploading}
              aria-label="Add more photos"
              className="w-[110px] h-[110px] shrink-0 rounded-xl border-2 border-dashed border-ink/20 bg-white/50
                         flex flex-col items-center justify-center gap-1.5 text-ink-soft
                         hover:bg-white hover:border-moss/40 hover:text-moss transition-all snap-start
                         disabled:opacity-50 disabled:pointer-events-none"
            >
              {uploading ? (
                <div className="flex flex-col items-center gap-1">
                  <Loader2 className="animate-spin text-moss" size={22} />
                  <span className="text-[10px] font-semibold text-moss">{progress}</span>
                </div>
              ) : (
                <>
                  <Plus size={24} strokeWidth={2} />
                  <span className="text-[11px] font-semibold">Add more</span>
                </>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
