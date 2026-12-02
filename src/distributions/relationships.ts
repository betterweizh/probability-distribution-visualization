/**
 * How the distributions relate to one another.
 * `label` is a short LaTeX summary; the explanatory sentence for each edge
 * lives in the locale files under the key returned by relationshipKey().
 */

const tex = String.raw;

export interface Relationship {
  from: string;
  to: string;
  label: string;
}

export const relationships: Relationship[] = [
  { from: 'bernoulli', to: 'binomial', label: tex`\textstyle\sum_{i=1}^{n} X_i` },
  { from: 'bernoulli', to: 'geometric', label: tex`\text{trials until first success}` },
  { from: 'binomial', to: 'poisson', label: tex`n \to \infty,\ np = \lambda` },
  { from: 'binomial', to: 'normal', label: tex`n \to \infty` },
  { from: 'binomial', to: 'trinomial', label: tex`2 \to 3 \text{ categories}` },
  { from: 'hypergeometric', to: 'binomial', label: tex`N \to \infty,\ K/N = p` },
  { from: 'geometric', to: 'negative-binomial', label: tex`\textstyle\sum_{i=1}^{r} (X_i - 1)` },
  { from: 'geometric', to: 'exponential', label: tex`\text{continuous analogue}` },
  { from: 'negative-binomial', to: 'poisson', label: tex`r \to \infty,\ r(1-p)/p = \lambda` },
  { from: 'poisson', to: 'normal', label: tex`\lambda \to \infty` },
  { from: 'poisson', to: 'exponential', label: tex`\text{time between events}` },
  { from: 'discrete-uniform', to: 'uniform', label: tex`\text{continuous analogue}` },
  { from: 'uniform', to: 'exponential', label: tex`-\ln(U)/\lambda` },
  { from: 'uniform', to: 'logistic', label: tex`\ln\dfrac{U}{1-U}` },
  { from: 'beta', to: 'uniform', label: tex`\alpha = \beta = 1` },
  { from: 'beta', to: 'dirichlet', label: tex`2 \to 3 \text{ components}` },
  { from: 'exponential', to: 'gamma', label: tex`\textstyle\sum_{i=1}^{\alpha} X_i` },
  { from: 'exponential', to: 'weibull', label: tex`\lambda X^{1/k}` },
  { from: 'exponential', to: 'laplace', label: tex`X_1 - X_2` },
  { from: 'exponential', to: 'pareto', label: tex`x_m e^{X}` },
  { from: 'weibull', to: 'rayleigh', label: tex`k = 2,\ \lambda = \sigma\sqrt2` },
  { from: 'gamma', to: 'chi-square', label: tex`\alpha = k/2,\ \beta = 1/2` },
  { from: 'gamma', to: 'normal', label: tex`\alpha \to \infty` },
  { from: 'gamma', to: 'beta', label: tex`\dfrac{X}{X+Y}` },
  { from: 'normal', to: 'chi-square', label: tex`\textstyle\sum_{i=1}^{k} Z_i^2` },
  { from: 'normal', to: 'lognormal', label: tex`e^{X}` },
  { from: 'normal', to: 'cauchy', label: tex`Z_1 / Z_2` },
  { from: 'normal', to: 'bivariate-normal', label: tex`\text{two correlated normals}` },
  { from: 'chi-square', to: 'student-t', label: tex`\dfrac{Z}{\sqrt{V/\nu}}` },
  { from: 'chi-square', to: 'f', label: tex`\dfrac{U_1/d_1}{U_2/d_2}` },
  { from: 'chi-square', to: 'rayleigh', label: tex`\sigma\sqrt{X},\ k = 2` },
  { from: 'student-t', to: 'normal', label: tex`\nu \to \infty` },
  { from: 'student-t', to: 'cauchy', label: tex`\nu = 1` },
  { from: 'student-t', to: 'f', label: tex`T^2 \sim F(1, \nu)` },
  { from: 'student-t', to: 'bivariate-t', label: tex`\text{two correlated } t` },
  { from: 'bivariate-t', to: 'bivariate-normal', label: tex`\nu \to \infty` },
];

export function relationshipKey(r: Relationship): string {
  return `${r.from}>${r.to}`;
}

/** Every relationship that involves the given distribution, in either direction. */
export function relationshipsOf(id: string): Relationship[] {
  return relationships.filter((r) => r.from === id || r.to === id);
}

/** Node centres for the relationship map, in a 1000 × 640 coordinate system. */
export const mapLayout: Record<string, [number, number]> = {
  'discrete-uniform': [95, 50],
  uniform: [400, 50],
  trinomial: [160, 115],
  logistic: [300, 115],
  hypergeometric: [90, 180],
  binomial: [270, 205],
  bernoulli: [90, 310],
  poisson: [430, 300],
  geometric: [90, 440],
  'negative-binomial': [260, 535],
  exponential: [540, 440],
  laplace: [410, 580],
  weibull: [540, 590],
  pareto: [660, 515],
  rayleigh: [780, 590],
  gamma: [720, 440],
  lognormal: [600, 350],
  normal: [640, 270],
  'bivariate-normal': [570, 185],
  'bivariate-t': [570, 115],
  beta: [800, 110],
  dirichlet: [915, 50],
  cauchy: [950, 110],
  'student-t': [900, 205],
  'chi-square': [820, 360],
  f: [950, 330],
};

export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 640;
