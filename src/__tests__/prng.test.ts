import { describe, expect, test } from "bun:test";
import * as fc from "fast-check";
import { createRandomSource, prng } from "../core/prng.ts";

describe("prng", () => {
  test("generates numbers between 0 and 1", () => {
    for (let i = 0; i < 1000; i++) {
      const value = prng();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  test("generates different values on consecutive calls", () => {
    const values = new Set<number>();
    for (let i = 0; i < 100; i++) {
      values.add(prng());
    }
    // Should have at least 95 unique values out of 100
    expect(values.size).toBeGreaterThan(95);
  });

  test("respects byte length parameter", () => {
    // With 1 byte, we can only get 256 distinct values
    const values = new Set<number>();
    for (let i = 0; i < 500; i++) {
      values.add(prng(1));
    }
    // Should have at most 256 unique values
    expect(values.size).toBeLessThanOrEqual(256);
  });

  test("higher byte counts give finer granularity", () => {
    const values1 = new Set<number>();
    const values8 = new Set<number>();

    for (let i = 0; i < 500; i++) {
      values1.add(prng(1));
      values8.add(prng(8));
    }

    // 8 bytes should have more unique values than 1 byte
    expect(values8.size).toBeGreaterThan(values1.size);
  });
});

describe("createRandomSource", () => {
  test("returns a function", () => {
    const random = createRandomSource();
    expect(typeof random).toBe("function");
  });

  test("created function generates values between 0 and 1", () => {
    const random = createRandomSource();
    for (let i = 0; i < 100; i++) {
      const value = random();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  test("can specify byte length", () => {
    const random = createRandomSource(1);
    const values = new Set<number>();
    for (let i = 0; i < 500; i++) {
      values.add(random());
    }
    expect(values.size).toBeLessThanOrEqual(256);
  });
});

describe("prng property-based tests", () => {
  test("always returns values in [0, 1)", () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 32 }), (bytes) => {
        const value = prng(bytes);
        return value >= 0 && value < 1;
      }),
      { numRuns: 100 }
    );
  });
});
