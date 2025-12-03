/**
 * Gamma distribution functions.
 *
 * The gamma distribution is a continuous probability distribution with two
 * parameters: shape (α) and rate (β). It generalizes the exponential distribution
 * and is related to the chi-squared distribution.
 *
 * @example Generate random gamma variates
 * ```ts
 * import { rgamma } from "@dao/probability-distributions";
 *
 * // 100 samples with shape=2, rate=1
 * const samples = rgamma(100, { shape: 2 });
 *
 * // 50 samples with shape=5, rate=2
 * const customSamples = rgamma(50, { shape: 5, rate: 2 });
 * ```
 *
 * @module
 */

import type { ContinuousOptions, GammaParams } from "../core/mod.ts";
import {
  defaultRandom,
  validateCount,
  validatePositive,
  validateReal,
} from "../core/mod.ts";

const { log, exp, sqrt, pow, PI, E } = Math;

/**
 * Generates random variates from a gamma distribution.
 *
 * Uses Marsaglia and Tsang's method for shape >= 1, and Ahrens-Dieter
 * method for shape < 1.
 *
 * @param n - Number of random variates to generate. Must be a positive integer.
 * @param params - Distribution parameters
 * @param params.shape - Shape parameter (α). Must be positive.
 * @param params.rate - Rate parameter (β). Must be positive. Default: 1
 * @param options - Generation options
 * @returns Array of random variates from Gamma(shape, rate)
 *
 * @example
 * ```ts
 * // Exponential is Gamma(1, rate)
 * const expSamples = rgamma(100, { shape: 1, rate: 2 });
 *
 * // Chi-squared with k df is Gamma(k/2, 0.5)
 * const chiSqSamples = rgamma(100, { shape: 3, rate: 0.5 });
 * ```
 */
export function rgamma(
  n: number,
  params: GammaParams,
  options: ContinuousOptions = {}
): number[] {
  const count = validateCount(n, "n");
  const alpha = validatePositive(params.shape, "shape");
  const rate = validatePositive(params.rate, "rate", 1);
  const random = options.random ?? defaultRandom;

  const LOG4 = log(4.0);
  const SG_MAGICCONST = 1.0 + log(4.5);
  const beta = 1 / rate;

  const result: number[] = [];

  for (let i = 0; i < count; i++) {
    let value: number;

    if (alpha > 1.0) {
      // Marsaglia and Tsang's method
      const ainv = sqrt(2.0 * alpha - 1.0);
      const bbb = alpha - LOG4;
      const ccc = alpha + ainv;

      while (true) {
        const u1 = random();
        if (u1 < 1e-7 || u1 > 0.999_999_9) {
          continue;
        }
        const u2 = 1.0 - random();
        const v = log(u1 / (1.0 - u1)) / ainv;
        const x = alpha * exp(v);
        const z = u1 * u1 * u2;
        const r = bbb + ccc * v - x;
        if (r + SG_MAGICCONST - 4.5 * z >= 0.0 || r >= log(z)) {
          value = x * beta;
          break;
        }
      }
    } else if (alpha === 1.0) {
      // Exponential distribution
      let u = random();
      while (u <= 1e-7) {
        u = random();
      }
      value = -log(u) * beta;
    } else {
      // Ahrens-Dieter method for alpha < 1
      while (true) {
        const u = random();
        const b = (E + alpha) / E;
        const p = b * u;
        let x: number;
        if (p <= 1.0) {
          x = pow(p, 1.0 / alpha);
        } else {
          x = -log((b - p) / alpha);
        }
        const u1 = random();
        if (p > 1.0) {
          if (u1 <= pow(x, alpha - 1.0)) {
            value = x * beta;
            break;
          }
        } else if (u1 <= exp(-x)) {
          value = x * beta;
          break;
        }
      }
    }

    result.push(value);
  }

  return result;
}

/**
 * Calculates the probability density function (PDF) of the gamma distribution.
 *
 * f(x) = (β^α / Γ(α)) * x^(α-1) * exp(-βx) for x > 0.
 *
 * @param x - Value at which to evaluate the density
 * @param params - Distribution parameters
 * @param params.shape - Shape parameter (α). Must be positive.
 * @param params.rate - Rate parameter (β). Must be positive. Default: 1
 * @returns The density at x
 *
 * @example
 * ```ts
 * dgamma(1, { shape: 2, rate: 1 }); // ≈ 0.368
 * dgamma(0, { shape: 2, rate: 1 }); // 0
 * dgamma(0, { shape: 1, rate: 1 }); // 1 (exponential at origin)
 * ```
 */
export function dgamma(x: number, params: GammaParams): number {
  const xVal = validateReal(x, "x");
  const alpha = validatePositive(params.shape, "shape");
  const rate = validatePositive(params.rate, "rate", 1);

  if (xVal < 0) {
    return 0;
  }
  if (xVal === 0) {
    if (alpha < 1) {
      return Number.POSITIVE_INFINITY;
    }
    if (alpha === 1) {
      return rate;
    }
    return 0;
  }

  const logDensity =
    alpha * log(rate) - logGamma(alpha) + (alpha - 1) * log(xVal) - rate * xVal;

  return exp(logDensity);
}

/**
 * Calculates the cumulative distribution function (CDF) of the gamma distribution.
 *
 * Uses the regularized incomplete gamma function.
 *
 * @param x - Value at which to evaluate the CDF
 * @param params - Distribution parameters
 * @param params.shape - Shape parameter (α). Must be positive.
 * @param params.rate - Rate parameter (β). Must be positive. Default: 1
 * @returns P(X <= x) where X ~ Gamma(shape, rate)
 *
 * @example
 * ```ts
 * pgamma(1, { shape: 1, rate: 1 }); // ≈ 0.632 (1 - 1/e)
 * pgamma(0, { shape: 2, rate: 1 }); // 0
 * ```
 */
export function pgamma(x: number, params: GammaParams): number {
  const xVal = validateReal(x, "x");
  const alpha = validatePositive(params.shape, "shape");
  const rate = validatePositive(params.rate, "rate", 1);

  if (xVal <= 0) {
    return 0;
  }

  return gammainc(alpha, rate * xVal);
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
 * Regularized incomplete gamma function using series expansion.
 */
function gammainc(a: number, x: number): number {
  if (x === 0) {
    return 0;
  }
  if (x < 0) {
    return 0;
  }

  // Use series expansion for small x
  if (x < a + 1) {
    let sum = 1 / a;
    let term = sum;
    for (let n = 1; n < 100; n++) {
      term *= x / (a + n);
      sum += term;
      if (Math.abs(term) < Math.abs(sum) * 1e-10) {
        break;
      }
    }
    return sum * exp(-x + a * log(x) - logGamma(a));
  }

  // Use continued fraction for large x
  let f = 1e-30;
  let c = 1e-30;
  let d = 0;
  for (let i = 1; i < 100; i++) {
    const an = i * (a - i);
    const bn = 2 * i - 1 - a + x;
    d = bn + an * d;
    if (Math.abs(d) < 1e-30) {
      d = 1e-30;
    }
    c = bn + an / c;
    if (Math.abs(c) < 1e-30) {
      c = 1e-30;
    }
    d = 1 / d;
    const delta = c * d;
    f *= delta;
    if (Math.abs(delta - 1) < 1e-10) {
      break;
    }
  }
  return 1 - f * exp(-x + a * log(x) - logGamma(a));
}
