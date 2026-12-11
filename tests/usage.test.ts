import { describe, expect, it } from 'vitest';
import { allDistributions } from '../src/distributions';
import { usageOf } from '../src/distributions/usage';
import { ui } from '../src/i18n/locales/en/ui';

/** The distributions Excel has a built-in function for. */
const WITH_EXCEL = [
  'bernoulli',
  'binomial',
  'negative-binomial',
  'hypergeometric',
  'poisson',
  'normal',
  'lognormal',
  'exponential',
  'gamma',
  'beta',
  'chi-square',
  'student-t',
  'f',
  'weibull',
];

describe('usage examples', () => {
  it.each(allDistributions.map((d) => [d.id, d] as const))('%s has Python code', (_id, dist) => {
    const usage = usageOf(dist);
    expect(usage).not.toBeNull();
    const code = usage!.python.map((line) => line.code);
    expect(code).toContain('from scipy import stats');
    expect(code.some((line) => line.startsWith('dist = stats.'))).toBe(true);
    expect(code.some((line) => line.includes('rng.') && line.includes('size='))).toBe(true);
    // Every default value made it into the code.
    for (const text of [...code, ...usage!.excel.map((row) => row.formula)]) {
      expect(text).not.toMatch(/undefined|NaN/);
    }
  });

  it('has a comment string for every note', () => {
    for (const dist of allDistributions) {
      const usage = usageOf(dist)!;
      for (const { note } of [...usage.python, ...usage.excel]) {
        if (note) expect(ui, note).toHaveProperty([`usage.note.${note}`]);
      }
    }
  });

  it('gives Excel formulas exactly where Excel has a built-in function', () => {
    const withExcel = allDistributions.filter((d) => usageOf(d)!.excel.length > 0).map((d) => d.id);
    expect(withExcel.sort()).toEqual([...WITH_EXCEL].sort());
    for (const dist of allDistributions) {
      for (const { formula } of usageOf(dist)!.excel) expect(formula).toMatch(/^=[A-Z.]+\(.*\)$/);
    }
  });

  it('sums the trinomial example counts to n', () => {
    const trinomial = allDistributions.find((d) => d.id === 'trinomial')!;
    const line = usageOf(trinomial)!.python.find((l) => l.code.startsWith('dist.pmf('))!;
    const counts = line.code.match(/\d+/g)!.map(Number);
    expect(counts.reduce((sum, k) => sum + k, 0)).toBe(12);
  });
});
