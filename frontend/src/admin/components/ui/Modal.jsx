import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Modal — accessible dialog with backdrop click to close.
 *
 * Props:
 *   isOpen: boolean
 *   onClose: fn
 *   title: string
 *   size: 'sm' | 'md' | 'lg' | 'xl'
 *   children: ReactNode
 */
export default function Modal({ isOpen, onClose, title, size = 'md', children }) {
  const overlayRef = useRef(null);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Prevent body scroll when open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  const sizeMap = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-2xl',
  };

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
    >
      <div className={`${sizeMap[size] || sizeMap.md} w-full max-h-[90vh] flex flex-col bg-surface-900 border border-surface-700 rounded-2xl shadow-card-lg animate-slide-in`}>
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-surface-800">
          <h2 className="text-base font-semibold text-surface-100">{title}</h2>
          <button onClick={onClose} className="btn-ghost p-1.5 rounded-lg" aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="px-5 py-4 overflow-y-auto custom-scrollbar">{children}</div>
      </div>
    </div>
  );
}
