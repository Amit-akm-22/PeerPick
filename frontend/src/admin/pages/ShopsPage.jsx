import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { shopService } from '../services/shopService';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/ui/Toast';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Modal from '../components/ui/Modal';
import PageHeader from '../components/shared/PageHeader';
import SearchBar from '../components/shared/SearchBar';
import FilterDropdown from '../components/shared/FilterDropdown';
import DataTable from '../components/shared/DataTable';
import Pagination from '../components/shared/Pagination';
import StatusBadge from '../components/shared/StatusBadge';
import PhotoUploader from '../components/shared/PhotoUploader';
import LocationPicker from '../components/forms/LocationPicker';
import { Eye, Plus, Pencil, Trash2 } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

export default function ShopsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 400);

  const [modal, setModal] = useState({ open: false, type: 'create', shop: null });
  const [confirm, setConfirm] = useState({ open: false, id: null, title: '' });
  const [actionLoading, setActionLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [position, setPosition] = useState(null);

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm();
  
  const locationTagsValue = watch('locationTags');
  const debouncedLocationTags = useDebounce(locationTagsValue, 800);

  const googleMapsLinkValue = watch('googleMapsLink');
  const debouncedGoogleMapsLink = useDebounce(googleMapsLinkValue, 800);

  useEffect(() => {
    if (!debouncedGoogleMapsLink) return;
    const link = debouncedGoogleMapsLink;
    const dMatch = link.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
    const atMatch = link.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (dMatch) {
      setPosition([parseFloat(dMatch[1]), parseFloat(dMatch[2])]);
    } else if (atMatch) {
      setPosition([parseFloat(atMatch[1]), parseFloat(atMatch[2])]);
    }
  }, [debouncedGoogleMapsLink]);

  const fetchShops = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await shopService.getShops({ search: debouncedSearch, status, page, limit: 20 });
      setData(res.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load shops.');
    } finally { setLoading(false); }
  }, [debouncedSearch, status, page]);

  useEffect(() => { fetchShops(); }, [fetchShops]);
  useEffect(() => { setPage(1); }, [debouncedSearch, status]);

  const openCreateModal = () => {
    reset({ name: '', description: '', ownerName: '', contactPhone: '', locationTags: '', productTypes: '', status: 'active', googleMapsLink: '' });
    setImages([]);
    setPosition(null);
    setModal({ open: true, type: 'create', shop: null });
  };

  const openEditModal = (shop) => {
    reset({
      name: shop.name,
      description: shop.description,
      ownerName: shop.ownerName,
      contactPhone: shop.ownerContact,
      locationTags: (shop.locationTags || []).join(', '),
      productTypes: (shop.productTypeTags || []).join(', '),
      googleMapsLink: shop.googleMapsLink || '',
      status: shop.status
    });
    setImages(shop.images || []);
    setPosition(shop.latitude && shop.longitude ? [shop.latitude, shop.longitude] : null);
    setModal({ open: true, type: 'edit', shop });
  };

  const onSubmit = async (formData) => {
    setActionLoading(true);
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        ownerName: formData.ownerName,
        ownerContact: formData.contactPhone,
        locationTags: typeof formData.locationTags === 'string' ? formData.locationTags.split(',').map(s => s.trim()).filter(Boolean) : formData.locationTags,
        productTypeTags: typeof formData.productTypes === 'string' ? formData.productTypes.split(',').map(s => s.trim()).filter(Boolean) : formData.productTypes,
        status: formData.status,
        googleMapsLink: formData.googleMapsLink,
        latitude: position?.[0] || null,
        longitude: position?.[1] || null,
        images
      };

      if (modal.type === 'create') {
        await shopService.createShop(payload);
        toast.success('Shop created.');
      } else {
        await shopService.updateShop(modal.shop._id, payload);
        toast.success('Shop updated.');
      }
      setModal({ open: false });
      fetchShops();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Action failed.');
    } finally { setActionLoading(false); }
  };

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await shopService.deleteShop(confirm.id);
      toast.success('Shop deleted.');
      setConfirm({ open: false });
      fetchShops();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Action failed.');
    } finally { setActionLoading(false); }
  };

  const columns = [
    {
      key: 'image', label: '', render: (r) => (
        <div className="w-10 h-10 rounded-lg bg-surface-800 flex items-center justify-center shrink-0">
          {r.image ? <img src={r.image} alt={r.name} className="w-full h-full object-cover rounded-lg" /> : <span className="text-xs text-surface-500">Shop</span>}
        </div>
      )
    },
    { key: 'name', label: 'Name', render: (r) => <span className="font-medium text-surface-200">{r.name}</span> },
    { key: 'owner', label: 'Owner & Contact', render: (r) => <div className="text-sm"><p className="text-surface-300">{r.ownerName || '—'}</p><p className="text-xs text-surface-500">{r.ownerContact || '—'}</p></div> },
    { key: 'tags', label: 'Product Types', render: (r) => <span className="text-surface-400 max-w-[200px] truncate block text-xs">{r.productTypeTags?.join(', ') || '—'}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions', label: '', render: (r) => (
        <div className="flex items-center gap-1">
          <button onClick={() => navigate(`/admin/shops/${r._id}`)} className="btn-ghost p-1.5" title="View"><Eye size={15} /></button>
          <button onClick={() => openEditModal(r)} className="btn-ghost p-1.5" title="Edit"><Pencil size={15} /></button>
          <button onClick={() => setConfirm({ open: true, id: r._id, title: r.name })} className="btn-ghost p-1.5 hover:text-red-400" title="Delete"><Trash2 size={15} /></button>
        </div>
      )
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Local Shops"
        description="Curated directory for students"
        actions={
          <button onClick={openCreateModal} className="btn-primary gap-2 text-xs">
            <Plus size={15} /> Add Shop
          </button>
        }
      />

      <div className="flex flex-wrap gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search shops…" className="flex-1 min-w-48" />
        <FilterDropdown value={status} onChange={setStatus} options={STATUS_OPTIONS} placeholder="All statuses" className="w-40" />
      </div>

      <DataTable columns={columns} data={data?.data ?? []} loading={loading} error={error} onRetry={fetchShops} emptyMessage="No shops found." />
      <Pagination pagination={data?.pagination} onChange={setPage} />

      <Modal isOpen={modal.open} onClose={() => setModal({ open: false })} title={modal.type === 'create' ? 'Add Shop' : 'Edit Shop'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-surface-400 mb-1">Shop Name *</label>
              <input {...register('name', { required: 'Name is required' })} className="input-base" placeholder="Gupta Book Store" />
              {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-surface-400 mb-1">Status</label>
              <select {...register('status')} className="input-base">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-surface-400 mb-1">Owner Name *</label>
              <input {...register('ownerName', { required: 'Owner name required' })} className="input-base" />
              {errors.ownerName && <p className="text-xs text-red-400 mt-1">{errors.ownerName.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-surface-400 mb-1">Contact Phone *</label>
              <input {...register('contactPhone', { required: 'Phone required' })} className="input-base" />
              {errors.contactPhone && <p className="text-xs text-red-400 mt-1">{errors.contactPhone.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-surface-400 mb-1">Description</label>
            <textarea {...register('description')} className="input-base h-20 resize-none" placeholder="Short description of the shop..." />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-surface-400 mb-1">Location Tags (comma-separated)</label>
              <input {...register('locationTags')} className="input-base" placeholder="Near Gate 1, Main Market" />
            </div>
            <div>
              <label className="block text-xs font-medium text-surface-400 mb-1">Product Types (comma-separated)</label>
              <input {...register('productTypes')} className="input-base" placeholder="Books, Electronics" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-surface-400 mb-1">Google Maps Link</label>
            <input {...register('googleMapsLink')} className="input-base" placeholder="Paste full Google Maps URL here to auto-set the pin..." />
          </div>

          <div>
            <label className="block text-xs font-medium text-surface-400 mb-1">Pin Location on Map</label>
            <p className="text-xs text-surface-500 mb-2">Click on the map to set the exact shop location, or paste a Google Maps link above.</p>
            <LocationPicker position={position} setPosition={setPosition} addressToSearch={debouncedLocationTags} />
          </div>

          <div>
            <label className="block text-xs font-medium text-surface-400 mb-1">Shop Photos</label>
            <PhotoUploader images={images} setImages={setImages} />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-surface-800">
            <button type="button" onClick={() => setModal({ open: false })} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={actionLoading} className="btn-primary">
              {actionLoading ? 'Saving...' : 'Save Shop'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={confirm.open}
        onClose={() => setConfirm({ open: false })}
        onConfirm={handleDelete}
        loading={actionLoading}
        title="Delete Shop?"
        message={`This will permanently delete "${confirm.title}".`}
        confirmLabel="Delete Shop"
      />
      <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
    </div>
  );
}
