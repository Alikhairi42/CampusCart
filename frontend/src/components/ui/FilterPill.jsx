import React from 'react';
import { getIconStyle } from './Icon';

export default function FilterPill({
  label,
  children,
  isSelected = false,
  icon: PillIcon,
  count,
  onClick,
  className = '',
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-4 py-2 text-caption rounded-xl cursor-pointer whitespace-nowrap ${
        isSelected
          ? 'bg-primary-600 text-white font-bold'
          : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
      } ${className}`}
    >
      {PillIcon && <PillIcon className={getIconStyle('sm')} />}

      {label || children}

      {count !== undefined && count !== null && (
        <span className="text-caption px-2 rounded-full bg-black/10">
          {count}
        </span>
      )}
    </button>
  );
}