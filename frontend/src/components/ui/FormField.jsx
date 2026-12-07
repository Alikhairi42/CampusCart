import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import FormError from './FormError';
import { getIconStyle } from './Icon';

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
        <label htmlFor={props.id} className="text-caption font-bold text-neutral-700 mb-1">
          {label}
          {required && <span className="text-danger-500 ml-1 rtl:ml-0 rtl:mr-1">*</span>}
        </label>
      )}

      {/* Input */}
      <div className="relative flex items-center">
        <input
          type={showPasswordToggle && showPass ? 'text' : type}
          required={required}
          className={`w-full bg-white border border-neutral-200 rounded-xl ${
            size === 'sm' ? 'px-3 py-1 text-caption' : 'px-4 py-2 text-body'
          } outline-none focus:border-primary-600 ${
            showPasswordToggle ? 'pr-10 rtl:pr-4 rtl:pl-10' : ''
          } ${error ? 'border-danger-400 bg-danger-50 text-danger-900 focus:border-danger-500' : ''} ${className}`}
          {...props}
        />

        {showPasswordToggle && (
          <button
            type="button"
            onClick={() => setShowPass(!showPass)}
            className="absolute right-3 rtl:right-auto rtl:left-3 text-neutral-400 hover:text-neutral-600 cursor-pointer"
          >
            {showPass ? (
              <EyeOff className={getIconStyle('sm')} />
            ) : (
              <Eye className={getIconStyle('sm')} />
            )}
          </button>
        )}
      </div>

      {/* Error or Helper */}
      {error && <FormError message={error} className="mt-1" />}
      {helperText && !error && (
        <p className="text-caption text-neutral-400 mt-1">{helperText}</p>
      )}
    </div>
  );
}