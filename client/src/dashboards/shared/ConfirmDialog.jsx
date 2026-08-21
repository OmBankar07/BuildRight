import { AlertTriangle } from 'lucide-react';

// Reusable confirmation dialog — used before destructive actions (delete
// product, reject order, delete user, etc.) so nothing gets removed by accident.
export default function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', danger = true, loading, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-navy-950/60" onClick={onCancel} />
      <div className="relative bg-white rounded-xl2 shadow-card-hover w-full max-w-sm p-6 text-center">
        <div className={`w-12 h-12 rounded-full mx-auto flex items-center justify-center mb-4 ${danger ? 'bg-red-50 text-red-500' : 'bg-accent-50 text-accent-500'}`}>
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="font-display font-semibold text-navy-900 mb-1">{title}</h3>
        <p className="text-sm text-navy-500 mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-navy-600 bg-navy-50 hover:bg-navy-100">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold text-white disabled:opacity-60 ${danger ? 'bg-red-500 hover:bg-red-600' : 'bg-accent-500 hover:bg-accent-600'}`}
          >
            {loading ? 'Please wait...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
