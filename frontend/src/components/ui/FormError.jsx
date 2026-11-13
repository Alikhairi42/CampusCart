import React from 'react';

export default function FormError({
  message,
  children,
  align = 'left',
  className = '',
}) {
  const content = message || children;
  if (!content) return null;

  const textAlign = align === 'center' ? 'text-center' : 'text-left rtl:text-right';

  return (
    <p className={`text-xs font-medium text-red-500 ${textAlign} ${className}`}>
      {content}
    </p>
  );
}
