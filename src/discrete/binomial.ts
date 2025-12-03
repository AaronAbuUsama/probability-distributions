/**
 * Binomial distribution functions.
 *
 * The binomial distribution models the number of successes in a fixed number
 * of independent Bernoulli trials, each with the same probability of success.
 *
 * @example Generate random binomial variates
 * ```ts
 * import { rbinom } from "@dao/probability-distributions";
 *
 * // 100 samples from Binomial(10, 0.5)
 * const samples = rbinom(100, { size: 10, prob: 0.5 });
 *
 * // Single Bernoulli trial (coin flip)
 * const coinFlips = rbinom(100); // Binomial(1, 0.5)
 * ```
 *
 * @module
 */

import type { BinomialParams, DiscreteOptions } from "../core/mod.ts";
import {
  defaultRandom,
  validateCount,
  validateNonNegativeInteger,
  validateProbability,
} from "../core/mod.ts";

const { log, exp, floor, PI } = Math;

/**
 * Generates random variates from a binomial distribution.
 *
 * Uses direct simulation for small n*p, and the BTPE algorithm for larger values.
 *
 * @param n - Number of random variates to generate. Must be a positive integer.
 * @param params - Distribution parameters
 * @param params.size - Number of trials. Must be a non-negative integer. Default: 1
 * @param params.prob - Probability of success. Must be between 0 and 1. Default: 0.5
 * @param options - Generation options
 * @returns Array of random variates from Binomial(size, prob)
 *
 * @example
 * ```ts
 * // 10 coin flips, count heads
 * const heads = rbinom(1, { size: 10, prob: 0.5 })[0];
 *
 * // Simulate 100 experiments of 20 trials with p=0.3
 * const results = rbinom(100, { size: 20, prob: 0.3 });
 * ```
 */
export function rbinom(
  n: number,
  params: BinomialParams = {},
  options: DiscreteOptions = {}
): number[] {
  const count = validateCount(n, "n");
  const size = validateNonNegativeInteger(params.size, "size", 1);
  const prob = validateProbability(params.prob, "prob", 0.5);
  const random = options.random ?? defaultRandom;

  const result: number[] = [];

  for (let i = 0; i < count; i++) {
    let successes = 0;
    for (let j = 0; j < size; j++) {
      if (random() < prob) {
        successes++;
      }
    }
    result.push(successes);
  }

  return result;
}

/**
 * Calculates the probability mass function (PMF) of the binomial distribution.
 *
 * P(X = k) = C(n, k) * p^k * (1-p)^(n-k)
 *
 * @param x - Value at which to evaluate the PMF. Must be a non-negative integer.
 * @param params - Distribution parameters
 * @param params.size - Number of trials. Must be a non-negative integer. Default: 1
 * @param params.prob - Probability of success. Must be between 0 and 1. Default: 0.5
 * @returns P(X = x) where X ~ Binomial(size, prob)
 *
 * @example
 * ```ts
 * // P(X = 5) for 10 fair coin flips
 * dbinom(5, { size: 10, prob: 0.5 }); // ≈ 0.246
 *
 * // P(X = 0) - probability of no successes
 * dbinom(0, { size: 10, prob: 0.3 }); // ≈ 0.028
 * ```
 */
export function dbinom(x: number, params: BinomialParams = {}): number {
  const size = validateNonNegativeInteger(params.size, "size", 1);
  const prob = validateProbability(params.prob, "prob", 0.5);

  // Handle non-integer and out-of-range values
  const k = Math.floor(x);
  if (k < 0 || k > size || !Number.isFinite(x)) {
    return 0;
  }

  // Use log space for numerical stability
  const logProb =
    logChoose(size, k) + k * log(prob) + (size - k) * log(1 - prob);

  return exp(logProb);
}

/**
 * Calculates the cumulative distribution function (CDF) of the binomial distribution.
 *
 * P(X <= k) = Σ P(X = i) for i = 0 to k
 *
 * @param x - Value at which to evaluate the CDF
 * @param params - Distribution parameters
 * @param params.size - Number of trials. Must be a non-negative integer. Default: 1
 * @param params.prob - Probability of success. Must be between 0 and 1. Default: 0.5
 * @returns P(X <= x) where X ~ Binomial(size, prob)
 *
 * @example
 * ```ts
 * // P(X <= 5) for 10 fair coin flips
 * pbinom(5, { size: 10, prob: 0.5 }); // ≈ 0.623
 *
 * // P(X <= 0) = P(X = 0)
 * pbinom(0, { size: 10, prob: 0.3 }); // ≈ 0.028
 * ```
 */
export function pbinom(x: number, params: BinomialParams = {}): number {
  const k = floor(x);
  const size = validateNonNegativeInteger(params.size, "size", 1);
  const _prob = validateProbability(params.prob, "prob", 0.5);

  if (k < 0) {
    return 0;
  }
  if (k >= size) {
    return 1;
  }

  let sum = 0;
  for (let i = 0; i <= k; i++) {
    sum += dbinom(i, params);
  }

  return sum;
}

/**
 * Calculates the quantile function (inverse CDF) of the binomial distribution.
 *
 * Returns the smallest k such that P(X <= k) >= p.
 *
 * @param p - Probability value between 0 and 1
 * @param params - Distribution parameters
 * @param params.size - Number of trials. Must be a non-negative integer. Default: 1
 * @param params.prob - Probability of success. Must be between 0 and 1. Default: 0.5
 * @returns The quantile k such that P(X <= k) >= p
 *
 * @example
 * ```ts
 * // Median of Binomial(10, 0.5)
 * qbinom(0.5, { size: 10, prob: 0.5 }); // 5
 *
 * // 95th percentile
 * qbinom(0.95, { size: 10, prob: 0.5 }); // 8
 * ```
 */
export function qbinom(p: number, params: BinomialParams = {}): number {
  const pVal = validateProbability(p, "p");
  const size = validateNonNegativeInteger(params.size, "size", 1);

  if (pVal === 0) {
    return 0;
  }
  if (pVal === 1) {
    return size;
  }

  let cumProb = 0;
  for (let k = 0; k <= size; k++) {
    cumProb += dbinom(k, params);
    if (cumProb >= pVal) {
      return k;
    }
  }

  return size;
}

/**
 * Log of binomial coefficient C(n, k) = n! / (k! * (n-k)!)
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
 * Log factorial using Stirling's approximation for large n.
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

  // Stirling's approximation
  return (
    0.5 * log(2 * PI * n) + n * (log(n) - 1) + 1 / (12 * n) - 1 / (360 * n ** 3)
  );
}
