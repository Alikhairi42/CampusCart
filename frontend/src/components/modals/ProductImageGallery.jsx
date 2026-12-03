import React, { useState, useEffect } from 'react';
import { ImageOff } from 'lucide-react';

/**
 * Product image viewer with thumbnail switcher and fallback placeholder.
 */
export default function ProductImageGallery({ images = [], title = '', resetKey }) {
  const [activeImg, setActiveImg] = useState(0);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setActiveImg(0);
    setImgError(false);
  }, [resetKey]);

  return (
    <div className="flex flex-col gap-3">
      <div className="w-full aspect-square sm:aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center">
        {images.length > 0 && !imgError ? (
          <img
            src={images[activeImg]}
            alt={title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <ImageOff size={48} className="text-slate-300" />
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
                idx === activeImg ? 'border-indigo-600' : 'border-transparent'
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
