import React from 'react';

export default function AuthCardLayout({
  title,
  subtitle,
  footer,
  cardClassName = '',
  className = '',
  children,
}) {
  return (
    <div className={`min-h-screen bg-neutral-50 flex flex-col ${className}`}>
      <div className="flex-1 flex items-center justify-center p-4 my-6">
        <div className={`w-full max-w-md bg-white rounded-2xl shadow-md border border-neutral-200 p-6 sm:p-8 ${cardClassName}`}>
          {(title || subtitle) && (
            <div className="text-center mb-6">
              {title && <h1 className="text-2xl font-bold text-neutral-900 mb-2">{title}</h1>}
              {subtitle && <p className="text-body text-neutral-500">{subtitle}</p>}
            </div>
          )}

          {children}

          {footer && (
            <div className="mt-6 text-center border-t border-neutral-200 pt-4">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}