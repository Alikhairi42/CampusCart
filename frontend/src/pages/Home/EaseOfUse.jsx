import React from 'react';
import { MousePointerClick, Smartphone, Clock } from 'lucide-react';

export default function EaseOfUse() {
  return (
    <div className="w-full py-24 px-6 sm:px-40 bg-white">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
        
        {/* Left Side: Visual/Mockup */}
        <div className="w-full lg:w-1/2 relative">
          <div className="absolute inset-0 bg-blue-500/10 rounded-full blur-3xl transform -translate-x-10 translate-y-10"></div>
          <div className="relative bg-slate-50 border border-slate-200 rounded-[2.5rem] p-8 shadow-2xl overflow-hidden">
            <div className="flex gap-2 mb-6">
              <div className="w-3 h-3 rounded-full bg-red-400"></div>
              <div className="w-3 h-3 rounded-full bg-amber-400"></div>
              <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
            </div>
            <div className="space-y-4">
              <div className="h-10 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center px-4 w-3/4">
                <div className="w-6 h-6 rounded-full bg-blue-100 mr-3"></div>
                <div className="h-2 w-24 bg-slate-200 rounded-full"></div>
              </div>
              <div className="h-10 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center px-4 w-full">
                <div className="w-6 h-6 rounded-full bg-emerald-100 mr-3"></div>
                <div className="h-2 w-32 bg-slate-200 rounded-full"></div>
              </div>
              <div className="h-10 bg-blue-500 rounded-xl shadow-sm flex items-center justify-center w-1/2 mt-6">
                <div className="h-2 w-16 bg-white/80 rounded-full"></div>
              </div>
            </div>
            
            {/* Fake cursor arrow */}
            <div className="absolute bottom-10 right-10 w-8 h-8 text-slate-800 drop-shadow-lg transform -rotate-12 animate-bounce">
              <svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M4.5.79v22.42l6.56-6.57h9.29L4.5.79z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Right Side: Content */}
        <div className="w-full lg:w-1/2">
          <h2 className="text-emerald-500 font-semibold tracking-widest uppercase text-sm mb-3">Seamless Experience</h2>
          <h3 className="text-4xl font-bold text-slate-900 mb-6">So easy to use, it feels like magic.</h3>
          <p className="text-slate-500 text-lg mb-10">
            We stripped away the clutter. No confusing menus, no steep learning curves. Just a beautiful, intuitive interface that lets you get things done in seconds.
          </p>

          <div className="space-y-8">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center">
                <MousePointerClick size={24} />
              </div>
              <div>
                <h4 className="text-xl font-bold text-slate-900 mb-2">1-Click Actions</h4>
                <p className="text-slate-500">Buy, sell, or manage your inventory with a single tap. We automated the boring stuff.</p>
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-emerald-50 text-emerald-500 rounded-2xl flex items-center justify-center">
                <Smartphone size={24} />
              </div>
              <div>
                <h4 className="text-xl font-bold text-slate-900 mb-2">Perfect on any device</h4>
                <p className="text-slate-500">Manage your business seamlessly from your laptop, tablet, or smartphone.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center">
                <Clock size={24} />
              </div>
              <div>
                <h4 className="text-xl font-bold text-slate-900 mb-2">Zero learning curve</h4>
                <p className="text-slate-500">Sign up and start succeeding instantly. It’s designed to be universally understood.</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
