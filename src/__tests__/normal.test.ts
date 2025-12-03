import { describe, expect, test } from "bun:test";
import * as fc from "fast-check";
import { dnorm, pnorm, qnorm, rnorm } from "../continuous/normal.ts";

describe("rnorm", () => {
  test("generates the correct number of samples", () => {
    expect(rnorm(10).length).toBe(10);
    expect(rnorm(100).length).toBe(100);
    expect(rnorm(1).length).toBe(1);
  });

  test("default parameters produce standard normal", () => {
    const samples = rnorm(10_000);
    const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
    const variance =
      samples.reduce((a, b) => a + (b - mean) ** 2, 0) / samples.length;

    // Mean should be close to 0
    expect(Math.abs(mean)).toBeLessThan(0.1);
    // Variance should be close to 1
    expect(Math.abs(variance - 1)).toBeLessThan(0.2);
  });

  test("respects mean parameter", () => {
    const samples = rnorm(10_000, { mean: 100 });
    const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
    expect(Math.abs(mean - 100)).toBeLessThan(0.2);
  });

  test("respects sd parameter", () => {
    const samples = rnorm(10_000, { sd: 5 });
    const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
    const variance =
      samples.reduce((a, b) => a + (b - mean) ** 2, 0) / samples.length;
    expect(Math.abs(variance - 25)).toBeLessThan(2); // variance = sd^2 = 25
  });

  test("throws for invalid n", () => {
    expect(() => rnorm(0)).toThrow();
    expect(() => rnorm(-1)).toThrow();
    expect(() => rnorm(1.5)).toThrow();
  });

  test("throws for negative sd", () => {
    expect(() => rnorm(10, { sd: -1 })).toThrow();
  });
});

describe("dnorm", () => {
  test("peak at mean for standard normal", () => {
    const peakDensity = dnorm(0);
    expect(peakDensity).toBeCloseTo(0.3989, 3);
  });

  test("symmetric around mean", () => {
    expect(dnorm(1)).toBeCloseTo(dnorm(-1), 10);
    expect(dnorm(2)).toBeCloseTo(dnorm(-2), 10);
  });

  test("decreases away from mean", () => {
    expect(dnorm(0)).toBeGreaterThan(dnorm(1));
    expect(dnorm(1)).toBeGreaterThan(dnorm(2));
  });

  test("handles degenerate case (sd = 0)", () => {
    expect(dnorm(5, { mean: 5, sd: 0 })).toBe(Number.POSITIVE_INFINITY);
    expect(dnorm(4, { mean: 5, sd: 0 })).toBe(0);
  });

  test("respects mean and sd parameters", () => {
    // Peak should be at mean
    expect(dnorm(10, { mean: 10, sd: 2 })).toBeGreaterThan(
      dnorm(11, { mean: 10, sd: 2 })
    );
  });
});

describe("pnorm", () => {
  test("returns 0.5 at mean", () => {
    expect(pnorm(0)).toBeCloseTo(0.5, 5);
    expect(pnorm(10, { mean: 10 })).toBeCloseTo(0.5, 5);
  });

  test("returns approximately 0.975 at 1.96 SDs", () => {
    expect(pnorm(1.96)).toBeCloseTo(0.975, 2);
  });

  test("returns approximately 0.025 at -1.96 SDs", () => {
    expect(pnorm(-1.96)).toBeCloseTo(0.025, 2);
  });

  test("monotonically increasing", () => {
    let prev = Number.NEGATIVE_INFINITY;
    for (let x = -5; x <= 5; x += 0.5) {
      const current = pnorm(x);
      expect(current).toBeGreaterThan(prev);
      prev = current;
    }
  });

  test("bounded between 0 and 1", () => {
    for (let x = -10; x <= 10; x += 0.5) {
      const p = pnorm(x);
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThanOrEqual(1);
    }
  });
});

describe("qnorm", () => {
  test("returns 0 at p=0.5 for standard normal", () => {
    expect(qnorm(0.5)).toBeCloseTo(0, 5);
  });

  test("returns approximately 1.96 at p=0.975", () => {
    expect(qnorm(0.975)).toBeCloseTo(1.96, 1);
  });

  test("returns approximately -1.96 at p=0.025", () => {
    expect(qnorm(0.025)).toBeCloseTo(-1.96, 1);
  });

  test("returns -Infinity at p=0", () => {
    expect(qnorm(0)).toBe(Number.NEGATIVE_INFINITY);
  });

  test("returns Infinity at p=1", () => {
    expect(qnorm(1)).toBe(Number.POSITIVE_INFINITY);
  });

  test("is inverse of pnorm", () => {
    const testProbs = [0.1, 0.25, 0.5, 0.75, 0.9];
    for (const p of testProbs) {
      const x = qnorm(p);
      expect(pnorm(x)).toBeCloseTo(p, 5);
    }
  });
});

describe("normal distribution property tests", () => {
  test("rnorm always returns arrays of correct length", () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 100 }), (n) => {
        const samples = rnorm(n);
        return samples.length === n;
      }),
      { numRuns: 50 }
    );
  });

  test("dnorm is always non-negative", () => {
    fc.assert(
      fc.property(
        fc.double({ min: -100, max: 100, noNaN: true }),
        (x) => dnorm(x) >= 0
      ),
      { numRuns: 100 }
    );
  });

  test("pnorm is always between 0 and 1", () => {
    fc.assert(
      fc.property(fc.double({ min: -100, max: 100, noNaN: true }), (x) => {
        const p = pnorm(x);
        return p >= 0 && p <= 1;
      }),
      { numRuns: 100 }
    );
  });

  test("qnorm(pnorm(x)) ≈ x for moderate x", () => {
    fc.assert(
      fc.property(fc.double({ min: -3, max: 3, noNaN: true }), (x) => {
        const roundTrip = qnorm(pnorm(x));
        // Allow larger tolerance for floating point precision
        return Math.abs(roundTrip - x) < 0.001;
      }),
      { numRuns: 100 }
    );
  });
});
