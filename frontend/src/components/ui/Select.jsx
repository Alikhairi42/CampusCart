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
        <label className="text-caption font-bold text-neutral-700 mb-1">
          {label}
        </label>
      )}

      <select
        value={value}
        onChange={onChange}
        className={`w-full bg-white border border-neutral-200 rounded-xl ${
          size === 'sm' ? 'px-3 py-1 text-caption' : 'px-4 py-2 text-body'
        } outline-none cursor-pointer focus:border-primary-600 ${className}`}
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