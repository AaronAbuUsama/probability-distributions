/**
 * Negative binomial distribution functions.
 *
 * The negative binomial distribution models the number of failures before
 * achieving a specified number of successes in a sequence of independent
 * Bernoulli trials.
 *
 * @example Generate random negative binomial variates
 * ```ts
 * import { rnbinom } from "@dao/probability-distributions";
 *
 * // 100 samples: number of failures before 5 successes with p=0.5
 * const samples = rnbinom(100, { size: 5, prob: 0.5 });
 *
 * // Alternative parameterization using mean
 * const samples2 = rnbinom(100, { size: 5, mu: 10 });
 * ```
 *
 * @module
 */

import type { DiscreteOptions, NegativeBinomialParams } from "../core/mod.ts";
import {
  defaultRandom,
  MutualExclusionError,
  validateCount,
  validateNonNegativeInteger,
  validatePositive,
  validateProbability,
} from "../core/mod.ts";

const { log, exp, floor, PI } = Math;

/**
 * Generates random variates from a negative binomial distribution.
 *
 * @param n - Number of random variates to generate. Must be a positive integer.
 * @param params - Distribution parameters
 * @param params.size - Number of successes required. Must be a positive integer.
 * @param params.prob - Probability of success. Must be between 0 and 1.
 * @param params.mu - Alternative: mean. Mutually exclusive with prob.
 * @param options - Generation options
 * @returns Array of random variates (number of failures before `size` successes)
 *
 * @example
 * ```ts
 * // Geometric distribution is NegBinom(1, p)
 * const geometric = rnbinom(100, { size: 1, prob: 0.3 });
 *
 * // Using mean parameterization
 * const samples = rnbinom(100, { size: 5, mu: 10 });
 * ```
 */
export function rnbinom(
  n: number,
  params: NegativeBinomialParams,
  options: DiscreteOptions = {}
): number[] {
  const count = validateCount(n, "n");
  const size = validatePositive(params.size, "size");

  // Handle mutually exclusive parameters
  if (params.prob !== undefined && params.mu !== undefined) {
    throw new MutualExclusionError(["prob", "mu"]);
  }

  let prob: number;
  if (params.mu !== undefined) {
    const mu = validatePositive(params.mu, "mu");
    prob = size / (size + mu);
  } else {
    prob = validateProbability(params.prob, "prob");
  }

  const random = options.random ?? defaultRandom;

  if (!Number.isInteger(size)) {
    throw new Error("Parameter 'size' must be a positive integer");
  }

  const result: number[] = [];

  for (let i = 0; i < count; i++) {
    // Count failures until we get `size` successes
    let failures = 0;
    let successes = 0;

    while (successes < size) {
      if (random() < prob) {
        successes++;
      } else {
        failures++;
      }
    }

    result.push(failures);
  }

  return result;
}

/**
 * Calculates the probability mass function (PMF) of the negative binomial distribution.
 *
 * P(X = k) = C(k + r - 1, k) * p^r * (1-p)^k
 *
 * @param x - Value at which to evaluate the PMF. Must be a non-negative integer.
 * @param params - Distribution parameters
 * @param params.size - Number of successes required. Must be a positive integer.
 * @param params.prob - Probability of success. Must be between 0 and 1.
 * @param params.mu - Alternative: mean. Mutually exclusive with prob.
 * @returns P(X = x)
 *
 * @example
 * ```ts
 * // Probability of exactly 3 failures before 5 successes
 * dnbinom(3, { size: 5, prob: 0.5 }); // ≈ 0.109
 * ```
 */
export function dnbinom(x: number, params: NegativeBinomialParams): number {
  const k = validateNonNegativeInteger(x, "x", 0);
  const size = validatePositive(params.size, "size");

  if (params.prob !== undefined && params.mu !== undefined) {
    throw new MutualExclusionError(["prob", "mu"]);
  }

  let prob: number;
  if (params.mu !== undefined) {
    const mu = validatePositive(params.mu, "mu");
    prob = size / (size + mu);
  } else {
    prob = validateProbability(params.prob, "prob");
  }

  if (k < 0) {
    return 0;
  }

  // P(X = k) = C(k + r - 1, k) * p^r * (1-p)^k
  const logProb =
    logChoose(k + size - 1, k) + size * log(prob) + k * log(1 - prob);

  return exp(logProb);
}

/**
 * Calculates the cumulative distribution function (CDF) of the negative binomial distribution.
 *
 * @param x - Value at which to evaluate the CDF
 * @param params - Distribution parameters
 * @param params.size - Number of successes required. Must be a positive integer.
 * @param params.prob - Probability of success. Must be between 0 and 1.
 * @param params.mu - Alternative: mean. Mutually exclusive with prob.
 * @returns P(X <= x)
 *
 * @example
 * ```ts
 * pnbinom(5, { size: 5, prob: 0.5 }); // ≈ 0.623
 * ```
 */
export function pnbinom(x: number, params: NegativeBinomialParams): number {
  const k = floor(x);
  const _size = validatePositive(params.size, "size");

  if (k < 0) {
    return 0;
  }

  let sum = 0;
  for (let i = 0; i <= k; i++) {
    sum += dnbinom(i, params);
  }

  return Math.min(sum, 1);
}

/**
 * Calculates the quantile function (inverse CDF) of the negative binomial distribution.
 *
 * @param p - Probability value between 0 and 1
 * @param params - Distribution parameters
 * @param params.size - Number of successes required. Must be a positive integer.
 * @param params.prob - Probability of success. Must be between 0 and 1.
 * @param params.mu - Alternative: mean. Mutually exclusive with prob.
 * @returns The quantile k such that P(X <= k) >= p
 *
 * @example
 * ```ts
 * qnbinom(0.5, { size: 5, prob: 0.5 }); // median
 * ```
 */
export function qnbinom(p: number, params: NegativeBinomialParams): number {
  if (p < 0 || p > 1) {
    throw new RangeError(
      `Parameter 'p' must be between 0 and 1. Received: ${p}`
    );
  }

  if (p === 0) {
    return 0;
  }
  if (p === 1) {
    return Number.POSITIVE_INFINITY;
  }

  let cumProb = 0;
  let k = 0;

  while (cumProb < p) {
    cumProb += dnbinom(k, params);
    if (cumProb >= p) {
      return k;
    }
    k++;
    if (k > 10_000) {
      break; // Safety limit
    }
  }

  return k;
}

/**
 * Log of binomial coefficient.
 */
function logChoose(n: number, k: number): number {
  if (k < 0 || k > n) {
    return Number.NEGATIVE_INFINITY;
  }
  if (k === 0 || k === n) {
    return 0;
  }

  return logFactorial(n) - logFactorial(k) - logFactorial(n - k);
}

/**
 * Log factorial.
 */
function logFactorial(n: number): number {
  if (n < 0) {
    return Number.NEGATIVE_INFINITY;
  }
  if (n <= 1) {
    return 0;
  }

  if (n < 20) {
    let result = 0;
    for (let i = 2; i <= n; i++) {
      result += log(i);
    }
    return result;
  }

  return (
    0.5 * log(2 * PI * n) + n * (log(n) - 1) + 1 / (12 * n) - 1 / (360 * n ** 3)
  );
}
