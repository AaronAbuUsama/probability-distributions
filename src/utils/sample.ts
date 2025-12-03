/**
 * Sampling utilities for arrays.
 *
 * Provides functions to sample items from arrays with optional weights
 * and replacement.
 *
 * @example Basic sampling
 * ```ts
 * import { sample } from "@dao/probability-distributions";
 *
 * const items = ["a", "b", "c", "d", "e"];
 *
 * // Sample 3 items without replacement
 * const picked = sample(items, { n: 3 });
 *
 * // Shuffle the entire array
 * const shuffled = sample(items);
 *
 * // Sample with replacement
 * const bootstrap = sample(items, { n: 10, replace: true });
 * ```
 *
 * @example Weighted sampling
 * ```ts
 * import { sample } from "@dao/probability-distributions";
 *
 * const items = ["rare", "uncommon", "common"];
 * const weights = [1, 3, 6]; // Common is 6x more likely than rare
 *
 * const picks = sample(items, { n: 100, replace: true, weights });
 * // "common" appears ~60%, "uncommon" ~30%, "rare" ~10%
 * ```
 *
 * @module
 */

import type { SampleOptions } from "../core/mod.ts";
import {
  ArrayError,
  defaultRandom,
  validateArray,
  validateCount,
} from "../core/mod.ts";

/**
 * Samples items from an array with optional weights and replacement.
 *
 * When `n` is not specified, returns a shuffled copy of the entire array.
 * When `replace` is false, samples are drawn without replacement (each item
 * can only be selected once). When `replace` is true, items can be selected
 * multiple times.
 *
 * @typeParam T - Type of items in the collection
 * @param collection - Array to sample from. Must be non-empty.
 * @param options - Sampling options
 * @param options.n - Number of items to sample. Default: collection length (shuffle)
 * @param options.replace - Sample with replacement. Default: false
 * @param options.weights - Weights for each item. Must be non-negative and same length as collection.
 * @param options.random - Custom random source. Default: cryptographic PRNG
 * @returns Array of sampled items
 *
 * @example Shuffle an array
 * ```ts
 * const deck = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
 * const shuffled = sample(deck);
 * // shuffled is a random permutation of deck
 * ```
 *
 * @example Bootstrap sampling
 * ```ts
 * const data = [1, 2, 3, 4, 5];
 * const bootstrap = sample(data, { n: 1000, replace: true });
 * // 1000 samples with replacement for bootstrap estimation
 * ```
 *
 * @example Weighted selection
 * ```ts
 * const outcomes = ["win", "lose"];
 * const weights = [0.3, 0.7];
 * const results = sample(outcomes, { n: 100, replace: true, weights });
 * // ~30% wins, ~70% losses
 * ```
 */
export function sample<T>(
  collection: T[],
  options: SampleOptions<T> = {}
): T[] {
  const items = validateArray<T>(collection, "collection");
  const n =
    options.n !== undefined ? validateCount(options.n, "n") : items.length;
  const replace = options.replace ?? false;
  const random = options.random ?? defaultRandom;

  if (!replace && n > items.length) {
    throw new ArrayError(
      "collection",
      `cannot select ${n} items from array of length ${items.length} without replacement`,
      items
    );
  }

  // Set up weights
  let weights: number[];
  if (options.weights !== undefined) {
    weights = [...options.weights];
    if (weights.length !== items.length) {
      throw new ArrayError(
        "weights",
        `must have same length as collection (expected ${items.length}, got ${weights.length})`,
        weights
      );
    }
    // Validate each weight is non-negative
    for (let i = 0; i < weights.length; i++) {
      const w = weights[i];
      if (w === undefined || w < 0) {
        throw new ArrayError(
          "weights",
          `must be non-negative (got ${w} at index ${i})`,
          weights
        );
      }
    }
  } else {
    weights = new Array(items.length).fill(1);
  }

  // Create working copies for non-replacement sampling
  const workItems = [...items];
  const workWeights = [...weights];

  const result: T[] = [];

  for (let i = 0; i < n; i++) {
    // Calculate cumulative probabilities
    const cumulativeProbs = getCumulativeProbs(workWeights);

    // Select an index
    const idx = sampleOneIndex(cumulativeProbs, random);

    if (replace) {
      result.push(workItems[idx] as T);
    } else {
      // Remove selected item
      result.push(workItems.splice(idx, 1)[0] as T);
      workWeights.splice(idx, 1);
    }
  }

  return result;
}

/**
 * Converts weights to cumulative probabilities.
 */
function getCumulativeProbs(weights: number[]): number[] {
  const total = weights.reduce((sum, w) => sum + w, 0);
  if (total === 0) {
    // If all weights are zero, use uniform distribution
    const n = weights.length;
    return weights.map((_, i) => (i + 1) / n);
  }

  let cumulative = 0;
  return weights.map((w) => {
    cumulative += w / total;
    return cumulative;
  });
}

/**
 * Selects a single index based on cumulative probabilities.
 */
function sampleOneIndex(
  cumulativeProbs: number[],
  random: () => number
): number {
  const u = random();

  for (let i = 0; i < cumulativeProbs.length; i++) {
    if (u <= (cumulativeProbs[i] ?? 0)) {
      return i;
    }
  }

  return cumulativeProbs.length - 1;
}

/**
 * Shuffles an array using the Fisher-Yates algorithm.
 *
 * This is a convenience function equivalent to `sample(array)`.
 *
 * @typeParam T - Type of items in the array
 * @param array - Array to shuffle
 * @param options - Options
 * @param options.random - Custom random source
 * @returns A new shuffled array (original is not modified)
 *
 * @example
 * ```ts
 * const deck = [1, 2, 3, 4, 5];
 * const shuffled = shuffle(deck);
 * // deck is unchanged, shuffled is a random permutation
 * ```
 */
export function shuffle<T>(
  array: T[],
  options: { random?: () => number } = {}
): T[] {
  return sample(array, {
    n: array.length,
    replace: false,
    random: options.random,
  });
}
