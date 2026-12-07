import React from 'react';
import { X } from 'lucide-react';
import { getIconStyle } from './Icon';

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  className = '',
  size = 'md',
}) {
  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50"
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full ${size === 'xl' ? 'max-w-3xl' : 'max-w-lg'} bg-white rounded-2xl p-6 shadow-xl ${className}`}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 rtl:right-auto rtl:left-4 text-neutral-400 hover:text-neutral-600 cursor-pointer"
        >
          <X className={getIconStyle('md')} />
        </button>

        {title && (
          <div className="mb-4">
            <h2 className="text-title font-bold text-neutral-900">{title}</h2>
            {subtitle && <p className="text-body text-neutral-500 mt-1">{subtitle}</p>}
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
