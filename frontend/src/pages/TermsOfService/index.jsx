import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LegalPageLayout, { legalStyles } from '../../components/layout/LegalPageLayout';

const { h2, ul } = legalStyles;

export default function TermsOfService() {
  const { t } = useTranslation();

  return (
    <LegalPageLayout
      title={t('legal.terms.title')}
      lastUpdated={t('legal.terms.date')}
    >
      <p>{t('legal.terms.intro')}</p>

      <h2 className={h2}>{t('legal.terms.s1Title')}</h2>
      <p>
        {t('legal.terms.s1Before')}{' '}
        <Link to="/privacypolicy" className="underline">
          {t('legal.terms.s1Link')}
        </Link>
        {t('legal.terms.s1After')}
      </p>

      <h2 className={h2}>{t('legal.terms.s2Title')}</h2>
      <p>{t('legal.terms.s2Text')}</p>

      <h2 className={h2}>{t('legal.terms.s3Title')}</h2>
      <ul className={ul}>
        <li>{t('legal.terms.s3Item1')}</li>
        <li>{t('legal.terms.s3Item2')}</li>
        <li>{t('legal.terms.s3Item3')}</li>
        <li>{t('legal.terms.s3Item4')}</li>
        <li>{t('legal.terms.s3Item5')}</li>
      </ul>

      <h2 className={h2}>{t('legal.terms.s4Title')}</h2>
      <p>{t('legal.terms.s4Intro')}</p>
      <ul className={ul}>
        <li>{t('legal.terms.s4Item1')}</li>
        <li>{t('legal.terms.s4Item2')}</li>
        <li>{t('legal.terms.s4Item3')}</li>
      </ul>
      <p>{t('legal.terms.s4Outro')}</p>

      <h2 className={h2}>{t('legal.terms.s5Title')}</h2>
      <p>{t('legal.terms.s5Intro')}</p>
      <ul className={ul}>
        <li>{t('legal.terms.s5Item1')}</li>
        <li>{t('legal.terms.s5Item2')}</li>
        <li>{t('legal.terms.s5Item3')}</li>
        <li>{t('legal.terms.s5Item4')}</li>
        <li>{t('legal.terms.s5Item5')}</li>
        <li>{t('legal.terms.s5Item6')}</li>
      </ul>

      <h2 className={h2}>{t('legal.terms.s6Title')}</h2>
      <p>{t('legal.terms.s6Text')}</p>

      <h2 className={h2}>{t('legal.terms.s7Title')}</h2>
      <p>{t('legal.terms.s7Text')}</p>

      <h2 className={h2}>{t('legal.terms.s8Title')}</h2>
      <p>{t('legal.terms.s8Text')}</p>

      <h2 className={h2}>{t('legal.terms.s9Title')}</h2>
      <p>{t('legal.terms.s9Text')}</p>

      <h2 className={h2}>{t('legal.terms.s10Title')}</h2>
      <p>{t('legal.terms.s10Text')}</p>

      <h2 className={h2}>{t('legal.terms.s11Title')}</h2>
      <p>{t('legal.terms.s11Text')}</p>
    </LegalPageLayout>
  );
}
