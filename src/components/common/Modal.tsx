import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl';
  id?: string;
}

const maxWidthClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '4xl': 'max-w-4xl',
};

export const Modal: React.FC<ModalProps> = React.memo(({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = 'lg',
  id,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown, { passive: true } as AddEventListenerOptions);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      id={id || 'modal-backdrop'}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B1B12]/60 gpu-layer animate-fast-fade"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidthClasses[maxWidth]} bg-[#FFFDF9] rounded-2xl shadow-brand-lg border border-[#E8D7C3] flex flex-col max-h-[90vh] overflow-hidden gpu-layer`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8D7C3] bg-[#F7EDDC]/50 shrink-0">
          <h3 className="text-lg font-serif font-bold text-[#8B1E1E]">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#2B1B12]/60 hover:text-[#8B1E1E] hover:bg-[#8B1E1E]/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 smooth-scroll text-[#2B1B12]">{children}</div>
      </div>
    </div>
  );
});

Modal.displayName = 'Modal';

