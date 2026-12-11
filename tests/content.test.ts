import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { allDistributions } from '../src/distributions';
import { relationshipKey, relationships } from '../src/distributions/relationships';
import { en } from '../src/i18n/locales/en';
import { ui as englishUi } from '../src/i18n/locales/en/ui';
import { zh } from '../src/i18n/locales/zh';
import { localizeTex, texPhrasesIn } from '../src/i18n/tex';
import type { LocaleBundle } from '../src/i18n/types';
import { texNumber } from '../src/math/numeric';
import calculatorSource from '../src/components/ProbabilityCalculator.tsx?raw';
import cltSource from '../src/pages/CltPage.tsx?raw';

/** Add new locales here so they are checked for completeness too. */
const bundles: Record<string, LocaleBundle> = { en, zh };
const translations = Object.entries(bundles).filter(([name]) => name !== 'en');

/** Components that assemble LaTeX themselves, and so may contain \text{…} phrases. */
const TEX_BUILDING_COMPONENTS = [calculatorSource, cltSource];

/** Every LaTeX string defined in code: formulas, parameter symbols and relationship labels. */
const codeTex: { where: string; tex: string }[] = [
  ...allDistributions.flatMap((dist) => [
    ...Object.entries(dist.formulas).map(([key, tex]) => ({ where: `${dist.id}.${key}`, tex })),
    ...dist.params.map((def) => ({ where: `${dist.id}.${def.key}`, tex: def.symbol })),
  ]),
  ...relationships.map((r) => ({ where: relationshipKey(r), tex: r.label })),
];

function expectValidTex(tex: string, where: string): void {
  expect(
    () => katex.renderToString(tex, { throwOnError: true, strict: 'error' }),
    `${where}: ${tex}`,
  ).not.toThrow();
}

/** Checks the inline mathematics in a piece of prose. */
function expectValidProse(text: string, where: string): void {
  const parts = text.split('$');
  expect(parts.length % 2, `${where}: unbalanced $ in "${text}"`).toBe(1);
  parts.forEach((part, index) => {
    if (index % 2 === 1) expectValidTex(part, where);
  });
}

describe('formulas', () => {
  it('are valid LaTeX', () => {
    for (const { where, tex } of codeTex) expectValidTex(tex, where);
  });
});

describe('texNumber', () => {
  it('writes ordinary numbers as they are', () => {
    expect(texNumber(0)).toBe('0');
    expect(texNumber(0.6827)).toBe('0.6827');
    expect(texNumber(-1.5)).toBe('-1.5');
  });

  it('writes very small and very large numbers as a power of ten', () => {
    expect(texNumber(2.867e-7)).toBe(String.raw`2.867 \times 10^{-7}`);
    expect(texNumber(-3e-5)).toBe(String.raw`-3 \times 10^{-5}`);
    expect(texNumber(1.5e6)).toBe(String.raw`1.5 \times 10^{6}`);
    for (const value of [2.867e-7, -3e-5, 1.5e6, 1e-10]) {
      expectValidTex(`P(X \\le 1) = ${texNumber(value)}`, String(value));
    }
  });
});

describe('localizeTex', () => {
  const phrases = { otherwise: '其他', '(rate)': '（速率）' };

  it('translates the phrases inside \\text{…} and keeps their spacing', () => {
    expect(localizeTex(String.raw`0 & \text{otherwise}`, phrases)).toBe(String.raw`0 & \text{其他}`);
    expect(localizeTex(String.raw`\lambda > 0 \ \text{ (rate) }`, phrases)).toBe(
      String.raw`\lambda > 0 \ \text{ （速率） }`,
    );
  });

  it('leaves unknown phrases and plain formulas unchanged', () => {
    expect(localizeTex(String.raw`\text{unknown} + x`, phrases)).toBe(String.raw`\text{unknown} + x`);
    expect(localizeTex(String.raw`\dfrac{a}{b}`, phrases)).toBe(String.raw`\dfrac{a}{b}`);
    expect(localizeTex(String.raw`\text{otherwise}`, undefined)).toBe(String.raw`\text{otherwise}`);
  });

  it('finds the phrases in a formula', () => {
    expect(texPhrasesIn(String.raw`\text{any } x \in [a, b] \text{ or } y`)).toEqual(['any', 'or']);
  });
});

describe.each(Object.entries(bundles))('locale %s', (_name, bundle) => {
  it('has every interface string', () => {
    for (const key of Object.keys(englishUi)) {
      expect(bundle.ui[key as keyof typeof englishUi], key).toBeTruthy();
    }
  });

  it('keeps the placeholders of every interface string', () => {
    for (const [key, english] of Object.entries(englishUi)) {
      const expected = (english.match(/\{\w+\}/g) ?? []).sort();
      const actual = (bundle.ui[key as keyof typeof englishUi].match(/\{\w+\}/g) ?? []).sort();
      expect(actual, key).toEqual(expected);
    }
  });

  it('has valid inline mathematics in interface strings', () => {
    for (const [key, text] of Object.entries(bundle.ui)) {
      if (text.includes('$')) expectValidProse(text, key);
    }
  });

  it.each(allDistributions.map((d) => [d.id, d] as const))('describes %s', (id, dist) => {
    const text = bundle.distributions[id];
    const english = en.distributions[id];
    expect(text, id).toBeDefined();
    expect(text.name.length).toBeGreaterThan(0);
    expect(text.intro).toHaveLength(english.intro.length);
    expect(text.examples).toHaveLength(english.examples.length);
    expect(text.properties).toHaveLength(english.properties.length);
    for (const def of dist.params) expect(text.params[def.key], `${id}.${def.key}`).toBeTruthy();
    const prose = [text.summary, ...text.intro, ...text.examples, ...text.properties];
    prose.push(...Object.values(text.params));
    for (const piece of prose) expectValidProse(piece, id);
  });

  it('explains every relationship', () => {
    const keys = relationships.map(relationshipKey);
    for (const key of keys) {
      expect(bundle.relationships[key], key).toBeTruthy();
      expectValidProse(bundle.relationships[key], key);
    }
    expect(Object.keys(bundle.relationships).sort()).toEqual([...keys].sort());
  });
});

describe.each(translations)('translation %s', (_name, bundle) => {
  it('translates every phrase used inside a formula', () => {
    const phrases = new Set(codeTex.flatMap(({ tex }) => texPhrasesIn(tex)));
    for (const source of TEX_BUILDING_COMPONENTS) {
      for (const phrase of texPhrasesIn(source)) phrases.add(phrase);
    }
    expect(phrases.size).toBeGreaterThan(0);
    for (const phrase of phrases) {
      expect(bundle.texPhrases?.[phrase], `texPhrases is missing "${phrase}"`).toBeTruthy();
    }
  });

  it('has no unused formula phrases', () => {
    const used = new Set(codeTex.flatMap(({ tex }) => texPhrasesIn(tex)));
    for (const source of TEX_BUILDING_COMPONENTS) {
      for (const phrase of texPhrasesIn(source)) used.add(phrase);
    }
    for (const phrase of Object.keys(bundle.texPhrases ?? {})) {
      expect(used.has(phrase), `texPhrases entry "${phrase}" is not used by any formula`).toBe(true);
    }
  });

  it('still renders every formula after translation', () => {
    for (const { where, tex } of codeTex) {
      expectValidTex(localizeTex(tex, bundle.texPhrases), where);
    }
  });

  it('does not leave distribution names untranslated', () => {
    for (const dist of allDistributions) {
      expect(bundle.distributions[dist.id].name, dist.id).not.toBe(en.distributions[dist.id].name);
    }
  });
});
