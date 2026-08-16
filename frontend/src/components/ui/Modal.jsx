import { useEffect } from 'react';

/**
 * Modal component (renders as a bottom sheet on mobile, centered modal on desktop)
 */
export default function Modal({ isOpen, onClose, title, description, children }) {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/50 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
      <div 
        className="absolute inset-0" 
        onClick={onClose} 
        aria-label="Close modal overlay"
      />
      <div 
        className="relative bg-paper w-full max-w-lg rounded-t-xl sm:rounded-xl max-h-[88vh] overflow-y-auto p-5 pb-[calc(20px+env(safe-area-inset-bottom))] shadow-xl animate-in slide-in-from-bottom sm:zoom-in-95 duration-300"
        role="dialog"
        aria-modal="true"
      >
        <h3 className="font-serif text-xl font-bold text-ink mb-1">{title}</h3>
        {description && <p className="text-ink-soft text-sm mb-4">{description}</p>}
        {children}
      </div>
    </div>
  );
}
