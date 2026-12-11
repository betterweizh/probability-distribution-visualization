/**
 * How to work with each distribution in Python (SciPy and NumPy) and in Excel.
 *
 * The code is written once and shared by every language. It is a fixed example
 * built from the default parameters, so it cannot drift from the definitions.
 * The comments beside the code are `usage.note.*` strings in the locale files.
 */

import { defaultParams } from './core';
import type { Distribution, Params } from './types';

/** Size of the random sample drawn in the examples. */
export const SAMPLE_SIZE = 1000;
/** Probability level of the quantile in the examples. */
export const QUANTILE_LEVEL = 0.95;

export type UsageNote =
  | 'pdf'
  | 'pmf'
  | 'cdf'
  | 'quantile'
  | 'quantileDiscrete'
  | 'moments'
  | 'momentsEach'
  | 'sample'
  | 'sampleScipy'
  | 'sampleRowsScipy'
  | 'sampleNumpy'
  | 'jointPdf'
  | 'jointPmf'
  | 'jointCdf'
  | 'covariance'
  | 'scaleNotRate'
  | 'countsTrials'
  | 'countsFailures'
  | 'hypergeomScipy'
  | 'hypergeomNumpy'
  | 'upperExcluded'
  | 'paretoShift'
  | 'sumToOne'
  | 'countsSumToN'
  | 'tFromNormal';

/**
 * One line of Python. An empty `code` with a note is a comment on its own line;
 * an empty `code` without one is a blank line.
 */
export interface CodeLine {
  code: string;
  note?: UsageNote;
  /** The point the note refers to, e.g. "1.5" in "density at x = 1.5". */
  at?: string;
}

export interface ExcelRow {
  note: UsageNote;
  at?: string;
  formula: string;
}

export interface Usage {
  python: CodeLine[];
  /** Empty when Excel has no built-in function for the distribution. */
  excel: ExcelRow[];
}

interface ExcelFormulas {
  pdf: string;
  cdf: string;
  /** Only where Excel has an inverse function. */
  quantile?: string;
  sample?: string;
}

interface UnivariateSpec {
  /** Python assignment of the parameters. */
  params: string;
  /** SciPy expression for the frozen distribution. */
  scipy: string;
  /** A remark on how SciPy and NumPy parameterise the distribution. */
  scipyNote?: UsageNote;
  /** NumPy expression that draws the sample. */
  numpy: string;
  numpyNote?: UsageNote;
  /** The point at which the example evaluates the density and the CDF. */
  at: number;
  excel?: ExcelFormulas;
}

const SIZE = SAMPLE_SIZE;
const Q = QUANTILE_LEVEL;

const IMPORTS: CodeLine[] = [
  { code: 'import numpy as np' },
  { code: 'from scipy import stats' },
  { code: '' },
];
const RNG: CodeLine = { code: 'rng = np.random.default_rng(seed=42)' };
const SCIPY_SAMPLE = `dist.rvs(size=${SIZE}, random_state=rng)`;

