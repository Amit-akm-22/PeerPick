import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { authService } from '../services/authService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/ui/Toast';
import PageHeader from '../components/shared/PageHeader';
import { Shield, Key } from 'lucide-react';

export default function SettingsPage() {
  const { admin } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm();
  const newPassword = watch('newPassword');

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await authService.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success('Password updated successfully.');
      reset();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to update password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Admin Settings" description="Manage your account and security" />

      {/* Profile Info (Read-only for MVP) */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="text-brand-400" size={20} />
          <h2 className="text-base font-semibold text-surface-100">Account Details</h2>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-medium text-surface-500 mb-1">Name</label>
            <div className="input-base bg-surface-900 border-surface-800 text-surface-400 cursor-not-allowed">
              {admin?.name}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-surface-500 mb-1">Email</label>
            <div className="input-base bg-surface-900 border-surface-800 text-surface-400 cursor-not-allowed">
              {admin?.email}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-surface-500 mb-1">Role</label>
            <div className="input-base bg-surface-900 border-surface-800 text-surface-400 cursor-not-allowed capitalize">
              {admin?.role?.replace('_', ' ')}
            </div>
          </div>
        </div>
      </div>

      {/* Change Password */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <Key className="text-brand-400" size={20} />
          <h2 className="text-base font-semibold text-surface-100">Change Password</h2>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-sm">
          <div>
            <label className="block text-xs font-medium text-surface-400 mb-1">Current Password</label>
            <input
              type="password"
              {...register('currentPassword', { required: 'Current password is required' })}
              className={`input-base ${errors.currentPassword ? 'ring-2 ring-red-500 border-transparent' : ''}`}
            />
            {errors.currentPassword && <p className="text-xs text-red-400 mt-1">{errors.currentPassword.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-surface-400 mb-1">New Password</label>
            <input
              type="password"
              {...register('newPassword', {
                required: 'New password is required',
                minLength: { value: 8, message: 'Must be at least 8 characters' }
              })}
              className={`input-base ${errors.newPassword ? 'ring-2 ring-red-500 border-transparent' : ''}`}
            />
            {errors.newPassword && <p className="text-xs text-red-400 mt-1">{errors.newPassword.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-surface-400 mb-1">Confirm New Password</label>
            <input
              type="password"
              {...register('confirmPassword', {
                required: 'Please confirm your password',
                validate: value => value === newPassword || 'Passwords do not match'
              })}
              className={`input-base ${errors.confirmPassword ? 'ring-2 ring-red-500 border-transparent' : ''}`}
            />
            {errors.confirmPassword && <p className="text-xs text-red-400 mt-1">{errors.confirmPassword.message}</p>}
          </div>

          <div className="pt-2">
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
      <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
    </div>
  );
}
