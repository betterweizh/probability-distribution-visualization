import { niceCeil } from '../../math/numeric';
import { gamma as gammaFn } from '../../math/special';
import type { Params, UnivariateDistribution } from '../types';

const tex = String.raw;

const quantile = (q: number, p: Params) => p.lambda * Math.pow(-Math.log1p(-q), 1 / p.k);

export const weibull: UnivariateDistribution = {
  id: 'weibull',
  kind: 'continuous',
  params: [
    { key: 'lambda', symbol: tex`\lambda`, min: 0.5, max: 5, step: 0.1, default: 1 },
    { key: 'k', symbol: 'k', min: 0.5, max: 5, step: 0.1, default: 1.5 },
  ],
  support: () => [0, Infinity],
  domain: (p) => [0, Math.max(5, niceCeil(quantile(0.99, p)))],
  pdf: (x, p) => {
    const { lambda, k } = p;
    if (x < 0) return 0;
    if (x === 0) return k < 1 ? Infinity : k === 1 ? 1 / lambda : 0;
    const z = x / lambda;
    return (k / lambda) * Math.pow(z, k - 1) * Math.exp(-Math.pow(z, k));
  },
  cdf: (x, p) => (x <= 0 ? 0 : -Math.expm1(-Math.pow(x / p.lambda, p.k))),
  quantile,
  stats: (p) => {
    const { lambda, k } = p;
    const g1 = gammaFn(1 + 1 / k);
    const g2 = gammaFn(1 + 2 / k);
    const g3 = gammaFn(1 + 3 / k);
    const g4 = gammaFn(1 + 4 / k);
    const variance = g2 - g1 * g1;
    return {
      mean: lambda * g1,
      variance: lambda * lambda * variance,
      skewness: (g3 - 3 * g1 * g2 + 2 * g1 ** 3) / Math.pow(variance, 1.5),
      kurtosis: (g4 - 4 * g1 * g3 + 6 * g1 * g1 * g2 - 3 * g1 ** 4) / variance ** 2 - 3,
      mode: k > 1 ? lambda * Math.pow((k - 1) / k, 1 / k) : 0,
      median: lambda * Math.pow(Math.LN2, 1 / k),
    };
  },
  formulas: {
    notation: tex`X \sim \operatorname{Weibull}(\lambda, k)`,
    parameters: tex`\lambda > 0 \ \text{(scale)},\quad k > 0 \ \text{(shape)}`,
    support: tex`x \in [0, \infty)`,
    pdf: tex`f(x) = \dfrac{k}{\lambda}\left(\dfrac{x}{\lambda}\right)^{k-1} e^{-(x/\lambda)^k}`,
    cdf: tex`F(x) = 1 - e^{-(x/\lambda)^k}`,
    mean: tex`\lambda\,\Gamma\!\left(1+\tfrac1k\right)`,
    variance: tex`\lambda^2\left[\Gamma\!\left(1+\tfrac2k\right)-\Gamma\!\left(1+\tfrac1k\right)^2\right]`,
    skewness: tex`\dfrac{\Gamma_3 - 3\Gamma_1\Gamma_2 + 2\Gamma_1^3}{\left(\Gamma_2-\Gamma_1^2\right)^{3/2}},\quad \Gamma_i = \Gamma\!\left(1+\tfrac{i}{k}\right)`,
    kurtosis: tex`\dfrac{\Gamma_4 - 4\Gamma_1\Gamma_3 + 6\Gamma_1^2\Gamma_2 - 3\Gamma_1^4}{\left(\Gamma_2-\Gamma_1^2\right)^{2}} - 3`,
    median: tex`\lambda(\ln 2)^{1/k}`,
    mode: tex`\lambda\left(\dfrac{k-1}{k}\right)^{1/k} \ \ (k > 1)`,
    entropy: tex`\gamma_E\left(1-\tfrac1k\right) + \ln\dfrac{\lambda}{k} + 1`,
    mgf: tex`\sum_{n=0}^{\infty}\dfrac{t^n\lambda^n}{n!}\,\Gamma\!\left(1+\tfrac{n}{k}\right) \ \ (k \ge 1)`,
  },
};
