import { describe, expect, it } from 'vitest';
import {
  defaultParams,
  entropy,
  fullStats,
  intervalProbability,
  quantile,
  sampleMany,
  sanitizeParams,
} from '../src/distributions/core';
import {
  allDistributions,
  bivariateDistributions,
  continuousDistributions,
  discreteDistributions,
  univariateDistributions,
} from '../src/distributions';
import { mapLayout, relationships } from '../src/distributions/relationships';
import type { Params, UnivariateDistribution } from '../src/distributions/types';
import { simpson } from '../src/math/numeric';
import { mulberry32 } from '../src/math/random';

/** Extra parameter sets, so the checks do not only cover the defaults. */
const extraParams: Record<string, Params[]> = {
  uniform: [{ a: -3, b: 2.5 }],
  normal: [{ mu: 2, sigma: 0.5 }],
  lognormal: [{ mu: 1, sigma: 0.3 }],
  exponential: [{ lambda: 3.5 }],
  gamma: [
    { alpha: 0.7, beta: 2 },
    { alpha: 9, beta: 0.5 },
  ],
  beta: [
    { alpha: 0.5, beta: 0.5 },
    { alpha: 5, beta: 1.5 },
  ],
  'chi-square': [{ k: 1 }, { k: 12 }],
  'student-t': [{ nu: 9 }, { nu: 30 }],
  f: [{ d1: 6, d2: 14 }],
  weibull: [{ lambda: 2, k: 3 }, { lambda: 1.5, k: 0.8 }],
  cauchy: [{ x0: 1, gamma: 2 }],
  laplace: [{ mu: -1, b: 0.5 }],
  pareto: [{ xm: 2, alpha: 5.5 }],
  logistic: [{ mu: 1, s: 0.5 }],
  rayleigh: [{ sigma: 2.5 }],
  bernoulli: [{ p: 0.8 }],
  binomial: [{ n: 37, p: 0.2 }, { n: 9, p: 0.5 }],
  geometric: [{ p: 0.6 }, { p: 0.08 }],
  'negative-binomial': [{ r: 7, p: 0.3 }, { r: 1, p: 0.5 }],
  hypergeometric: [{ N: 60, K: 25, n: 30 }, { N: 20, K: 15, n: 12 }],
  poisson: [{ lambda: 12.3 }, { lambda: 0.4 }, { lambda: 3 }],
  'discrete-uniform': [{ a: 3, b: 11 }],
};

function cases(dist: UnivariateDistribution): Params[] {
  return [defaultParams(dist), ...(extraParams[dist.id] ?? [])];
}

function close(actual: number, expected: number, tolerance: number): void {
  const scale = Math.max(1, Math.abs(expected));
  expect(Math.abs(actual - expected) / scale).toBeLessThan(tolerance);
}

/** Central moments by integrating over the quantile function. */
function numericMoments(dist: UnivariateDistribution, p: Params) {
  const n = 4000;
  const xs: number[] = [];
  const ws: number[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    // "Smootherstep" substitution clusters nodes in both tails.
    xs.push(quantile(dist, t * t * t * (10 - 15 * t + 6 * t * t), p));
    ws.push((30 * t * t * (1 - t) * (1 - t)) / n);
  }
  const moment = (g: (x: number) => number) => xs.reduce((s, x, i) => s + g(x) * ws[i], 0);
  const mean = moment((x) => x);
  const variance = moment((x) => (x - mean) ** 2);
  return {
    mean,
    variance,
    skewness: moment((x) => (x - mean) ** 3) / Math.pow(variance, 1.5),
    kurtosis: moment((x) => (x - mean) ** 4) / variance ** 2 - 3,
  };
}

describe('registry', () => {
  it('has unique ids and the expected counts', () => {
    const ids = allDistributions.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(discreteDistributions).toHaveLength(7);
    expect(continuousDistributions).toHaveLength(15);
    expect(bivariateDistributions).toHaveLength(4);
  });

  it('has valid parameter definitions', () => {
    for (const dist of allDistributions) {
      for (const def of dist.params) {
        expect(def.min).toBeLessThan(def.max);
        expect(def.default).toBeGreaterThanOrEqual(def.min);
        expect(def.default).toBeLessThanOrEqual(def.max);
      }
      const defaults = defaultParams(dist);
      expect(sanitizeParams(dist, defaults)).toEqual(defaults);
    }
  });

  it('relationship map covers every distribution', () => {
    for (const dist of allDistributions) expect(mapLayout[dist.id]).toBeDefined();
    for (const r of relationships) {
      expect(mapLayout[r.from], r.from).toBeDefined();
      expect(mapLayout[r.to], r.to).toBeDefined();
    }
  });
});

