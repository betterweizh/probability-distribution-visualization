import type { UnivariateDistribution } from '../types';

const tex = String.raw;

export const cauchy: UnivariateDistribution = {
  id: 'cauchy',
  kind: 'continuous',
  params: [
    { key: 'x0', symbol: 'x_0', min: -4, max: 4, step: 0.1, default: 0 },
    { key: 'gamma', symbol: tex`\gamma`, min: 0.2, max: 3, step: 0.05, default: 1 },
  ],
  support: () => [-Infinity, Infinity],
  domain: () => [-10, 10],
  pdf: (x, p) => {
    const z = (x - p.x0) / p.gamma;
    return 1 / (Math.PI * p.gamma * (1 + z * z));
  },
  cdf: (x, p) => 0.5 + Math.atan((x - p.x0) / p.gamma) / Math.PI,
  quantile: (q, p) => p.x0 + p.gamma * Math.tan(Math.PI * (q - 0.5)),
  stats: (p) => ({
    mean: NaN,
    variance: NaN,
    skewness: NaN,
    kurtosis: NaN,
    mode: p.x0,
    median: p.x0,
  }),
  formulas: {
    notation: tex`X \sim \operatorname{Cauchy}(x_0, \gamma)`,
    parameters: tex`x_0 \in \mathbb{R} \ \text{(location)},\quad \gamma > 0 \ \text{(scale)}`,
    support: tex`x \in \mathbb{R}`,
    pdf: tex`f(x) = \dfrac{1}{\pi\gamma\left[1+\left(\dfrac{x-x_0}{\gamma}\right)^2\right]}`,
    cdf: tex`F(x) = \dfrac12 + \dfrac{1}{\pi}\arctan\!\left(\dfrac{x-x_0}{\gamma}\right)`,
    mean: tex`\text{undefined}`,
    variance: tex`\text{undefined}`,
    skewness: tex`\text{undefined}`,
    kurtosis: tex`\text{undefined}`,
    median: tex`x_0`,
    mode: tex`x_0`,
    entropy: tex`\ln(4\pi\gamma)`,
    mgf: tex`\text{does not exist};\quad \varphi(t) = e^{\,i x_0 t - \gamma|t|}`,
  },
};
