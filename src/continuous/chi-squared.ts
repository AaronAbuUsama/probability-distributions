/**
 * Chi-squared distribution functions.
 *
 * The chi-squared distribution with k degrees of freedom is the distribution
 * of a sum of k squared standard normal random variables. It is widely used
 * in statistical hypothesis testing.
 *
 * The chi-squared distribution is a special case of the gamma distribution:
 * χ²(k) = Gamma(k/2, 1/2)
 *
 * @example Generate random chi-squared variates
 * ```ts
 * import { rchisq } from "@dao/probability-distributions";
 *
 * // 100 samples with 5 degrees of freedom
 * const samples = rchisq(100, { df: 5 });
 *
 * // With non-centrality parameter
 * const ncSamples = rchisq(100, { df: 5, ncp: 2 });
 * ```
 *
 * @module
 */

import type { ChiSquaredParams, ContinuousOptions } from "../core/mod.ts";
import {
  defaultRandom,
  validateCount,
  validateNonNegative,
  validateReal,
} from "../core/mod.ts";
import { dgamma, pgamma } from "./gamma.ts";
import { rnorm } from "./normal.ts";

const { log, pow, sqrt } = Math;

/**
 * Generates random variates from a chi-squared distribution.
 *
 * For the central chi-squared distribution (ncp = 0), uses the sum of
 * squared standard normals. For non-central, shifts by ncp.
 *
 * @param n - Number of random variates to generate. Must be a positive integer.
 * @param params - Distribution parameters
 * @param params.df - Degrees of freedom. Must be positive.
 * @param params.ncp - Non-centrality parameter. Default: 0
 * @param options - Generation options
 * @returns Array of random variates from χ²(df, ncp)
 *
 * @example
 * ```ts
 * // Central chi-squared
 * const central = rchisq(100, { df: 10 });
 * // Mean ≈ 10 (equals df)
 *
 * // Non-central chi-squared
 * const nonCentral = rchisq(100, { df: 10, ncp: 5 });
 * // Mean ≈ 15 (df + ncp)
 * ```
 */
export function rchisq(
  n: number,
  params: ChiSquaredParams,
  options: ContinuousOptions = {}
): number[] {
  const count = validateCount(n, "n");
  const df = validateNonNegative(params.df, "df");
  const ncp = validateReal(params.ncp, "ncp", 0);
  const random = options.random ?? defaultRandom;

  const result: number[] = [];

  for (let i = 0; i < count; i++) {
    let x = ncp;
    for (let j = 0; j < df; j++) {
      const z = rnorm(1, {}, { random })[0] ?? 0;
      x += z * z;
    }
    result.push(x);
  }

  return result;
}

/**
 * Calculates the probability density function (PDF) of the chi-squared distribution.
 *
 * Uses the relationship with the gamma distribution.
 *
 * @param x - Value at which to evaluate the density
 * @param params - Distribution parameters
 * @param params.df - Degrees of freedom. Must be positive.
 * @returns The density at x
 *
 * @example
 * ```ts
 * dchisq(5, { df: 5 });  // Peak near df-2 for df > 2
 * dchisq(0, { df: 5 });  // 0
 * dchisq(0, { df: 1 });  // Infinity
 * ```
 */
export function dchisq(x: number, params: ChiSquaredParams): number {
  const df = validateNonNegative(params.df, "df");
  return dgamma(x, { shape: df / 2, rate: 0.5 });
}

/**
 * Calculates the cumulative distribution function (CDF) of the chi-squared distribution.
 *
 * @param x - Value at which to evaluate the CDF
 * @param params - Distribution parameters
 * @param params.df - Degrees of freedom. Must be positive.
 * @returns P(X <= x) where X ~ χ²(df)
 *
 * @example
 * ```ts
 * // Critical values for hypothesis testing
 * pchisq(3.84, { df: 1 });  // ≈ 0.95
 * pchisq(5.99, { df: 2 });  // ≈ 0.95
 * ```
 */
export function pchisq(x: number, params: ChiSquaredParams): number {
  const df = validateNonNegative(params.df, "df");
  return pgamma(x, { shape: df / 2, rate: 0.5 });
}

/**
 * Calculates the quantile function (inverse CDF) of the chi-squared distribution.
 *
 * Uses Newton's method to invert the CDF.
 *
 * @param p - Probability value between 0 and 1
 * @param params - Distribution parameters
 * @param params.df - Degrees of freedom. Must be positive.
 * @returns The quantile x such that P(X <= x) = p
 *
 * @example
 * ```ts
 * // Critical values for hypothesis testing
 * qchisq(0.95, { df: 1 });  // ≈ 3.84
 * qchisq(0.95, { df: 2 });  // ≈ 5.99
 * qchisq(0.95, { df: 10 }); // ≈ 18.31
 * ```
 */
export function qchisq(p: number, params: ChiSquaredParams): number {
  const pVal = validateReal(p, "p");
  const df = validateNonNegative(params.df, "df");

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

  // Newton's method with initial guess from Wilson-Hilferty approximation
  let x =
    df * pow(1 - 2 / (9 * df) + sqrt(2 / (9 * df)) * qnormApprox(pVal), 3);
  if (x <= 0) {
    x = 0.1;
  }

  for (let i = 0; i < 100; i++) {
    const fx = pchisq(x, params) - pVal;
    const dfx = dchisq(x, params);
    if (dfx === 0) {
      break;
    }

    const dx = fx / dfx;
    x -= dx;

    if (x <= 0) {
      x = 1e-10;
    }
    if (Math.abs(dx) < 1e-10) {
      break;
    }
  }

  return x;
}

/**
 * Simple approximation for standard normal quantile.
 */
function qnormApprox(p: number): number {
  if (p <= 0) {
    return Number.NEGATIVE_INFINITY;
  }
  if (p >= 1) {
    return Number.POSITIVE_INFINITY;
  }

  const a = [
    -3.969_683_028_665_376e1, 2.209_460_984_245_205e2, -2.759_285_104_469_687e2,
    1.383_577_518_672_69e2, -3.066_479_806_614_716e1, 2.506_628_277_459_239,
  ];
  const b = [
    -5.447_609_879_822_406e1, 1.615_858_368_580_409e2, -1.556_989_798_598_866e2,
    6.680_131_188_771_972e1, -1.328_068_155_288_572e1,
  ];

  const pLow = 0.024_25;
  const pHigh = 1 - pLow;

  if (p < pLow) {
    const q = sqrt(-2 * log(p));
    return (
      (((((-7.784_894_002_430_293e-3 * q - 3.223_964_580_411_365e-1) * q -
        2.400_758_277_161_838) *
        q -
        2.549_732_539_343_734) *
        q +
        4.374_664_141_464_968) *
        q +
        2.938_163_982_698_783) /
      ((((7.784_695_709_041_462e-3 * q + 3.224_671_290_700_398e-1) * q +
        2.445_134_137_142_996) *
        q +
        3.754_408_661_907_416) *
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
      ((((-7.784_894_002_430_293e-3 * q - 3.223_964_580_411_365e-1) * q -
        2.400_758_277_161_838) *
        q -
        2.549_732_539_343_734) *
        q +
        4.374_664_141_464_968) *
        q +
      2.938_163_982_698_783
    ) /
    ((((7.784_695_709_041_462e-3 * q + 3.224_671_290_700_398e-1) * q +
      2.445_134_137_142_996) *
      q +
      3.754_408_661_907_416) *
      q +
      1)
  );
}
