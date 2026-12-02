import { randGamma } from '../../math/random';
import { betaI, lbeta } from '../../math/special';
import type { Stats, UnivariateDistribution } from '../types';

const tex = String.raw;

/** Density of Beta(a, b); shared with the Dirichlet marginals. */
export function betaPdf(x: number, a: number, b: number): number {
  if (x < 0 || x > 1) return 0;
  if (x === 0) return a < 1 ? Infinity : a === 1 ? b : 0;
  if (x === 1) return b < 1 ? Infinity : b === 1 ? a : 0;
  return Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log1p(-x) - lbeta(a, b));
}

function betaMode(a: number, b: number): Stats['mode'] {
  if (a > 1 && b > 1) return (a - 1) / (a + b - 2);
  if (a === 1 && b === 1) return '[0, 1]';
  if (a < 1 && b < 1) return [0, 1];
  return a <= 1 && b >= 1 ? 0 : 1;
}

export const beta: UnivariateDistribution = {
  id: 'beta',
  kind: 'continuous',
  params: [
    { key: 'alpha', symbol: tex`\alpha`, min: 0.2, max: 10, step: 0.1, default: 2 },
    { key: 'beta', symbol: tex`\beta`, min: 0.2, max: 10, step: 0.1, default: 5 },
  ],
  support: () => [0, 1],
  domain: () => [0, 1],
  pdf: (x, p) => betaPdf(x, p.alpha, p.beta),
  cdf: (x, p) => betaI(x, p.alpha, p.beta),
  sample: (rng, p) => {
    const g1 = randGamma(rng, p.alpha);
    const g2 = randGamma(rng, p.beta);
    return g1 / (g1 + g2);
  },
  stats: (p) => {
    const a = p.alpha;
    const b = p.beta;
    const s = a + b;
    return {
      mean: a / s,
      variance: (a * b) / (s * s * (s + 1)),
      skewness: (2 * (b - a) * Math.sqrt(s + 1)) / ((s + 2) * Math.sqrt(a * b)),
      kurtosis:
        (6 * ((a - b) ** 2 * (s + 1) - a * b * (s + 2))) / (a * b * (s + 2) * (s + 3)),
      mode: betaMode(a, b),
    };
  },
  formulas: {
    notation: tex`X \sim \operatorname{Beta}(\alpha, \beta)`,
    parameters: tex`\alpha > 0,\quad \beta > 0`,
    support: tex`x \in [0, 1]`,
    pdf: tex`f(x) = \dfrac{x^{\alpha-1}(1-x)^{\beta-1}}{B(\alpha, \beta)},\qquad B(\alpha,\beta) = \dfrac{\Gamma(\alpha)\Gamma(\beta)}{\Gamma(\alpha+\beta)}`,
    cdf: tex`F(x) = I_x(\alpha, \beta)`,
    mean: tex`\dfrac{\alpha}{\alpha+\beta}`,
    variance: tex`\dfrac{\alpha\beta}{(\alpha+\beta)^2(\alpha+\beta+1)}`,
    skewness: tex`\dfrac{2(\beta-\alpha)\sqrt{\alpha+\beta+1}}{(\alpha+\beta+2)\sqrt{\alpha\beta}}`,
    kurtosis: tex`\dfrac{6\left[(\alpha-\beta)^2(\alpha+\beta+1)-\alpha\beta(\alpha+\beta+2)\right]}{\alpha\beta(\alpha+\beta+2)(\alpha+\beta+3)}`,
    median: tex`\approx \dfrac{\alpha-\tfrac13}{\alpha+\beta-\tfrac23} \ \ (\alpha,\beta > 1)`,
    mode: tex`\dfrac{\alpha-1}{\alpha+\beta-2} \ \ (\alpha,\beta > 1)`,
    entropy: tex`\ln B(\alpha,\beta) - (\alpha-1)\psi(\alpha) - (\beta-1)\psi(\beta) + (\alpha+\beta-2)\psi(\alpha+\beta)`,
    mgf: tex`1 + \sum_{k=1}^{\infty}\left(\prod_{r=0}^{k-1}\dfrac{\alpha+r}{\alpha+\beta+r}\right)\dfrac{t^k}{k!}`,
  },
};
