/** Small numerical helpers shared by the distributions and the charts. */

export function linspace(a: number, b: number, n: number): number[] {
  if (n <= 1) return [a];
  const out = new Array<number>(n);
  const step = (b - a) / (n - 1);
  for (let i = 0; i < n; i++) out[i] = a + i * step;
  out[n - 1] = b;
  return out;
}

export function clamp(x: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, x));
}

/** Composite Simpson rule on [a, b] with n (even) sub-intervals. */
export function simpson(f: (x: number) => number, a: number, b: number, n = 2000): number {
  const m = n % 2 === 0 ? n : n + 1;
  const h = (b - a) / m;
  let sum = f(a) + f(b);
  for (let i = 1; i < m; i++) sum += f(a + i * h) * (i % 2 === 0 ? 2 : 4);
  return (sum * h) / 3;
}

/**
 * Invert a continuous, non-decreasing CDF by bisection.
 * The support may be unbounded on either side.
 */
export function quantileByBisection(
  cdf: (x: number) => number,
  q: number,
  support: [number, number],
): number {
  let [lo, hi] = support;
  if (q <= 0) return lo;
  if (q >= 1) return hi;
  const anchor = Number.isFinite(lo) ? lo : Number.isFinite(hi) ? hi : 0;
  if (!Number.isFinite(lo)) {
    let w = 1;
    lo = anchor - w;
    while (cdf(lo) > q && w < 1e300) {
      w *= 2;
      lo = anchor - w;
    }
  }
  if (!Number.isFinite(hi)) {
    let w = 1;
    hi = anchor + w;
    while (cdf(hi) < q && w < 1e300) {
      w *= 2;
      hi = anchor + w;
    }
  }
  for (let i = 0; i < 200; i++) {
    const mid = 0.5 * (lo + hi);
    if (cdf(mid) < q) lo = mid;
    else hi = mid;
    if (hi - lo <= 1e-14 * Math.max(1, Math.abs(mid))) break;
  }
  return 0.5 * (lo + hi);
}

/** Smallest integer k in [lo, hi] with P(X <= k) >= q, by walking up the PMF. */
export function quantileByWalking(
  pmf: (k: number) => number,
  q: number,
  support: [number, number],
): number {
  const [lo, hi] = support;
  if (q <= 0) return lo;
  let cumulative = 0;
  const limit = Math.min(hi, lo + 1e6);
  for (let k = lo; k <= limit; k++) {
    cumulative += pmf(k);
    if (cumulative >= q - 1e-12) return k;
  }
  return limit;
}

/** Round up to the next 1, 2 or 5 times a power of ten. */
export function niceCeil(x: number): number {
  if (!(x > 0) || !Number.isFinite(x)) return 1;
  const power = Math.pow(10, Math.floor(Math.log10(x)));
  const fraction = x / power;
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return nice * power;
}

/** Round to a step, removing floating-point dust. */
export function roundTo(x: number, step: number): number {
  const decimals = Math.max(0, Math.ceil(-Math.log10(step)) + 2);
  return Number((Math.round(x / step) * step).toFixed(decimals));
}

/** Compact, human-readable number: about four significant digits. */
export function formatNumber(x: number, digits = 4): string {
  if (Number.isNaN(x)) return '—';
  if (x === Infinity) return '∞';
  if (x === -Infinity) return '−∞';
  if (x === 0) return '0';
  const abs = Math.abs(x);
  let text: string;
  if (abs >= 1e6 || abs < 1e-4) {
    text = x.toExponential(digits - 1).replace(/\.?0+e/, 'e').replace('e+', 'e');
  } else {
    text = String(Number(x.toPrecision(digits)));
  }
  return text.replace('-', '−');
}

/**
 * A number as LaTeX. Very small and very large values become a × 10^b:
 * written as "1e-5" they would be typeset as 1 times e minus 5.
 */
export function texNumber(x: number): string {
  return formatNumber(x)
    .replace(/−/g, '-')
    .replace(/e(-?\d+)$/, String.raw` \times 10^{$1}`);
}

/** Number of elements of a sorted array that are <= x. */
export function countAtMost(sorted: ArrayLike<number>, x: number): number {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (sorted[mid] <= x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
