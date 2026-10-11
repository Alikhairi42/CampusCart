import React, { useState, useEffect } from 'react';
// Removed unused lucide-react imports

function useCounter(end, duration = 2000) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime = null;
    let animationFrame;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      // easeOutExpo for a smooth slowdown at the end
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      
      setCount(Math.floor(easeProgress * end));
      
      if (progress < 1) {
        animationFrame = window.requestAnimationFrame(step);
      }
    };
    
    animationFrame = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animationFrame);
  }, [end, duration]);

  return count;
}

export default function StatsBar() {
  const sellers = useCounter(500);
  const products = useCounter(12);
  const categories = useCounter(1200);
  const messages = useCounter(24);

  const stats = [
    { name: 'Sellers', value: `${sellers}k+` },
    { name: 'Products', value: `${products}M+` },
    { name: 'Categories', value: `${categories.toLocaleString()}+` },
    { name: 'Messages', value: `${messages}/7` },
  ];

  return (
    <div className="w-full mt-12 cursor-pointer">
      {/* The Full Width Bar */}
      <div className="w-full min-h-20 sm:h-48 bg-blue-900/40 backdrop-blur-md border-y border-white/10 flex items-center justify-center px-6 sm:px-40 shadow-lg py-6 sm:py-0">
        <div className="flex flex-row flex-wrap items-center justify-center w-full gap-6 sm:gap-24 z-10">
          {stats.map((stat, index) => (
            <React.Fragment key={stat.name}>
              {/* The Text */}
              <div className="flex flex-col items-center text-white hover:scale-105 transition-transform duration-300">
                <span className="text-2xl sm:text-5xl font-light tracking-wider drop-shadow-sm leading-none">{stat.value}</span>
                <span className="text-xs sm:text-base font-semibold uppercase tracking-widest opacity-90 leading-none mt-1 sm:mt-2">{stat.name}</span>
              </div>
              
              {/* The Dotted Separator (vertical) */}
              {index < stats.length - 1 && (
                <div className="hidden sm:block h-24 border-r-[4px] border-dotted border-white/30"></div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
