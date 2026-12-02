/**
 * Formulas are written once, in LaTeX, and shared by every language. The few
 * words they contain sit inside \text{…}; a locale translates them by listing
 * each English phrase in its `texPhrases` dictionary.
 */

const TEXT_COMMAND = /\\text\{([^{}]*)\}/g;

/** The (trimmed) phrases that appear inside \text{…} in a LaTeX string. */
export function texPhrasesIn(tex: string): string[] {
  return Array.from(tex.matchAll(TEXT_COMMAND), (match) => match[1].trim()).filter(
    (phrase) => phrase.length > 0,
  );
}

/** Replace each \text{phrase} with its translation; unknown phrases are left as they are. */
export function localizeTex(tex: string, phrases: Record<string, string> | undefined): string {
  if (!phrases || !tex.includes('\\text{')) return tex;
  return tex.replace(TEXT_COMMAND, (whole, inner: string) => {
    const translated = phrases[inner.trim()];
    if (translated === undefined) return whole;
    // Keep the spacing the formula relied on around the phrase.
    const lead = inner.slice(0, inner.length - inner.trimStart().length);
    const trail = inner.slice(inner.trimEnd().length);
    return `\\text{${lead}${translated}${trail}}`;
  });
}
