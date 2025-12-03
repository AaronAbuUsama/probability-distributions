/**
 * Continuous probability distributions.
 *
 * This module provides functions for continuous probability distributions
 * following R naming conventions:
 * - `r*` - Random variate generation
 * - `d*` - Probability density function (PDF)
 * - `p*` - Cumulative distribution function (CDF)
 * - `q*` - Quantile function (inverse CDF)
 *
 * @example
 * ```ts
 * import { rnorm, dnorm, pnorm, qnorm } from "@dao/probability-distributions/continuous";
 *
 * // Generate 100 random samples from N(0, 1)
 * const samples = rnorm(100);
 *
 * // Density at x = 0
 * const density = dnorm(0); // ≈ 0.399
 *
 * // P(X <= 1.96)
 * const prob = pnorm(1.96); // ≈ 0.975
 *
 * // 95th percentile
 * const q95 = qnorm(0.95); // ≈ 1.645
 * ```
 *
 * @module
 */

// Beta distribution
export { dbeta, pbeta, qbeta, rbeta } from "./beta.ts";
// Cauchy distribution
export { dcauchy, pcauchy, qcauchy, rcauchy } from "./cauchy.ts";
// Chi-squared distribution
export { dchisq, pchisq, qchisq, rchisq } from "./chi-squared.ts";
// Exponential distribution
export { dexp, pexp, qexp, rexp } from "./exponential.ts";
// F distribution
export { df, pf, qf, rf } from "./f.ts";
// Gamma distribution
export { dgamma, pgamma, rgamma } from "./gamma.ts";
// Laplace distribution
export { dlaplace, plaplace, qlaplace, rlaplace } from "./laplace.ts";
// Log-normal distribution
export { dlnorm, plnorm, qlnorm, rlnorm } from "./lognormal.ts";
// Normal distribution
export { dnorm, pnorm, qnorm, rnorm } from "./normal.ts";
// Uniform distribution
export { dunif, punif, qunif, runif } from "./uniform.ts";
