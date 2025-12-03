/**
 * Custom error classes for probability distribution operations.
 *
 * All errors extend the base `DistributionError` class and include a
 * discriminated `_tag` property for type-safe error handling.
 *
 * @example Type-safe error handling
 * ```ts
 * import { tryCatchSync } from "@dao/try-catch";
 * import { rnorm, type DistributionError } from "@dao/probability-distributions";
 *
 * const result = tryCatchSync<number[], DistributionError>(() => rnorm(10));
 *
 * if (result.error) {
 *   switch (result.error._tag) {
 *     case "ValidationError":
 *       console.error(`Invalid parameter: ${result.error.message}`);
 *       break;
 *     case "RangeError":
 *       console.error(`Out of range: ${result.error.message}`);
 *       break;
 *   }
 * }
 * ```
 *
 * @module
 */

/**
 * Base error class for all probability distribution errors.
 * Provides a discriminated `_tag` property for type narrowing.
 */
export abstract class DistributionError extends Error {
  abstract readonly _tag: string;

  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}

/**
 * Error thrown when a parameter fails validation.
 *
 * @example
 * ```ts
 * throw new ValidationError("n", "must be a positive integer", -5);
 * // Error: Parameter 'n' must be a positive integer. Received: -5
 * ```
 */
export class ValidationError extends DistributionError {
  readonly _tag = "ValidationError" as const;

  /**
   * @param parameter - The name of the invalid parameter
   * @param reason - Description of why the value is invalid
   * @param value - The actual value that was provided
   */
  constructor(
    public readonly parameter: string,
    public readonly reason: string,
    public readonly value: unknown
  ) {
    super(`Parameter '${parameter}' ${reason}. Received: ${String(value)}`);
  }
}

/**
 * Error thrown when a numeric value is outside the valid range.
 *
 * @example
 * ```ts
 * throw new RangeError("p", 0, 1, 1.5);
 * // Error: Parameter 'p' must be between 0 and 1. Received: 1.5
 * ```
 */
export class RangeError extends DistributionError {
  readonly _tag = "RangeError" as const;

  /**
   * @param parameter - The name of the out-of-range parameter
   * @param min - The minimum valid value (inclusive)
   * @param max - The maximum valid value (inclusive)
   * @param value - The actual value that was provided
   */
  constructor(
    public readonly parameter: string,
    public readonly min: number,
    public readonly max: number,
    public readonly value: number
  ) {
    super(
      `Parameter '${parameter}' must be between ${min} and ${max}. Received: ${value}`
    );
  }
}

/**
 * Error thrown when a required parameter is missing.
 *
 * @example
 * ```ts
 * throw new MissingParameterError("n");
 * // Error: Required parameter 'n' is missing
 * ```
 */
export class MissingParameterError extends DistributionError {
  readonly _tag = "MissingParameterError" as const;

  /**
   * @param parameter - The name of the missing parameter
   */
  constructor(public readonly parameter: string) {
    super(`Required parameter '${parameter}' is missing`);
  }
}

/**
 * Error thrown when a parameter has the wrong type.
 *
 * @example
 * ```ts
 * throw new TypeError("mean", "number", "hello");
 * // Error: Parameter 'mean' must be of type 'number'. Received type: string
 * ```
 */
export class TypeError extends DistributionError {
  readonly _tag = "TypeError" as const;

  /**
   * @param parameter - The name of the incorrectly typed parameter
   * @param expected - The expected type
   * @param value - The actual value that was provided
   */
  constructor(
    public readonly parameter: string,
    public readonly expected: string,
    public readonly value: unknown
  ) {
    super(
      `Parameter '${parameter}' must be of type '${expected}'. Received type: ${typeof value}`
    );
  }
}

/**
 * Error thrown when an array parameter is empty or invalid.
 *
 * @example
 * ```ts
 * throw new ArrayError("collection", "must not be empty", []);
 * // Error: Array parameter 'collection' must not be empty
 * ```
 */
export class ArrayError extends DistributionError {
  readonly _tag = "ArrayError" as const;

  /**
   * @param parameter - The name of the invalid array parameter
   * @param reason - Description of the array validation failure
   * @param value - The actual array that was provided
   */
  constructor(
    public readonly parameter: string,
    public readonly reason: string,
    public readonly value: unknown[]
  ) {
    super(`Array parameter '${parameter}' ${reason}`);
  }
}

/**
 * Error thrown when parameters are mutually exclusive.
 *
 * @example
 * ```ts
 * throw new MutualExclusionError(["p", "mu"]);
 * // Error: Parameters 'p' and 'mu' are mutually exclusive. Specify only one.
 * ```
 */
export class MutualExclusionError extends DistributionError {
  readonly _tag = "MutualExclusionError" as const;

  /**
   * @param parameters - Array of parameter names that are mutually exclusive
   */
  constructor(public readonly parameters: string[]) {
    const paramList = parameters.map((p) => `'${p}'`).join(" and ");
    super(`Parameters ${paramList} are mutually exclusive. Specify only one.`);
  }
}

/**
 * Union type of all distribution errors for exhaustive error handling.
 */
export type DistributionErrorType =
  | ValidationError
  | RangeError
  | MissingParameterError
  | TypeError
  | ArrayError
  | MutualExclusionError;
