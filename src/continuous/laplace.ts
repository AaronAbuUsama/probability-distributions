/**
 * Laplace distribution functions.
 *
 * The Laplace distribution (also known as the double exponential distribution)
 * is a continuous probability distribution with two exponential tails.
 * It is characterized by a location parameter (μ) and a scale parameter (b).
 *
 * @example Generate random Laplace variates
 * ```ts
 * import { rlaplace } from "@dao/probability-distributions";
 *
 * // 100 samples from standard Laplace
 * const samples = rlaplace(100);
 *
 * // 50 samples with location=5, scale=2
 * const customSamples = rlaplace(50, { location: 5, scale: 2 });
 * ```
 *
 * @module
 */

import type { ContinuousOptions, LaplaceParams } from "../core/mod.ts";
import {
  defaultRandom,
  validateCount,
  validatePositive,
  validateReal,
} from "../core/mod.ts";

const { log, exp, abs, sign } = Math;

/**
 * Generates random variates from a Laplace distribution.
 *
 * Uses the inverse transform method with sign randomization.
 *
 * @param n - Number of random variates to generate. Must be a positive integer.
 * @param params - Distribution parameters
 * @param params.location - Location parameter (μ). Default: 0
 * @param params.scale - Scale parameter (b). Must be positive. Default: 1
 * @param options - Generation options
 * @returns Array of random variates from Laplace(location, scale)
 *
 * @example
 * ```ts
 * const samples = rlaplace(100);
 * // Mean ≈ 0, Variance ≈ 2 (= 2 * scale²)
 * ```
 */
export function rlaplace(
  n: number,
  params: LaplaceParams = {},
  options: ContinuousOptions = {}
): number[] {
  const count = validateCount(n, "n");
  const location = validateReal(params.location, "location", 0);
  const scale = validatePositive(params.scale, "scale", 1);
  const random = options.random ?? defaultRandom;

  const result: number[] = [];

  for (let i = 0; i < count; i++) {
    const u = random() - 0.5;
    result.push(location - scale * sign(u) * log(1 - 2 * abs(u)));
  }

  return result;
}

/**
 * Calculates the probability density function (PDF) of the Laplace distribution.
 *
 * f(x) = (1 / 2b) * exp(-|x - μ| / b)
 *
 * @param x - Value at which to evaluate the density
 * @param params - Distribution parameters
 * @param params.location - Location parameter (μ). Default: 0
 * @param params.scale - Scale parameter (b). Must be positive. Default: 1
 * @returns The density at x
 *
 * @example
 * ```ts
 * dlaplace(0);    // 0.5 (peak at location)
 * dlaplace(1);    // ≈ 0.184
 * dlaplace(-1);   // ≈ 0.184 (symmetric)
 * ```
 */
export function dlaplace(x: number, params: LaplaceParams = {}): number {
  const xVal = validateReal(x, "x");
  const location = validateReal(params.location, "location", 0);
  const scale = validatePositive(params.scale, "scale", 1);

  return exp(-abs(xVal - location) / scale) / (2 * scale);
}

/**
 * Calculates the cumulative distribution function (CDF) of the Laplace distribution.
 *
 * F(x) = 0.5 * exp((x - μ) / b) for x < μ
 * F(x) = 1 - 0.5 * exp(-(x - μ) / b) for x >= μ
 *
 * @param x - Value at which to evaluate the CDF
 * @param params - Distribution parameters
 * @param params.location - Location parameter (μ). Default: 0
 * @param params.scale - Scale parameter (b). Must be positive. Default: 1
 * @returns P(X <= x) where X ~ Laplace(location, scale)
 *
 * @example
 * ```ts
 * plaplace(0);    // 0.5 (median)
 * plaplace(1);    // ≈ 0.816
 * plaplace(-1);   // ≈ 0.184
 * ```
 */
export function plaplace(x: number, params: LaplaceParams = {}): number {
  const xVal = validateReal(x, "x");
  const location = validateReal(params.location, "location", 0);
  const scale = validatePositive(params.scale, "scale", 1);

  const z = (xVal - location) / scale;

  if (z < 0) {
    return 0.5 * exp(z);
  }
  return 1 - 0.5 * exp(-z);
}

/**
 * Calculates the quantile function (inverse CDF) of the Laplace distribution.
 *
 * @param p - Probability value between 0 and 1
 * @param params - Distribution parameters
 * @param params.location - Location parameter (μ). Default: 0
 * @param params.scale - Scale parameter (b). Must be positive. Default: 1
 * @returns The quantile x such that P(X <= x) = p
 *
 * @example
 * ```ts
 * qlaplace(0.5);   // 0 (median = location)
 * qlaplace(0.75);  // ≈ 0.693
 * qlaplace(0.25);  // ≈ -0.693
 * ```
 */
export function qlaplace(p: number, params: LaplaceParams = {}): number {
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

  if (pVal < 0.5) {
    return location + scale * log(2 * pVal);
  }
  return location - scale * log(2 * (1 - pVal));
}
