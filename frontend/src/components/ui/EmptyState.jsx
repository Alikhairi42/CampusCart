import React from 'react';
import { useTranslation } from 'react-i18next';

export default function EmptyState({
  title,
  description,
  message,
  card = true,
  className = '',
  ...props
}) {
  const { t } = useTranslation();

  const displayTitle = title || t('common.emptyTitle', 'No content available');
  const displayDescription = description || message || t('common.emptyDesc', 'There is nothing to display here right now.');

  const cardStyle = card
    ? 'bg-white rounded-2xl border border-gray-200 shadow-sm p-8 sm:p-12 my-4'
    : 'py-8 px-4';

  return (
    <div
      className={`flex flex-col items-center justify-center text-center font-sans ${cardStyle} ${className}`}
      {...props}
    >
      <h3 className="text-base sm:text-lg font-bold text-gray-800">
        {displayTitle}
      </h3>

      <p className="text-xs sm:text-sm text-gray-500 max-w-sm mt-1.5 leading-relaxed">
        {displayDescription}
      </p>
    </div>
  );
}
