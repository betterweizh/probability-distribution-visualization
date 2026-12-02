import type { UnivariateDistribution } from '../types';

const tex = String.raw;

export const rayleigh: UnivariateDistribution = {
  id: 'rayleigh',
  kind: 'continuous',
  params: [{ key: 'sigma', symbol: tex`\sigma`, min: 0.2, max: 4, step: 0.05, default: 1 }],
  support: () => [0, Infinity],
  domain: () => [0, 12],
  pdf: (x, p) => (x < 0 ? 0 : (x / p.sigma ** 2) * Math.exp((-x * x) / (2 * p.sigma ** 2))),
  cdf: (x, p) => (x <= 0 ? 0 : -Math.expm1((-x * x) / (2 * p.sigma ** 2))),
  quantile: (q, p) => p.sigma * Math.sqrt(-2 * Math.log1p(-q)),
  stats: (p) => ({
    mean: p.sigma * Math.sqrt(Math.PI / 2),
    variance: ((4 - Math.PI) / 2) * p.sigma ** 2,
    skewness: (2 * Math.sqrt(Math.PI) * (Math.PI - 3)) / Math.pow(4 - Math.PI, 1.5),
    kurtosis: -(6 * Math.PI ** 2 - 24 * Math.PI + 16) / (4 - Math.PI) ** 2,
    mode: p.sigma,
    median: p.sigma * Math.sqrt(2 * Math.LN2),
  }),
  formulas: {
    notation: tex`X \sim \operatorname{Rayleigh}(\sigma)`,
    parameters: tex`\sigma > 0 \ \text{(scale)}`,
    support: tex`x \in [0, \infty)`,
    pdf: tex`f(x) = \dfrac{x}{\sigma^2}\, e^{-x^2/(2\sigma^2)}`,
    cdf: tex`F(x) = 1 - e^{-x^2/(2\sigma^2)}`,
    mean: tex`\sigma\sqrt{\dfrac{\pi}{2}}`,
    variance: tex`\dfrac{4-\pi}{2}\,\sigma^2`,
    skewness: tex`\dfrac{2\sqrt{\pi}\,(\pi-3)}{(4-\pi)^{3/2}} \approx 0.631`,
    kurtosis: tex`-\dfrac{6\pi^2-24\pi+16}{(4-\pi)^2} \approx 0.245`,
    median: tex`\sigma\sqrt{2\ln 2}`,
    mode: tex`\sigma`,
    entropy: tex`1 + \ln\dfrac{\sigma}{\sqrt2} + \dfrac{\gamma_E}{2}`,
    mgf: tex`1 + \sigma t\, e^{\sigma^2t^2/2}\sqrt{\dfrac{\pi}{2}}\left[\operatorname{erf}\!\left(\dfrac{\sigma t}{\sqrt2}\right)+1\right]`,
  },
};
