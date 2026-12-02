import type { UnivariateDistribution } from '../types';

const tex = String.raw;

export const logistic: UnivariateDistribution = {
  id: 'logistic',
  kind: 'continuous',
  params: [
    { key: 'mu', symbol: tex`\mu`, min: -4, max: 4, step: 0.1, default: 0 },
    { key: 's', symbol: 's', min: 0.2, max: 2, step: 0.05, default: 1 },
  ],
  support: () => [-Infinity, Infinity],
  domain: () => [-10, 10],
  pdf: (x, p) => {
    // Symmetric in z, so using |z| avoids overflow for large negative z.
    const e = Math.exp(-Math.abs((x - p.mu) / p.s));
    return e / (p.s * (1 + e) ** 2);
  },
  cdf: (x, p) => 1 / (1 + Math.exp(-(x - p.mu) / p.s)),
  quantile: (q, p) => p.mu + p.s * Math.log(q / (1 - q)),
  stats: (p) => ({
    mean: p.mu,
    variance: (p.s ** 2 * Math.PI ** 2) / 3,
    skewness: 0,
    kurtosis: 6 / 5,
    mode: p.mu,
    median: p.mu,
  }),
  formulas: {
    notation: tex`X \sim \operatorname{Logistic}(\mu, s)`,
    parameters: tex`\mu \in \mathbb{R} \ \text{(location)},\quad s > 0 \ \text{(scale)}`,
    support: tex`x \in \mathbb{R}`,
    pdf: tex`f(x) = \dfrac{e^{-(x-\mu)/s}}{s\left(1+e^{-(x-\mu)/s}\right)^2}`,
    cdf: tex`F(x) = \dfrac{1}{1+e^{-(x-\mu)/s}}`,
    mean: tex`\mu`,
    variance: tex`\dfrac{s^2\pi^2}{3}`,
    skewness: tex`0`,
    kurtosis: tex`\dfrac{6}{5}`,
    median: tex`\mu`,
    mode: tex`\mu`,
    entropy: tex`\ln s + 2`,
    mgf: tex`e^{\mu t}\,B(1-st,\ 1+st),\quad |t| < \tfrac1s`,
  },
};
