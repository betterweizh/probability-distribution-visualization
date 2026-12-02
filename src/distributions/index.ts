/**
 * The registry of every distribution on the site.
 * To add one: create its definition file, add it to the right list below,
 * and add its text to each locale in src/i18n/locales/.
 */

import { bivariateNormal } from './bivariate/bivariateNormal';
import { bivariateT } from './bivariate/bivariateT';
import { dirichlet } from './bivariate/dirichlet';
import { trinomial } from './bivariate/trinomial';
import { beta } from './continuous/beta';
import { cauchy } from './continuous/cauchy';
import { chiSquare } from './continuous/chiSquare';
import { exponential } from './continuous/exponential';
import { fDistribution } from './continuous/fDistribution';
import { gamma } from './continuous/gamma';
import { laplace } from './continuous/laplace';
import { logistic } from './continuous/logistic';
import { lognormal } from './continuous/lognormal';
import { normal } from './continuous/normal';
import { pareto } from './continuous/pareto';
import { rayleigh } from './continuous/rayleigh';
import { studentT } from './continuous/studentT';
import { uniform } from './continuous/uniform';
import { weibull } from './continuous/weibull';
import { bernoulli } from './discrete/bernoulli';
import { binomial } from './discrete/binomial';
import { discreteUniform } from './discrete/discreteUniform';
import { geometric } from './discrete/geometric';
import { hypergeometric } from './discrete/hypergeometric';
import { negativeBinomial } from './discrete/negativeBinomial';
import { poisson } from './discrete/poisson';
import type { BivariateDistribution, Distribution, UnivariateDistribution } from './types';

export const discreteDistributions: UnivariateDistribution[] = [
  bernoulli,
  binomial,
  geometric,
  negativeBinomial,
  hypergeometric,
  poisson,
  discreteUniform,
];

export const continuousDistributions: UnivariateDistribution[] = [
  uniform,
  normal,
  lognormal,
  exponential,
  gamma,
  beta,
  chiSquare,
  studentT,
  fDistribution,
  weibull,
  cauchy,
  laplace,
  pareto,
  logistic,
  rayleigh,
];

export const bivariateDistributions: BivariateDistribution[] = [
  bivariateNormal,
  bivariateT,
  dirichlet,
  trinomial,
];

export const univariateDistributions: UnivariateDistribution[] = [
  ...discreteDistributions,
  ...continuousDistributions,
];

export const allDistributions: Distribution[] = [
  ...univariateDistributions,
  ...bivariateDistributions,
];

export type GroupKey = 'discrete' | 'continuous' | 'bivariate';

export const distributionGroups: { key: GroupKey; items: Distribution[] }[] = [
  { key: 'discrete', items: discreteDistributions },
  { key: 'continuous', items: continuousDistributions },
  { key: 'bivariate', items: bivariateDistributions },
];

const byId = new Map(allDistributions.map((d) => [d.id, d]));

export function getDistribution(id: string | undefined): Distribution | undefined {
  return id === undefined ? undefined : byId.get(id);
}
