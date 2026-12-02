import { describe, expect, it } from 'vitest';
import { niceCeil, quantileByBisection, formatNumber } from '../src/math/numeric';
import { mulberry32, randGamma, randNormal } from '../src/math/random';
import {
  betaI,
  erf,
  erfc,
  gamma,
  gammaP,
  gammaQ,
  lchoose,
  lgamma,
  normalCdf,
  normalQuantile,
} from '../src/math/special';

describe('special functions', () => {
  it('lgamma and gamma match known values', () => {
    expect(lgamma(5)).toBeCloseTo(Math.log(24), 12);
    expect(lgamma(1)).toBeCloseTo(0, 12);
    expect(gamma(0.5)).toBeCloseTo(Math.sqrt(Math.PI), 12);
    expect(gamma(10)).toBeCloseTo(362880, 6);
    expect(lgamma(100)).toBeCloseTo(359.1342053695754, 9);
    expect(lgamma(0.1)).toBeCloseTo(2.252712651734206, 11);
  });

  it('lchoose matches binomial coefficients', () => {
    expect(Math.exp(lchoose(10, 3))).toBeCloseTo(120, 9);
    expect(Math.exp(lchoose(52, 5))).toBeCloseTo(2598960, 3);
    expect(lchoose(5, 6)).toBe(-Infinity);
  });

  it('incomplete gamma matches closed forms', () => {
    for (const x of [0.1, 1, 2.5, 7, 30]) {
      expect(gammaP(1, x)).toBeCloseTo(1 - Math.exp(-x), 13);
      expect(gammaP(2, x)).toBeCloseTo(1 - Math.exp(-x) * (1 + x), 13);
      expect(gammaP(3.7, x) + gammaQ(3.7, x)).toBeCloseTo(1, 13);
    }
    expect(gammaP(0.5, 2)).toBeCloseTo(0.9544997361036416, 12);
    // For integer a, Q(a, x) is a Poisson tail sum.
    let term = Math.exp(-8);
    let poissonSum = term;
    for (let k = 1; k < 10; k++) {
      term *= 8 / k;
      poissonSum += term;
    }
    expect(gammaP(10, 8)).toBeCloseTo(1 - poissonSum, 13);
    expect(gammaQ(10, 8)).toBeCloseTo(poissonSum, 13);
  });

  it('incomplete beta matches closed forms', () => {
    for (const x of [0.05, 0.3, 0.5, 0.9]) {
      expect(betaI(x, 1, 1)).toBeCloseTo(x, 13);
      expect(betaI(x, 2, 1)).toBeCloseTo(x * x, 13);
      expect(betaI(x, 1, 3)).toBeCloseTo(1 - (1 - x) ** 3, 13);
      expect(betaI(x, 2.5, 4) + betaI(1 - x, 4, 2.5)).toBeCloseTo(1, 13);
    }
    expect(betaI(0.5, 2, 3)).toBeCloseTo(0.6875, 13);
  });

  it('error function and normal CDF match reference values', () => {
    expect(erf(1)).toBeCloseTo(0.8427007929497149, 13);
    expect(erf(-0.5)).toBeCloseTo(-0.5204998778130465, 13);
    expect(erfc(3)).toBeCloseTo(2.209049699858544e-5, 16);
    expect(normalCdf(0)).toBeCloseTo(0.5, 14);
    expect(normalCdf(1.96)).toBeCloseTo(0.9750021048517795, 13);
    expect(normalCdf(-6)).toBeCloseTo(9.865876450376946e-10, 18);
  });

  it('normal quantile inverts the normal CDF', () => {
    expect(normalQuantile(0.975)).toBeCloseTo(1.959963984540054, 11);
    expect(normalQuantile(0.5)).toBeCloseTo(0, 13);
    for (const q of [1e-8, 0.001, 0.2, 0.7, 0.9999]) {
      expect(normalCdf(normalQuantile(q))).toBeCloseTo(q, 12);
    }
  });
});

describe('numeric helpers', () => {
  it('niceCeil rounds up to 1, 2 or 5 times a power of ten', () => {
    expect(niceCeil(0.7)).toBe(1);
    expect(niceCeil(1.2)).toBe(2);
    expect(niceCeil(4.6)).toBe(5);
    expect(niceCeil(13)).toBe(20);
    expect(niceCeil(50)).toBe(50);
    expect(niceCeil(51)).toBe(100);
  });

  it('bisection finds quantiles on unbounded supports', () => {
    const q = quantileByBisection(normalCdf, 0.975, [-Infinity, Infinity]);
    expect(q).toBeCloseTo(1.959963984540054, 9);
    const e = quantileByBisection((x) => 1 - Math.exp(-x), 0.5, [0, Infinity]);
    expect(e).toBeCloseTo(Math.LN2, 10);
  });

  it('formats numbers for display', () => {
    expect(formatNumber(NaN)).toBe('—');
    expect(formatNumber(Infinity)).toBe('∞');
    expect(formatNumber(0.5)).toBe('0.5');
    expect(formatNumber(1 / 3)).toBe('0.3333');
    expect(formatNumber(-2.5)).toBe('−2.5');
    expect(formatNumber(12345678)).toBe('1.235e7');
  });
});

describe('random generators', () => {
  it('are reproducible for a given seed', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    for (let i = 0; i < 5; i++) expect(a()).toBe(b());
  });

  it('produce the right moments', () => {
    const rng = mulberry32(7);
    const n = 200000;
    let sum = 0;
    let sumSq = 0;
    let gammaSum = 0;
    let smallGammaSum = 0;
    for (let i = 0; i < n; i++) {
      const z = randNormal(rng);
      sum += z;
      sumSq += z * z;
      gammaSum += randGamma(rng, 3.5, 2);
      smallGammaSum += randGamma(rng, 0.4, 1);
    }
    expect(sum / n).toBeCloseTo(0, 1);
    expect(sumSq / n).toBeCloseTo(1, 1);
    expect(gammaSum / n).toBeCloseTo(1.75, 1);
    expect(smallGammaSum / n).toBeCloseTo(0.4, 1);
  });
});
