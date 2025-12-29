import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import en from './translations/en';
import hi from './translations/hi';
export const resources = {
  en,
  hi,
};

i18n.use(initReactI18next).init({
  resources: resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
  defaultNS: 'common',
  compatibilityJSON: 'v3',
});

export default i18n;
