import { useTranslation } from 'react-i18next';
import { Card } from '../ui';

export const legalStyles = {
  h2: 'text-title font-bold text-neutral-900 mt-6 mb-3',
  h3: 'text-lg font-semibold text-neutral-800 mt-4 mb-2',
  ul: 'list-disc ps-6 space-y-2',
};

export default function LegalPageLayout({ title, lastUpdated, children }) {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-neutral-50 py-10 px-4">
      <Card padding="lg" className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-neutral-900 mb-2">{title}</h1>
        <p className="text-body text-neutral-500 mb-6">
          {t('legal.lastUpdated')}: {lastUpdated}
        </p>
        <div className="text-neutral-700 leading-relaxed space-y-4">
          {children}
        </div>
      </Card>
    </div>
  );
}
