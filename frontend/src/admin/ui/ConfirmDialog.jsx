import { AlertTriangle, Loader2 } from 'lucide-react';
import Modal from './Modal';

/**
 * ConfirmDialog — used before all destructive admin actions.
 *
 * Props:
 *   isOpen, onClose, onConfirm
 *   title, message, confirmLabel, danger (bool), loading (bool)
 */
export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmLabel = 'Confirm',
  danger = true,
  loading = false,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="" size="sm">
      <div className="flex flex-col items-center text-center gap-3">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${danger ? 'bg-red-950/60' : 'bg-amber-950/60'}`}>
          <AlertTriangle size={22} className={danger ? 'text-red-400' : 'text-amber-400'} />
        </div>
        <div>
          <h3 className="text-base font-semibold text-surface-100 mb-1">{title}</h3>
          <p className="text-sm text-surface-400 leading-relaxed">{message}</p>
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <button onClick={onClose} disabled={loading} className="btn-secondary flex-1">
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={loading}
          className={`flex-1 ${danger ? 'btn-danger' : 'btn-primary'}`}
        >
          {loading && <Loader2 size={14} className="animate-spin" />}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
