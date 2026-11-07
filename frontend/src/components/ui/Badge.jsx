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
    primary: 'bg-indigo-50 text-indigo-700',
    primarySolid: 'bg-indigo-600 text-white font-bold',
    neutral: 'bg-gray-100 text-gray-600',
    success: 'bg-green-50 text-green-700',
    danger: 'bg-red-50 text-red-700',
  };

  const shape = pill ? 'rounded-full' : 'rounded-md';
  const padding = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';
  const color = variantStyles[variant] || variantStyles.primary;

  return (
    <span className={`inline-flex items-center gap-1 font-medium ${shape} ${padding} ${color} ${className}`}>
      {icon}
      {children}
    </span>
  );
}
