import { randGamma } from '../../math/random';
import { lgamma } from '../../math/special';
import { betaPdf } from '../continuous/beta';
import type { BivariateDistribution, ParamDef } from '../types';

const tex = String.raw;

const concentration = (index: number, value: number): ParamDef => ({
  key: `a${index}`,
  symbol: tex`\alpha_${index}`,
  min: 0.5,
  max: 10,
  step: 0.1,
  default: value,
});

/** Dirichlet with three components, shown through its first two coordinates. */
export const dirichlet: BivariateDistribution = {
  id: 'dirichlet',
  kind: 'bivariate',
  axisLabels: ['x₁', 'x₂'],
  variables: ['X_1', 'X_2'],
  params: [concentration(1, 2), concentration(2, 3), concentration(3, 4)],
  domain: () => ({ x: [0, 1], y: [0, 1] }),
  pdf: (x, y, p) => {
    const z = 1 - x - y;
    if (x <= 0 || y <= 0 || z <= 0) return 0;
    return Math.exp(
      lgamma(p.a1 + p.a2 + p.a3) -
        lgamma(p.a1) -
        lgamma(p.a2) -
        lgamma(p.a3) +
        (p.a1 - 1) * Math.log(x) +
        (p.a2 - 1) * Math.log(y) +
        (p.a3 - 1) * Math.log(z),
    );
  },
  marginalX: (x, p) => betaPdf(x, p.a1, p.a2 + p.a3),
  marginalY: (y, p) => betaPdf(y, p.a2, p.a1 + p.a3),
  sample: (rng, p) => {
    const g1 = randGamma(rng, p.a1);
    const g2 = randGamma(rng, p.a2);
    const g3 = randGamma(rng, p.a3);
    const total = g1 + g2 + g3;
    return [g1 / total, g2 / total];
  },
  stats: (p) => {
    const a0 = p.a1 + p.a2 + p.a3;
    const denominator = a0 * a0 * (a0 + 1);
    return {
      meanX: p.a1 / a0,
      meanY: p.a2 / a0,
      varX: (p.a1 * (a0 - p.a1)) / denominator,
      varY: (p.a2 * (a0 - p.a2)) / denominator,
      cov: (-p.a1 * p.a2) / denominator,
    };
  },
  formulas: {
    notation: tex`(X_1, X_2, X_3) \sim \operatorname{Dir}(\alpha_1, \alpha_2, \alpha_3)`,
    parameters: tex`\alpha_1, \alpha_2, \alpha_3 > 0,\quad \alpha_0 = \alpha_1+\alpha_2+\alpha_3`,
    support: tex`x_1, x_2, x_3 > 0,\quad x_1 + x_2 + x_3 = 1 \quad (\text{plotted: } x = x_1,\ y = x_2)`,
    pdf: tex`f(x_1, x_2) = \dfrac{\Gamma(\alpha_0)}{\Gamma(\alpha_1)\Gamma(\alpha_2)\Gamma(\alpha_3)}\; x_1^{\alpha_1-1}\, x_2^{\alpha_2-1}\, (1-x_1-x_2)^{\alpha_3-1}`,
    marginals: tex`X_i \sim \operatorname{Beta}(\alpha_i,\ \alpha_0-\alpha_i)`,
    conditional: tex`\dfrac{X_2}{1-x_1} \,\Big|\, X_1 = x_1 \ \sim\ \operatorname{Beta}(\alpha_2, \alpha_3)`,
    mean: tex`\mathbb{E}[X_i] = \dfrac{\alpha_i}{\alpha_0}`,
    covariance: tex`\operatorname{Var}(X_i) = \dfrac{\alpha_i(\alpha_0-\alpha_i)}{\alpha_0^2(\alpha_0+1)},\qquad \operatorname{Cov}(X_i, X_j) = \dfrac{-\alpha_i\alpha_j}{\alpha_0^2(\alpha_0+1)}`,
  },
};
