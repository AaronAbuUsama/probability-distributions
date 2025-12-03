/**
 * Poisson distribution functions.
 *
 * The Poisson distribution models the number of events occurring in a fixed
 * interval of time or space, given a constant average rate of occurrence.
 *
 * @example Generate random Poisson variates
 * ```ts
 * import { rpois } from "@dao/probability-distributions";
 *
 * // 100 samples with lambda = 5
 * const samples = rpois(100, { lambda: 5 });
 * ```
 *
 * @module
 */

import type { DiscreteOptions, PoissonParams } from "../core/mod.ts";
import { defaultRandom, validateCount, validatePositive } from "../core/mod.ts";

const { log, exp, floor, sqrt, PI } = Math;

/**
 * Generates random variates from a Poisson distribution.
 *
 * Uses the inverse transform method for small λ, and an approximation
 * based on the normal distribution for larger λ.
 *
 * @param n - Number of random variates to generate. Must be a positive integer.
 * @param params - Distribution parameters
 * @param params.lambda - Rate parameter (λ). Must be positive.
 * @param options - Generation options
 * @returns Array of random variates from Poisson(lambda)
 *
 * @example
 * ```ts
 * const samples = rpois(100, { lambda: 10 });
 * // Mean ≈ 10, Variance ≈ 10
 * ```
 */
export function rpois(
  n: number,
  params: PoissonParams,
  options: DiscreteOptions = {}
): number[] {
  const count = validateCount(n, "n");
  const lambda = validatePositive(params.lambda, "lambda");
  const random = options.random ?? defaultRandom;

  const result: number[] = [];

  for (let i = 0; i < count; i++) {
    if (lambda < 30) {
      // Inverse transform method for small lambda
      const L = exp(-lambda);
      let p = 1;
      let k = 0;
      do {
        k++;
        p *= random();
      } while (p > L);
      result.push(k - 1);
    } else {
      // Normal approximation for large lambda
      // Use sum of Bernoulli trials
      const samples = 10_000;
      const p = lambda / samples;
      let k = 0;
      for (let j = 0; j < samples; j++) {
        if (random() < p) {
          k++;
        }
      }
      result.push(k);
    }
  }

  return result;
}

/**
 * Calculates the probability mass function (PMF) of the Poisson distribution.
 *
 * P(X = k) = (λ^k * e^(-λ)) / k!
 *
 * @param x - Value at which to evaluate the PMF. Must be a non-negative integer.
 * @param params - Distribution parameters
 * @param params.lambda - Rate parameter (λ). Must be positive.
 * @returns P(X = x) where X ~ Poisson(lambda)
 *
 * @example
 * ```ts
 * dpois(5, { lambda: 5 });  // ≈ 0.175 (mode)
 * dpois(0, { lambda: 5 });  // ≈ 0.0067
 * dpois(10, { lambda: 5 }); // ≈ 0.018
 * ```
 */
export function dpois(x: number, params: PoissonParams): number {
  const lambda = validatePositive(params.lambda, "lambda");

  // Handle non-integer and negative values
  const k = Math.floor(x);
  if (k < 0 || !Number.isFinite(x)) {
    return 0;
  }

  // Degenerate case
  if (lambda === 0) {
    return k === 0 ? 1 : 0;
  }

  // Use log space for numerical stability
  const logProb = k * log(lambda) - lambda - logFactorial(k);
  return exp(logProb);
}

/**
 * Calculates the cumulative distribution function (CDF) of the Poisson distribution.
 *
 * P(X <= k) = Σ P(X = i) for i = 0 to k
 *
 * @param x - Value at which to evaluate the CDF
 * @param params - Distribution parameters
 * @param params.lambda - Rate parameter (λ). Must be positive.
 * @returns P(X <= x) where X ~ Poisson(lambda)
 *
 * @example
 * ```ts
 * ppois(5, { lambda: 5 });   // ≈ 0.616
 * ppois(10, { lambda: 5 });  // ≈ 0.986
 * ```
 */
export function ppois(x: number, params: PoissonParams): number {
  const k = floor(x);
  const _lambda = validatePositive(params.lambda, "lambda");

  if (k < 0) {
    return 0;
  }

  // Sum PMF values
  let sum = 0;
  for (let i = 0; i <= k; i++) {
    sum += dpois(i, params);
  }

  return Math.min(sum, 1); // Ensure we don't exceed 1 due to floating point
}

/**
 * Calculates the quantile function (inverse CDF) of the Poisson distribution.
 *
 * Returns the smallest k such that P(X <= k) >= p.
 *
 * @param p - Probability value between 0 and 1
 * @param params - Distribution parameters
 * @param params.lambda - Rate parameter (λ). Must be positive.
 * @returns The quantile k such that P(X <= k) >= p
 *
 * @example
 * ```ts
 * qpois(0.5, { lambda: 5 });   // 5 (median)
 * qpois(0.95, { lambda: 5 });  // 9
 * ```
 */
export function qpois(p: number, params: PoissonParams): number {
  if (p < 0 || p > 1) {
    throw new RangeError(
      `Parameter 'p' must be between 0 and 1. Received: ${p}`
    );
  }

  const lambda = validatePositive(params.lambda, "lambda");

  if (p === 0) {
    return 0;
  }
  if (p === 1) {
    return Number.POSITIVE_INFINITY;
  }

  // Search for the quantile
  let cumProb = 0;
  let k = 0;
  const maxK = lambda + 20 * sqrt(lambda); // Reasonable upper bound

  while (k < maxK) {
    cumProb += dpois(k, params);
    if (cumProb >= p) {
      return k;
    }
    k++;
  }

  return k;
}

/**
 * Log factorial using Stirling's approximation for large n.
 */
function logFactorial(n: number): number {
  if (n < 0) {
    return Number.NEGATIVE_INFINITY;
  }
  if (n <= 1) {
    return 0;
  }

  if (n < 20) {
    let result = 0;
    for (let i = 2; i <= n; i++) {
      result += log(i);
    }
    return result;
  }

  // Stirling's approximation
  return (
    0.5 * log(2 * PI * n) + n * (log(n) - 1) + 1 / (12 * n) - 1 / (360 * n ** 3)
  );
}
