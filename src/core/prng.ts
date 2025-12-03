/**
 * Cryptographically secure pseudo-random number generator using Web Crypto API.
 *
 * This module provides the core entropy source for all probability distributions.
 * It uses the Web Crypto API (`crypto.getRandomValues`) which is available in:
 * - All modern browsers
 * - Node.js 15+
 * - Deno
 * - Bun
 *
 * @example Basic usage
 * ```ts
 * import { prng } from "@dao/probability-distributions";
 *
 * const random = prng(); // Number between 0 (inclusive) and 1 (exclusive)
 * console.log(random); // e.g., 0.7234856123
 * ```
 *
 * @example Custom entropy length
 * ```ts
 * // Use more bytes for higher precision (default: 8)
 * const highPrecision = prng(16);
 * ```
 *
 * @module
 */

import type { RandomSource } from "./types.ts";

/**
 * Generates a cryptographically secure pseudo-random number between 0 and 1.
 *
 * Uses the Web Crypto API for cross-platform compatibility. The algorithm
 * combines multiple random bytes to produce a floating-point number with
 * high precision.
 *
 * @param bytes - Number of bytes of entropy to use. Default: 8.
 *                More bytes = higher precision but slower.
 * @returns A random number in the range [0, 1)
 *
 * @example
 * ```ts
 * const random = prng();
 * console.log(random >= 0 && random < 1); // true
 * ```
 *
 * @example Using as a custom random source
 * ```ts
 * import { rnorm } from "@dao/probability-distributions";
 *
 * // The default - uses prng internally
 * const samples = rnorm(100);
 *
 * // Or provide your own source (e.g., seeded for reproducibility)
 * const seededSamples = rnorm(100, { mean: 0, sd: 1 }, { random: mySeededRng });
 * ```
 */
export function prng(bytes = 8): number {
  const entropy = new Uint8Array(bytes);
  crypto.getRandomValues(entropy);

  let result = 0;
  for (let i = 0; i < bytes; i++) {
    result += (entropy[i] ?? 0) / 256 ** (i + 1);
  }

  return result;
}

/**
 * Creates a random source function with a fixed byte length.
 *
 * Useful for creating a consistent entropy source that can be passed
 * to distribution functions.
 *
 * @param bytes - Number of bytes of entropy per call. Default: 8.
 * @returns A function that generates random numbers between 0 and 1.
 *
 * @example
 * ```ts
 * import { createRandomSource, rnorm } from "@dao/probability-distributions";
 *
 * const random = createRandomSource(16); // High precision
 * const samples = rnorm(100, { mean: 0, sd: 1 }, { random });
 * ```
 */
export function createRandomSource(bytes = 8): RandomSource {
  return () => prng(bytes);
}

/**
 * Default random source using 8 bytes of entropy.
 * Used internally by all distribution functions when no custom source is provided.
 */
export const defaultRandom: RandomSource = () => prng(8);