describe.each(continuousDistributions.map((d) => [d.id, d] as const))('%s', (_id, dist) => {
  it.each(cases(dist).map((p) => [JSON.stringify(p), p] as const))('%s', (_label, p) => {
    // Quantile and CDF are inverses.
    for (const q of [0.01, 0.1, 0.25, 0.5, 0.75, 0.9, 0.99]) {
      close(dist.cdf(quantile(dist, q, p), p), q, 1e-9);
    }

    // The density integrates to the CDF difference.
    const x1 = quantile(dist, 0.2, p);
    const x2 = quantile(dist, 0.8, p);
    close(simpson((x) => dist.pdf(x, p), x1, x2, 4000), 0.6, 1e-6);

    // The density is non-negative and zero outside the support.
    const [lo, hi] = dist.support(p);
    if (Number.isFinite(lo)) expect(dist.pdf(lo - 0.5, p)).toBe(0);
    if (Number.isFinite(hi)) expect(dist.pdf(hi + 0.5, p)).toBe(0);
    expect(dist.cdf(-1e9, p)).toBeCloseTo(0, 6);
    expect(dist.cdf(1e9, p)).toBeCloseTo(1, 6);

    // The plotting domain is finite and ordered.
    const [d0, d1] = dist.domain(p);
    expect(Number.isFinite(d0) && Number.isFinite(d1) && d0 < d1).toBe(true);

    // Closed-form moments agree with numerical integration.
    const stats = fullStats(dist, p);
    const numeric = numericMoments(dist, p);
    if (Number.isFinite(stats.mean)) close(numeric.mean, stats.mean, 2e-3);
    if (Number.isFinite(stats.variance)) close(numeric.variance, stats.variance, 5e-3);
    if (Number.isFinite(stats.kurtosis)) {
      close(numeric.skewness, stats.skewness, 2e-2);
      close(numeric.kurtosis, stats.kurtosis, 6e-2);
    }
    close(dist.cdf(stats.median, p), 0.5, 1e-9);

    // A numeric mode is a local maximum of the density.
    if (typeof stats.mode === 'number') {
      const peak = dist.pdf(stats.mode, p);
      for (const dx of [-0.01, 0.01]) {
        expect(dist.pdf(stats.mode + dx, p)).toBeLessThanOrEqual(peak * (1 + 1e-9));
      }
    }

    // Samples have the right mean.
    if (Number.isFinite(stats.variance)) {
      const n = 40000;
      const sample = sampleMany(dist, p, n, mulberry32(12345));
      const mean = sample.reduce((s, x) => s + x, 0) / n;
      expect(Math.abs(mean - stats.mean)).toBeLessThan(5 * Math.sqrt(stats.variance / n));
    }
  });
});

