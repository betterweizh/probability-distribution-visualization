/**
 * Minimal i18n layer.
 *
 * To add a language: copy src/i18n/locales/en to a new folder, translate it,
 * add a `texPhrases` dictionary for the words used inside formulas, and
 * register the bundle in `locales` below. The language switcher in the header
 * appears automatically when more than one locale is registered.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { en } from './locales/en';
import { zh } from './locales/zh';
import { localizeTex } from './tex';
import type { DistributionContent, LocaleBundle, UiKey } from './types';

export const locales: Record<string, LocaleBundle> = { en, zh };
export const DEFAULT_LOCALE = 'en';
const STORAGE_KEY = 'locale';

interface I18n {
  locale: string;
  setLocale: (locale: string) => void;
  /** Interface string, with {placeholders} filled from `vars`. */
  t: (key: UiKey, vars?: Record<string, string | number>) => string;
  /** Prose for a distribution; falls back to English if a translation is missing. */
  content: (id: string) => DistributionContent;
  /** The English name of a distribution, when the active language is not English. */
  altName: (id: string) => string | null;
  /** Explanation of a relationship, keyed by "from>to". */
  relationship: (key: string) => string;
  /** Translate the words inside \text{…} in a LaTeX string. */
  tex: (source: string) => string;
}

const I18nContext = createContext<I18n | null>(null);

function initialLocale(): string {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && locales[stored]) return stored;
  } catch {
    // Storage may be unavailable; fall through to the browser language.
  }
  const browser = typeof navigator === 'undefined' ? '' : navigator.language.slice(0, 2);
  return locales[browser] ? browser : DEFAULT_LOCALE;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState(initialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: string) => {
    if (!locales[next]) return;
    setLocaleState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore: the choice simply will not persist.
    }
  }, []);

  const value = useMemo<I18n>(() => {
    const bundle = locales[locale];
    const fallback = locales[DEFAULT_LOCALE];
    return {
      locale,
      setLocale,
      t: (key, vars) => {
        const template = bundle.ui[key] ?? fallback.ui[key] ?? key;
        if (!vars) return template;
        return template.replace(/\{(\w+)\}/g, (match, name: string) =>
          name in vars ? String(vars[name]) : match,
        );
      },
      content: (id) => bundle.distributions[id] ?? fallback.distributions[id],
      altName: (id) =>
        locale === DEFAULT_LOCALE ? null : (fallback.distributions[id]?.name ?? null),
      relationship: (key) => bundle.relationships[key] ?? fallback.relationships[key] ?? '',
      tex: (source) => localizeTex(source, bundle.texPhrases),
    };
  }, [locale, setLocale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside <I18nProvider>');
  return value;
}
