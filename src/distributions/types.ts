import type { RNG } from '../math/random';

export type Params = Record<string, number>;

/** One adjustable parameter and the range of its slider. */
export interface ParamDef {
  key: string;
  /** LaTeX symbol, e.g. "\\mu". */
  symbol: string;
  min: number;
  max: number;
  step: number;
  default: number;
  integer?: boolean;
}

/**
 * Summary statistics for the current parameters.
 * NaN means "undefined"; Infinity is a legitimate value.
 */
export interface Stats {
  mean: number;
  variance: number;
  skewness: number;
  /** Excess kurtosis. */
  kurtosis: number;
  /** A single mode, several modes, or a short mathematical description. */
  mode: number | number[] | string;
  /** Falls back to the 0.5 quantile when omitted. */
  median?: number;
}

/** LaTeX strings. Prose lives in the locale files, not here. */
export interface Formulas {
  notation: string;
  parameters: string;
  support: string;
  pdf: string;
  cdf: string;
  mean: string;
  variance: string;
  skewness: string;
  kurtosis: string;
  median: string;
  mode: string;
  entropy: string;
  mgf: string;
}

export interface UnivariateDistribution {
  id: string;
  kind: 'continuous' | 'discrete';
  params: ParamDef[];
  /** Repair parameter combinations that violate a joint constraint (e.g. a < b). */
  constrain?: (p: Params, changed?: string) => Params;
  /** Where the density is positive; may be unbounded. */
  support: (p: Params) => [number, number];
  /** Finite range used for plotting. */
  domain: (p: Params) => [number, number];
  /** Density (continuous) or probability mass (discrete). */
  pdf: (x: number, p: Params) => number;
  cdf: (x: number, p: Params) => number;
  /** Closed-form quantile, when one exists. */
  quantile?: (q: number, p: Params) => number;
  /** Direct sampler, when faster than inverting the CDF. */
  sample?: (rng: RNG, p: Params) => number;
  stats: (p: Params) => Stats;
  formulas: Formulas;
}

export interface BivariateStats {
  meanX: number;
  meanY: number;
  varX: number;
  varY: number;
  cov: number;
}

export interface BivariateFormulas {
  notation: string;
  parameters: string;
  support: string;
  pdf: string;
  marginals: string;
  conditional: string;
  mean: string;
  covariance: string;
}

export interface BivariateDistribution {
  id: string;
  kind: 'bivariate';
  /** True when the pair takes integer values (e.g. the trinomial). */
  discrete?: boolean;
  /** Plain-text axis labels; defaults to x and y. */
  axisLabels?: [string, string];
  /** LaTeX names of the two variables; defaults to X and Y. */
  variables?: [string, string];
  params: ParamDef[];
  constrain?: (p: Params, changed?: string) => Params;
  domain: (p: Params) => { x: [number, number]; y: [number, number] };
  pdf: (x: number, y: number, p: Params) => number;
  marginalX: (x: number, p: Params) => number;
  marginalY: (y: number, p: Params) => number;
  sample: (rng: RNG, p: Params) => [number, number];
  stats: (p: Params) => BivariateStats;
  formulas: BivariateFormulas;
}

export type Distribution = UnivariateDistribution | BivariateDistribution;

export type IntervalType = 'between' | 'left' | 'right' | 'outside';

export interface Interval {
  type: IntervalType;
  a: number;
  b: number;
}
