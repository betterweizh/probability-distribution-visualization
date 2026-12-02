import { randChiSquare, randNormal } from '../../math/random';
import { studentTPdf } from '../continuous/studentT';
import type { BivariateDistribution } from '../types';

const tex = String.raw;

export const bivariateT: BivariateDistribution = {
  id: 'bivariate-t',
  kind: 'bivariate',
  params: [
    { key: 'nu', symbol: tex`\nu`, min: 1, max: 30, step: 0.5, default: 3 },
    { key: 'rho', symbol: tex`\rho`, min: -0.95, max: 0.95, step: 0.05, default: 0.5 },
  ],
  domain: () => ({ x: [-6, 6], y: [-6, 6] }),
  pdf: (x, y, p) => {
    const r2 = 1 - p.rho * p.rho;
    const q = (x * x - 2 * p.rho * x * y + y * y) / r2;
    // Γ((ν+2)/2) / (Γ(ν/2) νπ) simplifies to 1 / (2π).
    return Math.pow(1 + q / p.nu, -(p.nu + 2) / 2) / (2 * Math.PI * Math.sqrt(r2));
  },
  marginalX: (x, p) => studentTPdf(x, p.nu),
  marginalY: (y, p) => studentTPdf(y, p.nu),
  sample: (rng, p) => {
    const z1 = randNormal(rng);
    const z2 = randNormal(rng);
    const scale = Math.sqrt(randChiSquare(rng, p.nu) / p.nu);
    return [z1 / scale, (p.rho * z1 + Math.sqrt(1 - p.rho * p.rho) * z2) / scale];
  },
  stats: (p) => {
    const variance = p.nu > 2 ? p.nu / (p.nu - 2) : p.nu > 1 ? Infinity : NaN;
    return {
      meanX: p.nu > 1 ? 0 : NaN,
      meanY: p.nu > 1 ? 0 : NaN,
      varX: variance,
      varY: variance,
      cov: p.nu > 2 ? p.rho * variance : NaN,
    };
  },
  formulas: {
    notation: tex`(X, Y) \sim t_{\nu}(\mathbf{0}, R)`,
    parameters: tex`\nu > 0 \ \text{(degrees of freedom)},\quad -1 < \rho < 1,\quad R = \begin{pmatrix}1 & \rho \\ \rho & 1\end{pmatrix}`,
    support: tex`(x, y) \in \mathbb{R}^2`,
    pdf: tex`f(x, y) = \dfrac{1}{2\pi\sqrt{1-\rho^2}} \left(1 + \dfrac{x^2 - 2\rho xy + y^2}{\nu(1-\rho^2)}\right)^{-\frac{\nu+2}{2}}`,
    marginals: tex`X \sim t_{\nu},\qquad Y \sim t_{\nu}`,
    conditional: tex`Y \mid X = x \ \sim\ t_{\nu+1}\!\left(\rho x,\ \dfrac{(\nu + x^2)(1-\rho^2)}{\nu+1}\right)`,
    mean: tex`\mathbf{0} \ \ (\nu > 1)`,
    covariance: tex`\dfrac{\nu}{\nu-2}\begin{pmatrix}1 & \rho \\ \rho & 1\end{pmatrix} \ \ (\nu > 2)`,
  },
};
