/**
 * @module @dao/probability-distributions
 *
 * Type-safe probability distributions for TypeScript. Generate random variates
 * from normal, gamma, beta, Poisson, and more using R-style function naming.
 *
 * ## Features
 *
 * - **R-style naming**: `rnorm`, `dnorm`, `pnorm`, `qnorm` (random, density, CDF, quantile)
 * - **Type-safe**: Full TypeScript support with discriminated error unions
 * - **Cryptographic PRNG**: Uses Web Crypto API for high-quality randomness
 * - **Tree-shakeable**: Import only what you need
 * - **Cross-platform**: Works in Node.js, Deno, Bun, and browsers
 *
 * ## Quick Start
 *
 * @example Basic usage
 * ```ts
 * import { rnorm, rbinom, sample } from "@dao/probability-distributions";
 *
 * // Generate 100 samples from standard normal N(0, 1)
 * const normalSamples = rnorm(100);
 *
 * // Generate 50 samples from Binomial(10, 0.5)
 * const coinFlips = rbinom(50, { size: 10, prob: 0.5 });
 *
 * // Shuffle an array
 * const deck = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
 * const shuffled = sample(deck);
 * ```
 *
 * @example With custom parameters
 * ```ts
 * import { rnorm, rgamma, rexp } from "@dao/probability-distributions";
 *
 * // Normal with mean=100, sd=15
 * const iq = rnorm(1000, { mean: 100, sd: 15 });
 *
 * // Gamma with shape=2, rate=1
 * const gamma = rgamma(100, { shape: 2, rate: 1 });
 *
 * // Exponential with rate=0.5
 * const exp = rexp(100, { rate: 0.5 });
 * ```
 *
 * @example Density, CDF, and quantile functions
 * ```ts
 * import { dnorm, pnorm, qnorm } from "@dao/probability-distributions";
 *
 * // Density at x=0 for standard normal
 * const density = dnorm(0); // ≈ 0.399
 *
 * // P(X <= 1.96) for standard normal
 * const prob = pnorm(1.96); // ≈ 0.975
 *
 * // 95th percentile
 * const q95 = qnorm(0.95); // ≈ 1.645
 * ```
 *
 * @example Error handling with @dao/try-catch
 * ```ts
 * import { tryCatchSync } from "@dao/try-catch";
 * import { rnorm, type DistributionError } from "@dao/probability-distributions";
 *
 * const result = tryCatchSync<number[], DistributionError>(() =>
 *   rnorm(100, { mean: 0, sd: -1 }) // Invalid: sd must be non-negative
 * );
 *
 * if (result.error) {
 *   console.error(`${result.error._tag}: ${result.error.message}`);
 *   // ValidationError: Parameter 'sd' must be non-negative (>= 0). Received: -1
 * }
 * ```
 *
 * ## Available Distributions
 *
 * ### Continuous
 * - Normal (Gaussian): `rnorm`, `dnorm`, `pnorm`, `qnorm`
 * - Uniform: `runif`, `dunif`, `punif`, `qunif`
 * - Exponential: `rexp`, `dexp`, `pexp`, `qexp`
 * - Gamma: `rgamma`, `dgamma`, `pgamma`
 * - Beta: `rbeta`, `dbeta`, `pbeta`, `qbeta`
 * - Cauchy: `rcauchy`, `dcauchy`, `pcauchy`, `qcauchy`
 * - Chi-squared: `rchisq`, `dchisq`, `pchisq`, `qchisq`
 * - F: `rf`, `df`, `pf`, `qf`
 * - Laplace: `rlaplace`, `dlaplace`, `plaplace`, `qlaplace`
 * - Log-normal: `rlnorm`, `dlnorm`, `plnorm`, `qlnorm`
 *
 * ### Discrete
 * - Binomial: `rbinom`, `dbinom`, `pbinom`, `qbinom`
 * - Poisson: `rpois`, `dpois`, `ppois`, `qpois`
 * - Negative Binomial: `rnbinom`, `dnbinom`, `pnbinom`, `qnbinom`
 * - Discrete Uniform (integers): `rint`, `dint`, `pint`, `qint`
 *
 * ### Utilities
 * - `sample`: Sample from array with optional weights and replacement
 * - `shuffle`: Shuffle an array
 * - `rword`: Generate random strings
 * - `prng`: Cryptographic random number generator
 */

// ============================================================================
// Core exports
// ============================================================================

export type {
  BetaParams,
  BinomialParams,
  CauchyParams,
  ChiSquaredParams,
  ContinuousOptions,
  DiscreteOptions,
  ExponentialParams,
  FParams,
  GammaParams,
  IntegerParams,
  LaplaceParams,
  LogNormalParams,
  NegativeBinomialParams,
  NormalParams,
  PoissonParams,
  RandomSource,
  SampleOptions,
  UniformParams,
} from "./core/mod.ts";
export {
  ArrayError,
  createRandomSource,
  DistributionError,
  type DistributionErrorType,
  defaultRandom,
  MissingParameterError,
  MutualExclusionError,
  prng,
  RangeError,
  TypeError,
  ValidationError,
} from "./core/mod.ts";

// ============================================================================
// Continuous distributions
// ============================================================================

// Normal distribution
// Uniform distribution
// Exponential distribution
// Gamma distribution
// Beta distribution
// Cauchy distribution
// Chi-squared distribution
// F distribution
// Laplace distribution
// Log-normal distribution
export {
  dbeta,
  dcauchy,
  dchisq,
  dexp,
  df,
  dgamma,
  dlaplace,
  dlnorm,
  dnorm,
  dunif,
  pbeta,
  pcauchy,
  pchisq,
  pexp,
  pf,
  pgamma,
  plaplace,
  plnorm,
  pnorm,
  punif,
  qbeta,
  qcauchy,
  qchisq,
  qexp,
  qf,
  qlaplace,
  qlnorm,
  qnorm,
  qunif,
  rbeta,
  rcauchy,
  rchisq,
  rexp,
  rf,
  rgamma,
  rlaplace,
  rlnorm,
  rnorm,
  runif,
} from "./continuous/mod.ts";

// ============================================================================
// Discrete distributions
// ============================================================================

// Binomial distribution
// Poisson distribution
// Negative binomial distribution
// Discrete uniform (random integers)
export {
  dbinom,
  dint,
  dnbinom,
  dpois,
  pbinom,
  pint,
  pnbinom,
  ppois,
  qbinom,
  qint,
  qnbinom,
  qpois,
  rbinom,
  rint,
  rnbinom,
  rpois,
} from "./discrete/mod.ts";

// ============================================================================
// Utilities
// ============================================================================

export {
  rword,
  rwords,
  sample,
  shuffle,
  type WordOptions,
} from "./utils/mod.ts";
