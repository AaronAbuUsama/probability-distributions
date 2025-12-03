/**
 * Type definitions for probability distributions.
 *
 * @module
 */

/**
 * A function that generates a single random number between 0 and 1.
 * Used as the entropy source for all distributions.
 */
export type RandomSource = () => number;

/**
 * Options for continuous distribution random variate generation.
 */
export type ContinuousOptions = {
  /**
   * Custom random source. Defaults to cryptographic PRNG.
   */
  random?: RandomSource;
};

/**
 * Options for discrete distribution random variate generation.
 */
export type DiscreteOptions = {
  /**
   * Custom random source. Defaults to cryptographic PRNG.
   */
  random?: RandomSource;
};

/**
 * Options for sampling from a collection.
 */
export type SampleOptions<_T> = {
  /**
   * Number of items to sample. Defaults to collection length (shuffle).
   */
  n?: number;

  /**
   * Sample with replacement. Defaults to false.
   */
  replace?: boolean;

  /**
   * Weights for each item. Must be non-negative and same length as collection.
   */
  weights?: number[];

  /**
   * Custom random source. Defaults to cryptographic PRNG.
   */
  random?: RandomSource;
};

/**
 * Distribution function types following R conventions:
 * - r* - Random variate generation (e.g., rnorm)
 * - d* - Density/probability mass function (e.g., dnorm)
 * - p* - Cumulative distribution function (e.g., pnorm)
 * - q* - Quantile function (inverse CDF) (e.g., qnorm)
 */

/**
 * Parameters for the Normal (Gaussian) distribution.
 */
export type NormalParams = {
  /** Mean of the distribution. Default: 0 */
  mean?: number;
  /** Standard deviation. Must be non-negative. Default: 1 */
  sd?: number;
};

/**
 * Parameters for the Uniform distribution.
 */
export type UniformParams = {
  /** Lower bound. Default: 0 */
  min?: number;
  /** Upper bound. Must be >= min. Default: 1 */
  max?: number;
};

/**
 * Parameters for the Exponential distribution.
 */
export type ExponentialParams = {
  /** Rate parameter (lambda). Must be positive. Default: 1 */
  rate?: number;
};

/**
 * Parameters for the Gamma distribution.
 */
export type GammaParams = {
  /** Shape parameter (alpha/k). Must be positive. */
  shape: number;
  /** Rate parameter (beta = 1/scale). Must be positive. Default: 1 */
  rate?: number;
};

/**
 * Parameters for the Beta distribution.
 */
export type BetaParams = {
  /** First shape parameter (alpha). Must be positive. */
  alpha: number;
  /** Second shape parameter (beta). Must be positive. */
  beta: number;
  /** Location/non-centrality parameter. Default: 0 */
  ncp?: number;
};

/**
 * Parameters for the Cauchy distribution.
 */
export type CauchyParams = {
  /** Location parameter. Default: 0 */
  location?: number;
  /** Scale parameter. Must be positive. Default: 1 */
  scale?: number;
};

/**
 * Parameters for the Chi-squared distribution.
 */
export type ChiSquaredParams = {
  /** Degrees of freedom. Must be positive. */
  df: number;
  /** Non-centrality parameter. Default: 0 */
  ncp?: number;
};

/**
 * Parameters for the F distribution.
 */
export type FParams = {
  /** Numerator degrees of freedom. Must be positive. */
  df1: number;
  /** Denominator degrees of freedom. Must be positive. */
  df2: number;
};

/**
 * Parameters for the Laplace distribution.
 */
export type LaplaceParams = {
  /** Location parameter. Default: 0 */
  location?: number;
  /** Scale parameter. Must be positive. Default: 1 */
  scale?: number;
};

/**
 * Parameters for the Log-normal distribution.
 */
export type LogNormalParams = {
  /** Mean of the log. Default: 0 */
  meanlog?: number;
  /** Standard deviation of the log. Must be positive. Default: 1 */
  sdlog?: number;
};

/**
 * Parameters for the Binomial distribution.
 */
export type BinomialParams = {
  /** Number of trials. Must be a non-negative integer. Default: 1 */
  size?: number;
  /** Probability of success. Must be between 0 and 1. Default: 0.5 */
  prob?: number;
};

/**
 * Parameters for the Poisson distribution.
 */
export type PoissonParams = {
  /** Rate parameter (lambda). Must be positive. */
  lambda: number;
};

/**
 * Parameters for the Negative Binomial distribution.
 */
export type NegativeBinomialParams = {
  /** Number of successes required. Must be a positive integer. */
  size: number;
  /** Probability of success. Must be between 0 and 1. */
  prob?: number;
  /** Alternative parameterization: mean. Mutually exclusive with prob. */
  mu?: number;
};

/**
 * Parameters for random integer generation.
 */
export type IntegerParams = {
  /** Minimum value (inclusive). */
  min: number;
  /** Maximum value (inclusive by default). */
  max: number;
  /** Whether bounds are inclusive. Default: true */
  inclusive?: boolean;
};
