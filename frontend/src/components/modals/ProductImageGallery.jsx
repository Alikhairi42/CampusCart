import React, { useState, useEffect } from 'react';
import { ImageOff } from 'lucide-react';
import { getIconStyle } from '../ui';




export default function ProductImageGallery({ images = [], title = '', resetKey }) {
  const [activeImg, setActiveImg] = useState(0);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setActiveImg(0);
    setImgError(false);
  }, [resetKey]);

  return (
    <div className="flex flex-col gap-3">
      <div className="w-full aspect-square sm:aspect-[4/3] rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200 flex items-center justify-center">
        {images.length > 0 && !imgError ? (
          <img
            src={images[activeImg]}
            alt={title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <ImageOff className={`${getIconStyle('2xl')} text-neutral-300`} />
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2">
          {images.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setImgError(false);
                setActiveImg(idx);
              }}
              className={`w-14 h-14 rounded-xl overflow-hidden border-2 shrink-0 ${
                idx === activeImg ? 'border-primary-600' : 'border-transparent'
              }`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
