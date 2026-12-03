import React from 'react';
import { Card } from '../ui';

export const legalStyles = {
  h2: 'text-2xl font-bold text-slate-900 mt-8 mb-4',
  h3: 'text-xl font-semibold text-slate-800 mt-6 mb-3',
  ul: 'list-disc pl-6 rtl:pl-0 rtl:pr-6 space-y-2',
};

/**
 * Shared LTR page wrapper for legal documents (Privacy Policy and Terms of Service).
 */
export default function LegalPageLayout({ title, lastUpdated, children }) {
  return (
    <div className="font-sans min-h-screen bg-slate-50 pb-20 pt-6">
      <Card padding="lg" className="max-w-4xl mx-auto" dir="ltr">
        <h1 className="text-4xl font-black text-slate-900 mb-4">{title}</h1>
        <p className="text-slate-500 mb-8 italic">Last updated: {lastUpdated}</p>
        <div className="prose prose-slate max-w-none text-slate-700 space-y-6">
          {children}
        </div>
      </Card>
    </div>
  );
}
