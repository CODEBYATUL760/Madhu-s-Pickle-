import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'purple' | 'amber';
  size?: 'sm' | 'md';
  id?: string;
}

export const Badge: React.FC<BadgeProps> = React.memo(({ children, variant = 'neutral', size = 'sm', id }) => {
  const variantClasses = {
    success: 'bg-[#556B2F]/15 text-[#556B2F] border-[#556B2F]/30',
    warning: 'bg-[#D97706]/15 text-[#B45309] border-[#D97706]/30',
    danger: 'bg-[#8B1E1E]/15 text-[#8B1E1E] border-[#8B1E1E]/30',
    info: 'bg-[#D97706]/20 text-[#8B1E1E] border-[#D97706]/40',
    purple: 'bg-[#8B1E1E]/10 text-[#8B1E1E] border-[#8B1E1E]/20',
    amber: 'bg-[#D97706]/20 text-[#B45309] border-[#D97706]/40',
    neutral: 'bg-[#F7EDDC] text-[#2B1B12] border-[#E8D7C3]',
  };

  const sizeClasses = size === 'sm' ? 'px-2.5 py-0.5 text-xs font-semibold' : 'px-3 py-1 text-xs font-bold font-serif';

  return (
    <span
      id={id}
      className={`inline-flex items-center gap-1 rounded-full border ${variantClasses[variant]} ${sizeClasses}`}
    >
      {children}
    </span>
  );
});

Badge.displayName = 'Badge';

