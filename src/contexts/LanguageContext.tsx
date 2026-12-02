import { useState, useCallback, useEffect, type ReactNode } from 'react';
import type { Language } from '../i18n';
import { translations } from '../i18n';
import { buildJsonLd, SEO_META, SITE_URL } from '../seo/content';
import { LanguageContext } from './language-context';

const STORAGE_KEY = 'formaldoc-language';

/**
 * Update URL to reflect current language
 */
function updateUrlPath(lang: Language): void {
  const { search, hash } = window.location;
  window.history.replaceState({}, '', `${SEO_META[lang].canonicalPath}${search}${hash}`);
}

/**
 * Save language preference to localStorage
 */
function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    console.warn('Failed to save language preference to localStorage');
  }
}

function syncDocumentHead(language: Language, version: string): void {
  const meta = SEO_META[language];
  const canonicalUrl = `${SITE_URL}${meta.canonicalPath}`;
  const ogImageUrl = `${SITE_URL}${meta.ogImage}`;

  document.documentElement.lang = meta.htmlLang;
  document.title = meta.title;

  const updates: Array<[string, string, string]> = [
    ['link[rel="canonical"]', 'href', canonicalUrl],
    ['meta[name="description"]', 'content', meta.description],
    ['meta[name="keywords"]', 'content', meta.keywords],
    ['meta[property="og:url"]', 'content', canonicalUrl],
    ['meta[property="og:locale"]', 'content', meta.ogLocale],
    ['meta[property="og:locale:alternate"]', 'content', meta.ogLocaleAlternate],
    ['meta[property="og:title"]', 'content', meta.ogTitle],
    ['meta[property="og:description"]', 'content', meta.ogDescription],
    ['meta[property="og:image"]', 'content', ogImageUrl],
    ['meta[property="og:image:alt"]', 'content', meta.ogImageAlt],
    ['meta[name="twitter:title"]', 'content', meta.ogTitle],
    ['meta[name="twitter:description"]', 'content', meta.ogDescription],
    ['meta[name="twitter:image"]', 'content', ogImageUrl],
    ['meta[name="twitter:image:alt"]', 'content', meta.ogImageAlt],
  ];

  for (const [selector, attr, value] of updates) {
    document.querySelector(selector)?.setAttribute(attr, value);
  }

  const ldScript = document.querySelector('script[type="application/ld+json"]');
  if (ldScript) {
    ldScript.textContent = JSON.stringify(buildJsonLd(language, version));
  }
}

interface LanguageProviderProps {
  children: ReactNode;
  initialLanguage: Language;
  onLanguageChange?: (lang: Language) => void;
}

export function LanguageProvider({
  children,
  initialLanguage,
  onLanguageChange,
}: LanguageProviderProps) {
  const [language, setLanguageState] = useState<Language>(initialLanguage);

  // Save to localStorage whenever language changes
  useEffect(() => {
    saveLanguage(language);
  }, [language]);

  // Sync document head metadata and structured data when language changes
  useEffect(() => {
    syncDocumentHead(language, __APP_VERSION__);
  }, [language]);

  // Notify parent when language changes
  useEffect(() => {
    onLanguageChange?.(language);
  }, [language, onLanguageChange]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    updateUrlPath(lang);
  }, []);

  const t = translations[language];

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}
