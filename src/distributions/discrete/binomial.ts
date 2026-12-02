import { lchoose } from '../../math/special';
import { cdfFromPmf } from '../core';
import type { Params, Stats, UnivariateDistribution } from '../types';

const tex = String.raw;

/** Binomial PMF; shared with the trinomial marginals. */
export function binomialPmf(k: number, n: number, prob: number): number {
  if (!Number.isInteger(k) || k < 0 || k > n) return 0;
  return Math.exp(lchoose(n, k) + k * Math.log(prob) + (n - k) * Math.log1p(-prob));
}

/** floor(t), or both t − 1 and t when t is a positive integer (a tie between two modes). */
export function modeFromThreshold(t: number): Stats['mode'] {
  const rounded = Math.round(t);
  if (Math.abs(t - rounded) < 1e-9 && rounded > 0) return [rounded - 1, rounded];
  return Math.max(0, Math.floor(t));
}

const pmf = (k: number, p: Params) => binomialPmf(k, p.n, p.p);
const support = (p: Params): [number, number] => [0, p.n];

export const binomial: UnivariateDistribution = {
  id: 'binomial',
  kind: 'discrete',
  params: [
    { key: 'n', symbol: 'n', min: 1, max: 60, step: 1, default: 10, integer: true },
    { key: 'p', symbol: 'p', min: 0.01, max: 0.99, step: 0.01, default: 0.5 },
  ],
  support,
  domain: support,
  pdf: pmf,
  cdf: cdfFromPmf(pmf, support),
  stats: (p) => {
    const q = 1 - p.p;
    const variance = p.n * p.p * q;
    const mode = modeFromThreshold((p.n + 1) * p.p);
    return {
      mean: p.n * p.p,
      variance,
      skewness: (q - p.p) / Math.sqrt(variance),
      kurtosis: (1 - 6 * p.p * q) / variance,
      mode: typeof mode === 'number' ? Math.min(mode, p.n) : mode,
    };
  },
  formulas: {
    notation: tex`X \sim \operatorname{Bin}(n, p)`,
    parameters: tex`n \in \{1, 2, \dots\},\quad 0 \le p \le 1`,
    support: tex`k \in \{0, 1, \dots, n\}`,
    pdf: tex`P(X = k) = \binom{n}{k} p^k (1-p)^{n-k}`,
    cdf: tex`F(k) = \sum_{i=0}^{\lfloor k \rfloor} \binom{n}{i} p^i (1-p)^{n-i} = I_{1-p}(n-k,\, k+1)`,
    mean: tex`np`,
    variance: tex`np(1-p)`,
    skewness: tex`\dfrac{1-2p}{\sqrt{np(1-p)}}`,
    kurtosis: tex`\dfrac{1-6p(1-p)}{np(1-p)}`,
    median: tex`\lfloor np \rfloor \ \text{or} \ \lceil np \rceil`,
    mode: tex`\lfloor (n+1)p \rfloor`,
    entropy: tex`\tfrac12\ln\!\left(2\pi e\,np(1-p)\right) + O\!\left(\tfrac1n\right)`,
    mgf: tex`\left(1 - p + p e^{t}\right)^n`,
  },
};
