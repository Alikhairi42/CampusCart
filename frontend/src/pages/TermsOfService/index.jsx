import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card } from '../../components/ui';

export default function TermsOfService() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-neutral-50 py-10 px-4">
      <Card padding="lg" className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-neutral-900 mb-2">
          {t('legal.terms.title')}
        </h1>
        <p className="text-body text-neutral-500 mb-6">
          {t('legal.lastUpdated')}: {t('legal.terms.date')}
        </p>

        <div className="text-neutral-700 leading-relaxed space-y-4">
          <p>{t('legal.terms.intro')}</p>

          <h2 className="text-title font-bold text-neutral-900 mt-6 mb-3">
            {t('legal.terms.s1Title')}
          </h2>
          <p>
            {t('legal.terms.s1Before')}{' '}
            <Link to="/privacypolicy" className="underline">
              {t('legal.terms.s1Link')}
            </Link>
            {t('legal.terms.s1After')}
          </p>

          <h2 className="text-title font-bold text-neutral-900 mt-6 mb-3">
            {t('legal.terms.s2Title')}
          </h2>
          <p>{t('legal.terms.s2Text')}</p>

          <h2 className="text-title font-bold text-neutral-900 mt-6 mb-3">
            {t('legal.terms.s3Title')}
          </h2>
          <ul className="list-disc ps-6 space-y-2">
            <li>{t('legal.terms.s3Item1')}</li>
            <li>{t('legal.terms.s3Item2')}</li>
            <li>{t('legal.terms.s3Item3')}</li>
            <li>{t('legal.terms.s3Item4')}</li>
            <li>{t('legal.terms.s3Item5')}</li>
          </ul>

          <h2 className="text-title font-bold text-neutral-900 mt-6 mb-3">
            {t('legal.terms.s4Title')}
          </h2>
          <p>{t('legal.terms.s4Intro')}</p>
          <ul className="list-disc ps-6 space-y-2">
            <li>{t('legal.terms.s4Item1')}</li>
            <li>{t('legal.terms.s4Item2')}</li>
            <li>{t('legal.terms.s4Item3')}</li>
          </ul>
          <p>{t('legal.terms.s4Outro')}</p>

          <h2 className="text-title font-bold text-neutral-900 mt-6 mb-3">
            {t('legal.terms.s5Title')}
          </h2>
          <p>{t('legal.terms.s5Intro')}</p>
          <ul className="list-disc ps-6 space-y-2">
            <li>{t('legal.terms.s5Item1')}</li>
            <li>{t('legal.terms.s5Item2')}</li>
            <li>{t('legal.terms.s5Item3')}</li>
            <li>{t('legal.terms.s5Item4')}</li>
            <li>{t('legal.terms.s5Item5')}</li>
            <li>{t('legal.terms.s5Item6')}</li>
          </ul>

          <h2 className="text-title font-bold text-neutral-900 mt-6 mb-3">
            {t('legal.terms.s6Title')}
          </h2>
          <p>{t('legal.terms.s6Text')}</p>

          <h2 className="text-title font-bold text-neutral-900 mt-6 mb-3">
            {t('legal.terms.s7Title')}
          </h2>
          <p>{t('legal.terms.s7Text')}</p>

          <h2 className="text-title font-bold text-neutral-900 mt-6 mb-3">
            {t('legal.terms.s8Title')}
          </h2>
          <p>{t('legal.terms.s8Text')}</p>

          <h2 className="text-title font-bold text-neutral-900 mt-6 mb-3">
            {t('legal.terms.s9Title')}
          </h2>
          <p>{t('legal.terms.s9Text')}</p>

          <h2 className="text-title font-bold text-neutral-900 mt-6 mb-3">
            {t('legal.terms.s10Title')}
          </h2>
          <p>{t('legal.terms.s10Text')}</p>

          <h2 className="text-title font-bold text-neutral-900 mt-6 mb-3">
            {t('legal.terms.s11Title')}
          </h2>
          <p>{t('legal.terms.s11Text')}</p>
        </div>
      </Card>
    </div>
  );
}
