/**
 * Random integer generation.
 *
 * Generates uniformly distributed random integers within a specified range.
 *
 * @example Generate random integers
 * ```ts
 * import { rint } from "@dao/probability-distributions";
 *
 * // 10 random integers from 1 to 6 (dice roll)
 * const dice = rint(10, { min: 1, max: 6 });
 *
 * // Exclusive bounds
 * const exclusive = rint(10, { min: 0, max: 10, inclusive: false });
 * ```
 *
 * @module
 */

import type { DiscreteOptions, IntegerParams } from "../core/mod.ts";
import {
  defaultRandom,
  ValidationError,
  validateCount,
  validateInteger,
} from "../core/mod.ts";

const { floor } = Math;

/**
 * Generates uniformly distributed random integers.
 *
 * @param n - Number of random integers to generate. Must be a positive integer.
 * @param params - Distribution parameters
 * @param params.min - Minimum value.
 * @param params.max - Maximum value.
 * @param params.inclusive - Whether bounds are inclusive. Default: true
 * @param options - Generation options
 * @returns Array of random integers in [min, max] or (min, max)
 *
 * @example Dice roll simulation
 * ```ts
 * const rolls = rint(1000, { min: 1, max: 6 });
 * // Each value 1-6 appears ~167 times
 * ```
 *
 * @example Card shuffle (0-51)
 * ```ts
 * const cards = rint(52, { min: 0, max: 51 });
 * ```
 */
export function rint(
  n: number,
  params: IntegerParams,
  options: DiscreteOptions = {}
): number[] {
  const count = validateCount(n, "n");
  let min = validateInteger(params.min, "min");
  let max = validateInteger(params.max, "max");
  const random = options.random ?? defaultRandom;

  const inclusive = params.inclusive !== false;

  if (inclusive) {
    max++; // Make max exclusive for calculation
  } else {
    min++;
    if (min >= max) {
      throw new ValidationError(
        "min/max",
        "For non-inclusive bounds, min and max must be separated by at least 2",
        { min: params.min, max: params.max }
      );
    }
  }

  if (min > max) {
    throw new ValidationError("min", "must be less than or equal to max", min);
  }

  const result: number[] = [];
  const range = max - min;

  for (let i = 0; i < count; i++) {
    result.push(min + floor(random() * range));
  }

  return result;
}

/**
 * Calculates the probability mass function (PMF) of the discrete uniform distribution.
 *
 * P(X = k) = 1 / (max - min + 1) for k in [min, max]
 *
 * @param x - Value at which to evaluate the PMF
 * @param params - Distribution parameters
 * @param params.min - Minimum value
 * @param params.max - Maximum value
 * @returns P(X = x)
 *
 * @example
 * ```ts
 * // Fair die: P(X = 3) = 1/6
 * dint(3, { min: 1, max: 6 }); // ≈ 0.167
 * ```
 */
export function dint(x: number, params: IntegerParams): number {
  const xVal = floor(x);
  const min = validateInteger(params.min, "min");
  const max = validateInteger(params.max, "max");

  if (min > max) {
    throw new ValidationError("min", "must be less than or equal to max", min);
  }

  if (xVal < min || xVal > max) {
    return 0;
  }

  return 1 / (max - min + 1);
}

/**
 * Calculates the cumulative distribution function (CDF) of the discrete uniform distribution.
 *
 * P(X <= k) = (k - min + 1) / (max - min + 1) for k in [min, max]
 *
 * @param x - Value at which to evaluate the CDF
 * @param params - Distribution parameters
 * @param params.min - Minimum value
 * @param params.max - Maximum value
 * @returns P(X <= x)
 *
 * @example
 * ```ts
 * // P(die roll <= 3)
 * pint(3, { min: 1, max: 6 }); // 0.5
 * ```
 */
export function pint(x: number, params: IntegerParams): number {
  const xVal = floor(x);
  const min = validateInteger(params.min, "min");
  const max = validateInteger(params.max, "max");

  if (min > max) {
    throw new ValidationError("min", "must be less than or equal to max", min);
  }

  if (xVal < min) {
    return 0;
  }
  if (xVal >= max) {
    return 1;
  }

  return (xVal - min + 1) / (max - min + 1);
}

/**
 * Calculates the quantile function (inverse CDF) of the discrete uniform distribution.
 *
 * @param p - Probability value between 0 and 1
 * @param params - Distribution parameters
 * @param params.min - Minimum value
 * @param params.max - Maximum value
 * @returns The quantile k such that P(X <= k) >= p
 *
 * @example
 * ```ts
 * qint(0.5, { min: 1, max: 6 }); // 3 (median)
 * ```
 */
export function qint(p: number, params: IntegerParams): number {
  if (p < 0 || p > 1) {
    throw new RangeError(
      `Parameter 'p' must be between 0 and 1. Received: ${p}`
    );
  }

  const min = validateInteger(params.min, "min");
  const max = validateInteger(params.max, "max");

  if (min > max) {
    throw new ValidationError("min", "must be less than or equal to max", min);
  }

  if (p === 0) {
    return min;
  }
  if (p === 1) {
    return max;
  }

  // Inverse of CDF: k = ceil(p * (max - min + 1)) + min - 1
  return Math.min(max, min + Math.ceil(p * (max - min + 1)) - 1);
}
