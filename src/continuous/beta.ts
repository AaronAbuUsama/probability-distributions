/**
 * Beta distribution functions.
 *
 * The beta distribution is a continuous probability distribution defined on
 * the interval [0, 1], parameterized by two positive shape parameters α and β.
 * It is commonly used to model proportions and probabilities.
 *
 * @example Generate random beta variates
 * ```ts
 * import { rbeta } from "@dao/probability-distributions";
 *
 * // 100 samples from Beta(2, 5)
 * const samples = rbeta(100, { alpha: 2, beta: 5 });
 *
 * // Uniform distribution is Beta(1, 1)
 * const uniform = rbeta(100, { alpha: 1, beta: 1 });
 * ```
 *
 * @module
 */

import type { BetaParams, ContinuousOptions } from "../core/mod.ts";
import {
  defaultRandom,
  validateCount,
  validatePositive,
  validateReal,
} from "../core/mod.ts";
import { rgamma } from "./gamma.ts";

const { log, exp, PI } = Math;

/**
 * Generates random variates from a beta distribution.
 *
 * Uses the relationship with the gamma distribution:
 * If X ~ Gamma(α, 1) and Y ~ Gamma(β, 1), then X/(X+Y) ~ Beta(α, β).
 *
 * @param n - Number of random variates to generate. Must be a positive integer.
 * @param params - Distribution parameters
 * @param params.alpha - First shape parameter (α). Must be positive.
 * @param params.beta - Second shape parameter (β). Must be positive.
 * @param params.ncp - Non-centrality parameter. Default: 0
 * @param options - Generation options
 * @returns Array of random variates from Beta(alpha, beta)
 *
 * @example
 * ```ts
 * // Symmetric around 0.5
 * const symmetric = rbeta(100, { alpha: 2, beta: 2 });
 *
 * // Skewed right
 * const rightSkewed = rbeta(100, { alpha: 2, beta: 8 });
 *
 * // Skewed left
 * const leftSkewed = rbeta(100, { alpha: 8, beta: 2 });
 * ```
 */
export function rbeta(
  n: number,
  params: BetaParams,
  options: ContinuousOptions = {}
): number[] {
  const count = validateCount(n, "n");
  const alpha = validatePositive(params.alpha, "alpha");
  const beta = validatePositive(params.beta, "beta");
  const ncp = validateReal(params.ncp, "ncp", 0);
  const random = options.random ?? defaultRandom;

  const result: number[] = [];

  for (let i = 0; i < count; i++) {
    const g1 = rgamma(1, { shape: alpha, rate: 1 }, { random })[0] ?? 0;
    const g2 = rgamma(1, { shape: beta, rate: 1 }, { random })[0] ?? 0;
    result.push(ncp + g1 / (g1 + g2));
  }

  return result;
}

/**
 * Calculates the probability density function (PDF) of the beta distribution.
 *
 * f(x) = x^(α-1) * (1-x)^(β-1) / B(α, β) for x ∈ (0, 1).
 *
 * @param x - Value at which to evaluate the density
 * @param params - Distribution parameters
 * @param params.alpha - First shape parameter (α). Must be positive.
 * @param params.beta - Second shape parameter (β). Must be positive.
 * @returns The density at x
 *
 * @example
 * ```ts
 * dbeta(0.5, { alpha: 2, beta: 2 }); // 1.5 (peak at center)
 * dbeta(0.5, { alpha: 1, beta: 1 }); // 1 (uniform)
 * dbeta(0, { alpha: 2, beta: 2 });   // 0
 * ```
 */
export function dbeta(x: number, params: BetaParams): number {
  const xVal = validateReal(x, "x");
  const alpha = validatePositive(params.alpha, "alpha");
  const beta = validatePositive(params.beta, "beta");

  if (xVal <= 0 || xVal >= 1) {
    if (xVal === 0 && alpha < 1) {
      return Number.POSITIVE_INFINITY;
    }
    if (xVal === 1 && beta < 1) {
      return Number.POSITIVE_INFINITY;
    }
    return 0;
  }

  const logDensity =
    (alpha - 1) * log(xVal) + (beta - 1) * log(1 - xVal) - logBeta(alpha, beta);

  return exp(logDensity);
}

/**
 * Calculates the cumulative distribution function (CDF) of the beta distribution.
 *
 * Uses the regularized incomplete beta function.
 *
 * @param x - Value at which to evaluate the CDF
 * @param params - Distribution parameters
 * @param params.alpha - First shape parameter (α). Must be positive.
 * @param params.beta - Second shape parameter (β). Must be positive.
 * @returns P(X <= x) where X ~ Beta(alpha, beta)
 *
 * @example
 * ```ts
 * pbeta(0.5, { alpha: 1, beta: 1 }); // 0.5 (uniform)
 * pbeta(0.5, { alpha: 2, beta: 2 }); // 0.5 (symmetric)
 * pbeta(0, { alpha: 2, beta: 2 });   // 0
 * pbeta(1, { alpha: 2, beta: 2 });   // 1
 * ```
 */
