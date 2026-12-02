import { randChiSquare, randNormal } from '../../math/random';
import { betaI, lgamma } from '../../math/special';
import type { UnivariateDistribution } from '../types';

const tex = String.raw;

/** Density of the standard Student t distribution; shared with the bivariate t marginals. */
export function studentTPdf(x: number, nu: number): number {
  return Math.exp(
    lgamma((nu + 1) / 2) -
      lgamma(nu / 2) -
      0.5 * Math.log(nu * Math.PI) -
      ((nu + 1) / 2) * Math.log1p((x * x) / nu),
  );
}

/** CDF of the standard Student t distribution. */
export function studentTCdf(x: number, nu: number): number {
  const x2 = x * x;
  if (x2 < nu) {
    // Near the centre, 1 − ν/(ν + x²) would cancel; use the complementary form instead.
    const centre = 0.5 * betaI(x2 / (nu + x2), 0.5, nu / 2);
    return x >= 0 ? 0.5 + centre : 0.5 - centre;
  }
  const tail = 0.5 * betaI(nu / (nu + x2), nu / 2, 0.5);
  return x >= 0 ? 1 - tail : tail;
}

export const studentT: UnivariateDistribution = {
  id: 'student-t',
  kind: 'continuous',
  params: [{ key: 'nu', symbol: tex`\nu`, min: 1, max: 50, step: 0.5, default: 5 }],
  support: () => [-Infinity, Infinity],
  domain: () => [-6, 6],
  pdf: (x, p) => studentTPdf(x, p.nu),
  cdf: (x, p) => studentTCdf(x, p.nu),
  sample: (rng, p) => randNormal(rng) / Math.sqrt(randChiSquare(rng, p.nu) / p.nu),
  stats: (p) => ({
    mean: p.nu > 1 ? 0 : NaN,
    variance: p.nu > 2 ? p.nu / (p.nu - 2) : p.nu > 1 ? Infinity : NaN,
    skewness: p.nu > 3 ? 0 : NaN,
    kurtosis: p.nu > 4 ? 6 / (p.nu - 4) : p.nu > 2 ? Infinity : NaN,
    mode: 0,
    median: 0,
  }),
  formulas: {
    notation: tex`X \sim t_{\nu}`,
    parameters: tex`\nu > 0 \ \text{(degrees of freedom)}`,
    support: tex`x \in \mathbb{R}`,
    pdf: tex`f(x) = \dfrac{\Gamma\!\left(\frac{\nu+1}{2}\right)}{\sqrt{\nu\pi}\;\Gamma\!\left(\frac{\nu}{2}\right)} \left(1+\dfrac{x^2}{\nu}\right)^{-\frac{\nu+1}{2}}`,
    cdf: tex`F(x) = 1 - \tfrac12 I_{\frac{\nu}{\nu+x^2}}\!\left(\tfrac{\nu}{2}, \tfrac12\right) \ \ (x \ge 0),\qquad F(-x) = 1 - F(x)`,
    mean: tex`0 \ \ (\nu > 1)`,
    variance: tex`\dfrac{\nu}{\nu-2} \ \ (\nu > 2)`,
    skewness: tex`0 \ \ (\nu > 3)`,
    kurtosis: tex`\dfrac{6}{\nu-4} \ \ (\nu > 4)`,
    median: tex`0`,
    mode: tex`0`,
    entropy: tex`\dfrac{\nu+1}{2}\left[\psi\!\left(\tfrac{\nu+1}{2}\right)-\psi\!\left(\tfrac{\nu}{2}\right)\right] + \ln\!\left[\sqrt{\nu}\,B\!\left(\tfrac{\nu}{2},\tfrac12\right)\right]`,
    mgf: tex`\text{does not exist}`,
  },
};
