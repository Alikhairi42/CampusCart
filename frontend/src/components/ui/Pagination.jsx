import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function Pagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  className = '',
}) {
  const { t } = useTranslation();

  const isFirstPage = currentPage <= 1;
  const isLastPage = currentPage >= totalPages;

  // Build list of page numbers with ellipsis
  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 4) {
        pages.push(1, 2, 3, 4, 5, '...', totalPages);
      } else if (currentPage >= totalPages - 3) {
        pages.push(1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  const handlePageClick = (page) => {
    if (page === '...' || page === currentPage) return;
    onPageChange?.(page);
  };

  const handleNextClick = () => {
    if (isLastPage) return; // If on last page (or <= 16 products total), do nothing
    onPageChange?.(currentPage + 1);
  };

  const handlePrevClick = () => {
    if (isFirstPage) return;
    onPageChange?.(currentPage - 1);
  };

  return (
    <nav
      aria-label="Pagination"
      className={`flex items-center justify-center gap-1.5 pt-8 pb-4 select-none ${className}`}
    >
      {/* Previous Button (disabled if on first page) */}
      <button
        type="button"
        disabled={isFirstPage}
        onClick={handlePrevClick}
        className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-35 disabled:cursor-not-allowed transition shadow-2xs cursor-pointer"
        aria-label={t('common.prev', 'Previous')}
      >
        <ChevronLeft size={16} className="rtl:rotate-180 shrink-0" />
        <span className="hidden sm:inline">{t('common.prev', 'Previous')}</span>
      </button>

      {/* Page Numbers */}
      <div className="flex items-center gap-1">
        {getPageNumbers().map((page, idx) => {
          if (page === '...') {
            return (
              <span
                key={`ellipsis-${idx}`}
                className="w-8 h-8 flex items-center justify-center text-xs font-bold text-slate-400 select-none"
              >
                ...
              </span>
            );
          }

          const isActive = page === currentPage;
          return (
            <button
              key={page}
              type="button"
              onClick={() => handlePageClick(page)}
              className={`w-9 h-9 rounded-xl text-xs font-black transition-all flex items-center justify-center cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-xs scale-105'
                  : 'text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 hover:text-indigo-600 hover:border-indigo-200'
              }`}
            >
              {page}
            </button>
          );
        })}
      </div>

      {/* Next Button (always visible, disabled if on last page) */}
      <button
        type="button"
        disabled={isLastPage}
        onClick={handleNextClick}
        className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-35 disabled:cursor-not-allowed transition shadow-2xs cursor-pointer"
        aria-label={t('common.next', 'Next')}
      >
        <span className="hidden sm:inline">{t('common.next', 'Next')}</span>
        <ChevronRight size={16} className="rtl:rotate-180 shrink-0" />
      </button>
    </nav>
  );
}
