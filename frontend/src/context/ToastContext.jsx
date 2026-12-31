import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info', duration = 4000) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => {
          const isError = toast.type === 'error';
          const isSuccess = toast.type === 'success';
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-lg border px-4 py-3 shadow-dossier backdrop-blur-md transition-all ${
                isError
                  ? 'border-[#E63946]/60 bg-[#1B1215]/95 text-[#F5F5F5]'
                  : isSuccess
                  ? 'border-emerald-500/50 bg-[#111D19]/95 text-[#F5F5F5]'
                  : 'border-[#303B48] bg-[#1B2430]/95 text-[#F5F5F5]'
              }`}
            >
              {isError ? (
                <AlertTriangle className="h-4 w-4 text-[#E63946] shrink-0 mt-0.5" />
              ) : isSuccess ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Info className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
              )}
              <p className="text-sm leading-snug flex-1">{toast.message}</p>
              <button
                onClick={() => dismiss(toast.id)}
                className="text-[#A0AAB5] hover:text-white transition-colors"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
