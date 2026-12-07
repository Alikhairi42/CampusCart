import React from 'react';
import { useTranslation } from 'react-i18next';
import LegalPageLayout, { legalStyles } from '../../components/layout/LegalPageLayout';

const { h2, h3, ul } = legalStyles;

export default function PrivacyPolicy() {
  const { t } = useTranslation();

  return (
    <LegalPageLayout
      title={t('legal.privacy.title')}
      lastUpdated={t('legal.privacy.date')}
    >
      <p>{t('legal.privacy.intro1')}</p>
      <p>{t('legal.privacy.intro2')}</p>

      <h2 className={h2}>{t('legal.privacy.s1Title')}</h2>
      <p>{t('legal.privacy.s1Text')}</p>

      <h2 className={h2}>{t('legal.privacy.s2Title')}</h2>

      <h3 className={h3}>{t('legal.privacy.s2_1Title')}</h3>
      <p>{t('legal.privacy.s2_1Intro')}</p>
      <ul className={ul}>
        <li>{t('legal.privacy.s2_1Item1')}</li>
        <li>{t('legal.privacy.s2_1Item2')}</li>
        <li>{t('legal.privacy.s2_1Item3')}</li>
        <li>{t('legal.privacy.s2_1Item4')}</li>
        <li>{t('legal.privacy.s2_1Item5')}</li>
      </ul>

      <h3 className={h3}>{t('legal.privacy.s2_2Title')}</h3>
      <p>{t('legal.privacy.s2_2Intro')}</p>
      <ul className={ul}>
        <li>{t('legal.privacy.s2_2Item1')}</li>
        <li>{t('legal.privacy.s2_2Item2')}</li>
        <li>{t('legal.privacy.s2_2Item3')}</li>
      </ul>
      <p>{t('legal.privacy.s2_2Public')}</p>

      <h3 className={h3}>{t('legal.privacy.s2_3Title')}</h3>
      <ul className={ul}>
        <li>{t('legal.privacy.s2_3Item1')}</li>
        <li>{t('legal.privacy.s2_3Item2')}</li>
      </ul>

      <h3 className={h3}>{t('legal.privacy.s2_4Title')}</h3>
      <ul className={ul}>
        <li>{t('legal.privacy.s2_4Item1')}</li>
        <li>{t('legal.privacy.s2_4Item2')}</li>
      </ul>

      <h3 className={h3}>{t('legal.privacy.s2_5Title')}</h3>
      <p>{t('legal.privacy.s2_5Text')}</p>

      <h2 className={h2}>{t('legal.privacy.s3Title')}</h2>
      <ul className={ul}>
        <li>{t('legal.privacy.s3Item1')}</li>
        <li>{t('legal.privacy.s3Item2')}</li>
        <li>{t('legal.privacy.s3Item3')}</li>
        <li>{t('legal.privacy.s3Item4')}</li>
        <li>{t('legal.privacy.s3Item5')}</li>
      </ul>

      <h2 className={h2}>{t('legal.privacy.s4Title')}</h2>
      <ul className={ul}>
        <li>{t('legal.privacy.s4Item1')}</li>
        <li>{t('legal.privacy.s4Item2')}</li>
        <li>{t('legal.privacy.s4Item3')}</li>
      </ul>

      <h2 className={h2}>{t('legal.privacy.s5Title')}</h2>
      <ul className={ul}>
        <li>{t('legal.privacy.s5Item1')}</li>
        <li>{t('legal.privacy.s5Item2')}</li>
        <li>{t('legal.privacy.s5Item3')}</li>
        <li>{t('legal.privacy.s5Item4')}</li>
        <li>{t('legal.privacy.s5Item5')}</li>
      </ul>

      <h2 className={h2}>{t('legal.privacy.s6Title')}</h2>
      <ul className={ul}>
        <li>{t('legal.privacy.s6Item1')}</li>
        <li>{t('legal.privacy.s6Item2')}</li>
        <li>{t('legal.privacy.s6Item3')}</li>
      </ul>

      <h2 className={h2}>{t('legal.privacy.s7Title')}</h2>
      <p>{t('legal.privacy.s7Intro')}</p>

      <h3 className={h3}>{t('legal.privacy.s7AccessTitle')}</h3>
      <p>{t('legal.privacy.s7AccessText')}</p>

      <h3 className={h3}>{t('legal.privacy.s7RectTitle')}</h3>
      <p>{t('legal.privacy.s7RectText')}</p>

      <h3 className={h3}>{t('legal.privacy.s7EraseTitle')}</h3>
      <p>{t('legal.privacy.s7EraseIntro')}</p>
      <ul className={ul}>
        <li>{t('legal.privacy.s7EraseItem1')}</li>
        <li>{t('legal.privacy.s7EraseItem2')}</li>
        <li>{t('legal.privacy.s7EraseItem3')}</li>
        <li>{t('legal.privacy.s7EraseItem4')}</li>
      </ul>
      <p>{t('legal.privacy.s7EraseOutro')}</p>

      <h3 className={h3}>{t('legal.privacy.s7ConsentTitle')}</h3>
      <p>{t('legal.privacy.s7ConsentText')}</p>

      <h2 className={h2}>{t('legal.privacy.s8Title')}</h2>
      <ul className={ul}>
        <li>{t('legal.privacy.s8Item1')}</li>
        <li>{t('legal.privacy.s8Item2')}</li>
        <li>{t('legal.privacy.s8Item3')}</li>
        <li>{t('legal.privacy.s8Item4')}</li>
        <li>{t('legal.privacy.s8Item5')}</li>
        <li>{t('legal.privacy.s8Item6')}</li>
      </ul>
      <p>{t('legal.privacy.s8Outro')}</p>

      <h2 className={h2}>{t('legal.privacy.s9Title')}</h2>
      <p>{t('legal.privacy.s9Text')}</p>

      <h2 className={h2}>{t('legal.privacy.s10Title')}</h2>
      <p>{t('legal.privacy.s10Text')}</p>

      <h2 className={h2}>{t('legal.privacy.s11Title')}</h2>
      <p>{t('legal.privacy.s11Text')}</p>
    </LegalPageLayout>
  );
}
