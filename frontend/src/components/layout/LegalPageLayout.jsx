import { Card } from '../ui';

export const legalStyles = {
  h2: 'text-2xl font-bold text-gray-900 mt-6 mb-3',
  h3: 'text-lg font-semibold text-gray-800 mt-4 mb-2',
  ul: 'list-disc pl-6 space-y-2',
};

export default function LegalPageLayout({ title, lastUpdated, children }) {
  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <Card padding="lg" className="max-w-4xl mx-auto" dir="ltr">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{title}</h1>
        <p className="text-sm text-gray-500 mb-6">Last updated: {lastUpdated}</p>
        <div className="text-gray-700 leading-relaxed space-y-4">
          {children}
        </div>
      </Card>
    </div>
  );
}