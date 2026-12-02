import type { UnivariateDistribution } from '../types';

const tex = String.raw;

export const pareto: UnivariateDistribution = {
  id: 'pareto',
  kind: 'continuous',
  params: [
    { key: 'xm', symbol: 'x_m', min: 0.5, max: 3, step: 0.1, default: 1 },
    { key: 'alpha', symbol: tex`\alpha`, min: 0.5, max: 6, step: 0.1, default: 3 },
  ],
  support: (p) => [p.xm, Infinity],
  domain: () => [0, 10],
  pdf: (x, p) => (x < p.xm ? 0 : (p.alpha * Math.pow(p.xm, p.alpha)) / Math.pow(x, p.alpha + 1)),
  cdf: (x, p) => (x <= p.xm ? 0 : 1 - Math.pow(p.xm / x, p.alpha)),
  quantile: (q, p) => p.xm * Math.pow(1 - q, -1 / p.alpha),
  stats: (p) => {
    const { xm, alpha: a } = p;
    return {
      mean: a > 1 ? (a * xm) / (a - 1) : Infinity,
      variance: a > 2 ? (xm * xm * a) / ((a - 1) ** 2 * (a - 2)) : a > 1 ? Infinity : NaN,
      skewness: a > 3 ? ((2 * (1 + a)) / (a - 3)) * Math.sqrt((a - 2) / a) : NaN,
      kurtosis: a > 4 ? (6 * (a ** 3 + a ** 2 - 6 * a - 2)) / (a * (a - 3) * (a - 4)) : NaN,
      mode: xm,
      median: xm * Math.pow(2, 1 / a),
    };
  },
  formulas: {
    notation: tex`X \sim \operatorname{Pareto}(x_m, \alpha)`,
    parameters: tex`x_m > 0 \ \text{(scale)},\quad \alpha > 0 \ \text{(shape)}`,
    support: tex`x \in [x_m, \infty)`,
    pdf: tex`f(x) = \dfrac{\alpha\, x_m^{\alpha}}{x^{\alpha+1}}`,
    cdf: tex`F(x) = 1 - \left(\dfrac{x_m}{x}\right)^{\alpha}`,
    mean: tex`\dfrac{\alpha x_m}{\alpha-1} \ \ (\alpha > 1)`,
    variance: tex`\dfrac{x_m^2\,\alpha}{(\alpha-1)^2(\alpha-2)} \ \ (\alpha > 2)`,
    skewness: tex`\dfrac{2(1+\alpha)}{\alpha-3}\sqrt{\dfrac{\alpha-2}{\alpha}} \ \ (\alpha > 3)`,
    kurtosis: tex`\dfrac{6(\alpha^3+\alpha^2-6\alpha-2)}{\alpha(\alpha-3)(\alpha-4)} \ \ (\alpha > 4)`,
    median: tex`x_m\, 2^{1/\alpha}`,
    mode: tex`x_m`,
    entropy: tex`\ln\dfrac{x_m}{\alpha} + 1 + \dfrac{1}{\alpha}`,
    mgf: tex`\text{does not exist for } t > 0`,
  },
};