export function pbeta(x: number, params: BetaParams): number {
  const xVal = validateReal(x, "x");
  const alpha = validatePositive(params.alpha, "alpha");
  const beta = validatePositive(params.beta, "beta");

  if (xVal <= 0) {
    return 0;
  }
  if (xVal >= 1) {
    return 1;
  }

  return betainc(alpha, beta, xVal);
}

/**
 * Calculates the quantile function (inverse CDF) of the beta distribution.
 *
 * Uses Newton's method to invert the CDF.
 *
 * @param p - Probability value between 0 and 1
 * @param params - Distribution parameters
 * @param params.alpha - First shape parameter (α). Must be positive.
 * @param params.beta - Second shape parameter (β). Must be positive.
 * @returns The quantile x such that P(X <= x) = p
 *
 * @example
 * ```ts
 * qbeta(0.5, { alpha: 1, beta: 1 }); // 0.5 (median of uniform)
 * qbeta(0.5, { alpha: 2, beta: 2 }); // 0.5 (symmetric)
 * qbeta(0, { alpha: 2, beta: 2 });   // 0
 * qbeta(1, { alpha: 2, beta: 2 });   // 1
 * ```
 */
export function qbeta(p: number, params: BetaParams): number {
  const pVal = validateReal(p, "p");
  const _alpha = validatePositive(params.alpha, "alpha");
  const _beta = validatePositive(params.beta, "beta");

  if (pVal < 0 || pVal > 1) {
    throw new RangeError(
      `Parameter 'p' must be between 0 and 1. Received: ${pVal}`
    );
  }

  if (pVal === 0) {
    return 0;
  }
  if (pVal === 1) {
    return 1;
  }

  // Newton's method
  let x = pVal; // Initial guess
  for (let i = 0; i < 100; i++) {
    const fx = pbeta(x, params) - pVal;
    const dfx = dbeta(x, params);
    if (dfx === 0) {
      break;
    }

    const dx = fx / dfx;
    x -= dx;

    // Keep x in bounds
    if (x <= 0) {
      x = 1e-10;
    }
    if (x >= 1) {
      x = 1 - 1e-10;
    }

    if (Math.abs(dx) < 1e-10) {
      break;
    }
  }

  return x;
}

/**
 * Log-beta function: log(B(a, b)) = log(Γ(a)) + log(Γ(b)) - log(Γ(a+b))
 */
function logBeta(a: number, b: number): number {
  return logGamma(a) + logGamma(b) - logGamma(a + b);
}

/**
 * Log-gamma function using Lanczos approximation.
 */
function logGamma(x: number): number {
  const g = 7;
  const c = [
    0.999_999_999_999_809_93, 676.520_368_121_885_1, -1259.139_216_722_402_8,
    771.323_428_777_653_13, -176.615_029_162_140_59, 12.507_343_278_686_905,
    -0.138_571_095_265_720_12, 9.984_369_578_019_571_6e-6,
    1.505_632_735_149_311_6e-7,
  ];

  if (x < 0.5) {
    return log(PI / Math.sin(PI * x)) - logGamma(1 - x);
  }

  x -= 1;
  let a = c[0] ?? 0;
  for (let i = 1; i < g + 2; i++) {
    a += (c[i] ?? 0) / (x + i);
  }

  const t = x + g + 0.5;
  return 0.5 * log(2 * PI) + (x + 0.5) * log(t) - t + log(a);
}

/**
 * Regularized incomplete beta function using continued fraction.
 */
function betainc(a: number, b: number, x: number): number {
  if (x === 0) {
    return 0;
  }
  if (x === 1) {
    return 1;
  }

  // Use symmetry for numerical stability
  if (x > (a + 1) / (a + b + 2)) {
    return 1 - betainc(b, a, 1 - x);
  }

  const bt = exp(
    logGamma(a + b) - logGamma(a) - logGamma(b) + a * log(x) + b * log(1 - x)
  );

  // Continued fraction
  let d = 1 / (1 - ((a + b) * x) / (a + 1));
  let c = 1;
  let result = d;

  for (let m = 1; m <= 100; m++) {
    const m2 = 2 * m;

    // Even step
    let aa = (m * (b - m) * x) / ((a + m2 - 1) * (a + m2));
    d = 1 / (1 + aa * d);
    c = 1 + aa / c;
    result *= c * d;

    // Odd step
    aa = -((a + m) * (a + b + m) * x) / ((a + m2) * (a + m2 + 1));
    d = 1 / (1 + aa * d);
    c = 1 + aa / c;
    const delta = c * d;
    result *= delta;

    if (Math.abs(delta - 1) < 1e-10) {
      break;
    }
  }

  return (bt * result) / a;
}
