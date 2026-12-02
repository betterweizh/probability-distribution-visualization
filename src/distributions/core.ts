/** Generic operations that work on any distribution definition. */

import { clamp, quantileByBisection, quantileByWalking, roundTo } from '../math/numeric';
import { randOpen, type RNG } from '../math/random';
import type {
  Distribution,
  Interval,
  ParamDef,
  Params,
  Stats,
  UnivariateDistribution,
} from './types';

export function defaultParams(dist: { params: ParamDef[] }): Params {
  const p: Params = {};
  for (const def of dist.params) p[def.key] = def.default;
  return p;
}

/** Clamp every parameter to its slider range, then apply joint constraints. */
export function sanitizeParams(dist: Distribution, raw: Params, changed?: string): Params {
  const p: Params = {};
  for (const def of dist.params) {
    const value = raw[def.key];
    const finite = Number.isFinite(value) ? value : def.default;
    const stepped = def.integer ? Math.round(finite) : roundTo(finite, def.step);
    p[def.key] = clamp(stepped, def.min, def.max);
  }
  return dist.constrain ? dist.constrain(p, changed) : p;
}

/** Build a CDF for a discrete distribution by summing its PMF. */
export function cdfFromPmf(
  pmf: (k: number, p: Params) => number,
  support: (p: Params) => [number, number],
): (x: number, p: Params) => number {
  return (x, p) => {
    const [lo, hi] = support(p);
    if (x < lo) return 0;
    if (x >= hi) return 1;
    const top = Math.floor(x);
    let sum = 0;
    for (let k = lo; k <= top; k++) {
      sum += pmf(k, p);
      if (sum >= 1 - 1e-15) return 1;
    }
    return Math.min(1, sum);
  };
}

export function quantile(dist: UnivariateDistribution, q: number, p: Params): number {
  if (dist.quantile) return dist.quantile(q, p);
  const support = dist.support(p);
  if (dist.kind === 'discrete') return quantileByWalking((k) => dist.pdf(k, p), q, support);
  return quantileByBisection((x) => dist.cdf(x, p), q, support);
}

/** Draw n variates. Discrete distributions use a precomputed cumulative table. */
export function sampleMany(
  dist: UnivariateDistribution,
  p: Params,
  n: number,
  rng: RNG,
): Float64Array {
  const out = new Float64Array(n);
  if (dist.sample) {
    for (let i = 0; i < n; i++) out[i] = dist.sample(rng, p);
    return out;
  }
  if (dist.kind === 'continuous') {
    for (let i = 0; i < n; i++) out[i] = quantile(dist, randOpen(rng), p);
    return out;
  }
  const [lo, hi] = dist.support(p);
  const cumulative: number[] = [];
  let sum = 0;
  for (let k = lo; k <= hi && cumulative.length < 100000; k++) {
    sum += dist.pdf(k, p);
    cumulative.push(sum);
    if (sum >= 1 - 1e-13) break;
  }
  for (let i = 0; i < n; i++) {
    const u = rng() * sum;
    let a = 0;
    let b = cumulative.length - 1;
    while (a < b) {
      const mid = (a + b) >>> 1;
      if (cumulative[mid] < u) a = mid + 1;
      else b = mid;
    }
    out[i] = lo + a;
  }
  return out;
}

/** Differential (continuous) or Shannon (discrete) entropy in nats, computed numerically. */
export function entropy(dist: UnivariateDistribution, p: Params): number {
  if (dist.kind === 'discrete') {
    const [lo, hi] = dist.support(p);
    let h = 0;
    let cumulative = 0;
    for (let k = lo; k <= hi && k < lo + 100000; k++) {
      const mass = dist.pdf(k, p);
      if (mass > 0) h -= mass * Math.log(mass);
      cumulative += mass;
      if (cumulative >= 1 - 1e-13) break;
    }
    return h;
  }
  // H = -∫₀¹ ln f(Q(u)) du, with u = t²(3 − 2t) to tame the endpoint singularities.
  const n = 400;
  let h = 0;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const u = t * t * (3 - 2 * t);
    const density = dist.pdf(quantile(dist, u, p), p);
    if (density > 0 && Number.isFinite(density)) h -= Math.log(density) * 6 * t * (1 - t);
  }
  return h / n;
}

export interface FullStats extends Stats {
  median: number;
  sd: number;
  entropy: number;
}

export function fullStats(dist: UnivariateDistribution, p: Params): FullStats {
  const stats = dist.stats(p);
  return {
    ...stats,
    median: stats.median ?? quantile(dist, 0.5, p),
    sd: Math.sqrt(stats.variance),
    entropy: entropy(dist, p),
  };
}

/** Probability of the event described by an interval. */
export function intervalProbability(
  dist: UnivariateDistribution,
  p: Params,
  interval: Interval,
): number {
  const { type, a, b } = interval;
  // For a discrete variable P(X < a) = F(a − 1); for a continuous one it is F(a).
  const below = (x: number) => (dist.kind === 'discrete' ? dist.cdf(x - 1, p) : dist.cdf(x, p));
  const between = Math.max(0, dist.cdf(Math.max(a, b), p) - below(Math.min(a, b)));
  switch (type) {
    case 'left':
      return dist.cdf(b, p);
    case 'right':
      return 1 - below(a);
    case 'outside':
      return clamp(1 - between, 0, 1);
    default:
      return clamp(between, 0, 1);
  }
}

/** Moments of a discrete distribution on a finite range, by direct summation. */
export function momentsBySummation(
  pmf: (k: number) => number,
  lo: number,
  hi: number,
): { mean: number; variance: number; skewness: number; kurtosis: number } {
  let mean = 0;
  for (let k = lo; k <= hi; k++) mean += k * pmf(k);
  let m2 = 0;
  let m3 = 0;
  let m4 = 0;
  for (let k = lo; k <= hi; k++) {
    const d = k - mean;
    const mass = pmf(k);
    m2 += d * d * mass;
    m3 += d * d * d * mass;
    m4 += d * d * d * d * mass;
  }
  return {
    mean,
    variance: m2,
    skewness: m2 > 0 ? m3 / Math.pow(m2, 1.5) : NaN,
    kurtosis: m2 > 0 ? m4 / (m2 * m2) - 3 : NaN,
  };
}