const univariate: Record<string, (p: Params) => UnivariateSpec> = {
  bernoulli: (p) => ({
    params: `p = ${p.p}`,
    scipy: 'stats.bernoulli(p)',
    numpy: `rng.binomial(1, p, size=${SIZE})`,
    at: 1,
    excel: {
      pdf: `=BINOM.DIST(1, 1, ${p.p}, FALSE)`,
      cdf: `=BINOM.DIST(1, 1, ${p.p}, TRUE)`,
      quantile: `=BINOM.INV(1, ${p.p}, ${Q})`,
      sample: `=BINOM.INV(1, ${p.p}, RANDARRAY(${SIZE}))`,
    },
  }),
  binomial: (p) => ({
    params: `n, p = ${p.n}, ${p.p}`,
    scipy: 'stats.binom(n, p)',
    numpy: `rng.binomial(n, p, size=${SIZE})`,
    at: 4,
    excel: {
      pdf: `=BINOM.DIST(4, ${p.n}, ${p.p}, FALSE)`,
      cdf: `=BINOM.DIST(4, ${p.n}, ${p.p}, TRUE)`,
      quantile: `=BINOM.INV(${p.n}, ${p.p}, ${Q})`,
      sample: `=BINOM.INV(${p.n}, ${p.p}, RANDARRAY(${SIZE}))`,
    },
  }),
  geometric: (p) => ({
    params: `p = ${p.p}`,
    scipy: 'stats.geom(p)',
    scipyNote: 'countsTrials',
    numpy: `rng.geometric(p, size=${SIZE})`,
    at: 3,
  }),
  'negative-binomial': (p) => ({
    params: `r, p = ${p.r}, ${p.p}`,
    scipy: 'stats.nbinom(r, p)',
    scipyNote: 'countsFailures',
    numpy: `rng.negative_binomial(r, p, size=${SIZE})`,
    at: 4,
    excel: {
      pdf: `=NEGBINOM.DIST(4, ${p.r}, ${p.p}, FALSE)`,
      cdf: `=NEGBINOM.DIST(4, ${p.r}, ${p.p}, TRUE)`,
    },
  }),
  hypergeometric: (p) => ({
    params: `N, K, n = ${p.N}, ${p.K}, ${p.n}`,
    scipy: 'stats.hypergeom(N, K, n)',
    scipyNote: 'hypergeomScipy',
    numpy: `rng.hypergeometric(K, N - K, n, size=${SIZE})`,
    numpyNote: 'hypergeomNumpy',
    at: 4,
    excel: {
      pdf: `=HYPGEOM.DIST(4, ${p.n}, ${p.K}, ${p.N}, FALSE)`,
      cdf: `=HYPGEOM.DIST(4, ${p.n}, ${p.K}, ${p.N}, TRUE)`,
    },
  }),
  poisson: (p) => ({
    params: `lam = ${p.lambda}`,
    scipy: 'stats.poisson(lam)',
    numpy: `rng.poisson(lam, size=${SIZE})`,
    at: 3,
    excel: {
      pdf: `=POISSON.DIST(3, ${p.lambda}, FALSE)`,
      cdf: `=POISSON.DIST(3, ${p.lambda}, TRUE)`,
    },
  }),
  'discrete-uniform': (p) => ({
    params: `a, b = ${p.a}, ${p.b}`,
    scipy: 'stats.randint(a, b + 1)',
    scipyNote: 'upperExcluded',
    numpy: `rng.integers(a, b + 1, size=${SIZE})`,
    at: 4,
  }),

  uniform: (p) => ({
    params: `a, b = ${p.a}, ${p.b}`,
    scipy: 'stats.uniform(loc=a, scale=b - a)',
    numpy: `rng.uniform(a, b, size=${SIZE})`,
    at: 0.3,
  }),
  normal: (p) => ({
    params: `mu, sigma = ${p.mu}, ${p.sigma}`,
    scipy: 'stats.norm(loc=mu, scale=sigma)',
    numpy: `rng.normal(mu, sigma, size=${SIZE})`,
    at: 1,
    excel: {
      pdf: `=NORM.DIST(1, ${p.mu}, ${p.sigma}, FALSE)`,
      cdf: `=NORM.DIST(1, ${p.mu}, ${p.sigma}, TRUE)`,
      quantile: `=NORM.INV(${Q}, ${p.mu}, ${p.sigma})`,
      sample: `=NORM.INV(RANDARRAY(${SIZE}), ${p.mu}, ${p.sigma})`,
    },
  }),
  lognormal: (p) => ({
    params: `mu, sigma = ${p.mu}, ${p.sigma}`,
    scipy: 'stats.lognorm(s=sigma, scale=np.exp(mu))',
    numpy: `rng.lognormal(mu, sigma, size=${SIZE})`,
    at: 1.5,
    excel: {
      pdf: `=LOGNORM.DIST(1.5, ${p.mu}, ${p.sigma}, FALSE)`,
      cdf: `=LOGNORM.DIST(1.5, ${p.mu}, ${p.sigma}, TRUE)`,
      quantile: `=LOGNORM.INV(${Q}, ${p.mu}, ${p.sigma})`,
      sample: `=LOGNORM.INV(RANDARRAY(${SIZE}), ${p.mu}, ${p.sigma})`,
    },
  }),
  exponential: (p) => ({
    params: `lam = ${p.lambda}`,
    scipy: 'stats.expon(scale=1 / lam)',
    scipyNote: 'scaleNotRate',
    numpy: `rng.exponential(1 / lam, size=${SIZE})`,
    at: 1.5,
    excel: {
      pdf: `=EXPON.DIST(1.5, ${p.lambda}, FALSE)`,
      cdf: `=EXPON.DIST(1.5, ${p.lambda}, TRUE)`,
    },
  }),
  gamma: (p) => ({
    params: `alpha, beta = ${p.alpha}, ${p.beta}`,
    scipy: 'stats.gamma(a=alpha, scale=1 / beta)',
    scipyNote: 'scaleNotRate',
    numpy: `rng.gamma(alpha, 1 / beta, size=${SIZE})`,
    at: 1.5,
    excel: {
      pdf: `=GAMMA.DIST(1.5, ${p.alpha}, 1/${p.beta}, FALSE)`,
      cdf: `=GAMMA.DIST(1.5, ${p.alpha}, 1/${p.beta}, TRUE)`,
      quantile: `=GAMMA.INV(${Q}, ${p.alpha}, 1/${p.beta})`,
      sample: `=GAMMA.INV(RANDARRAY(${SIZE}), ${p.alpha}, 1/${p.beta})`,
    },
  }),
  beta: (p) => ({
    params: `alpha, beta = ${p.alpha}, ${p.beta}`,
    scipy: 'stats.beta(alpha, beta)',
    numpy: `rng.beta(alpha, beta, size=${SIZE})`,
    at: 0.3,
    excel: {
      pdf: `=BETA.DIST(0.3, ${p.alpha}, ${p.beta}, FALSE)`,
      cdf: `=BETA.DIST(0.3, ${p.alpha}, ${p.beta}, TRUE)`,
      quantile: `=BETA.INV(${Q}, ${p.alpha}, ${p.beta})`,
      sample: `=BETA.INV(RANDARRAY(${SIZE}), ${p.alpha}, ${p.beta})`,
    },
  }),
  'chi-square': (p) => ({
    params: `k = ${p.k}`,
    scipy: 'stats.chi2(k)',
    numpy: `rng.chisquare(k, size=${SIZE})`,
    at: 2,
    excel: {
      pdf: `=CHISQ.DIST(2, ${p.k}, FALSE)`,
      cdf: `=CHISQ.DIST(2, ${p.k}, TRUE)`,
      quantile: `=CHISQ.INV(${Q}, ${p.k})`,
      sample: `=CHISQ.INV(RANDARRAY(${SIZE}), ${p.k})`,
    },
  }),
  'student-t': (p) => ({
    params: `nu = ${p.nu}`,
    scipy: 'stats.t(nu)',
    numpy: `rng.standard_t(nu, size=${SIZE})`,
    at: 1,
    excel: {
      pdf: `=T.DIST(1, ${p.nu}, FALSE)`,
      cdf: `=T.DIST(1, ${p.nu}, TRUE)`,
      quantile: `=T.INV(${Q}, ${p.nu})`,
      sample: `=T.INV(RANDARRAY(${SIZE}), ${p.nu})`,
    },
  }),
  f: (p) => ({
    params: `d1, d2 = ${p.d1}, ${p.d2}`,
    scipy: 'stats.f(d1, d2)',
    numpy: `rng.f(d1, d2, size=${SIZE})`,
    at: 1.5,
    excel: {
      pdf: `=F.DIST(1.5, ${p.d1}, ${p.d2}, FALSE)`,
      cdf: `=F.DIST(1.5, ${p.d1}, ${p.d2}, TRUE)`,
      quantile: `=F.INV(${Q}, ${p.d1}, ${p.d2})`,
      sample: `=F.INV(RANDARRAY(${SIZE}), ${p.d1}, ${p.d2})`,
    },
  }),
  weibull: (p) => ({
    params: `lam, k = ${p.lambda}, ${p.k}`,
    scipy: 'stats.weibull_min(c=k, scale=lam)',
    numpy: `lam * rng.weibull(k, size=${SIZE})`,
    at: 1,
    excel: {
      pdf: `=WEIBULL.DIST(1, ${p.k}, ${p.lambda}, FALSE)`,
      cdf: `=WEIBULL.DIST(1, ${p.k}, ${p.lambda}, TRUE)`,
    },
  }),
  cauchy: (p) => ({
    params: `x0, gamma = ${p.x0}, ${p.gamma}`,
    scipy: 'stats.cauchy(loc=x0, scale=gamma)',
    numpy: `x0 + gamma * rng.standard_cauchy(size=${SIZE})`,
    at: 1,
  }),
  laplace: (p) => ({
    params: `mu, b = ${p.mu}, ${p.b}`,
    scipy: 'stats.laplace(loc=mu, scale=b)',
    numpy: `rng.laplace(mu, b, size=${SIZE})`,
    at: 1,
  }),
  pareto: (p) => ({
    params: `xm, alpha = ${p.xm}, ${p.alpha}`,
    scipy: 'stats.pareto(b=alpha, scale=xm)',
    numpy: `xm * (1 + rng.pareto(alpha, size=${SIZE}))`,
    numpyNote: 'paretoShift',
    at: 2,
  }),
  logistic: (p) => ({
    params: `mu, s = ${p.mu}, ${p.s}`,
    scipy: 'stats.logistic(loc=mu, scale=s)',
    numpy: `rng.logistic(mu, s, size=${SIZE})`,
    at: 1,
  }),
  rayleigh: (p) => ({
    params: `sigma = ${p.sigma}`,
    scipy: 'stats.rayleigh(scale=sigma)',
    numpy: `rng.rayleigh(sigma, size=${SIZE})`,
    at: 1,
  }),
};

