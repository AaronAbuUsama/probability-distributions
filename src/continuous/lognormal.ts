/**
 * Log-normal distribution functions.
 *
 * The log-normal distribution is a continuous probability distribution of a
 * random variable whose logarithm is normally distributed. If X ~ N(μ, σ²),
 * then exp(X) ~ LogNormal(μ, σ²).
 *
 * @example Generate random log-normal variates
 * ```ts
 * import { rlnorm } from "@dao/probability-distributions";
 *
 * // 100 samples from standard log-normal
 * const samples = rlnorm(100);
 *
 * // 50 samples with meanlog=1, sdlog=0.5
 * const customSamples = rlnorm(50, { meanlog: 1, sdlog: 0.5 });
 * ```
 *
 * @module
 */

import type { ContinuousOptions, LogNormalParams } from "../core/mod.ts";
import {
  defaultRandom,
  validateCount,
  validatePositive,
  validateReal,
} from "../core/mod.ts";
import { rnorm } from "./normal.ts";

const { log, exp, sqrt, PI } = Math;
const SQRT_2PI = sqrt(2 * PI);

/**
 * Generates random variates from a log-normal distribution.
 *
 * @param n - Number of random variates to generate. Must be a positive integer.
 * @param params - Distribution parameters
 * @param params.meanlog - Mean of the log. Default: 0
 * @param params.sdlog - Standard deviation of the log. Must be positive. Default: 1
 * @param options - Generation options
 * @returns Array of random variates from LogNormal(meanlog, sdlog²)
 *
 * @example
 * ```ts
 * const samples = rlnorm(100);
 * // Median ≈ 1 (exp(meanlog))
 * // Mean ≈ exp(meanlog + sdlog²/2) ≈ 1.65
 * ```
 */
export function rlnorm(
  n: number,
  params: LogNormalParams = {},
  options: ContinuousOptions = {}
): number[] {
  const count = validateCount(n, "n");
  const meanlog = validateReal(params.meanlog, "meanlog", 0);
  const sdlog = validatePositive(params.sdlog, "sdlog", 1);
  const random = options.random ?? defaultRandom;

  const normalSamples = rnorm(count, { mean: meanlog, sd: sdlog }, { random });

  return normalSamples.map((x) => exp(x));
}

/**
 * Calculates the probability density function (PDF) of the log-normal distribution.
 *
 * f(x) = (1 / (x * σ * √(2π))) * exp(-(log(x) - μ)² / (2σ²)) for x > 0
 *
 * @param x - Value at which to evaluate the density
 * @param params - Distribution parameters
 * @param params.meanlog - Mean of the log. Default: 0
 * @param params.sdlog - Standard deviation of the log. Must be positive. Default: 1
 * @returns The density at x
 *
 * @example
 * ```ts
 * dlnorm(1);    // ≈ 0.399 (mode is at exp(meanlog - sdlog²))
 * dlnorm(0);    // 0
 * dlnorm(-1);   // 0 (support is x > 0)
 * ```
 */
export function dlnorm(x: number, params: LogNormalParams = {}): number {
  const xVal = validateReal(x, "x");
  const meanlog = validateReal(params.meanlog, "meanlog", 0);
  const sdlog = validatePositive(params.sdlog, "sdlog", 1);

  if (xVal <= 0) {
    return 0;
  }

  const logX = log(xVal);
  const z = (logX - meanlog) / sdlog;

  return exp(-0.5 * z * z) / (xVal * sdlog * SQRT_2PI);
}

/**
 * Calculates the cumulative distribution function (CDF) of the log-normal distribution.
 *
 * Uses the relationship with the normal distribution: P(X <= x) = Φ((log(x) - μ) / σ)
 *
 * @param x - Value at which to evaluate the CDF
 * @param params - Distribution parameters
 * @param params.meanlog - Mean of the log. Default: 0
 * @param params.sdlog - Standard deviation of the log. Must be positive. Default: 1
 * @returns P(X <= x) where X ~ LogNormal(meanlog, sdlog²)
 *
 * @example
 * ```ts
 * plnorm(1);    // 0.5 (median = exp(meanlog))
 * plnorm(0);    // 0
 * ```
 */
export function plnorm(x: number, params: LogNormalParams = {}): number {
  const xVal = validateReal(x, "x");
  const meanlog = validateReal(params.meanlog, "meanlog", 0);
  const sdlog = validatePositive(params.sdlog, "sdlog", 1);

  if (xVal <= 0) {
    return 0;
  }

  const z = (log(xVal) - meanlog) / sdlog;
  return 0.5 * (1 + erf(z / sqrt(2)));
}

