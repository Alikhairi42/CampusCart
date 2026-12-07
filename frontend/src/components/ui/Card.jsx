import React from 'react';

export default function Card({
  padding = 'md',
  rounded = '3xl',
  className = '',
  children,
  ...props
}) {
  const paddingMap = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  const p = paddingMap[padding] || 'p-6';
  const r = rounded === '2xl' ? 'rounded-2xl' : 'rounded-3xl';

  return (
    <div className={`bg-white border border-neutral-200 shadow-sm ${r} ${p} ${className}`} {...props}>
      {children}
    </div>
  );
}
