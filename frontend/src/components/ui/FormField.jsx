import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import FormError from './FormError';

export default function FormField({
  label,
  type = 'text',
  required,
  error,
  helperText,
  showPasswordToggle,
  className = '',
  size = 'md',
  ...props
}) {
  const [showPass, setShowPass] = useState(false);

  return (
    <div className="w-full flex flex-col mb-4">
      {/* Label */}
      {label && (
        <label htmlFor={props.id} className="text-xs font-bold text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1 rtl:ml-0 rtl:mr-1">*</span>}
        </label>
      )}

      {/* Input */}
      <div className="relative flex items-center">
        <input
          type={showPasswordToggle && showPass ? 'text' : type}
          required={required}
          className={`w-full bg-white border border-gray-200 rounded-xl ${
            size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2.5 text-sm'
          } outline-none focus:border-indigo-600 ${
            showPasswordToggle ? 'pr-10 rtl:pr-4 rtl:pl-10' : ''
          } ${error ? 'border-red-400 bg-red-50/50 text-red-900 focus:border-red-500' : ''} ${className}`}
          {...props}
        />

        {showPasswordToggle && (
          <button
            type="button"
            onClick={() => setShowPass(!showPass)}
            className="absolute right-3 rtl:right-auto rtl:left-3 text-gray-400 hover:text-gray-600 cursor-pointer"
          >
            {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>

      {/* Error or Helper */}
      {error && <FormError message={error} className="mt-1" />}
      {helperText && !error && (
        <p className="text-xs text-gray-400 mt-1">{helperText}</p>
      )}
    </div>
  );
}
