import { randNormal } from '../../math/random';
import { normalCdf, normalPdf, normalQuantile } from '../../math/special';
import type { UnivariateDistribution } from '../types';

const tex = String.raw;

export const normal: UnivariateDistribution = {
  id: 'normal',
  kind: 'continuous',
  params: [
    { key: 'mu', symbol: tex`\mu`, min: -4, max: 4, step: 0.1, default: 0 },
    { key: 'sigma', symbol: tex`\sigma`, min: 0.2, max: 3, step: 0.05, default: 1 },
  ],
  support: () => [-Infinity, Infinity],
  domain: () => [-8, 8],
  pdf: (x, p) => normalPdf((x - p.mu) / p.sigma) / p.sigma,
  cdf: (x, p) => normalCdf((x - p.mu) / p.sigma),
  quantile: (q, p) => p.mu + p.sigma * normalQuantile(q),
  sample: (rng, p) => p.mu + p.sigma * randNormal(rng),
  stats: (p) => ({
    mean: p.mu,
    variance: p.sigma ** 2,
    skewness: 0,
    kurtosis: 0,
    mode: p.mu,
    median: p.mu,
  }),
  formulas: {
    notation: tex`X \sim \mathcal{N}(\mu, \sigma^2)`,
    parameters: tex`\mu \in \mathbb{R},\quad \sigma > 0`,
    support: tex`x \in \mathbb{R}`,
    pdf: tex`f(x) = \dfrac{1}{\sigma\sqrt{2\pi}} \exp\!\left(-\dfrac{(x-\mu)^2}{2\sigma^2}\right)`,
    cdf: tex`F(x) = \Phi\!\left(\dfrac{x-\mu}{\sigma}\right) = \dfrac{1}{2}\left[1 + \operatorname{erf}\!\left(\dfrac{x-\mu}{\sigma\sqrt{2}}\right)\right]`,
    mean: tex`\mu`,
    variance: tex`\sigma^2`,
    skewness: tex`0`,
    kurtosis: tex`0`,
    median: tex`\mu`,
    mode: tex`\mu`,
    entropy: tex`\tfrac{1}{2}\ln\!\left(2\pi e\,\sigma^2\right)`,
    mgf: tex`\exp\!\left(\mu t + \tfrac{1}{2}\sigma^2 t^2\right)`,
  },
};
