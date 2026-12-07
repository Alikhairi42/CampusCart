import React from 'react';

export default function Badge({
  variant = 'primary',
  size = 'md',
  pill = false,
  icon,
  className = '',
  children,
}) {
  const variantStyles = {
    primary: 'bg-primary-50 text-primary-700',
    primarySolid: 'bg-primary-600 text-white',
    neutral: 'bg-neutral-100 text-neutral-600',
    success: 'bg-success-50 text-success-700',
    danger: 'bg-danger-50 text-danger-700',
  };

  const shape = pill ? 'rounded-full' : 'rounded-md';
  const padding = size === 'sm' ? 'px-2 py-1 text-caption' : 'px-3 py-1 text-caption';
  const color = variantStyles[variant] || variantStyles.primary;

  return (
    <span className={`inline-flex items-center gap-1 font-bold ${shape} ${padding} ${color} ${className}`}>
      {icon}
      {children}
    </span>
  );
}