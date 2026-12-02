import { niceCeil, quantileByBisection } from '../../math/numeric';
import { randGamma } from '../../math/random';
import { gammaP, lgamma } from '../../math/special';
import type { Params, UnivariateDistribution } from '../types';

const tex = String.raw;

/** Density of Gamma(shape, rate); shared with the chi-square distribution. */
export function gammaPdf(x: number, shape: number, rate: number): number {
  if (x < 0) return 0;
  if (x === 0) return shape < 1 ? Infinity : shape === 1 ? rate : 0;
  return Math.exp(shape * Math.log(rate) + (shape - 1) * Math.log(x) - rate * x - lgamma(shape));
}

const cdf = (x: number, p: Params) => (x <= 0 ? 0 : gammaP(p.alpha, p.beta * x));

export const gamma: UnivariateDistribution = {
  id: 'gamma',
  kind: 'continuous',
  params: [
    { key: 'alpha', symbol: tex`\alpha`, min: 0.5, max: 15, step: 0.1, default: 2 },
    { key: 'beta', symbol: tex`\beta`, min: 0.2, max: 5, step: 0.05, default: 1 },
  ],
  support: () => [0, Infinity],
  domain: (p) => [
    0,
    Math.max(10, niceCeil(quantileByBisection((x) => cdf(x, p), 0.995, [0, Infinity]))),
  ],
  pdf: (x, p) => gammaPdf(x, p.alpha, p.beta),
  cdf,
  sample: (rng, p) => randGamma(rng, p.alpha, p.beta),
  stats: (p) => ({
    mean: p.alpha / p.beta,
    variance: p.alpha / p.beta ** 2,
    skewness: 2 / Math.sqrt(p.alpha),
    kurtosis: 6 / p.alpha,
    mode: p.alpha >= 1 ? (p.alpha - 1) / p.beta : 0,
  }),
  formulas: {
    notation: tex`X \sim \operatorname{Gamma}(\alpha, \beta)`,
    parameters: tex`\alpha > 0 \ \text{(shape)},\quad \beta > 0 \ \text{(rate)}`,
    support: tex`x \in (0, \infty)`,
    pdf: tex`f(x) = \dfrac{\beta^{\alpha}}{\Gamma(\alpha)}\, x^{\alpha-1} e^{-\beta x}`,
    cdf: tex`F(x) = \dfrac{\gamma(\alpha, \beta x)}{\Gamma(\alpha)}`,
    mean: tex`\dfrac{\alpha}{\beta}`,
    variance: tex`\dfrac{\alpha}{\beta^2}`,
    skewness: tex`\dfrac{2}{\sqrt{\alpha}}`,
    kurtosis: tex`\dfrac{6}{\alpha}`,
    median: tex`\text{no closed form}`,
    mode: tex`\dfrac{\alpha-1}{\beta} \ \ (\alpha \ge 1)`,
    entropy: tex`\alpha - \ln\beta + \ln\Gamma(\alpha) + (1-\alpha)\,\psi(\alpha)`,
    mgf: tex`\left(1 - \dfrac{t}{\beta}\right)^{-\alpha},\quad t < \beta`,
  },
};
