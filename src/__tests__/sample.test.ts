import { describe, expect, test } from "bun:test";
import * as fc from "fast-check";
import { sample, shuffle } from "../utils/sample.ts";
import { rword, rwords } from "../utils/word.ts";

describe("sample", () => {
  test("returns array of correct length", () => {
    const items = [1, 2, 3, 4, 5];
    expect(sample(items, { n: 3 }).length).toBe(3);
    expect(sample(items, { n: 5 }).length).toBe(5);
  });

  test("default n is array length (shuffle)", () => {
    const items = [1, 2, 3, 4, 5];
    const result = sample(items);
    expect(result.length).toBe(5);
  });

  test("without replacement: no duplicates", () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const result = sample(items, { n: 5 });
    const unique = new Set(result);
    expect(unique.size).toBe(5);
  });

  test("without replacement: throws when n > length", () => {
    const items = [1, 2, 3];
    expect(() => sample(items, { n: 5 })).toThrow();
  });

  test("with replacement: can have duplicates", () => {
    const items = [1, 2];
    let hasDuplicate = false;
    for (let i = 0; i < 100; i++) {
      const result = sample(items, { n: 10, replace: true });
      const unique = new Set(result);
      if (unique.size < 10) {
        hasDuplicate = true;
        break;
      }
    }
    expect(hasDuplicate).toBe(true);
  });

  test("weighted sampling respects weights", () => {
    const items = ["rare", "common"];
    const weights = [1, 99];

    const results = sample(items, { n: 1000, replace: true, weights });
    const commonCount = results.filter((x) => x === "common").length;

    // Common should appear ~99% of the time
    expect(commonCount).toBeGreaterThan(900);
  });

  test("does not modify original array", () => {
    const items = [1, 2, 3, 4, 5];
    const original = [...items];
    sample(items, { n: 3 });
    expect(items).toEqual(original);
  });

  test("throws for empty array", () => {
    expect(() => sample([])).toThrow();
  });

  test("throws for mismatched weights length", () => {
    const items = [1, 2, 3];
    const weights = [1, 1];
    expect(() => sample(items, { weights })).toThrow();
  });

  test("throws for negative weights", () => {
    const items = [1, 2, 3];
    const weights = [1, -1, 1];
    expect(() => sample(items, { weights })).toThrow();
  });
});

describe("shuffle", () => {
  test("returns array of same length", () => {
    const items = [1, 2, 3, 4, 5];
    expect(shuffle(items).length).toBe(5);
  });

  test("contains all original elements", () => {
    const items = [1, 2, 3, 4, 5];
    const result = shuffle(items);
    expect(result.sort()).toEqual([1, 2, 3, 4, 5]);
  });

  test("does not modify original array", () => {
    const items = [1, 2, 3, 4, 5];
    const original = [...items];
    shuffle(items);
    expect(items).toEqual(original);
  });

  test("produces different orderings", () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const orderings = new Set<string>();

    for (let i = 0; i < 100; i++) {
      orderings.add(shuffle(items).join(","));
    }

    // Should have many different orderings
    expect(orderings.size).toBeGreaterThan(90);
  });
});

describe("rword", () => {
  test("generates string of correct length", () => {
    expect(rword(10).length).toBe(10);
    expect(rword(5).length).toBe(5);
    expect(rword(1).length).toBe(1);
  });

  test("default alphabet is lowercase letters", () => {
    const word = rword(100);
    expect(word).toMatch(/^[a-z]+$/);
  });

  test("respects custom alphabet", () => {
    const binary = rword(100, { alphabet: "01" });
    expect(binary).toMatch(/^[01]+$/);

    const hex = rword(100, { alphabet: "0123456789abcdef" });
    expect(hex).toMatch(/^[0-9a-f]+$/);
  });

  test("with single-char alphabet produces that char", () => {
    const word = rword(10, { alphabet: "x" });
    expect(word).toBe("xxxxxxxxxx");
  });
});

describe("rwords", () => {
  test("generates correct number of words", () => {
    const words = rwords(5, 8);
    expect(words.length).toBe(5);
  });

  test("each word has correct length", () => {
    const words = rwords(10, 6);
    for (const word of words) {
      expect(word.length).toBe(6);
    }
  });
});

describe("sample property tests", () => {
  test("shuffle preserves all elements", () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer(), { minLength: 1, maxLength: 100 }),
        (arr) => {
          const shuffled = shuffle(arr);
          return (
            shuffled.length === arr.length &&
            shuffled
              .sort((a, b) => a - b)
              .every((v, i) => v === arr.sort((a, b) => a - b)[i])
          );
        }
      ),
      { numRuns: 50 }
    );
  });

  test("sample without replacement has no duplicates", () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer(), { minLength: 5, maxLength: 100 }),
        fc.integer({ min: 1, max: 5 }),
        (arr, n) => {
          const result = sample(arr, { n });
          const unique = new Set(result);
          return unique.size === result.length;
        }
      ),
      { numRuns: 50 }
    );
  });

  test("rword length matches requested", () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 100 }), (len) => {
        const word = rword(len);
        return word.length === len;
      }),
      { numRuns: 50 }
    );
  });
});
