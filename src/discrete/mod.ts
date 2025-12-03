/**
 * Discrete probability distributions.
 *
 * This module provides functions for discrete probability distributions
 * following R naming conventions:
 * - `r*` - Random variate generation
 * - `d*` - Probability mass function (PMF)
 * - `p*` - Cumulative distribution function (CDF)
 * - `q*` - Quantile function (inverse CDF)
 *
 * @example
 * ```ts
 * import { rbinom, dbinom, pbinom, qbinom } from "@dao/probability-distributions/discrete";
 *
 * // Generate 100 samples from Binomial(10, 0.5)
 * const samples = rbinom(100, { size: 10, prob: 0.5 });
 *
 * // P(X = 5) for 10 fair coin flips
 * const pmf = dbinom(5, { size: 10, prob: 0.5 }); // ≈ 0.246
 *
 * // P(X <= 5)
 * const cdf = pbinom(5, { size: 10, prob: 0.5 }); // ≈ 0.623
 *
 * // Median
 * const median = qbinom(0.5, { size: 10, prob: 0.5 }); // 5
 * ```
 *
 * @module
 */

// Binomial distribution
export { dbinom, pbinom, qbinom, rbinom } from "./binomial.ts";
// Discrete uniform (random integers)
export { dint, pint, qint, rint } from "./integer.ts";

// Negative binomial distribution
export { dnbinom, pnbinom, qnbinom, rnbinom } from "./negative-binomial.ts";
// Poisson distribution
export { dpois, ppois, qpois, rpois } from "./poisson.ts";
