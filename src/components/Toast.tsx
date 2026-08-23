import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { ToastMessage } from '../types';

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div id="toast-container" className="fixed bottom-5 right-5 z-50 flex flex-col space-y-2 pointer-events-none">
      {toasts.map((toast) => {
        let bg = 'bg-slate-900 text-white border-slate-700';
        let Icon = CheckCircle2;
        let iconColor = 'text-emerald-400';

        if (toast.tipo === 'success') {
          bg = 'bg-slate-900 text-white border-emerald-500/40 shadow-emerald-950/20';
          Icon = CheckCircle2;
          iconColor = 'text-emerald-400';
        } else if (toast.tipo === 'error') {
          bg = 'bg-red-950 text-red-50 border-red-500/40 shadow-red-950/20';
          Icon = AlertCircle;
          iconColor = 'text-red-400';
        } else if (toast.tipo === 'info') {
          bg = 'bg-slate-900 text-white border-blue-500/40 shadow-blue-950/20';
          Icon = Info;
          iconColor = 'text-blue-400';
        }

        return (
          <div
            key={toast.id}
            id={`toast-${toast.id}`}
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-lg shadow-xl border text-sm max-w-md transition-all animate-in slide-in-from-bottom-2 ${bg}`}
          >
            <div className="flex items-center gap-2.5">
              <Icon className={`w-5 h-5 flex-shrink-0 ${iconColor}`} />
              <div>
                <p className="font-medium">{toast.titulo}</p>
                {toast.descripcion && (
                  <p className="text-xs text-slate-300 mt-0.5">{toast.descripcion}</p>
                )}
              </div>
            </div>
            <button
              id={`btn-close-toast-${toast.id}`}
              onClick={() => onDismiss(toast.id)}
              className="text-slate-400 hover:text-white p-1 rounded transition-colors"
              aria-label="Cerrar notificación"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
