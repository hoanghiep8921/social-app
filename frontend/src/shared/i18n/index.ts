import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import vi from './vi';
import en from './en';

const LANGUAGE_KEY = '@guardian_language';

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  resources: {
    vi: { translation: vi },
    en: { translation: en },
  },
  lng: 'vi', // default
  fallbackLng: 'vi',
  interpolation: {
    escapeValue: false,
  },
});

// Load saved language
AsyncStorage.getItem(LANGUAGE_KEY).then((lang) => {
  if (lang && (lang === 'vi' || lang === 'en')) {
    i18n.changeLanguage(lang);
  }
});

export async function changeLanguage(lang: 'vi' | 'en') {
  await AsyncStorage.setItem(LANGUAGE_KEY, lang);
  await i18n.changeLanguage(lang);
}

export default i18n;
