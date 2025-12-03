/**
 * Uniform distribution functions.
 *
 * The uniform distribution is a continuous probability distribution where
 * all values in an interval [min, max] are equally likely.
 *
 * @example Generate random uniform variates
 * ```ts
 * import { runif } from "@dao/probability-distributions";
 *
 * // 100 samples from U(0, 1)
 * const samples = runif(100);
 *
 * // 50 samples from U(10, 20)
 * const customSamples = runif(50, { min: 10, max: 20 });
 * ```
 *
 * @module
 */

import type { ContinuousOptions, UniformParams } from "../core/mod.ts";
import {
  defaultRandom,
  ValidationError,
  validateCount,
  validateReal,
} from "../core/mod.ts";

/**
 * Generates random variates from a uniform distribution.
 *
 * @param n - Number of random variates to generate. Must be a positive integer.
 * @param params - Distribution parameters
 * @param params.min - Lower bound. Default: 0
 * @param params.max - Upper bound. Must be >= min. Default: 1
 * @param options - Generation options
 * @param options.random - Custom random source. Default: cryptographic PRNG
 * @returns Array of random variates from U(min, max)
 *
 * @example Standard uniform
 * ```ts
 * const samples = runif(100);
 * // All values in [0, 1)
 * ```
 *
 * @example Custom range
 * ```ts
 * const samples = runif(100, { min: -5, max: 5 });
 * // All values in [-5, 5)
 * ```
 */
export function runif(
  n: number,
  params: UniformParams = {},
  options: ContinuousOptions = {}
): number[] {
  const count = validateCount(n, "n");
  const min = validateReal(params.min, "min", 0);
  const max = validateReal(params.max, "max", 1);
  const random = options.random ?? defaultRandom;

  if (min > max) {
    throw new ValidationError(
      "max",
      "must be greater than or equal to min",
      max
    );
  }

  const result: number[] = [];
  const range = max - min;

  for (let i = 0; i < count; i++) {
    result.push(min + random() * range);
  }

  return result;
}

/**
 * Calculates the probability density function (PDF) of the uniform distribution.
 *
 * The PDF is constant within the interval [min, max] and zero outside.
 *
 * @param x - Value at which to evaluate the density
 * @param params - Distribution parameters
 * @param params.min - Lower bound. Default: 0
 * @param params.max - Upper bound. Must be >= min. Default: 1
 * @returns The density at x
 *
 * @example
 * ```ts
 * dunif(0.5);                    // 1 (inside [0, 1])
 * dunif(1.5);                    // 0 (outside)
 * dunif(5, { min: 0, max: 10 }); // 0.1
 * ```
 *
 * @example Degenerate case
 * ```ts
 * dunif(5, { min: 5, max: 5 }); // Infinity (point mass)
 * dunif(4, { min: 5, max: 5 }); // 0
 * ```
 */
export function dunif(x: number, params: UniformParams = {}): number {
  const xVal = validateReal(x, "x");
  const min = validateReal(params.min, "min", 0);
  const max = validateReal(params.max, "max", 1);

  if (min > max) {
    throw new ValidationError(
      "max",
      "must be greater than or equal to min",
      max
    );
  }

  // Outside the support
  if (xVal < min || xVal > max) {
    return 0;
  }

  // Degenerate case: point mass
  if (min === max) {
    return Number.POSITIVE_INFINITY;
  }

  return 1 / (max - min);
}

/**
 * Calculates the cumulative distribution function (CDF) of the uniform distribution.
 *
 * @param x - Value at which to evaluate the CDF
 * @param params - Distribution parameters
 * @param params.min - Lower bound. Default: 0
 * @param params.max - Upper bound. Must be >= min. Default: 1
 * @returns P(X <= x) where X ~ U(min, max)
 *
 * @example
 * ```ts
 * punif(0);    // 0
 * punif(0.5);  // 0.5
 * punif(1);    // 1
 * punif(1.5);  // 1 (saturates at 1)
 * ```
 */
export function punif(x: number, params: UniformParams = {}): number {
  const xVal = validateReal(x, "x");
  const min = validateReal(params.min, "min", 0);
  const max = validateReal(params.max, "max", 1);

  if (min > max) {
    throw new ValidationError(
      "max",
      "must be greater than or equal to min",
      max
    );
  }

  if (xVal < min) {
    return 0;
  }
  if (xVal >= max) {
    return 1;
  }

  // Degenerate case
  if (min === max) {
    return xVal < min ? 0 : 1;
  }

  return (xVal - min) / (max - min);
}

/**
 * Calculates the quantile function (inverse CDF) of the uniform distribution.
 *
 * @param p - Probability value between 0 and 1
 * @param params - Distribution parameters
 * @param params.min - Lower bound. Default: 0
 * @param params.max - Upper bound. Must be >= min. Default: 1
 * @returns The quantile x such that P(X <= x) = p
 *
 * @example
 * ```ts
 * qunif(0);    // 0 (min)
 * qunif(0.5);  // 0.5 (median)
 * qunif(1);    // 1 (max)
 * ```
 */
export function qunif(p: number, params: UniformParams = {}): number {
  const pVal = validateReal(p, "p");
  const min = validateReal(params.min, "min", 0);
  const max = validateReal(params.max, "max", 1);

  if (min > max) {
    throw new ValidationError(
      "max",
      "must be greater than or equal to min",
      max
    );
  }

  if (pVal < 0 || pVal > 1) {
    throw new ValidationError("p", "must be between 0 and 1", pVal);
  }

  return min + pVal * (max - min);
}