describe.each(discreteDistributions.map((d) => [d.id, d] as const))('%s', (_id, dist) => {
  it.each(cases(dist).map((p) => [JSON.stringify(p), p] as const))('%s', (_label, p) => {
    const [lo, hi] = dist.support(p);
    const top = Number.isFinite(hi) ? hi : lo + 3000;

    let total = 0;
    let mean = 0;
    for (let k = lo; k <= top; k++) {
      const mass = dist.pdf(k, p);
      expect(mass).toBeGreaterThanOrEqual(0);
      total += mass;
      mean += k * mass;
      if (k - lo < 40) close(dist.cdf(k, p), total, 1e-10);
    }
    close(total, 1, 1e-10);
    expect(dist.pdf(lo - 1, p)).toBe(0);
    expect(dist.pdf(lo + 0.5, p)).toBe(0);

    let m2 = 0;
    let m3 = 0;
    let m4 = 0;
    for (let k = lo; k <= top; k++) {
      const mass = dist.pdf(k, p);
      m2 += (k - mean) ** 2 * mass;
      m3 += (k - mean) ** 3 * mass;
      m4 += (k - mean) ** 4 * mass;
    }
    const stats = fullStats(dist, p);
    close(mean, stats.mean, 1e-8);
    close(m2, stats.variance, 1e-8);
    if (Number.isFinite(stats.skewness)) close(m3 / Math.pow(m2, 1.5), stats.skewness, 1e-7);
    if (Number.isFinite(stats.kurtosis)) close(m4 / (m2 * m2) - 3, stats.kurtosis, 1e-7);

    // The quantile is the smallest k with F(k) >= q.
    for (const q of [0.05, 0.3, 0.5, 0.77, 0.99]) {
      const k = quantile(dist, q, p);
      expect(dist.cdf(k, p)).toBeGreaterThanOrEqual(q - 1e-9);
      if (k > lo) expect(dist.cdf(k - 1, p)).toBeLessThan(q);
    }

    // Each reported mode has the largest mass.
    const modes = typeof stats.mode === 'string' ? [] : [stats.mode].flat();
    let largest = 0;
    for (let k = lo; k <= top; k++) largest = Math.max(largest, dist.pdf(k, p));
    for (const mode of modes) close(dist.pdf(mode, p), largest, 1e-9);

    const n = 40000;
    const sample = sampleMany(dist, p, n, mulberry32(999));
    const sampleMean = sample.reduce((s, x) => s + x, 0) / n;
    expect(Math.abs(sampleMean - stats.mean)).toBeLessThan(5 * Math.sqrt(stats.variance / n));

    const [d0, d1] = dist.domain(p);
    expect(Number.isInteger(d0) && Number.isInteger(d1) && d0 < d1).toBe(true);
  });
});

describe('entropy', () => {
  const byId = Object.fromEntries(univariateDistributions.map((d) => [d.id, d]));
  const EULER = 0.5772156649015329;
  const expected: [string, Params, number][] = [
    ['normal', { mu: 1, sigma: 2 }, 0.5 * Math.log(2 * Math.PI * Math.E * 4)],
    ['uniform', { a: -1, b: 3 }, Math.log(4)],
    ['exponential', { lambda: 2 }, 1 - Math.log(2)],
    ['laplace', { mu: 0, b: 1.5 }, 1 + Math.log(3)],
    ['logistic', { mu: 0, s: 0.5 }, Math.log(0.5) + 2],
    ['cauchy', { x0: 0, gamma: 1 }, Math.log(4 * Math.PI)],
    ['pareto', { xm: 1, alpha: 3 }, Math.log(1 / 3) + 1 + 1 / 3],
    ['rayleigh', { sigma: 2 }, 1 + Math.log(2 / Math.SQRT2) + EULER / 2],
    ['weibull', { lambda: 2, k: 1.5 }, EULER * (1 - 1 / 1.5) + Math.log(2 / 1.5) + 1],
    ['lognormal', { mu: 0.5, sigma: 0.5 }, 0.5 + 0.5 * Math.log(2 * Math.PI * Math.E * 0.25)],
    ['bernoulli', { p: 0.3 }, -0.3 * Math.log(0.3) - 0.7 * Math.log(0.7)],
    ['discrete-uniform', { a: 1, b: 6 }, Math.log(6)],
    ['geometric', { p: 0.25 }, (-0.75 * Math.log(0.75) - 0.25 * Math.log(0.25)) / 0.25],
  ];
  it.each(expected)('%s %o', (id, p, value) => {
    close(entropy(byId[id], p), value, 2e-4);
  });
});

describe('interval probability', () => {
  const byId = Object.fromEntries(univariateDistributions.map((d) => [d.id, d]));
  it('handles continuous distributions', () => {
    const p = { mu: 0, sigma: 1 };
    close(intervalProbability(byId.normal, p, { type: 'between', a: -1, b: 1 }), 0.6826894921, 1e-9);
    close(intervalProbability(byId.normal, p, { type: 'left', a: 0, b: 1.96 }), 0.9750021049, 1e-9);
    close(intervalProbability(byId.normal, p, { type: 'right', a: 1.96, b: 0 }), 0.0249978951, 1e-9);
    close(intervalProbability(byId.normal, p, { type: 'outside', a: -1.96, b: 1.96 }), 0.0499957903, 1e-9);
  });
  it('includes both end points for discrete distributions', () => {
    const p = { n: 10, p: 0.5 };
    close(intervalProbability(byId.binomial, p, { type: 'between', a: 4, b: 6 }), 672 / 1024, 1e-12);
    close(intervalProbability(byId.binomial, p, { type: 'right', a: 8, b: 0 }), 56 / 1024, 1e-12);
    close(intervalProbability(byId.binomial, p, { type: 'left', a: 0, b: 2 }), 56 / 1024, 1e-12);
    close(intervalProbability(byId.binomial, p, { type: 'outside', a: 4, b: 6 }), 352 / 1024, 1e-12);
  });
});

