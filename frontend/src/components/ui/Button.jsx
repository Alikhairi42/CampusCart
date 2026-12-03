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
    secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700',
    outline: 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 shadow-sm',
    danger: 'bg-red-50 hover:bg-red-100 text-red-600 font-semibold',
    ghost: 'hover:bg-gray-100 text-gray-600',
    link: 'hover:underline text-indigo-600 p-0',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-2.5',
    icon: 'p-2 aspect-square',
  };

  const v = variants[variant] || variants.primary;
  const s = variant === 'link' ? '' : sizes[size] || sizes.md;
  const w = fullWidth ? 'w-full' : '';

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center font-medium rounded-xl cursor-pointer select-none transition disabled:opacity-50 disabled:cursor-not-allowed ${v} ${s} ${w} ${className}`}
      {...props}
    >
      {isLoading ? <Loader2 size={16} className="animate-spin" /> : icon}
      {children}
    </button>
  );
});

export default Button;