/**
 * Calculates the quantile function (inverse CDF) of the log-normal distribution.
 *
 * Q(p) = exp(μ + σ * Φ⁻¹(p))
 *
 * @param p - Probability value between 0 and 1
 * @param params - Distribution parameters
 * @param params.meanlog - Mean of the log. Default: 0
 * @param params.sdlog - Standard deviation of the log. Must be positive. Default: 1
 * @returns The quantile x such that P(X <= x) = p
 *
 * @example
 * ```ts
 * qlnorm(0.5);   // 1 (median = exp(meanlog))
 * qlnorm(0);     // 0
 * qlnorm(1);     // Infinity
 * ```
 */
export function qlnorm(p: number, params: LogNormalParams = {}): number {
  const pVal = validateReal(p, "p");
  const meanlog = validateReal(params.meanlog, "meanlog", 0);
  const sdlog = validatePositive(params.sdlog, "sdlog", 1);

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

  const z = qnormStandard(pVal);
  return exp(meanlog + sdlog * z);
}

/**
 * Error function approximation.
 */
function erf(x: number): number {
  const a1 = 0.254_829_592;
  const a2 = -0.284_496_736;
  const a3 = 1.421_413_741;
  const a4 = -1.453_152_027;
  const a5 = 1.061_405_429;
  const p = 0.327_591_1;

  const sign = x < 0 ? -1 : 1;
  const absX = Math.abs(x);

  const t = 1.0 / (1.0 + p * absX);
  const y =
    1.0 -
    ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * exp(-absX * absX);

  return sign * y;
}

/**
 * Inverse standard normal CDF (Acklam's algorithm).
 */
function qnormStandard(p: number): number {
  const a = [
    -3.969_683_028_665_376e1, 2.209_460_984_245_205e2, -2.759_285_104_469_687e2,
    1.383_577_518_672_69e2, -3.066_479_806_614_716e1, 2.506_628_277_459_239,
  ];
  const b = [
    -5.447_609_879_822_406e1, 1.615_858_368_580_409e2, -1.556_989_798_598_866e2,
    6.680_131_188_771_972e1, -1.328_068_155_288_572e1,
  ];
  const c = [
    -7.784_894_002_430_293e-3, -3.223_964_580_411_365e-1,
    -2.400_758_277_161_838, -2.549_732_539_343_734, 4.374_664_141_464_968,
    2.938_163_982_698_783,
  ];
  const d = [
    7.784_695_709_041_462e-3, 3.224_671_290_700_398e-1, 2.445_134_137_142_996,
    3.754_408_661_907_416,
  ];

  const pLow = 0.024_25;
  const pHigh = 1 - pLow;

  if (p < pLow) {
    const q = sqrt(-2 * log(p));
    return (
      ((((((c[0] ?? 0) * q + (c[1] ?? 0)) * q + (c[2] ?? 0)) * q +
        (c[3] ?? 0)) *
        q +
        (c[4] ?? 0)) *
        q +
        (c[5] ?? 0)) /
      (((((d[0] ?? 0) * q + (d[1] ?? 0)) * q + (d[2] ?? 0)) * q + (d[3] ?? 0)) *
        q +
        1)
    );
  }

  if (p <= pHigh) {
    const q = p - 0.5;
    const r = q * q;
    return (
      (((((((a[0] ?? 0) * r + (a[1] ?? 0)) * r + (a[2] ?? 0)) * r +
        (a[3] ?? 0)) *
        r +
        (a[4] ?? 0)) *
        r +
        (a[5] ?? 0)) *
        q) /
      ((((((b[0] ?? 0) * r + (b[1] ?? 0)) * r + (b[2] ?? 0)) * r +
        (b[3] ?? 0)) *
        r +
        (b[4] ?? 0)) *
        r +
        1)
    );
  }

  const q = sqrt(-2 * log(1 - p));
  return (
    -(
      (((((c[0] ?? 0) * q + (c[1] ?? 0)) * q + (c[2] ?? 0)) * q + (c[3] ?? 0)) *
        q +
        (c[4] ?? 0)) *
        q +
      (c[5] ?? 0)
    ) /
    (((((d[0] ?? 0) * q + (d[1] ?? 0)) * q + (d[2] ?? 0)) * q + (d[3] ?? 0)) *
      q +
      1)
  );
}
