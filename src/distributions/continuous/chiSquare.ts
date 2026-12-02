import { niceCeil, quantileByBisection } from '../../math/numeric';
import { randChiSquare } from '../../math/random';
import { gammaP } from '../../math/special';
import type { Params, UnivariateDistribution } from '../types';
import { gammaPdf } from './gamma';

const tex = String.raw;

const cdf = (x: number, p: Params) => (x <= 0 ? 0 : gammaP(p.k / 2, x / 2));

export const chiSquare: UnivariateDistribution = {
  id: 'chi-square',
  kind: 'continuous',
  params: [{ key: 'k', symbol: 'k', min: 1, max: 30, step: 1, default: 3, integer: true }],
  support: () => [0, Infinity],
  domain: (p) => [
    0,
    Math.max(10, niceCeil(quantileByBisection((x) => cdf(x, p), 0.995, [0, Infinity]))),
  ],
  pdf: (x, p) => gammaPdf(x, p.k / 2, 0.5),
  cdf,
  sample: (rng, p) => randChiSquare(rng, p.k),
  stats: (p) => ({
    mean: p.k,
    variance: 2 * p.k,
    skewness: Math.sqrt(8 / p.k),
    kurtosis: 12 / p.k,
    mode: Math.max(p.k - 2, 0),
  }),
  formulas: {
    notation: tex`X \sim \chi^2(k)`,
    parameters: tex`k \in \{1, 2, 3, \dots\} \ \text{(degrees of freedom)}`,
    support: tex`x \in (0, \infty)`,
    pdf: tex`f(x) = \dfrac{1}{2^{k/2}\,\Gamma(k/2)}\, x^{k/2-1} e^{-x/2}`,
    cdf: tex`F(x) = \dfrac{\gamma\!\left(\tfrac{k}{2}, \tfrac{x}{2}\right)}{\Gamma\!\left(\tfrac{k}{2}\right)}`,
    mean: tex`k`,
    variance: tex`2k`,
    skewness: tex`\sqrt{8/k}`,
    kurtosis: tex`\dfrac{12}{k}`,
    median: tex`\approx k\left(1-\dfrac{2}{9k}\right)^{3}`,
    mode: tex`\max(k-2,\, 0)`,
    entropy: tex`\dfrac{k}{2} + \ln\!\left(2\,\Gamma\!\left(\tfrac{k}{2}\right)\right) + \left(1-\dfrac{k}{2}\right)\psi\!\left(\tfrac{k}{2}\right)`,
    mgf: tex`(1-2t)^{-k/2},\quad t < \tfrac12`,
  },
};
