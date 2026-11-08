import React from 'react';

export default function FilterPill({
  label,
  children,
  isSelected = false,
  icon: Icon,
  count,
  onClick,
  className = '',
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs rounded-xl cursor-pointer select-none whitespace-nowrap transition ${
        isSelected
          ? 'bg-indigo-600 text-white font-bold'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      } ${className}`}
    >
      {Icon && <Icon size={15} />}

      {label || children}

      {count !== undefined && count !== null && (
        <span className="text-xs px-1.5 py-0.5 rounded-full bg-black/10">
          {count}
        </span>
      )}
    </button>
  );
}
