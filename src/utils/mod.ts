/**
 * Utility functions for random sampling and generation.
 *
 * @example
 * ```ts
 * import { sample, shuffle, rword } from "@dao/probability-distributions/utils";
 *
 * // Sample 3 items from an array
 * const items = ["a", "b", "c", "d", "e"];
 * const picked = sample(items, { n: 3 });
 *
 * // Shuffle an array
 * const shuffled = shuffle(items);
 *
 * // Generate random string
 * const word = rword(10);
 * ```
 *
 * @module
 */

export { sample, shuffle } from "./sample.ts";
export { rword, rwords, type WordOptions } from "./word.ts";
