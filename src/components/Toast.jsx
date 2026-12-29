import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Toast() {
  const { toast, dismissToast } = useStore();

  if (!toast) return null;

  const Icon =
    toast.type === 'error'
      ? AlertCircle
      : toast.type === 'info'
        ? Info
        : CheckCircle2;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#111111] text-[#F8F7F3] border border-[#C6A15B]/50 shadow-2xl rounded-xl px-4 py-3 flex items-center gap-3"
    >
      <Icon
        className={`w-5 h-5 shrink-0 ${
          toast.type === 'error' ? 'text-red-400' : 'text-[#C6A15B]'
        }`}
      />
      <p className="text-sm font-medium flex-1">{toast.message}</p>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="text-white/60 hover:text-white transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
