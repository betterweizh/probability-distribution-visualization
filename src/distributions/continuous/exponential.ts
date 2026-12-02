import { niceCeil } from '../../math/numeric';
import type { UnivariateDistribution } from '../types';

const tex = String.raw;

export const exponential: UnivariateDistribution = {
  id: 'exponential',
  kind: 'continuous',
  params: [{ key: 'lambda', symbol: tex`\lambda`, min: 0.1, max: 5, step: 0.05, default: 1 }],
  support: () => [0, Infinity],
  domain: (p) => [0, Math.max(5, niceCeil(-Math.log(0.01) / p.lambda))],
  pdf: (x, p) => (x < 0 ? 0 : p.lambda * Math.exp(-p.lambda * x)),
  cdf: (x, p) => (x <= 0 ? 0 : -Math.expm1(-p.lambda * x)),
  quantile: (q, p) => -Math.log1p(-q) / p.lambda,
  stats: (p) => ({
    mean: 1 / p.lambda,
    variance: 1 / p.lambda ** 2,
    skewness: 2,
    kurtosis: 6,
    mode: 0,
    median: Math.LN2 / p.lambda,
  }),
  formulas: {
    notation: tex`X \sim \operatorname{Exp}(\lambda)`,
    parameters: tex`\lambda > 0 \ \text{(rate)}`,
    support: tex`x \in [0, \infty)`,
    pdf: tex`f(x) = \lambda e^{-\lambda x}`,
    cdf: tex`F(x) = 1 - e^{-\lambda x}`,
    mean: tex`\dfrac{1}{\lambda}`,
    variance: tex`\dfrac{1}{\lambda^2}`,
    skewness: tex`2`,
    kurtosis: tex`6`,
    median: tex`\dfrac{\ln 2}{\lambda}`,
    mode: tex`0`,
    entropy: tex`1 - \ln\lambda`,
    mgf: tex`\dfrac{\lambda}{\lambda - t},\quad t < \lambda`,
  },
};
