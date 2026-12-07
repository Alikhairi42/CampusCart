import React, { forwardRef } from 'react';

const Checkbox = forwardRef(function Checkbox(
  {
    label,
    checked = false,
    onChange,
    required = false,
    disabled = false,
    className = '',
    children,
    ...props
  },
  ref
) {
  return (
    <label className={`flex items-start gap-2 cursor-pointer text-caption text-neutral-700 select-none ${className}`}>
      <input
        ref={ref}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        required={required}
        disabled={disabled}
        className="mt-0.5 w-4 h-4 rounded border-neutral-300 text-primary-600 accent-primary-600 cursor-pointer disabled:cursor-not-allowed"
        {...props}
      />
      {label || children}
    </label>
  );
});

export default Checkbox;
