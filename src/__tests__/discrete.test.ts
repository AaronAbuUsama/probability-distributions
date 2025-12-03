import { describe, expect, test } from "bun:test";
import * as fc from "fast-check";
import { dbinom, rbinom } from "../discrete/binomial.ts";
import { rint } from "../discrete/integer.ts";
import { dpois, rpois } from "../discrete/poisson.ts";

describe("rbinom", () => {
  test("generates integers", () => {
    const samples = rbinom(100, { size: 10, prob: 0.5 });
    for (const s of samples) {
      expect(Number.isInteger(s)).toBe(true);
    }
  });

  test("generates values in [0, size]", () => {
    const samples = rbinom(1000, { size: 10, prob: 0.5 });
    for (const s of samples) {
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(10);
    }
  });

  test("mean is approximately n*p", () => {
    const samples = rbinom(10_000, { size: 20, prob: 0.3 });
    const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
    expect(Math.abs(mean - 6)).toBeLessThan(0.3); // n*p = 20*0.3 = 6
  });

  test("default is Bernoulli(0.5)", () => {
    const samples = rbinom(10_000);
    for (const s of samples) {
      expect(s === 0 || s === 1).toBe(true);
    }
    const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
    expect(Math.abs(mean - 0.5)).toBeLessThan(0.05);
  });
});

describe("dbinom", () => {
  test("known values for Binomial(10, 0.5)", () => {
    // P(X = 5) for fair coin flips
    expect(dbinom(5, { size: 10, prob: 0.5 })).toBeCloseTo(0.246, 2);
  });

  test("sums to 1", () => {
    let sum = 0;
    for (let k = 0; k <= 10; k++) {
      sum += dbinom(k, { size: 10, prob: 0.5 });
    }
    expect(sum).toBeCloseTo(1, 5);
  });

  test("returns 0 outside support", () => {
    expect(dbinom(-1, { size: 10, prob: 0.5 })).toBe(0);
    expect(dbinom(11, { size: 10, prob: 0.5 })).toBe(0);
  });
});

describe("rpois", () => {
  test("generates non-negative integers", () => {
    const samples = rpois(1000, { lambda: 5 });
    for (const s of samples) {
      expect(Number.isInteger(s)).toBe(true);
      expect(s).toBeGreaterThanOrEqual(0);
    }
  });

  test("mean is approximately lambda", () => {
    const samples = rpois(10_000, { lambda: 7 });
    const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
    expect(Math.abs(mean - 7)).toBeLessThan(0.3);
  });
});

describe("dpois", () => {
  test("known values", () => {
    // P(X = 5) for Poisson(5)
    expect(dpois(5, { lambda: 5 })).toBeCloseTo(0.175, 2);
  });

  test("returns 0 for negative x", () => {
    expect(dpois(-1, { lambda: 5 })).toBe(0);
  });
});

describe("rint", () => {
  test("generates integers in range (inclusive)", () => {
    const samples = rint(1000, { min: 1, max: 6 });
    for (const s of samples) {
      expect(Number.isInteger(s)).toBe(true);
      expect(s).toBeGreaterThanOrEqual(1);
      expect(s).toBeLessThanOrEqual(6);
    }
  });

  test("exclusive mode works", () => {
    const samples = rint(1000, { min: 0, max: 10, inclusive: false });
    for (const s of samples) {
      expect(s).toBeGreaterThanOrEqual(1);
      expect(s).toBeLessThanOrEqual(9);
    }
  });

  test("uniform distribution", () => {
    const samples = rint(6000, { min: 1, max: 6 });
    const counts = new Map<number, number>();
    for (let i = 1; i <= 6; i++) {
      counts.set(i, 0);
    }
    for (const s of samples) {
      counts.set(s, (counts.get(s) ?? 0) + 1);
    }
    // Each value should appear ~1000 times
    for (const count of counts.values()) {
      expect(count).toBeGreaterThan(800);
      expect(count).toBeLessThan(1200);
    }
  });

  test("throws for invalid range", () => {
    expect(() => rint(10, { min: 5, max: 3 })).toThrow();
  });
});

describe("discrete distribution property tests", () => {
  test("rbinom values are always in [0, size]", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 50 }),
        fc.double({ min: 0.01, max: 0.99, noNaN: true }),
        (size, prob) => {
          const samples = rbinom(100, { size, prob });
          return samples.every((s) => s >= 0 && s <= size);
        }
      ),
      { numRuns: 20 }
    );
  });

  test("rpois values are always non-negative", () => {
    fc.assert(
      fc.property(fc.double({ min: 0.1, max: 50, noNaN: true }), (lambda) => {
        const samples = rpois(100, { lambda });
        return samples.every((s) => s >= 0);
      }),
      { numRuns: 20 }
    );
  });

  test("rint values are always in [min, max]", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -100, max: 100 }),
        fc.integer({ min: 1, max: 100 }),
        (min, range) => {
          const max = min + range;
          const samples = rint(100, { min, max });
          return samples.every((s) => s >= min && s <= max);
        }
      ),
      { numRuns: 20 }
    );
  });
});
