import React, { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { getIconStyle } from './Icon';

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
    primary: 'bg-primary-600 hover:bg-primary-700 text-white shadow-sm',
    orange: 'bg-warning-500 hover:bg-warning-600 text-white shadow-sm',
    secondary: 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700',
    outline: 'bg-white hover:bg-neutral-50 text-neutral-700 border border-neutral-300 shadow-sm',
    danger: 'bg-danger-50 hover:bg-danger-100 text-danger-600',
    ghost: 'hover:bg-neutral-100 text-neutral-600',
    link: 'hover:underline text-primary-600 p-0',
  };

  const sizes = {
    sm: 'px-3 py-1 text-caption gap-1',
    md: 'px-4 py-2 text-body gap-2',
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
      {isLoading ? <Loader2 className={`${getIconStyle('sm')} animate-spin`} /> : icon}
      {children}
    </button>
  );
});

export default Button;