/**
 * Normal (Gaussian) distribution functions.
 *
 * The normal distribution is a continuous probability distribution characterized
 * by its bell-shaped curve. It is defined by two parameters: mean (μ) and
 * standard deviation (σ).
 *
 * @example Generate random normal variates
 * ```ts
 * import { rnorm } from "@dao/probability-distributions";
 *
 * // 100 samples from standard normal N(0, 1)
 * const samples = rnorm(100);
 *
 * // 50 samples from N(10, 2)
 * const customSamples = rnorm(50, { mean: 10, sd: 2 });
 * ```
 *
 * @example Calculate density
 * ```ts
 * import { dnorm } from "@dao/probability-distributions";
 *
 * // Density at x=0 for standard normal
 * const density = dnorm(0); // ≈ 0.3989
 * ```
 *
 * @example Calculate probability (CDF)
 * ```ts
 * import { pnorm } from "@dao/probability-distributions";
 *
 * // P(X <= 0) for standard normal
 * const prob = pnorm(0); // 0.5
 *
 * // P(X <= 1.96) ≈ 0.975
 * const prob95 = pnorm(1.96);
 * ```
 *
 * @example Calculate quantile (inverse CDF)
 * ```ts
 * import { qnorm } from "@dao/probability-distributions";
 *
 * // 95th percentile of standard normal
 * const q95 = qnorm(0.95); // ≈ 1.645
 * ```
 *
 * @module
 */

import type { ContinuousOptions, NormalParams } from "../core/mod.ts";
import {
  defaultRandom,
  validateCount,
  validateNonNegative,
  validateReal,
} from "../core/mod.ts";

const { sqrt, log, exp, PI, abs } = Math;
const SQRT_2PI = sqrt(2 * PI);

/**
 * Generates random variates from a normal distribution.
 *
 * Uses the Box-Muller transform for generating standard normal variates,
 * which are then scaled and shifted to the desired mean and standard deviation.
 *
 * @param n - Number of random variates to generate. Must be a positive integer.
 * @param params - Distribution parameters
 * @param params.mean - Mean of the distribution. Default: 0
 * @param params.sd - Standard deviation. Must be non-negative. Default: 1
 * @param options - Generation options
 * @param options.random - Custom random source. Default: cryptographic PRNG
 * @returns Array of random variates from N(mean, sd²)
 *
 * @example Standard normal
 * ```ts
 * const samples = rnorm(100);
 * // Mean ≈ 0, SD ≈ 1
 * ```
 *
 * @example Custom parameters
 * ```ts
 * const samples = rnorm(100, { mean: 50, sd: 10 });
 * // Mean ≈ 50, SD ≈ 10
 * ```
 *
 * @example With custom random source
 * ```ts
 * import { createRandomSource } from "@dao/probability-distributions";
 * const random = createRandomSource(16);
 * const samples = rnorm(100, { mean: 0, sd: 1 }, { random });
 * ```
 */
export function rnorm(
  n: number,
  params: NormalParams = {},
  options: ContinuousOptions = {}
): number[] {
  const count = validateCount(n, "n");
  const mean = validateReal(params.mean, "mean", 0);
  const sd = validateNonNegative(params.sd, "sd", 1);
  const random = options.random ?? defaultRandom;

  const result: number[] = [];

  for (let i = 0; i < count; i++) {
    // Box-Muller transform
    let s: number;
    let v1: number;
    let v2: number;

    do {
      const u1 = random();
      const u2 = random();
      v1 = 2 * u1 - 1;
      v2 = 2 * u2 - 1;
      s = v1 * v1 + v2 * v2;
    } while (s >= 1 || s === 0);

    const x = sqrt((-2 * log(s)) / s) * v1;
    result.push(mean + sd * x);
  }

  return result;
}

/**
 * Calculates the probability density function (PDF) of the normal distribution.
 *
 * The PDF gives the relative likelihood of a continuous random variable
 * taking on a specific value.
 *
 * @param x - Value at which to evaluate the density
 * @param params - Distribution parameters
 * @param params.mean - Mean of the distribution. Default: 0
 * @param params.sd - Standard deviation. Must be non-negative. Default: 1
 * @returns The density at x
 *
 * @example Standard normal density
 * ```ts
 * dnorm(0);    // ≈ 0.3989 (peak of the bell curve)
 * dnorm(1);    // ≈ 0.2420
 * dnorm(-1);   // ≈ 0.2420 (symmetric)
 * ```
 *
 * @example Custom parameters
 * ```ts
 * dnorm(10, { mean: 10, sd: 2 }); // Peak at mean
 * ```
 *
 * @example Degenerate case (sd = 0)
 * ```ts
 * dnorm(5, { mean: 5, sd: 0 }); // Infinity (point mass)
 * dnorm(4, { mean: 5, sd: 0 }); // 0
 * ```
 */
export function dnorm(x: number, params: NormalParams = {}): number {
  const xVal = validateReal(x, "x");
  const mean = validateReal(params.mean, "mean", 0);
  const sd = validateNonNegative(params.sd, "sd", 1);

  // Degenerate case: point mass at mean
  if (sd === 0) {
    return xVal === mean ? Number.POSITIVE_INFINITY : 0;
  }

  const z = (xVal - mean) / sd;
  return exp(-0.5 * z * z) / (sd * SQRT_2PI);
}

