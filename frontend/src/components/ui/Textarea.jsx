import React from 'react';

export default function Textarea({
  label,
  rows = 3,
  error,
  className = '',
  ...props
}) {
  return (
    <div className="w-full flex flex-col mb-4">
      {label && (
        <label className="block text-xs font-bold text-gray-700 mb-1">
          {label}
        </label>
      )}

      <textarea
        rows={rows}
        className={`w-full bg-white border rounded-xl p-3 text-sm outline-none resize-none ${
          error ? 'border-red-400 bg-red-50/30' : 'border-gray-200 focus:border-indigo-600'
        } ${className}`}
        {...props}
      />

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
