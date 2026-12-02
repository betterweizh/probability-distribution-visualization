import { randNormal } from '../../math/random';
import { normalPdf } from '../../math/special';
import type { BivariateDistribution } from '../types';

const tex = String.raw;

export const bivariateNormal: BivariateDistribution = {
  id: 'bivariate-normal',
  kind: 'bivariate',
  params: [
    { key: 'mu1', symbol: tex`\mu_X`, min: -2, max: 2, step: 0.1, default: 0 },
    { key: 'mu2', symbol: tex`\mu_Y`, min: -2, max: 2, step: 0.1, default: 0 },
    { key: 'sigma1', symbol: tex`\sigma_X`, min: 0.3, max: 2, step: 0.05, default: 1 },
    { key: 'sigma2', symbol: tex`\sigma_Y`, min: 0.3, max: 2, step: 0.05, default: 1 },
    { key: 'rho', symbol: tex`\rho`, min: -0.95, max: 0.95, step: 0.05, default: 0.6 },
  ],
  domain: () => ({ x: [-5, 5], y: [-5, 5] }),
  pdf: (x, y, p) => {
    const zx = (x - p.mu1) / p.sigma1;
    const zy = (y - p.mu2) / p.sigma2;
    const r2 = 1 - p.rho * p.rho;
    const q = (zx * zx - 2 * p.rho * zx * zy + zy * zy) / r2;
    return Math.exp(-0.5 * q) / (2 * Math.PI * p.sigma1 * p.sigma2 * Math.sqrt(r2));
  },
  marginalX: (x, p) => normalPdf((x - p.mu1) / p.sigma1) / p.sigma1,
  marginalY: (y, p) => normalPdf((y - p.mu2) / p.sigma2) / p.sigma2,
  sample: (rng, p) => {
    const z1 = randNormal(rng);
    const z2 = randNormal(rng);
    return [
      p.mu1 + p.sigma1 * z1,
      p.mu2 + p.sigma2 * (p.rho * z1 + Math.sqrt(1 - p.rho * p.rho) * z2),
    ];
  },
  stats: (p) => ({
    meanX: p.mu1,
    meanY: p.mu2,
    varX: p.sigma1 ** 2,
    varY: p.sigma2 ** 2,
    cov: p.rho * p.sigma1 * p.sigma2,
  }),
  formulas: {
    notation: tex`(X, Y) \sim \mathcal{N}_2(\boldsymbol\mu, \Sigma)`,
    parameters: tex`\mu_X, \mu_Y \in \mathbb{R},\quad \sigma_X, \sigma_Y > 0,\quad -1 < \rho < 1`,
    support: tex`(x, y) \in \mathbb{R}^2`,
    pdf: tex`f(x, y) = \dfrac{1}{2\pi\sigma_X\sigma_Y\sqrt{1-\rho^2}} \exp\!\left(-\dfrac{z_X^2 - 2\rho z_X z_Y + z_Y^2}{2(1-\rho^2)}\right),\qquad z_X = \dfrac{x-\mu_X}{\sigma_X},\ z_Y = \dfrac{y-\mu_Y}{\sigma_Y}`,
    marginals: tex`X \sim \mathcal{N}(\mu_X, \sigma_X^2),\qquad Y \sim \mathcal{N}(\mu_Y, \sigma_Y^2)`,
    conditional: tex`Y \mid X = x \ \sim\ \mathcal{N}\!\left(\mu_Y + \rho\dfrac{\sigma_Y}{\sigma_X}(x-\mu_X),\ (1-\rho^2)\sigma_Y^2\right)`,
    mean: tex`\boldsymbol\mu = \begin{pmatrix}\mu_X \\ \mu_Y\end{pmatrix}`,
    covariance: tex`\Sigma = \begin{pmatrix}\sigma_X^2 & \rho\sigma_X\sigma_Y \\ \rho\sigma_X\sigma_Y & \sigma_Y^2\end{pmatrix}`,
  },
};
