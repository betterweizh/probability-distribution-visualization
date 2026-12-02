import { randChiSquare } from '../../math/random';
import { betaI, lbeta } from '../../math/special';
import type { UnivariateDistribution } from '../types';

const tex = String.raw;

export const fDistribution: UnivariateDistribution = {
  id: 'f',
  kind: 'continuous',
  params: [
    { key: 'd1', symbol: 'd_1', min: 1, max: 50, step: 1, default: 5, integer: true },
    { key: 'd2', symbol: 'd_2', min: 1, max: 50, step: 1, default: 10, integer: true },
  ],
  support: () => [0, Infinity],
  domain: () => [0, 5],
  pdf: (x, p) => {
    const { d1, d2 } = p;
    if (x < 0) return 0;
    if (x === 0) return d1 < 2 ? Infinity : d1 === 2 ? 1 : 0;
    return Math.exp(
      0.5 * (d1 * Math.log(d1 * x) + d2 * Math.log(d2) - (d1 + d2) * Math.log(d1 * x + d2)) -
        Math.log(x) -
        lbeta(d1 / 2, d2 / 2),
    );
  },
  cdf: (x, p) => (x <= 0 ? 0 : betaI((p.d1 * x) / (p.d1 * x + p.d2), p.d1 / 2, p.d2 / 2)),
  sample: (rng, p) => randChiSquare(rng, p.d1) / p.d1 / (randChiSquare(rng, p.d2) / p.d2),
  stats: (p) => {
    const { d1, d2 } = p;
    return {
      mean: d2 > 2 ? d2 / (d2 - 2) : Infinity,
      variance:
        d2 > 4
          ? (2 * d2 * d2 * (d1 + d2 - 2)) / (d1 * (d2 - 2) ** 2 * (d2 - 4))
          : d2 > 2
            ? Infinity
            : NaN,
      skewness:
        d2 > 6
          ? ((2 * d1 + d2 - 2) * Math.sqrt(8 * (d2 - 4))) /
            ((d2 - 6) * Math.sqrt(d1 * (d1 + d2 - 2)))
          : NaN,
      kurtosis:
        d2 > 8
          ? (12 * (d1 * (5 * d2 - 22) * (d1 + d2 - 2) + (d2 - 4) * (d2 - 2) ** 2)) /
            (d1 * (d2 - 6) * (d2 - 8) * (d1 + d2 - 2))
          : NaN,
      mode: d1 > 2 ? ((d1 - 2) / d1) * (d2 / (d2 + 2)) : 0,
    };
  },
  formulas: {
    notation: tex`X \sim F(d_1, d_2)`,
    parameters: tex`d_1, d_2 > 0 \ \text{(degrees of freedom)}`,
    support: tex`x \in (0, \infty)`,
    pdf: tex`f(x) = \dfrac{1}{x\,B\!\left(\frac{d_1}{2}, \frac{d_2}{2}\right)} \sqrt{\dfrac{(d_1 x)^{d_1}\, d_2^{\,d_2}}{(d_1 x + d_2)^{d_1+d_2}}}`,
    cdf: tex`F(x) = I_{\frac{d_1 x}{d_1 x + d_2}}\!\left(\tfrac{d_1}{2}, \tfrac{d_2}{2}\right)`,
    mean: tex`\dfrac{d_2}{d_2-2} \ \ (d_2 > 2)`,
    variance: tex`\dfrac{2 d_2^2 (d_1+d_2-2)}{d_1 (d_2-2)^2 (d_2-4)} \ \ (d_2 > 4)`,
    skewness: tex`\dfrac{(2d_1+d_2-2)\sqrt{8(d_2-4)}}{(d_2-6)\sqrt{d_1(d_1+d_2-2)}} \ \ (d_2 > 6)`,
    kurtosis: tex`\dfrac{12\left[d_1(5d_2-22)(d_1+d_2-2)+(d_2-4)(d_2-2)^2\right]}{d_1(d_2-6)(d_2-8)(d_1+d_2-2)} \ \ (d_2 > 8)`,
    median: tex`\text{no closed form}`,
    mode: tex`\dfrac{d_1-2}{d_1}\cdot\dfrac{d_2}{d_2+2} \ \ (d_1 > 2)`,
    entropy: tex`\text{no simple closed form}`,
    mgf: tex`\text{does not exist}`,
  },
};
