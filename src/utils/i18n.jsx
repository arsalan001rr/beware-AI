import { useState, useEffect } from 'react';
import {
  DICTIONARY,
  LANG_STORAGE_KEY,
  LanguageContext,
  isRtlLanguage,
} from './i18nData.js';

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved && DICTIONARY[saved] ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  const isRtl = isRtlLanguage(lang);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
      document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    }
  }, [lang, isRtl]);

  const setLang = (next) => {
    const safe = DICTIONARY[next] ? next : 'en';
    setLangState(safe);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, safe);
    } catch {
      // Ignore storage error
    }
  };

  const t = (key) => DICTIONARY[lang]?.[key] || DICTIONARY.en[key] || key;

  return (
    <LanguageContext.Provider value={{ lang, isRtl, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}
