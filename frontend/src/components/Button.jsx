import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  const variants = {
    primary:
      'bg-[#E63946] hover:bg-[#cf2f3c] text-white border border-[#E63946] shadow-crimson disabled:bg-[#E63946]/50',
    secondary:
      'bg-[#1B2430] hover:bg-[#253142] text-[#F5F5F5] border border-[#303B48]',
    gold:
      'bg-[#D4AF37] hover:bg-[#c19d2b] text-[#0B0F14] font-semibold border border-[#D4AF37]',
    ghost:
      'bg-transparent hover:bg-[#1B2430] text-[#A0AAB5] hover:text-[#F5F5F5] border border-transparent',
    danger:
      'bg-[#30161a] hover:bg-[#491e25] text-[#E63946] border border-[#E63946]/50',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-md',
    md: 'px-5 py-2.5 text-sm rounded-lg',
    lg: 'px-6 py-3.5 text-base rounded-lg',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#E63946]/50 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
