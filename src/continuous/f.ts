/**
 * F distribution functions.
 *
 * The F distribution (also known as Fisher-Snedecor distribution) is the
 * ratio of two chi-squared random variables divided by their degrees of freedom.
 * It is commonly used in analysis of variance (ANOVA).
 *
 * @example Generate random F variates
 * ```ts
 * import { rf } from "@dao/probability-distributions";
 *
 * // 100 samples from F(5, 10)
 * const samples = rf(100, { df1: 5, df2: 10 });
 * ```
 *
 * @module
 */

import type { ContinuousOptions, FParams } from "../core/mod.ts";
import {
  defaultRandom,
  validateCount,
  validatePositive,
  validateReal,
} from "../core/mod.ts";
import { rchisq } from "./chi-squared.ts";

const { exp, log, PI } = Math;

/**
 * Generates random variates from an F distribution.
 *
 * Uses the ratio of two chi-squared random variables:
 * F = (χ²(df1)/df1) / (χ²(df2)/df2)
 *
 * @param n - Number of random variates to generate. Must be a positive integer.
 * @param params - Distribution parameters
 * @param params.df1 - Numerator degrees of freedom. Must be positive.
 * @param params.df2 - Denominator degrees of freedom. Must be positive.
 * @param options - Generation options
 * @returns Array of random variates from F(df1, df2)
 *
 * @example
 * ```ts
 * const samples = rf(100, { df1: 5, df2: 20 });
 * // Mean ≈ df2/(df2-2) = 1.11 for df2 > 2
 * ```
 */
export function rf(
  n: number,
  params: FParams,
  options: ContinuousOptions = {}
): number[] {
  const count = validateCount(n, "n");
  const df1 = validatePositive(params.df1, "df1");
  const df2 = validatePositive(params.df2, "df2");
  const random = options.random ?? defaultRandom;

  const result: number[] = [];

  for (let i = 0; i < count; i++) {
    const num = (rchisq(1, { df: df1 }, { random })[0] ?? 0) / df1;
    const denom = (rchisq(1, { df: df2 }, { random })[0] ?? 0) / df2;
    result.push(num / denom);
  }

  return result;
}

/**
 * Calculates the probability density function (PDF) of the F distribution.
 *
 * @param x - Value at which to evaluate the density
 * @param params - Distribution parameters
 * @param params.df1 - Numerator degrees of freedom. Must be positive.
 * @param params.df2 - Denominator degrees of freedom. Must be positive.
 * @returns The density at x
 *
 * @example
 * ```ts
 * df(1, { df1: 5, df2: 10 });   // Density at x=1
 * df(0, { df1: 5, df2: 10 });   // 0
 * ```
 */
export function df(x: number, params: FParams): number {
  const xVal = validateReal(x, "x");
  const df1 = validatePositive(params.df1, "df1");
  const df2 = validatePositive(params.df2, "df2");

  if (xVal < 0) {
    return 0;
  }
  if (xVal === 0) {
    if (df1 < 2) {
      return Number.POSITIVE_INFINITY;
    }
    if (df1 === 2) {
      return 1;
    }
    return 0;
  }

  const logNum =
    (df1 / 2) * log(df1) + (df2 / 2) * log(df2) + ((df1 - 2) / 2) * log(xVal);

  const logDenom =
    logBeta(df1 / 2, df2 / 2) + ((df1 + df2) / 2) * log(df1 * xVal + df2);

  return exp(logNum - logDenom);
}

/**
 * Calculates the cumulative distribution function (CDF) of the F distribution.
 *
 * Uses the relationship with the beta distribution.
 *
 * @param x - Value at which to evaluate the CDF
 * @param params - Distribution parameters
 * @param params.df1 - Numerator degrees of freedom. Must be positive.
 * @param params.df2 - Denominator degrees of freedom. Must be positive.
 * @returns P(X <= x) where X ~ F(df1, df2)
 *
 * @example
 * ```ts
 * // Critical values for ANOVA
 * pf(4.06, { df1: 3, df2: 20 });  // ≈ 0.98
 * ```
 */
export function pf(x: number, params: FParams): number {
  const xVal = validateReal(x, "x");
  const df1 = validatePositive(params.df1, "df1");
  const df2 = validatePositive(params.df2, "df2");

  if (xVal <= 0) {
    return 0;
  }

  // Use incomplete beta function
  const u = (df1 * xVal) / (df1 * xVal + df2);
  return betainc(df1 / 2, df2 / 2, u);
}

/**
 * Calculates the quantile function (inverse CDF) of the F distribution.
 *
 * Uses Newton's method to invert the CDF.
 *
 * @param p - Probability value between 0 and 1
 * @param params - Distribution parameters
 * @param params.df1 - Numerator degrees of freedom. Must be positive.
 * @param params.df2 - Denominator degrees of freedom. Must be positive.
 * @returns The quantile x such that P(X <= x) = p
 *
 * @example
 * ```ts
 * // Critical values for ANOVA (α = 0.05)
 * qf(0.95, { df1: 3, df2: 20 });  // ≈ 3.10
 * ```
 */
export function qf(p: number, params: FParams): number {
  const pVal = validateReal(p, "p");
  const _df1 = validatePositive(params.df1, "df1");
  const df2 = validatePositive(params.df2, "df2");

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

  // Initial guess from approximation
  let x = df2 > 2 ? df2 / (df2 - 2) : 1;

  // Newton's method
  for (let i = 0; i < 100; i++) {
    const fx = pf(x, params) - pVal;
    const dfx = df(x, params);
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
 * Log-beta function.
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
 * Regularized incomplete beta function.
 */
function betainc(a: number, b: number, x: number): number {
  if (x === 0) {
    return 0;
  }
  if (x === 1) {
    return 1;
  }

  if (x > (a + 1) / (a + b + 2)) {
    return 1 - betainc(b, a, 1 - x);
  }

  const bt = exp(
    logGamma(a + b) - logGamma(a) - logGamma(b) + a * log(x) + b * log(1 - x)
  );

  let d = 1 / (1 - ((a + b) * x) / (a + 1));
  let c = 1;
  let result = d;

  for (let m = 1; m <= 100; m++) {
    const m2 = 2 * m;

    let aa = (m * (b - m) * x) / ((a + m2 - 1) * (a + m2));
    d = 1 / (1 + aa * d);
    c = 1 + aa / c;
    result *= c * d;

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
