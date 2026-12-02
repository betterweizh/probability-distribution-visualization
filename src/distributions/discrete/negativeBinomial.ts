import { clamp, quantileByWalking } from '../../math/numeric';
import { lgamma } from '../../math/special';
import { cdfFromPmf } from '../core';
import type { Params, UnivariateDistribution } from '../types';
import { modeFromThreshold } from './binomial';

const tex = String.raw;

const pmf = (k: number, p: Params) => {
  if (!Number.isInteger(k) || k < 0) return 0;
  return Math.exp(
    lgamma(k + p.r) - lgamma(k + 1) - lgamma(p.r) + p.r * Math.log(p.p) + k * Math.log1p(-p.p),
  );
};
const support = (): [number, number] => [0, Infinity];

export const negativeBinomial: UnivariateDistribution = {
  id: 'negative-binomial',
  kind: 'discrete',
  params: [
    { key: 'r', symbol: 'r', min: 1, max: 15, step: 1, default: 3, integer: true },
    { key: 'p', symbol: 'p', min: 0.1, max: 0.95, step: 0.01, default: 0.4 },
  ],
  support,
  domain: (p) => [0, clamp(quantileByWalking((k) => pmf(k, p), 0.995, support()), 12, 250)],
  pdf: pmf,
  cdf: cdfFromPmf(pmf, support),
  stats: (p) => {
    const q = 1 - p.p;
    return {
      mean: (p.r * q) / p.p,
      variance: (p.r * q) / p.p ** 2,
      skewness: (2 - p.p) / Math.sqrt(p.r * q),
      kurtosis: 6 / p.r + p.p ** 2 / (p.r * q),
      mode: p.r > 1 ? modeFromThreshold(((p.r - 1) * q) / p.p) : 0,
    };
  },
  formulas: {
    notation: tex`X \sim \operatorname{NB}(r, p)`,
    parameters: tex`r > 0 \ \text{(successes)},\quad 0 < p \le 1`,
    support: tex`k \in \{0, 1, 2, \dots\} \ \text{(failures before the } r\text{-th success)}`,
    pdf: tex`P(X = k) = \binom{k+r-1}{k}\, p^{r} (1-p)^{k}`,
    cdf: tex`F(k) = I_{p}(r,\, k+1)`,
    mean: tex`\dfrac{r(1-p)}{p}`,
    variance: tex`\dfrac{r(1-p)}{p^2}`,
    skewness: tex`\dfrac{2-p}{\sqrt{r(1-p)}}`,
    kurtosis: tex`\dfrac{6}{r} + \dfrac{p^2}{r(1-p)}`,
    median: tex`\text{no closed form}`,
    mode: tex`\left\lfloor \dfrac{(r-1)(1-p)}{p} \right\rfloor \ \ (r > 1)`,
    entropy: tex`\text{no closed form}`,
    mgf: tex`\left(\dfrac{p}{1-(1-p)e^{t}}\right)^{r},\quad t < -\ln(1-p)`,
  },
};
