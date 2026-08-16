import { createContext, useContext, useState, useCallback, useRef } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toastStr, setToastStr] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const timeoutRef = useRef(null);

  const toast = useCallback((msg) => {
    setToastStr(msg);
    setIsVisible(true);
    
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    timeoutRef.current = setTimeout(() => {
      setIsVisible(false);
    }, 2200);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div id="toast" className={isVisible ? 'show' : ''} role="status" aria-live="polite">
        {toastStr}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
