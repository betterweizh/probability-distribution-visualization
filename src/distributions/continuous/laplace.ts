import type { UnivariateDistribution } from '../types';

const tex = String.raw;

export const laplace: UnivariateDistribution = {
  id: 'laplace',
  kind: 'continuous',
  params: [
    { key: 'mu', symbol: tex`\mu`, min: -4, max: 4, step: 0.1, default: 0 },
    { key: 'b', symbol: 'b', min: 0.2, max: 3, step: 0.05, default: 1 },
  ],
  support: () => [-Infinity, Infinity],
  domain: () => [-8, 8],
  pdf: (x, p) => Math.exp(-Math.abs(x - p.mu) / p.b) / (2 * p.b),
  cdf: (x, p) =>
    x < p.mu ? 0.5 * Math.exp((x - p.mu) / p.b) : 1 - 0.5 * Math.exp(-(x - p.mu) / p.b),
  quantile: (q, p) =>
    q < 0.5 ? p.mu + p.b * Math.log(2 * q) : p.mu - p.b * Math.log(2 * (1 - q)),
  stats: (p) => ({
    mean: p.mu,
    variance: 2 * p.b ** 2,
    skewness: 0,
    kurtosis: 3,
    mode: p.mu,
    median: p.mu,
  }),
  formulas: {
    notation: tex`X \sim \operatorname{Laplace}(\mu, b)`,
    parameters: tex`\mu \in \mathbb{R} \ \text{(location)},\quad b > 0 \ \text{(scale)}`,
    support: tex`x \in \mathbb{R}`,
    pdf: tex`f(x) = \dfrac{1}{2b}\exp\!\left(-\dfrac{|x-\mu|}{b}\right)`,
    cdf: tex`F(x) = \begin{cases} \tfrac12 e^{(x-\mu)/b} & x < \mu \\[4pt] 1-\tfrac12 e^{-(x-\mu)/b} & x \ge \mu \end{cases}`,
    mean: tex`\mu`,
    variance: tex`2b^2`,
    skewness: tex`0`,
    kurtosis: tex`3`,
    median: tex`\mu`,
    mode: tex`\mu`,
    entropy: tex`1 + \ln(2b)`,
    mgf: tex`\dfrac{e^{\mu t}}{1-b^2t^2},\quad |t| < \tfrac1b`,
  },
};