/**
 * Calculates the cumulative distribution function (CDF) of the normal distribution.
 *
 * The CDF gives the probability that a random variable is less than or equal to x.
 * Uses the error function approximation for numerical stability.
 *
 * @param x - Value at which to evaluate the CDF
 * @param params - Distribution parameters
 * @param params.mean - Mean of the distribution. Default: 0
 * @param params.sd - Standard deviation. Must be non-negative. Default: 1
 * @returns P(X <= x) where X ~ N(mean, sd²)
 *
 * @example Standard normal CDF
 * ```ts
 * pnorm(0);     // 0.5 (median)
 * pnorm(1.96);  // ≈ 0.975
 * pnorm(-1.96); // ≈ 0.025
 * ```
 *
 * @example Finding probability in an interval
 * ```ts
 * // P(-1 < X < 1) for standard normal
 * const prob = pnorm(1) - pnorm(-1); // ≈ 0.6827
 * ```
 */
export function pnorm(x: number, params: NormalParams = {}): number {
  const xVal = validateReal(x, "x");
  const mean = validateReal(params.mean, "mean", 0);
  const sd = validateNonNegative(params.sd, "sd", 1);

  // Degenerate case
  if (sd === 0) {
    return xVal < mean ? 0 : 1;
  }

  const z = (xVal - mean) / sd;
  return 0.5 * (1 + erf(z / sqrt(2)));
}

/**
 * Calculates the quantile function (inverse CDF) of the normal distribution.
 *
 * Given a probability p, returns the value x such that P(X <= x) = p.
 * Uses the Acklam algorithm for high accuracy.
 *
 * @param p - Probability value between 0 and 1
 * @param params - Distribution parameters
 * @param params.mean - Mean of the distribution. Default: 0
 * @param params.sd - Standard deviation. Must be non-negative. Default: 1
 * @returns The quantile x such that P(X <= x) = p
 *
 * @example Standard normal quantiles
 * ```ts
 * qnorm(0.5);   // 0 (median)
 * qnorm(0.975); // ≈ 1.96
 * qnorm(0.025); // ≈ -1.96
 * ```
 *
 * @example Finding confidence interval bounds
 * ```ts
 * // 95% confidence interval for N(100, 15)
 * const lower = qnorm(0.025, { mean: 100, sd: 15 }); // ≈ 70.6
 * const upper = qnorm(0.975, { mean: 100, sd: 15 }); // ≈ 129.4
 * ```
 */
export function qnorm(p: number, params: NormalParams = {}): number {
  const pVal = validateReal(p, "p");
  const mean = validateReal(params.mean, "mean", 0);
  const sd = validateNonNegative(params.sd, "sd", 1);

  if (pVal < 0 || pVal > 1) {
    throw new RangeError(
      `Parameter 'p' must be between 0 and 1. Received: ${pVal}`
    );
  }

  // Edge cases
  if (pVal === 0) {
    return Number.NEGATIVE_INFINITY;
  }
  if (pVal === 1) {
    return Number.POSITIVE_INFINITY;
  }

  // Degenerate case
  if (sd === 0) {
    return mean;
  }

  // Acklam's algorithm for inverse normal CDF
  const z = qnormStandard(pVal);
  return mean + sd * z;
}

/**
 * Error function approximation using Horner's method.
 * Maximum error: 1.5e-7
 */
function erf(x: number): number {
  const a1 = 0.254_829_592;
  const a2 = -0.284_496_736;
  const a3 = 1.421_413_741;
  const a4 = -1.453_152_027;
  const a5 = 1.061_405_429;
  const p = 0.327_591_1;

  const sign = x < 0 ? -1 : 1;
  const absX = abs(x);

  const t = 1.0 / (1.0 + p * absX);
  const y =
    1.0 -
    ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * exp(-absX * absX);

  return sign * y;
}

/**
 * Acklam's algorithm for the inverse standard normal CDF.
 * Accurate to about 1.15e-9.
 */
function qnormStandard(p: number): number {
  // Coefficients for rational approximation
  const [a0, a1, a2, a3, a4, a5] = [
    -3.969_683_028_665_376e1, 2.209_460_984_245_205e2, -2.759_285_104_469_687e2,
    1.383_577_518_672_69e2, -3.066_479_806_614_716e1, 2.506_628_277_459_239,
  ];
  const [b0, b1, b2, b3, b4] = [
    -5.447_609_879_822_406e1, 1.615_858_368_580_409e2, -1.556_989_798_598_866e2,
    6.680_131_188_771_972e1, -1.328_068_155_288_572e1,
  ];
  const [c0, c1, c2, c3, c4, c5] = [
    -7.784_894_002_430_293e-3, -3.223_964_580_411_365e-1,
    -2.400_758_277_161_838, -2.549_732_539_343_734, 4.374_664_141_464_968,
    2.938_163_982_698_783,
  ];
  const [d0, d1, d2, d3] = [
    7.784_695_709_041_462e-3, 3.224_671_290_700_398e-1, 2.445_134_137_142_996,
    3.754_408_661_907_416,
  ];

  const pLow = 0.024_25;
  const pHigh = 1 - pLow;

  let q: number;
  let r: number;

  if (p < pLow) {
    // Lower region
    q = sqrt(-2 * log(p));
    return (
      (((((c0 * q + c1) * q + c2) * q + c3) * q + c4) * q + c5) /
      ((((d0 * q + d1) * q + d2) * q + d3) * q + 1)
    );
  }

  if (p <= pHigh) {
    // Central region
    q = p - 0.5;
    r = q * q;
    return (
      ((((((a0 * r + a1) * r + a2) * r + a3) * r + a4) * r + a5) * q) /
      (((((b0 * r + b1) * r + b2) * r + b3) * r + b4) * r + 1)
    );
  }

  // Upper region
  q = sqrt(-2 * log(1 - p));
  return (
    -(((((c0 * q + c1) * q + c2) * q + c3) * q + c4) * q + c5) /
    ((((d0 * q + d1) * q + d2) * q + d3) * q + 1)
  );
}
