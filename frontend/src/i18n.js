import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './translate/en.json';
import fr from './translate/fr.json';
import ar from './translate/ar.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      fr: { translation: fr },
      ar: { translation: ar },
    },
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

// Handle RTL text direction for Arabic (42 i18n module requirement)
const updateHtmlDirection = (lng) => {
  const isRtl = Boolean(lng?.startsWith('ar'));
  document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  document.documentElement.lang = isRtl ? 'ar' : lng;
};

// Update on initial load
updateHtmlDirection(i18n.language || 'en');

// Update on language change
i18n.on('languageChanged', (lng) => {
  updateHtmlDirection(lng);
});

export default i18n;
