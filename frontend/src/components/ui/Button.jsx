import React, { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

const Button = forwardRef(function Button(
  {
    children,
    variant = 'primary',
    size = 'md',
    icon,
    fullWidth = false,
    disabled = false,
    isLoading = false,
    type = 'button',
    className = '',
    ...props
  },
  ref
) {
  const variants = {
    primary: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm',
    orange: 'bg-orange-500 hover:bg-orange-600 text-white shadow-sm',
    secondary: 'bg-slate-100 hover:bg-slate-200 text-slate-700',
    outline: 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-sm',
    danger: 'bg-red-50 hover:bg-red-100 text-red-600',
    ghost: 'hover:bg-slate-100 text-slate-600',
    link: 'hover:underline text-indigo-600 p-0',
  };

  const sizes = {
    sm: 'px-3 py-1 text-xs gap-1',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-3',
    icon: 'p-2',
  };

  const v = variants[variant] || variants.primary;
  const s = variant === 'link' ? '' : sizes[size] || sizes.md;
  const w = fullWidth ? 'w-full' : '';

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center font-bold rounded-xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${v} ${s} ${w} ${className}`}
      {...props}
    >
      {isLoading ? <Loader2 size={16} className="animate-spin" /> : icon}
      {children}
    </button>
  );
});

export default Button;