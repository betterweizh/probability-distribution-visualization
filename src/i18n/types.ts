import type { ui } from './locales/en/ui';

/** Every interface string key; English is the reference locale. */
export type UiKey = keyof typeof ui;

/**
 * The prose for one distribution. Text may contain inline LaTeX between
 * dollar signs, e.g. "the mean is $\\mu$".
 */
export interface DistributionContent {
  name: string;
  /** One line for cards and the page header. */
  summary: string;
  /** Introduction paragraphs. */
  intro: string[];
  /** A short description of each parameter, keyed by parameter key. */
  params: Record<string, string>;
  /** Where the distribution appears in practice. */
  examples: string[];
  /** Key mathematical properties. */
  properties: string[];
}

export interface LocaleBundle {
  /** The language's own name, shown in the language switcher. */
  languageName: string;
  ui: Record<UiKey, string>;
  distributions: Record<string, DistributionContent>;
  /** One sentence per relationship, keyed by "from>to". */
  relationships: Record<string, string>;
  /**
   * Translations of the English phrases that appear inside \text{…} in formulas,
   * keyed by the English phrase. Not needed for English itself.
   */
  texPhrases?: Record<string, string>;
}
