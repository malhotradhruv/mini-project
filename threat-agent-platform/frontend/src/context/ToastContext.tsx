import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
}

interface ToastContextType {
  toast: {
    success: (message: string, title?: string) => void;
    error: (message: string, title?: string) => void;
    warning: (message: string, title?: string) => void;
    info: (message: string, title?: string) => void;
  };
  showToast: (type: ToastType, title: string, message?: string, duration?: number) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback((type: ToastType, message: string, title?: string, duration = 3500) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: ToastItem = { id, type, title, message, duration };

    setToasts((prev) => [...prev, newToast]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = {
    success: (msg: string, title?: string) => addToast('success', msg, title),
    error: (msg: string, title?: string) => addToast('error', msg, title),
    warning: (msg: string, title?: string) => addToast('warning', msg, title),
    info: (msg: string, title?: string) => addToast('info', msg, title),
  };

  const showToast = useCallback((type: ToastType, title: string, message?: string, duration = 3500) => {
    addToast(type, message || '', title, duration);
  }, [addToast]);

  return (
    <ToastContext.Provider value={{ toast, showToast }}>
      {children}
      {/* Toast Render Stack */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((t) => {
          const config = {
            success: {
              border: 'border-emerald-200',
              icon: CheckCircle2,
              iconColor: 'text-emerald-600',
            },
            error: {
              border: 'border-red-200',
              icon: AlertCircle,
              iconColor: 'text-red-600',
            },
            warning: {
              border: 'border-amber-200',
              icon: AlertTriangle,
              iconColor: 'text-amber-600',
            },
            info: {
              border: 'border-blue-200',
              icon: Info,
              iconColor: 'text-blue-600',
            },
          }[t.type];

          const IconComponent = config.icon;

          return (
            <div
              key={t.id}
              className="pointer-events-auto p-4 rounded-well bg-paper-2 border border-rule flex items-start gap-3 transition-opacity font-sans text-xs"
            >
              <div className="p-0.5 rounded flex-shrink-0 mt-0.5">
                <IconComponent className={`w-4 h-4 ${config.iconColor}`} />
              </div>
              <div className="flex-1 min-w-0">
                {t.title && (
                  <h4 className="font-medium text-ink mb-0.5">
                    {t.title}
                  </h4>
                )}
                {t.message && (
                  <p className="text-ink-muted leading-relaxed break-words">{t.message}</p>
                )}
              </div>
              <button
                onClick={() => removeToast(t.id)}
                aria-label="Dismiss notification"
                className="text-ink-muted hover:text-ink p-1 rounded transition-colors flex-shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export default ToastProvider;
