import React, { useState } from 'react';
import { Camera } from 'lucide-react';
import { isDefaultAvatar, DEFAULT_AVATAR_URL } from '../../utils/avatar';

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

  const sizeClasses = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-24 h-24',
    '2xl': 'w-28 h-28',
  };

  const imageSrc = !isDefaultAvatar(src) && !hasError ? src : DEFAULT_AVATAR_URL;

  return (
    <div className={`relative inline-block shrink-0 rounded-full ${className}`}>
      <div
        className={`relative rounded-full overflow-hidden bg-gray-100 flex items-center justify-center border border-gray-200 ${
          sizeClasses[size] || 'w-10 h-10'
        }`}
      >
        <img
          src={imageSrc}
          alt={alt}
          onError={() => setHasError(true)}
          className="w-full h-full object-cover rounded-full"
        />

        {editable && (
          <div
            onClick={onEdit}
            className="absolute inset-0 opacity-0 hover:opacity-100 flex items-center justify-center cursor-pointer rounded-full"
          >
            <Camera
              size={size === 'xl' || size === '2xl' ? 28 : 18}
              className="text-white drop-shadow-md"
            />
          </div>
        )}
      </div>

      {typeof isOnline === 'boolean' && (
        <span
          className={`absolute bottom-0.5 right-0.5 rtl:right-auto rtl:left-0.5 w-3 h-3 rounded-full border-2 border-white ${
            isOnline ? 'bg-green-500' : 'bg-gray-400'
          }`}
        />
      )}
    </div>
  );
}
