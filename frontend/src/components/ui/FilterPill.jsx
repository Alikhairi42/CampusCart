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
      className={`inline-flex items-center gap-2 px-4 py-2 text-xs rounded-xl cursor-pointer whitespace-nowrap ${
        isSelected
          ? 'bg-indigo-600 text-white font-bold'
          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
      } ${className}`}
    >
      {Icon && <Icon size={15} />}

      {label || children}

      {count !== undefined && count !== null && (
        <span className="text-xs px-2 rounded-full bg-black/10">
          {count}
        </span>
      )}
    </button>
  );
}