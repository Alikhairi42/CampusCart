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
        <label className="text-caption font-bold text-neutral-700 mb-1">
          {label}
        </label>
      )}

      <textarea
        rows={rows}
        className={`w-full bg-white border rounded-xl p-3 text-body outline-none resize-none ${
          error ? 'border-danger-400 bg-danger-50' : 'border-neutral-200 focus:border-primary-600'
        } ${className}`}
        {...props}
      />

      {error && <p className="mt-1 text-caption text-danger-500">{error}</p>}
    </div>
  );
}