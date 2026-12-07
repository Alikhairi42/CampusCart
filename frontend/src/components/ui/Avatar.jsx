import React, { useState, useEffect } from 'react';
import { Camera, User } from 'lucide-react';
import { isDefaultAvatar } from '../../utils/avatar';
import { getIconStyle } from './Icon';

export default function Avatar({
  src,
  alt = 'Avatar',
  size = 'md',
  isOnline,
  editable = false,
  onEdit,
  className = '',
}) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const sizeClasses = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-24 h-24',
    '2xl': 'w-28 h-28',
  };

  const showCustomImage = Boolean(src && !isDefaultAvatar(src) && !hasError);

  return (
    <div className={`relative inline-block shrink-0 rounded-full ${className}`}>
      <div
        className={`relative rounded-full overflow-hidden bg-neutral-100 flex items-center justify-center border border-neutral-200 text-neutral-400 ${
          sizeClasses[size] || 'w-10 h-10'
        }`}
      >
        {showCustomImage ? (
          <img
            src={src}
            alt={alt}
            onError={() => setHasError(true)}
            className="w-full h-full object-cover rounded-full"
          />
        ) : (
          <User
            className={getIconStyle(size, 'muted')}
            strokeWidth={2}
          />
        )}

        {editable && (
          <div
            onClick={onEdit}
            className="absolute inset-0 opacity-0 hover:opacity-100 flex items-center justify-center cursor-pointer rounded-full bg-black/50"
          >
            <Camera
              className={getIconStyle(size === 'xl' || size === '2xl' ? 'lg' : 'sm', 'white')}
            />
          </div>
        )}
      </div>

      {typeof isOnline === 'boolean' && (
        <span
          className={`absolute bottom-0 right-0 rtl:right-auto rtl:left-0 w-3 h-3 rounded-full border-2 border-white ${
            isOnline ? 'bg-success-500' : 'bg-neutral-400'
          }`}
        />
      )}
    </div>
  );
}