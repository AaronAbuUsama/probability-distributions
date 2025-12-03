/**
 * Cauchy distribution functions.
 *
 * The Cauchy distribution is a continuous probability distribution with heavy
 * tails. It has no defined mean or variance. The standard Cauchy distribution
 * is the ratio of two independent standard normal random variables.
 *
 * @example Generate random Cauchy variates
 * ```ts
 * import { rcauchy } from "@dao/probability-distributions";
 *
 * // 100 samples from standard Cauchy
 * const samples = rcauchy(100);
 *
 * // 50 samples with location=5, scale=2
 * const customSamples = rcauchy(50, { location: 5, scale: 2 });
 * ```
 *
 * @module
 */

import type { CauchyParams, ContinuousOptions } from "../core/mod.ts";
import {
  defaultRandom,
  validateCount,
  validatePositive,
  validateReal,
} from "../core/mod.ts";

const { tan, atan, PI } = Math;

/**
 * Generates random variates from a Cauchy distribution.
 *
 * Uses the inverse transform method: X = location + scale * tan(π(U - 0.5))
 *
 * @param n - Number of random variates to generate. Must be a positive integer.
 * @param params - Distribution parameters
 * @param params.location - Location parameter (median). Default: 0
 * @param params.scale - Scale parameter. Must be positive. Default: 1
 * @param options - Generation options
 * @returns Array of random variates from Cauchy(location, scale)
 *
 * @example
 * ```ts
 * const samples = rcauchy(100);
 * // Median ≈ 0, but expect occasional extreme values
 * ```
 */
export function rcauchy(
  n: number,
  params: CauchyParams = {},
  options: ContinuousOptions = {}
): number[] {
  const count = validateCount(n, "n");
  const location = validateReal(params.location, "location", 0);
  const scale = validatePositive(params.scale, "scale", 1);
  const random = options.random ?? defaultRandom;

  const result: number[] = [];

  for (let i = 0; i < count; i++) {
    const u = random();
    result.push(location + scale * tan(PI * (u - 0.5)));
  }

  return result;
}

/**
 * Calculates the probability density function (PDF) of the Cauchy distribution.
 *
 * f(x) = 1 / (π * scale * (1 + ((x - location) / scale)²))
 *
 * @param x - Value at which to evaluate the density
 * @param params - Distribution parameters
 * @param params.location - Location parameter. Default: 0
 * @param params.scale - Scale parameter. Must be positive. Default: 1
 * @returns The density at x
 *
 * @example
 * ```ts
 * dcauchy(0);    // ≈ 0.318 (1/π)
 * dcauchy(1);    // ≈ 0.159
 * dcauchy(-1);   // ≈ 0.159 (symmetric)
 * ```
 */
export function dcauchy(x: number, params: CauchyParams = {}): number {
  const xVal = validateReal(x, "x");
  const location = validateReal(params.location, "location", 0);
  const scale = validatePositive(params.scale, "scale", 1);

  const z = (xVal - location) / scale;
  return 1 / (PI * scale * (1 + z * z));
}

/**
 * Calculates the cumulative distribution function (CDF) of the Cauchy distribution.
 *
 * F(x) = 0.5 + arctan((x - location) / scale) / π
 *
 * @param x - Value at which to evaluate the CDF
 * @param params - Distribution parameters
 * @param params.location - Location parameter. Default: 0
 * @param params.scale - Scale parameter. Must be positive. Default: 1
 * @returns P(X <= x) where X ~ Cauchy(location, scale)
 *
 * @example
 * ```ts
 * pcauchy(0);    // 0.5 (median)
 * pcauchy(1);    // 0.75
 * pcauchy(-1);   // 0.25
 * ```
 */
export function pcauchy(x: number, params: CauchyParams = {}): number {
  const xVal = validateReal(x, "x");
  const location = validateReal(params.location, "location", 0);
  const scale = validatePositive(params.scale, "scale", 1);

  const z = (xVal - location) / scale;
  return 0.5 + atan(z) / PI;
}

/**
 * Calculates the quantile function (inverse CDF) of the Cauchy distribution.
 *
 * Q(p) = location + scale * tan(π(p - 0.5))
 *
 * @param p - Probability value between 0 and 1
 * @param params - Distribution parameters
 * @param params.location - Location parameter. Default: 0
 * @param params.scale - Scale parameter. Must be positive. Default: 1
 * @returns The quantile x such that P(X <= x) = p
 *
 * @example
 * ```ts
 * qcauchy(0.5);   // 0 (median)
 * qcauchy(0.75);  // 1
 * qcauchy(0.25);  // -1
 * qcauchy(0);     // -Infinity
 * qcauchy(1);     // Infinity
 * ```
 */
export function qcauchy(p: number, params: CauchyParams = {}): number {
  const pVal = validateReal(p, "p");
  const location = validateReal(params.location, "location", 0);
  const scale = validatePositive(params.scale, "scale", 1);

  if (pVal < 0 || pVal > 1) {
    throw new RangeError(
      `Parameter 'p' must be between 0 and 1. Received: ${pVal}`
    );
  }

  if (pVal === 0) {
    return Number.NEGATIVE_INFINITY;
  }
  if (pVal === 1) {
    return Number.POSITIVE_INFINITY;
  }

  return location + scale * tan(PI * (pVal - 0.5));
}
