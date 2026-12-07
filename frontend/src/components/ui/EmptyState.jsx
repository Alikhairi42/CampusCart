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

  const displayTitle = title || t('common.emptyTitle');
  const displayDescription = description || message || t('common.emptyDesc');

  const cardStyle = card
    ? 'bg-white rounded-2xl border border-neutral-200 shadow-sm p-8 sm:p-12 my-4'
    : 'py-8 px-4';

  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${cardStyle} ${className}`}
      {...props}
    >
      <h3 className="text-base sm:text-lg font-bold text-neutral-800">
        {displayTitle}
      </h3>

      <p className="text-caption sm:text-body text-neutral-500 max-w-sm mt-2">
        {displayDescription}
      </p>
    </div>
  );
}