/**
 * Core utilities for probability distributions.
 *
 * @module
 */

export {
  ArrayError,
  DistributionError,
  type DistributionErrorType,
  MissingParameterError,
  MutualExclusionError,
  RangeError,
  TypeError,
  ValidationError,
} from "./errors.ts";
export { createRandomSource, defaultRandom, prng } from "./prng.ts";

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
} from "./types.ts";

export {
  validateArray,
  validateCount,
  validateInteger,
  validateNonNegative,
  validateNonNegativeInteger,
  validatePositive,
  validateProbability,
  validateReal,
  validateString,
} from "./validation.ts";
