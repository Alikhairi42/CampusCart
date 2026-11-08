import React from 'react';
import Header from '../layout/Header';

export default function AuthCardLayout({
  title,
  subtitle,
  footer,
  withHeader = true,
  cardClassName = '',
  className = '',
  children,
}) {
  return (
    <div className={`min-h-screen bg-gray-50 flex flex-col font-sans ${className}`}>
      {withHeader && <Header />}

      <div className="flex-grow flex items-center justify-center p-4 my-6">
        <div className={`w-full max-w-md bg-white rounded-2xl shadow-md border border-gray-200 p-6 sm:p-8 ${cardClassName}`}>
          {(title || subtitle) && (
            <div className="text-center mb-6">
              {title && <h1 className="text-2xl font-bold text-gray-900 mb-2">{title}</h1>}
              {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
            </div>
          )}

          {children}

          {footer && (
            <div className="mt-6 text-center border-t border-gray-200 pt-4">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
