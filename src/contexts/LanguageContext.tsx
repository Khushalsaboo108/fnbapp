import React, {createContext, useContext, useEffect, useState} from 'react';
import {NativeModules, Platform, DeviceEventEmitter} from 'react-native';
import i18n from 'i18next';

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export const LanguageProvider = ({children}: {children: React.ReactNode}) => {
  const [language, setLanguage] = useState<string>('hi');

  const fetchAppLang = async () => {
    const locale = Platform.select({
      ios:
        NativeModules?.SettingsManager?.settings?.AppleLocale ||
        NativeModules.SettingsManager?.settings?.AppleLanguages[0],
      android: NativeModules?.I18nManager?.localeIdentifier,
    });

    const newLang = locale?.includes('hi') ? 'hi' : 'en';
    setLanguage(newLang);
    i18n.changeLanguage(newLang);
  };

  useEffect(() => {
    fetchAppLang();

    const languageChangeListener = () => {
      fetchAppLang();
    };

    const subscription = DeviceEventEmitter.addListener(
      'LANGUAGE_CHANGED',
      languageChangeListener,
    );

    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <LanguageContext.Provider value={{language, setLanguage}}>
      {children}
    </LanguageContext.Provider>
  );
};
