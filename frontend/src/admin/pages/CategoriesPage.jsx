import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { categoryService } from '../services/categoryService';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/ui/Toast';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Modal from '../components/ui/Modal';
import PageHeader from '../components/shared/PageHeader';
import DataTable from '../components/shared/DataTable';
import StatusBadge from '../components/shared/StatusBadge';
import { formatDate } from '../utils';
import { Plus, Pencil, Trash2 } from 'lucide-react';

export default function CategoriesPage() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [modal, setModal] = useState({ open: false, type: 'create', category: null });
  const [confirm, setConfirm] = useState({ open: false, id: null, title: '' });
  const [actionLoading, setActionLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchCategories = async () => {
    setLoading(true); setError(null);
    try {
      const res = await categoryService.getCategories();
      setCategories(res.data.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load categories.');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchCategories(); }, []);

  const openCreateModal = () => {
    reset({ name: '', description: '', isActive: true });
    setModal({ open: true, type: 'create', category: null });
  };

  const openEditModal = (cat) => {
    reset({ name: cat.name, description: cat.description, isActive: cat.status === 'active' });
    setModal({ open: true, type: 'edit', category: cat });
  };

  const onSubmit = async (data) => {
    setActionLoading(true);
    try {
      const payload = {
        name: data.name,
        description: data.description,
        status: data.isActive ? 'active' : 'inactive'
      };
      
      if (modal.type === 'create') {
        await categoryService.createCategory(payload);
        toast.success('Category created.');
      } else {
        await categoryService.updateCategory(modal.category._id, payload);
        toast.success('Category updated.');
      }
      setModal({ open: false });
      fetchCategories();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Action failed.');
    } finally { setActionLoading(false); }
  };

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await categoryService.deleteCategory(confirm.id);
      toast.success('Category deleted.');
      setConfirm({ open: false });
      fetchCategories();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Action failed.');
    } finally { setActionLoading(false); }
  };

  const columns = [
    { key: 'name', label: 'Name', render: (r) => <span className="font-medium text-surface-200">{r.name}</span> },
    { key: 'slug', label: 'Slug', render: (r) => <span className="text-surface-500 font-mono text-xs">{r.slug}</span> },
    { key: 'description', label: 'Description', render: (r) => <span className="text-surface-400 text-sm max-w-xs truncate block">{r.description || '—'}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'createdAt', label: 'Created', render: (r) => <span className="text-surface-500 text-xs">{formatDate(r.createdAt)}</span> },
    {
      key: 'actions', label: '', render: (r) => (
        <div className="flex items-center gap-1">
          <button onClick={() => openEditModal(r)} className="btn-ghost p-1.5" title="Edit"><Pencil size={15} /></button>
          <button onClick={() => setConfirm({ open: true, id: r._id, title: r.name })} className="btn-ghost p-1.5 hover:text-red-400" title="Delete"><Trash2 size={15} /></button>
        </div>
      )
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Categories"
        description="Marketplace product categories"
        actions={<button onClick={openCreateModal} className="btn-primary gap-2 text-xs"><Plus size={15} /> Add Category</button>}
      />

      <DataTable columns={columns} data={categories} loading={loading} error={error} onRetry={fetchCategories} emptyMessage="No categories found." />

      <Modal isOpen={modal.open} onClose={() => setModal({ open: false })} title={modal.type === 'create' ? 'Add Category' : 'Edit Category'} size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-surface-400 mb-1">Name *</label>
            <input {...register('name', { required: 'Name is required' })} className="input-base" />
            {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-surface-400 mb-1">Description</label>
            <textarea {...register('description')} className="input-base h-20 resize-none" />
          </div>
          <div className="flex items-center gap-2 mt-2">
            <input type="checkbox" id="isActive" {...register('isActive')} className="w-4 h-4 rounded border-surface-700 bg-surface-800 text-brand-600 focus:ring-brand-500 focus:ring-offset-surface-900" />
            <label htmlFor="isActive" className="text-sm text-surface-300">Category is active</label>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-surface-800">
            <button type="button" onClick={() => setModal({ open: false })} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={actionLoading} className="btn-primary">
              {actionLoading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={confirm.open}
        onClose={() => setConfirm({ open: false })}
        onConfirm={handleDelete}
        loading={actionLoading}
        title="Delete Category?"
        message={`Delete "${confirm.title}"? This will fail if there are listings in this category.`}
        confirmLabel="Delete Category"
      />
      <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
    </div>
  );
}
