import { useEffect } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

const TOAST_CONFIG = {
  success: { icon: CheckCircle, class: 'border-emerald-800 bg-emerald-950/90 text-emerald-300' },
  error:   { icon: XCircle,     class: 'border-red-800 bg-red-950/90 text-red-300' },
  warning: { icon: AlertTriangle, class: 'border-amber-800 bg-amber-950/90 text-amber-300' },
  info:    { icon: Info,         class: 'border-brand-800 bg-brand-950/90 text-brand-300' },
};

function Toast({ toast, onRemove }) {
  const config = TOAST_CONFIG[toast.type] || TOAST_CONFIG.info;
  const Icon = config.icon;

  return (
    <div
      className={`flex items-start gap-3 px-4 py-3 rounded-xl border shadow-card-lg
                  backdrop-blur-md text-sm max-w-sm w-full animate-fade-in ${config.class}`}
    >
      <Icon size={16} className="shrink-0 mt-0.5" />
      <p className="flex-1 leading-relaxed">{toast.message}</p>
      <button
        onClick={() => onRemove(toast.id)}
        className="opacity-60 hover:opacity-100 transition-opacity mt-0.5 shrink-0"
        aria-label="Dismiss"
      >
        <X size={14} />
      </button>
    </div>
  );
}

/**
 * ToastContainer — fixed-position container for all toasts.
 * Place once in the root layout.
 */
export function ToastContainer({ toasts, onRemove }) {
  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2 items-end pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto">
          <Toast toast={t} onRemove={onRemove} />
        </div>
      ))}
    </div>
  );
}

export default Toast;
