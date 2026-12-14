import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { translations } from './translations';

export const LANGS = [
  { id: 'uz', label: "O'zbekcha", short: 'UZ' },
  { id: 'ru', label: 'Русский', short: 'RU' },
  { id: 'en', label: 'English', short: 'EN' },
];

const LanguageContext = createContext(null);

// picks the right text from an object like { uz: '...', ru: '...', en: '...' }
export const localize = (value, lang) => {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value[lang] ?? value.en;
  return value;
};

function getSavedLang() {
  try {
    const saved = localStorage.getItem('ombor-hisob-lang');
    if (LANGS.some((l) => l.id === saved)) return saved;
  } catch (e) {
    // localStorage can be blocked, just use the default
  }
  return 'uz';
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(getSavedLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('ombor-hisob-lang', lang);
    } catch (e) {
      // ignore
    }
  }, [lang]);

  const t = useCallback((key, vars) => {
    const entry = translations[key];
    let text = entry ? entry[lang] ?? entry.en : key;
    if (vars) {
      text = text.replace(/\{(\w+)\}/g, (_, name) => {
        const v = localize(vars[name], lang);
        return v === undefined || v === null ? '' : String(v);
      });
    }
    return text;
  }, [lang]);

  const L = useCallback((value) => localize(value, lang), [lang]);

  return <LanguageContext.Provider value={{ lang, setLang, t, L }}>{children}</LanguageContext.Provider>;
}

export const useLang = () => useContext(LanguageContext);

// renders "**bold**" parts of a translated string
export function Rich({ text, boldClass = 'text-white' }) {
  return text.split('**').map((part, i) => (i % 2 ? <b key={i} className={boldClass}>{part}</b> : <span key={i}>{part}</span>));
}
