import { clamp, quantileByWalking } from '../../math/numeric';
import type { Params, UnivariateDistribution } from '../types';

const tex = String.raw;

const pmf = (k: number, p: Params) =>
  !Number.isInteger(k) || k < 1 ? 0 : Math.pow(1 - p.p, k - 1) * p.p;

export const geometric: UnivariateDistribution = {
  id: 'geometric',
  kind: 'discrete',
  params: [{ key: 'p', symbol: 'p', min: 0.05, max: 1, step: 0.01, default: 0.3 }],
  support: () => [1, Infinity],
  domain: (p) => [
    1,
    clamp(quantileByWalking((k) => pmf(k, p), 0.995, [1, Infinity]), 12, 80),
  ],
  pdf: pmf,
  cdf: (x, p) => (x < 1 ? 0 : 1 - Math.pow(1 - p.p, Math.floor(x))),
  stats: (p) => {
    const q = 1 - p.p;
    return {
      mean: 1 / p.p,
      variance: q / p.p ** 2,
      skewness: q > 0 ? (2 - p.p) / Math.sqrt(q) : NaN,
      kurtosis: q > 0 ? 6 + p.p ** 2 / q : NaN,
      mode: 1,
    };
  },
  formulas: {
    notation: tex`X \sim \operatorname{Geom}(p)`,
    parameters: tex`0 < p \le 1`,
    support: tex`k \in \{1, 2, 3, \dots\}`,
    pdf: tex`P(X = k) = (1-p)^{k-1}\,p`,
    cdf: tex`F(k) = 1 - (1-p)^{\lfloor k \rfloor}`,
    mean: tex`\dfrac{1}{p}`,
    variance: tex`\dfrac{1-p}{p^2}`,
    skewness: tex`\dfrac{2-p}{\sqrt{1-p}}`,
    kurtosis: tex`6 + \dfrac{p^2}{1-p}`,
    median: tex`\left\lceil \dfrac{-1}{\log_2(1-p)} \right\rceil`,
    mode: tex`1`,
    entropy: tex`\dfrac{-(1-p)\ln(1-p) - p\ln p}{p}`,
    mgf: tex`\dfrac{p e^{t}}{1-(1-p)e^{t}},\quad t < -\ln(1-p)`,
  },
};