/** The two-dimensional distributions; Excel has no built-in function for any of them. */
const bivariate: Record<string, (p: Params) => CodeLine[]> = {
  'bivariate-normal': (p) => [
    { code: `mu_x, mu_y = ${p.mu1}, ${p.mu2}` },
    { code: `sigma_x, sigma_y, rho = ${p.sigma1}, ${p.sigma2}, ${p.rho}` },
    { code: 'mean = [mu_x, mu_y]' },
    { code: 'cov = [[sigma_x**2, rho * sigma_x * sigma_y],' },
    { code: '       [rho * sigma_x * sigma_y, sigma_y**2]]' },
    { code: 'dist = stats.multivariate_normal(mean, cov)' },
    RNG,
    { code: '' },
    { code: 'dist.pdf([0.5, 1])', note: 'jointPdf', at: '(x, y) = (0.5, 1)' },
    { code: 'dist.cdf([0.5, 1])', note: 'jointCdf', at: '(x, y) = (0.5, 1)' },
    { code: SCIPY_SAMPLE, note: 'sampleRowsScipy' },
    { code: `rng.multivariate_normal(mean, cov, size=${SIZE})`, note: 'sampleNumpy' },
  ],
  'bivariate-t': (p) => [
    { code: `nu, rho = ${p.nu}, ${p.rho}` },
    { code: 'shape = [[1, rho], [rho, 1]]' },
    { code: 'dist = stats.multivariate_t(loc=[0, 0], shape=shape, df=nu)' },
    RNG,
    { code: '' },
    { code: 'dist.pdf([0.5, 1])', note: 'jointPdf', at: '(x, y) = (0.5, 1)' },
    { code: 'dist.cdf([0.5, 1])', note: 'jointCdf', at: '(x, y) = (0.5, 1)' },
    { code: SCIPY_SAMPLE, note: 'sampleRowsScipy' },
    { code: '' },
    { code: '', note: 'tFromNormal' },
    { code: `z = rng.multivariate_normal([0, 0], shape, size=${SIZE})` },
    { code: `z / np.sqrt(rng.chisquare(nu, size=(${SIZE}, 1)) / nu)` },
  ],
  dirichlet: (p) => [
    { code: `alpha = [${p.a1}, ${p.a2}, ${p.a3}]` },
    { code: 'dist = stats.dirichlet(alpha)' },
    RNG,
    { code: '' },
    { code: '', note: 'sumToOne' },
    { code: 'dist.pdf([0.2, 0.3, 0.5])', note: 'jointPdf', at: '(x1, x2, x3) = (0.2, 0.3, 0.5)' },
    { code: 'dist.mean(), dist.var()', note: 'momentsEach' },
    { code: SCIPY_SAMPLE, note: 'sampleRowsScipy' },
    { code: `rng.dirichlet(alpha, size=${SIZE})`, note: 'sampleNumpy' },
  ],
  trinomial: (p) => {
    // Two fixed counts and whatever is left of n for the third.
    const k1 = Math.min(3, p.n);
    const k2 = Math.min(5, p.n - k1);
    const k3 = p.n - k1 - k2;
    return [
      { code: `n, p1, p2 = ${p.n}, ${p.p1}, ${p.p2}` },
      { code: 'p = [p1, p2, 1 - p1 - p2]' },
      { code: 'dist = stats.multinomial(n, p)' },
      RNG,
      { code: '' },
      { code: '', note: 'countsSumToN' },
      {
        code: `dist.pmf([${k1}, ${k2}, ${k3}])`,
        note: 'jointPmf',
        at: `X1 = ${k1}, X2 = ${k2}, X3 = ${k3}`,
      },
      { code: 'dist.cov()', note: 'covariance' },
      { code: SCIPY_SAMPLE, note: 'sampleRowsScipy' },
      { code: `rng.multinomial(n, p, size=${SIZE})`, note: 'sampleNumpy' },
    ];
  },
};

