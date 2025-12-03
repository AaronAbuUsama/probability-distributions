/**
 * Random word/string generation.
 *
 * Generates random strings by sampling characters from an alphabet.
 *
 * @example Basic usage
 * ```ts
 * import { rword } from "@dao/probability-distributions";
 *
 * // Random 10-letter word using lowercase alphabet
 * const word = rword(10);
 *
 * // Random hex string
 * const hex = rword(16, { alphabet: "0123456789abcdef" });
 *
 * // Random binary string
 * const binary = rword(8, { alphabet: "01" });
 * ```
 *
 * @module
 */

import { defaultRandom, validateCount, validateString } from "../core/mod.ts";
import { sample } from "./sample.ts";

/**
 * Options for random word generation.
 */
export type WordOptions = {
  /**
   * Characters to sample from. Default: lowercase English alphabet.
   */
  alphabet?: string;

  /**
   * Custom random source. Default: cryptographic PRNG.
   */
  random?: () => number;
};

/**
 * Generates a random string of specified length.
 *
 * Characters are sampled uniformly from the alphabet with replacement.
 *
 * @param length - Length of the string to generate. Must be a positive integer.
 * @param options - Generation options
 * @param options.alphabet - Characters to sample from. Default: "abcdefghijklmnopqrstuvwxyz"
 * @param options.random - Custom random source
 * @returns A random string of the specified length
 *
 * @example Random lowercase word
 * ```ts
 * const word = rword(8);
 * // e.g., "xkqmzpjh"
 * ```
 *
 * @example Random password characters
 * ```ts
 * const password = rword(16, {
 *   alphabet: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%"
 * });
 * ```
 *
 * @example UUID-style hex
 * ```ts
 * const hex = rword(32, { alphabet: "0123456789abcdef" });
 * ```
 *
 * @example Coin flip sequence
 * ```ts
 * const flips = rword(100, { alphabet: "HT" });
 * // e.g., "HTHHTTHTHTHH..."
 * ```
 */
export function rword(length: number, options: WordOptions = {}): string {
  const len = validateCount(length, "length");
  const alphabet = validateString(
    options.alphabet,
    "alphabet",
    "abcdefghijklmnopqrstuvwxyz"
  );
  const random = options.random ?? defaultRandom;

  const chars = alphabet.split("");
  const selected = sample(chars, { n: len, replace: true, random });

  return selected.join("");
}

/**
 * Generates multiple random strings.
 *
 * @param n - Number of strings to generate. Must be a positive integer.
 * @param length - Length of each string. Must be a positive integer.
 * @param options - Generation options
 * @returns Array of random strings
 *
 * @example Generate 5 random words of length 8
 * ```ts
 * const words = rwords(5, 8);
 * // ["xkqmzpjh", "bvnrlwty", "gmfceaoh", "pdiukxsz", "qwertynm"]
 * ```
 */
export function rwords(
  n: number,
  length: number,
  options: WordOptions = {}
): string[] {
  const count = validateCount(n, "n");
  const result: string[] = [];

  for (let i = 0; i < count; i++) {
    result.push(rword(length, options));
  }

  return result;
}
