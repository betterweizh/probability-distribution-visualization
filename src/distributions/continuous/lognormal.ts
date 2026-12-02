import { niceCeil } from '../../math/numeric';
import { randNormal } from '../../math/random';
import { normalCdf, normalQuantile } from '../../math/special';
import type { UnivariateDistribution } from '../types';

const tex = String.raw;

export const lognormal: UnivariateDistribution = {
  id: 'lognormal',
  kind: 'continuous',
  params: [
    { key: 'mu', symbol: tex`\mu`, min: -1, max: 2, step: 0.05, default: 0 },
    { key: 'sigma', symbol: tex`\sigma`, min: 0.1, max: 1.5, step: 0.05, default: 0.5 },
  ],
  support: () => [0, Infinity],
  domain: (p) => [0, Math.max(5, niceCeil(Math.exp(p.mu + 1.645 * p.sigma)))],
  pdf: (x, p) => {
    if (x <= 0) return 0;
    const z = (Math.log(x) - p.mu) / p.sigma;
    return Math.exp(-0.5 * z * z) / (x * p.sigma * Math.sqrt(2 * Math.PI));
  },
  cdf: (x, p) => (x <= 0 ? 0 : normalCdf((Math.log(x) - p.mu) / p.sigma)),
  quantile: (q, p) => Math.exp(p.mu + p.sigma * normalQuantile(q)),
  sample: (rng, p) => Math.exp(p.mu + p.sigma * randNormal(rng)),
  stats: (p) => {
    const s2 = p.sigma ** 2;
    const w = Math.exp(s2);
    return {
      mean: Math.exp(p.mu + s2 / 2),
      variance: (w - 1) * Math.exp(2 * p.mu + s2),
      skewness: (w + 2) * Math.sqrt(w - 1),
      kurtosis: w ** 4 + 2 * w ** 3 + 3 * w ** 2 - 6,
      mode: Math.exp(p.mu - s2),
      median: Math.exp(p.mu),
    };
  },
  formulas: {
    notation: tex`X \sim \operatorname{Lognormal}(\mu, \sigma^2)`,
    parameters: tex`\mu \in \mathbb{R},\quad \sigma > 0`,
    support: tex`x \in (0, \infty)`,
    pdf: tex`f(x) = \dfrac{1}{x\,\sigma\sqrt{2\pi}} \exp\!\left(-\dfrac{(\ln x-\mu)^2}{2\sigma^2}\right)`,
    cdf: tex`F(x) = \Phi\!\left(\dfrac{\ln x-\mu}{\sigma}\right)`,
    mean: tex`e^{\mu + \sigma^2/2}`,
    variance: tex`\left(e^{\sigma^2}-1\right) e^{2\mu+\sigma^2}`,
    skewness: tex`\left(e^{\sigma^2}+2\right)\sqrt{e^{\sigma^2}-1}`,
    kurtosis: tex`e^{4\sigma^2}+2e^{3\sigma^2}+3e^{2\sigma^2}-6`,
    median: tex`e^{\mu}`,
    mode: tex`e^{\mu-\sigma^2}`,
    entropy: tex`\mu + \tfrac{1}{2}\ln\!\left(2\pi e\,\sigma^2\right)`,
    mgf: tex`\text{does not exist for } t > 0`,
  },
};
