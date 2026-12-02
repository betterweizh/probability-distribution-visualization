import { quantileByWalking } from '../../math/numeric';
import { lgamma } from '../../math/special';
import { cdfFromPmf } from '../core';
import type { Params, UnivariateDistribution } from '../types';
import { modeFromThreshold } from './binomial';

const tex = String.raw;

const pmf = (k: number, p: Params) =>
  !Number.isInteger(k) || k < 0 ? 0 : Math.exp(k * Math.log(p.lambda) - p.lambda - lgamma(k + 1));
const support = (): [number, number] => [0, Infinity];

export const poisson: UnivariateDistribution = {
  id: 'poisson',
  kind: 'discrete',
  params: [{ key: 'lambda', symbol: tex`\lambda`, min: 0.1, max: 40, step: 0.1, default: 4 }],
  support,
  domain: (p) => [0, Math.max(12, quantileByWalking((k) => pmf(k, p), 0.9995, support()))],
  pdf: pmf,
  cdf: cdfFromPmf(pmf, support),
  stats: (p) => ({
    mean: p.lambda,
    variance: p.lambda,
    skewness: 1 / Math.sqrt(p.lambda),
    kurtosis: 1 / p.lambda,
    mode: modeFromThreshold(p.lambda),
  }),
  formulas: {
    notation: tex`X \sim \operatorname{Pois}(\lambda)`,
    parameters: tex`\lambda > 0 \ \text{(rate)}`,
    support: tex`k \in \{0, 1, 2, \dots\}`,
    pdf: tex`P(X = k) = \dfrac{\lambda^k e^{-\lambda}}{k!}`,
    cdf: tex`F(k) = e^{-\lambda}\sum_{i=0}^{\lfloor k \rfloor}\dfrac{\lambda^i}{i!} = Q(\lfloor k \rfloor + 1,\ \lambda)`,
    mean: tex`\lambda`,
    variance: tex`\lambda`,
    skewness: tex`\dfrac{1}{\sqrt{\lambda}}`,
    kurtosis: tex`\dfrac{1}{\lambda}`,
    median: tex`\approx \left\lfloor \lambda + \tfrac13 - \tfrac{1}{50\lambda} \right\rfloor`,
    mode: tex`\lfloor \lambda \rfloor \ \ (\text{and } \lambda - 1 \text{ if } \lambda \in \mathbb{Z})`,
    entropy: tex`\approx \tfrac12\ln(2\pi e\lambda) \ \ (\lambda \text{ large})`,
    mgf: tex`\exp\!\left(\lambda(e^{t}-1)\right)`,
  },
};
