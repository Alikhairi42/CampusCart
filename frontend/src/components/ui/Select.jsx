import React from 'react';

export default function Select({
  label,
  options = [],
  value,
  onChange,
  className = '',
  size = 'md',
  ...props
}) {
  return (
    <div className="w-full flex flex-col mb-4">
      {label && (
        <label className="block text-xs font-bold text-gray-700 mb-1">
          {label}
        </label>
      )}

      <select
        value={value}
        onChange={onChange}
        className={`w-full bg-white border border-gray-200 rounded-xl ${
          size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2.5 text-sm'
        } outline-none cursor-pointer focus:border-indigo-600 ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
