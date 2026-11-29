import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
}) {
  const isFirstPage = currentPage <= 1;
  const isLastPage = currentPage >= totalPages;

  const handleNextClick = () => {
    if (!isLastPage) onPageChange?.(currentPage + 1);
  };

  const handlePrevClick = () => {
    if (!isFirstPage) onPageChange?.(currentPage - 1);
  };

  return (
    <div className="flex items-center justify-center gap-2 pt-8 pb-4 select-none">
      <button
        type="button"
        disabled={isFirstPage}
        onClick={handlePrevClick}
        className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-35 disabled:cursor-not-allowed transition shadow-2xs cursor-pointer"
      >
        <ChevronLeft size={18} className="rtl:rotate-180" />
      </button>

      <span className="w-9 h-9 rounded-xl text-xs font-black flex items-center justify-center bg-indigo-600 text-white shadow-xs">
        {currentPage}
      </span>

      <button
        type="button"
        disabled={isLastPage}
        onClick={handleNextClick}
        className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-35 disabled:cursor-not-allowed transition shadow-2xs cursor-pointer"
      >
        <ChevronRight size={18} className="rtl:rotate-180" />
      </button>
    </div>
  );
}