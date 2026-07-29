import React, { useState } from 'react';
import { AlertTriangle, X, Loader2 } from 'lucide-react';

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message = 'This action cannot be easily undone. Please confirm.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'warning', // 'warning' | 'danger' | 'info'
  requireReason = false,
  reasonPlaceholder = 'Please enter a reason...',
  isLoading = false
}) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleConfirm = async () => {
    if (requireReason && !reason.trim()) {
      setError('Reason is required for this action.');
      return;
    }
    setError('');
    await onConfirm(reason);
    setReason('');
  };

  const colors = {
    warning: {
      bg: 'bg-amber-50',
      iconBg: 'bg-amber-100 text-amber-600',
      btn: 'bg-amber-600 hover:bg-amber-700 text-white'
    },
    danger: {
      bg: 'bg-rose-50',
      iconBg: 'bg-rose-100 text-rose-600',
      btn: 'bg-rose-600 hover:bg-rose-700 text-white'
    },
    info: {
      bg: 'bg-purple-50',
      iconBg: 'bg-purple-100 text-purple-600',
      btn: 'bg-purple-600 hover:bg-purple-700 text-white'
    }
  };

  const scheme = colors[type] || colors.warning;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-md w-full overflow-hidden p-6 relative">
        <button
          onClick={onClose}
          disabled={isLoading}
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-all"
        >
          <X size={18} />
        </button>

        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-2xl ${scheme.iconBg} shrink-0`}>
            <AlertTriangle size={24} />
          </div>

          <div className="space-y-2 flex-1">
            <h3 className="text-lg font-bold text-slate-900 leading-snug">{title}</h3>
            <p className="text-xs font-medium text-slate-600 leading-relaxed">{message}</p>

            {requireReason && (
              <div className="mt-4 space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">Reason / Remarks *</label>
                <textarea
                  value={reason}
                  onChange={(e) => {
                    setReason(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={reasonPlaceholder}
                  rows={3}
                  className="w-full p-3 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                />
                {error && <p className="text-[11px] font-semibold text-rose-600">{error}</p>}
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all"
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={isLoading}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2 ${scheme.btn} disabled:opacity-50`}
          >
            {isLoading && <Loader2 size={14} className="animate-spin" />}
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
