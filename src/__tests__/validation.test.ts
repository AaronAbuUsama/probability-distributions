import { describe, expect, test } from "bun:test";
import * as fc from "fast-check";
import {
  ArrayError,
  MissingParameterError,
  RangeError,
  TypeError,
  ValidationError,
} from "../core/errors.ts";
import {
  validateArray,
  validateCount,
  validatePositive,
  validateProbability,
} from "../core/validation.ts";

describe("validateCount", () => {
  test("accepts positive integers", () => {
    expect(validateCount(1, "n")).toBe(1);
    expect(validateCount(100, "n")).toBe(100);
    expect(validateCount(1_000_000, "n")).toBe(1_000_000);
  });

  test("rejects zero", () => {
    expect(() => validateCount(0, "n")).toThrow(ValidationError);
  });

  test("rejects negative numbers", () => {
    expect(() => validateCount(-1, "n")).toThrow(ValidationError);
    expect(() => validateCount(-100, "n")).toThrow(ValidationError);
  });

  test("rejects non-integers", () => {
    expect(() => validateCount(1.5, "n")).toThrow(ValidationError);
    expect(() => validateCount(0.1, "n")).toThrow(ValidationError);
  });

  test("rejects non-numbers", () => {
    expect(() => validateCount("1", "n")).toThrow(TypeError);
    expect(() => validateCount(null, "n")).toThrow(MissingParameterError);
    expect(() => validateCount(undefined, "n")).toThrow(MissingParameterError);
  });

  test("rejects Infinity", () => {
    expect(() => validateCount(Number.POSITIVE_INFINITY, "n")).toThrow(
      ValidationError
    );
  });
});

describe("validateProbability", () => {
  test("accepts values between 0 and 1", () => {
    expect(validateProbability(0, "p")).toBe(0);
    expect(validateProbability(0.5, "p")).toBe(0.5);
    expect(validateProbability(1, "p")).toBe(1);
  });

  test("rejects values outside [0, 1]", () => {
    expect(() => validateProbability(-0.1, "p")).toThrow(RangeError);
    expect(() => validateProbability(1.1, "p")).toThrow(RangeError);
  });

  test("accepts default value", () => {
    expect(validateProbability(undefined, "p", 0.5)).toBe(0.5);
  });
});

describe("validatePositive", () => {
  test("accepts positive numbers", () => {
    expect(validatePositive(0.001, "x")).toBe(0.001);
    expect(validatePositive(1, "x")).toBe(1);
    expect(validatePositive(1000, "x")).toBe(1000);
  });

  test("rejects zero", () => {
    expect(() => validatePositive(0, "x")).toThrow(ValidationError);
  });

  test("rejects negative numbers", () => {
    expect(() => validatePositive(-0.001, "x")).toThrow(ValidationError);
  });
});

describe("validateArray", () => {
  test("accepts non-empty arrays", () => {
    expect(validateArray([1], "arr")).toEqual([1]);
    expect(validateArray([1, 2, 3], "arr")).toEqual([1, 2, 3]);
  });

  test("rejects empty arrays", () => {
    expect(() => validateArray([], "arr")).toThrow(ArrayError);
  });

  test("rejects non-arrays", () => {
    expect(() => validateArray("string", "arr")).toThrow(TypeError);
    expect(() => validateArray(123, "arr")).toThrow(TypeError);
  });

  test("returns a copy", () => {
    const original = [1, 2, 3];
    const validated = validateArray(original, "arr");
    expect(validated).not.toBe(original);
    expect(validated).toEqual(original);
  });
});

describe("property-based validation tests", () => {
  test("validateCount accepts all positive integers", () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 1_000_000 }), (n) => {
        const result = validateCount(n, "n");
        return result === n;
      }),
      { numRuns: 100 }
    );
  });

  test("validateProbability accepts all values in [0, 1]", () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 1, noNaN: true }), (p) => {
        const result = validateProbability(p, "p");
        return result === p;
      }),
      { numRuns: 100 }
    );
  });

  test("validatePositive accepts all positive numbers", () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0.0001, max: 1_000_000, noNaN: true }),
        (x) => {
          const result = validatePositive(x, "x");
          return result === x;
        }
      ),
      { numRuns: 100 }
    );
  });
});
