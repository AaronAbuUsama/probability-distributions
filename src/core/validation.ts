/**
 * Parameter validation utilities for probability distributions.
 *
 * Provides type-safe validation with descriptive error messages.
 *
 * @module
 */

import {
  ArrayError,
  MissingParameterError,
  RangeError,
  TypeError,
  ValidationError,
} from "./errors.ts";

/**
 * Validates that a value is a positive integer (n >= 1).
 *
 * @param value - The value to validate
 * @param name - Parameter name for error messages
 * @returns The validated integer
 * @throws {MissingParameterError} If value is undefined
 * @throws {TypeError} If value is not a number
 * @throws {ValidationError} If value is not a positive integer
 */
export function validateCount(value: unknown, name: string): number {
  if (value === undefined || value === null) {
    throw new MissingParameterError(name);
  }
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw new TypeError(name, "number", value);
  }
  if (!Number.isInteger(value)) {
    throw new ValidationError(name, "must be an integer", value);
  }
  if (value < 1) {
    throw new ValidationError(name, "must be at least 1", value);
  }
  if (!Number.isFinite(value)) {
    throw new ValidationError(name, "must be finite", value);
  }
  return value;
}

/**
 * Validates that a value is a non-negative integer (n >= 0).
 *
 * @param value - The value to validate
 * @param name - Parameter name for error messages
 * @param defaultValue - Default value if undefined
 * @returns The validated integer
 */
export function validateNonNegativeInteger(
  value: unknown,
  name: string,
  defaultValue?: number
): number {
  if (value === undefined || value === null) {
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new MissingParameterError(name);
  }
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw new TypeError(name, "number", value);
  }
  if (!Number.isInteger(value)) {
    throw new ValidationError(name, "must be an integer", value);
  }
  if (value < 0) {
    throw new ValidationError(name, "must be non-negative", value);
  }
  if (!Number.isFinite(value)) {
    throw new ValidationError(name, "must be finite", value);
  }
  return value;
}

/**
 * Validates that a value is a real number.
 *
 * @param value - The value to validate
 * @param name - Parameter name for error messages
 * @param defaultValue - Default value if undefined
 * @returns The validated number
 */
export function validateReal(
  value: unknown,
  name: string,
  defaultValue?: number
): number {
  if (value === undefined || value === null) {
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new MissingParameterError(name);
  }
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw new TypeError(name, "number", value);
  }
  if (!Number.isFinite(value)) {
    throw new ValidationError(name, "must be finite", value);
  }
  return value;
}

/**
 * Validates that a value is a positive number (> 0).
 *
 * @param value - The value to validate
 * @param name - Parameter name for error messages
 * @param defaultValue - Default value if undefined
 * @returns The validated number
 */
export function validatePositive(
  value: unknown,
  name: string,
  defaultValue?: number
): number {
  if (value === undefined || value === null) {
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new MissingParameterError(name);
  }
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw new TypeError(name, "number", value);
  }
  if (value <= 0) {
    throw new ValidationError(name, "must be positive (> 0)", value);
  }
  if (!Number.isFinite(value)) {
    throw new ValidationError(name, "must be finite", value);
  }
  return value;
}

/**
 * Validates that a value is a non-negative number (>= 0).
 *
 * @param value - The value to validate
 * @param name - Parameter name for error messages
 * @param defaultValue - Default value if undefined
 * @returns The validated number
 */
export function validateNonNegative(
  value: unknown,
  name: string,
  defaultValue?: number
): number {
  if (value === undefined || value === null) {
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new MissingParameterError(name);
  }
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw new TypeError(name, "number", value);
  }
  if (value < 0) {
    throw new ValidationError(name, "must be non-negative (>= 0)", value);
  }
  if (!Number.isFinite(value)) {
    throw new ValidationError(name, "must be finite", value);
  }
  return value;
}

/**
 * Validates that a value is a probability (0 <= p <= 1).
 *
 * @param value - The value to validate
 * @param name - Parameter name for error messages
 * @param defaultValue - Default value if undefined
 * @returns The validated probability
 */
export function validateProbability(
  value: unknown,
  name: string,
  defaultValue?: number
): number {
  if (value === undefined || value === null) {
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new MissingParameterError(name);
  }
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw new TypeError(name, "number", value);
  }
  if (value < 0 || value > 1) {
    throw new RangeError(name, 0, 1, value);
  }
  return value;
}

/**
 * Validates that a value is an integer within a range.
 *
 * @param value - The value to validate
 * @param name - Parameter name for error messages
 * @returns The validated integer
 */
export function validateInteger(value: unknown, name: string): number {
  if (value === undefined || value === null) {
    throw new MissingParameterError(name);
  }
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw new TypeError(name, "number", value);
  }
  if (!Number.isInteger(value)) {
    throw new ValidationError(name, "must be an integer", value);
  }
  if (!Number.isFinite(value)) {
    throw new ValidationError(name, "must be finite", value);
  }
  return value;
}

/**
 * Validates that a value is a non-empty array.
 *
 * @param value - The value to validate
 * @param name - Parameter name for error messages
 * @returns A copy of the validated array
 */
export function validateArray<T>(value: unknown, name: string): T[] {
  if (value === undefined || value === null) {
    throw new MissingParameterError(name);
  }
  if (!Array.isArray(value)) {
    throw new TypeError(name, "array", value);
  }
  if (value.length === 0) {
    throw new ArrayError(name, "must not be empty", value);
  }
  return [...value] as T[];
}

/**
 * Validates that a value is a non-empty string.
 *
 * @param value - The value to validate
 * @param name - Parameter name for error messages
 * @param defaultValue - Default value if undefined
 * @returns The validated string
 */
export function validateString(
  value: unknown,
  name: string,
  defaultValue?: string
): string {
  if (value === undefined || value === null) {
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new MissingParameterError(name);
  }
  if (typeof value !== "string") {
    throw new TypeError(name, "string", value);
  }
  if (value.length === 0) {
    throw new ValidationError(name, "must not be empty", value);
  }
  return value;
}
