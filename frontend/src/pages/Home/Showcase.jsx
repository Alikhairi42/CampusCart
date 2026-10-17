import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import { showcaseImages as images } from '../../data/homeData';

export default function Showcase() {

  return (
    <div className="w-full py-24 px-6 sm:px-40 bg-white border-t border-slate-100">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <h2 className="text-blue-500 font-semibold tracking-widest uppercase text-sm mb-3">Discover the extraordinary</h2>
            <h3 className="text-4xl font-bold text-slate-900">Trending Collections.</h3>
          </div>
          <Link to="/sellers/physical" className="flex items-center gap-2 text-slate-500 hover:text-blue-500 font-medium transition-colors group">
            Explore All Categories
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 md:grid-rows-[300px_300px] gap-4 sm:gap-6">
          {images.map((img) => (
            <div 
              key={img.id} 
              className={`relative rounded-3xl overflow-hidden group cursor-pointer min-h-[240px] md:min-h-0 ${img.colSpan} ${img.rowSpan}`}
            >
              {/* Image */}
              <img 
                src={img.src} 
                alt={img.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-300"></div>
              
              {/* Content */}
              <div className="absolute bottom-0 left-0 p-8 w-full transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                <h4 className="text-white text-2xl font-bold mb-2">{img.title}</h4>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
