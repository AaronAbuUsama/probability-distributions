/**
 * Exponential distribution functions.
 *
 * The exponential distribution describes the time between events in a Poisson
 * process. It is characterized by a single rate parameter λ (lambda).
 *
 * @example Generate random exponential variates
 * ```ts
 * import { rexp } from "@dao/probability-distributions";
 *
 * // 100 samples with rate = 1
 * const samples = rexp(100);
 *
 * // 50 samples with rate = 0.5 (mean = 2)
 * const customSamples = rexp(50, { rate: 0.5 });
 * ```
 *
 * @module
 */

import type { ContinuousOptions, ExponentialParams } from "../core/mod.ts";
import {
  defaultRandom,
  validateCount,
  validatePositive,
  validateReal,
} from "../core/mod.ts";

const { log, exp } = Math;

/**
 * Generates random variates from an exponential distribution.
 *
 * Uses the inverse transform method: X = -ln(U)/λ where U ~ U(0,1).
 *
 * @param n - Number of random variates to generate. Must be a positive integer.
 * @param params - Distribution parameters
 * @param params.rate - Rate parameter (λ). Must be positive. Default: 1
 * @param options - Generation options
 * @returns Array of random variates from Exp(rate)
 *
 * @example
 * ```ts
 * const samples = rexp(100, { rate: 2 });
 * // Mean ≈ 0.5 (1/rate)
 * ```
 */
export function rexp(
  n: number,
  params: ExponentialParams = {},
  options: ContinuousOptions = {}
): number[] {
  const count = validateCount(n, "n");
  const rate = validatePositive(params.rate, "rate", 1);
  const random = options.random ?? defaultRandom;

  const result: number[] = [];

  for (let i = 0; i < count; i++) {
    result.push(-log(random()) / rate);
  }

  return result;
}

/**
 * Calculates the probability density function (PDF) of the exponential distribution.
 *
 * f(x) = λ * exp(-λx) for x >= 0, and 0 otherwise.
 *
 * @param x - Value at which to evaluate the density
 * @param params - Distribution parameters
 * @param params.rate - Rate parameter (λ). Must be positive. Default: 1
 * @returns The density at x
 *
 * @example
 * ```ts
 * dexp(0);              // 1 (peak at origin)
 * dexp(1);              // ≈ 0.368
 * dexp(0, { rate: 2 }); // 2
 * dexp(-1);             // 0 (outside support)
 * ```
 */
export function dexp(x: number, params: ExponentialParams = {}): number {
  const xVal = validateReal(x, "x");
  const rate = validatePositive(params.rate, "rate", 1);

  if (xVal < 0) {
    return 0;
  }

  return rate * exp(-rate * xVal);
}

/**
 * Calculates the cumulative distribution function (CDF) of the exponential distribution.
 *
 * F(x) = 1 - exp(-λx) for x >= 0.
 *
 * @param x - Value at which to evaluate the CDF
 * @param params - Distribution parameters
 * @param params.rate - Rate parameter (λ). Must be positive. Default: 1
 * @returns P(X <= x) where X ~ Exp(rate)
 *
 * @example
 * ```ts
 * pexp(0);    // 0
 * pexp(1);    // ≈ 0.632 (1 - 1/e)
 * pexp(Infinity); // 1
 * ```
 */
export function pexp(x: number, params: ExponentialParams = {}): number {
  const xVal = validateReal(x, "x");
  const rate = validatePositive(params.rate, "rate", 1);

  if (xVal < 0) {
    return 0;
  }

  return 1 - exp(-rate * xVal);
}

/**
 * Calculates the quantile function (inverse CDF) of the exponential distribution.
 *
 * Q(p) = -ln(1-p)/λ
 *
 * @param p - Probability value between 0 and 1
 * @param params - Distribution parameters
 * @param params.rate - Rate parameter (λ). Must be positive. Default: 1
 * @returns The quantile x such that P(X <= x) = p
 *
 * @example
 * ```ts
 * qexp(0);    // 0
 * qexp(0.5);  // ≈ 0.693 (median = ln(2))
 * qexp(1);    // Infinity
 * ```
 */
export function qexp(p: number, params: ExponentialParams = {}): number {
  const pVal = validateReal(p, "p");
  const rate = validatePositive(params.rate, "rate", 1);

  if (pVal < 0 || pVal > 1) {
    throw new RangeError(
      `Parameter 'p' must be between 0 and 1. Received: ${pVal}`
    );
  }

  if (pVal === 0) {
    return 0;
  }
  if (pVal === 1) {
    return Number.POSITIVE_INFINITY;
  }

  return -log(1 - pVal) / rate;
}
