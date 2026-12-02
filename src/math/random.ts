/** Random number generation. A seedable generator keeps samples reproducible. */

export type RNG = () => number;

/** Mulberry32: a small, fast, seedable uniform generator on [0, 1). */
export function mulberry32(seed: number): RNG {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fresh seed for interactive use. */
export function randomSeed(): number {
  return Math.floor(Math.random() * 0x7fffffff);
}

/** Uniform on the open interval (0, 1): never returns exactly 0. */
export function randOpen(rng: RNG): number {
  let u = rng();
  while (u === 0) u = rng();
  return u;
}

/** Standard normal variate (Box–Muller). */
export function randNormal(rng: RNG): number {
  const u = randOpen(rng);
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Gamma(shape, rate) variate (Marsaglia–Tsang). */
export function randGamma(rng: RNG, shape: number, rate = 1): number {
  if (shape < 1) {
    // Boost: Gamma(a) = Gamma(a + 1) * U^(1/a).
    return randGamma(rng, shape + 1, rate) * Math.pow(randOpen(rng), 1 / shape);
  }
  const d = shape - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (;;) {
    const x = randNormal(rng);
    const t = 1 + c * x;
    if (t <= 0) continue;
    const v = t * t * t;
    const u = randOpen(rng);
    if (u < 1 - 0.0331 * x * x * x * x) return (d * v) / rate;
    if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return (d * v) / rate;
  }
}

/** Chi-square variate with k degrees of freedom. */
export function randChiSquare(rng: RNG, k: number): number {
  return randGamma(rng, k / 2, 0.5);
}
