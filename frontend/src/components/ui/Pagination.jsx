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

  const pagesCount = Math.max(1, Number(totalPages) || 1);
  const activePage = Math.max(1, Math.min(Number(currentPage) || 1, pagesCount));

  const isFirstPage = activePage <= 1;
  const isLastPage = activePage >= pagesCount;

  // Build list of page numbers with ellipsis (e.g. 1, 2, 3, 4 ... or 1 ... 4, 5, 6 ... 10)
  const getPageNumbers = () => {
    const pages = [];
    if (pagesCount <= 7) {
      for (let i = 1; i <= pagesCount; i++) pages.push(i);
    } else {
      if (activePage <= 4) {
        pages.push(1, 2, 3, 4, 5, '...', pagesCount);
      } else if (activePage >= pagesCount - 3) {
        pages.push(1, '...', pagesCount - 4, pagesCount - 3, pagesCount - 2, pagesCount - 1, pagesCount);
      } else {
        pages.push(1, '...', activePage - 1, activePage, activePage + 1, '...', pagesCount);
      }
    }
    return pages;
  };

  const handlePageClick = (page) => {
    if (page === '...' || page === activePage) return;
    onPageChange?.(page);
  };

  const handleNextClick = () => {
    if (isLastPage) return;
    onPageChange?.(activePage + 1);
  };

  const handlePrevClick = () => {
    if (isFirstPage) return;
    onPageChange?.(activePage - 1);
  };

  return (
    <nav
      aria-label="Pagination"
      className={`flex items-center justify-center gap-1.5 pt-8 pb-4 select-none ${className}`}
    >
      {/* Previous Button (Preview) */}
      <button
        type="button"
        disabled={isFirstPage}
        onClick={handlePrevClick}
        className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-35 disabled:cursor-not-allowed transition shadow-2xs cursor-pointer"
        aria-label={t('common.prev')}
      >
        <ChevronLeft size={16} className="rtl:rotate-180 shrink-0" />
        <span className="hidden sm:inline">{t('common.prev')}</span>
      </button>

      {/* Page Numbers: 1 2 3 4 ... */}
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

          const isActive = page === activePage;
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

      {/* Next Button */}
      <button
        type="button"
        disabled={isLastPage}
        onClick={handleNextClick}
        className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-35 disabled:cursor-not-allowed transition shadow-2xs cursor-pointer"
        aria-label={t('common.next')}
      >
        <span className="hidden sm:inline">{t('common.next')}</span>
        <ChevronRight size={16} className="rtl:rotate-180 shrink-0" />
      </button>
    </nav>
  );
}