describe('constraints', () => {
  const byId = Object.fromEntries(allDistributions.map((d) => [d.id, d]));
  it('keep the uniform bounds ordered', () => {
    expect(sanitizeParams(byId.uniform, { a: 3, b: 1 }, 'a')).toEqual({ a: 3, b: 3.1 });
    expect(sanitizeParams(byId.uniform, { a: 3, b: 1 }, 'b')).toEqual({ a: 0.9, b: 1 });
  });
  it('keep the hypergeometric counts within the population', () => {
    expect(sanitizeParams(byId.hypergeometric, { N: 10, K: 20, n: 50 })).toEqual({ N: 10, K: 10, n: 10 });
  });
  it('keep the trinomial probabilities summing below one', () => {
    const p = sanitizeParams(byId.trinomial, { n: 10, p1: 0.8, p2: 0.5 }, 'p1');
    expect(p.p1).toBe(0.8);
    expect(p.p2).toBeCloseTo(0.15, 10);
  });
  it('clamp out-of-range and non-numeric values', () => {
    expect(sanitizeParams(byId.normal, { mu: 99, sigma: NaN })).toEqual({ mu: 4, sigma: 1 });
    expect(sanitizeParams(byId.binomial, { n: 7.6, p: 0.123 })).toEqual({ n: 8, p: 0.12 });
  });
});

describe.each(bivariateDistributions.map((d) => [d.id, d] as const))('%s', (_id, dist) => {
  const p = defaultParams(dist);
  const { x: xDomain, y: yDomain } = dist.domain(p);

  it('has marginals that integrate the joint density', () => {
    if (dist.discrete) {
      let total = 0;
      for (let x = xDomain[0]; x <= xDomain[1]; x++) {
        let row = 0;
        for (let y = yDomain[0]; y <= yDomain[1]; y++) row += dist.pdf(x, y, p);
        close(row, dist.marginalX(x, p), 1e-10);
        total += row;
      }
      close(total, 1, 1e-10);
      for (let y = yDomain[0]; y <= yDomain[1]; y++) {
        let column = 0;
        for (let x = xDomain[0]; x <= xDomain[1]; x++) column += dist.pdf(x, y, p);
        close(column, dist.marginalY(y, p), 1e-10);
      }
      return;
    }
    const bounded = dist.id === 'dirichlet';
    const [lo, hi] = bounded ? [0, 1] : [-400, 400];
    for (const t of [0.2, 0.35, 0.6]) {
      const x = xDomain[0] + t * (xDomain[1] - xDomain[0]);
      const y = yDomain[0] + t * (yDomain[1] - yDomain[0]);
      close(simpson((v) => dist.pdf(x, v, p), lo, hi, 200000), dist.marginalX(x, p), 1e-5);
      close(simpson((v) => dist.pdf(v, y, p), lo, hi, 200000), dist.marginalY(y, p), 1e-5);
    }
  });

  it('produces samples with the stated moments', () => {
    const stats = dist.stats(p);
    const rng = mulberry32(2024);
    const n = 60000;
    let sx = 0;
    let sy = 0;
    let sxx = 0;
    let syy = 0;
    let sxy = 0;
    for (let i = 0; i < n; i++) {
      const [x, y] = dist.sample(rng, p);
      sx += x;
      sy += y;
      sxx += x * x;
      syy += y * y;
      sxy += x * y;
    }
    const mx = sx / n;
    const my = sy / n;
    // The bivariate t with 3 degrees of freedom has no fourth moment, so allow more slack.
    const tolerance = dist.id === 'bivariate-t' ? 0.25 : 0.03;
    close(mx, stats.meanX, 0.03);
    close(my, stats.meanY, 0.03);
    close((sxx / n - mx * mx) / stats.varX, 1, tolerance);
    close((syy / n - my * my) / stats.varY, 1, tolerance);
    close((sxy / n - mx * my) / stats.cov, 1, tolerance * 2);
  });
});
