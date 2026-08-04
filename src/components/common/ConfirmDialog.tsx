import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  isDanger?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = React.memo(({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  isDanger = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B1B12]/60 gpu-layer animate-fast-fade">
      <div className="w-full max-w-md bg-[#FFFDF9] rounded-2xl shadow-brand-lg border border-[#E8D7C3] p-6 space-y-4 gpu-layer">
        <div className="flex items-center gap-3 text-[#2B1B12]">
          <div
            className={`p-2.5 rounded-full ${
              isDanger ? 'bg-[#8B1E1E]/15 text-[#8B1E1E]' : 'bg-[#D97706]/15 text-[#B45309]'
            }`}
          >
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-serif font-bold text-[#8B1E1E]">{title}</h3>
        </div>

        <p className="text-sm text-[#2B1B12]/80 leading-relaxed">{message}</p>

        <div className="flex justify-end gap-3 pt-2 border-t border-[#E8D7C3]">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#2B1B12] bg-[#F7EDDC] hover:bg-[#E8D7C3] rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-4 py-2 text-sm font-bold text-white rounded-xl transition-colors shadow-xs ${
              isDanger ? 'bg-[#8B1E1E] hover:bg-[#5C1212]' : 'bg-[#D97706] hover:bg-[#B45309]'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
});

ConfirmDialog.displayName = 'ConfirmDialog';