function comment(note: UsageNote | undefined): CodeLine[] {
  return note ? [{ code: '', note }] : [];
}

function univariateUsage(spec: UnivariateSpec, discrete: boolean): Usage {
  const at = String(spec.at);
  const python: CodeLine[] = [
    ...IMPORTS,
    { code: spec.params },
    ...comment(spec.scipyNote),
    { code: `dist = ${spec.scipy}` },
    RNG,
    { code: '' },
    { code: `dist.${discrete ? 'pmf' : 'pdf'}(${at})`, note: discrete ? 'pmf' : 'pdf', at },
    { code: `dist.cdf(${at})`, note: 'cdf', at },
    { code: `dist.ppf(${Q})`, note: discrete ? 'quantileDiscrete' : 'quantile' },
    { code: 'dist.mean(), dist.var()', note: 'moments' },
    { code: SCIPY_SAMPLE, note: 'sampleScipy' },
    ...comment(spec.numpyNote),
    { code: spec.numpy, note: 'sampleNumpy' },
  ];

  const excel: ExcelRow[] = [];
  if (spec.excel) {
    const { pdf, cdf, quantile, sample } = spec.excel;
    excel.push({ note: discrete ? 'pmf' : 'pdf', at, formula: pdf });
    excel.push({ note: 'cdf', at, formula: cdf });
    if (quantile) excel.push({ note: discrete ? 'quantileDiscrete' : 'quantile', formula: quantile });
    if (sample) excel.push({ note: 'sample', formula: sample });
  }
  return { python, excel };
}

/** The worked example for a distribution, or null if none has been written. */
export function usageOf(dist: Distribution): Usage | null {
  const p = defaultParams(dist);
  if (dist.kind === 'bivariate') {
    const lines = bivariate[dist.id];
    return lines ? { python: [...IMPORTS, ...lines(p)], excel: [] } : null;
  }
  const spec = univariate[dist.id];
  return spec ? univariateUsage(spec(p), dist.kind === 'discrete') : null;
}
