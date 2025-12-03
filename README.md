# @dao/probability-distributions

Type-safe probability distributions for TypeScript. Generate random variates from normal, gamma, beta, Poisson, and more using R-style function naming.

## Features

- **R-style naming**: `rnorm`, `dnorm`, `pnorm`, `qnorm` (random, density, CDF, quantile)
- **Type-safe**: Full TypeScript support with discriminated error unions
- **Cryptographic PRNG**: Uses Web Crypto API for high-quality randomness
- **Tree-shakeable**: Import only what you need
- **Cross-platform**: Works in Node.js, Deno, Bun, and browsers

## Installation

```bash
# JSR (recommended)
deno add jsr:@dao/probability-distributions
npx jsr add @dao/probability-distributions
bunx jsr add @dao/probability-distributions

# npm/bun/pnpm
npm install @dao/probability-distributions
bun add @dao/probability-distributions
pnpm add @dao/probability-distributions
```

## Quick Start

```typescript
import { rnorm, rbinom, sample } from "@dao/probability-distributions";

// Generate 100 samples from standard normal N(0, 1)
const normalSamples = rnorm(100);

// Generate 50 samples from Binomial(10, 0.5)
const coinFlips = rbinom(50, { size: 10, prob: 0.5 });

// Shuffle an array
const deck = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const shuffled = sample(deck);
```

## Function Naming Convention

Following R conventions:

| Prefix | Description | Example |
|--------|-------------|---------|
| `r*` | Random variate generation | `rnorm(100)` → 100 random samples |
| `d*` | Density/PMF | `dnorm(0)` → density at x=0 |
| `p*` | CDF (cumulative probability) | `pnorm(1.96)` → P(X ≤ 1.96) |
| `q*` | Quantile (inverse CDF) | `qnorm(0.975)` → 1.96 |

## Available Distributions

### Continuous

| Distribution | Functions |
|--------------|-----------|
| Normal (Gaussian) | `rnorm`, `dnorm`, `pnorm`, `qnorm` |
| Uniform | `runif`, `dunif`, `punif`, `qunif` |
| Exponential | `rexp`, `dexp`, `pexp`, `qexp` |
| Gamma | `rgamma`, `dgamma`, `pgamma` |
| Beta | `rbeta`, `dbeta`, `pbeta`, `qbeta` |
| Cauchy | `rcauchy`, `dcauchy`, `pcauchy`, `qcauchy` |
| Chi-squared | `rchisq`, `dchisq`, `pchisq`, `qchisq` |
| F | `rf`, `df`, `pf`, `qf` |
| Laplace | `rlaplace`, `dlaplace`, `plaplace`, `qlaplace` |
| Log-normal | `rlnorm`, `dlnorm`, `plnorm`, `qlnorm` |

### Discrete

| Distribution | Functions |
|--------------|-----------|
| Binomial | `rbinom`, `dbinom`, `pbinom`, `qbinom` |
| Poisson | `rpois`, `dpois`, `ppois`, `qpois` |
| Negative Binomial | `rnbinom`, `dnbinom`, `pnbinom`, `qnbinom` |
| Discrete Uniform | `rint`, `dint`, `pint`, `qint` |

### Utilities

| Function | Description |
|----------|-------------|
| `sample` | Sample from array with optional weights and replacement |
| `shuffle` | Shuffle an array (Fisher-Yates) |
| `rword` | Generate random strings |
| `prng` | Cryptographic random number generator |

## Examples

### Normal Distribution

```typescript
import { rnorm, dnorm, pnorm, qnorm } from "@dao/probability-distributions";

// Generate 1000 samples from N(100, 15)
const iqScores = rnorm(1000, { mean: 100, sd: 15 });

// Density at x=0 for standard normal
const density = dnorm(0); // ≈ 0.399

// P(X ≤ 1.96) for standard normal
const prob = pnorm(1.96); // ≈ 0.975

// 95th percentile
const q95 = qnorm(0.95); // ≈ 1.645
```

### Binomial Distribution

```typescript
import { rbinom, dbinom, pbinom } from "@dao/probability-distributions";

// Simulate 100 experiments of 10 fair coin flips
const heads = rbinom(100, { size: 10, prob: 0.5 });

// P(X = 5) for 10 fair coin flips
const exactlyFive = dbinom(5, { size: 10, prob: 0.5 }); // ≈ 0.246

// P(X ≤ 5) for 10 fair coin flips
const atMostFive = pbinom(5, { size: 10, prob: 0.5 }); // ≈ 0.623
```

### Sampling

```typescript
import { sample, shuffle, rword } from "@dao/probability-distributions";

// Shuffle a deck
const deck = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const shuffled = shuffle(deck);

// Draw 5 cards without replacement
const hand = sample(deck, { n: 5 });

// Weighted sampling
const outcomes = ["rare", "uncommon", "common"];
const weights = [1, 3, 10];
const loot = sample(outcomes, { n: 100, replace: true, weights });

// Generate random password
const password = rword(16, {
  alphabet: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%"
});
```

## Error Handling

All errors extend `DistributionError` with a discriminated `_tag` property:

```typescript
import { tryCatchSync } from "@dao/try-catch";
import { rnorm, type DistributionError } from "@dao/probability-distributions";

const result = tryCatchSync<number[], DistributionError>(() =>
  rnorm(100, { sd: -1 }) // Invalid: sd must be non-negative
);

if (result.error) {
  switch (result.error._tag) {
    case "ValidationError":
      console.error(`Invalid parameter: ${result.error.message}`);
      break;
    case "RangeError":
      console.error(`Out of range: ${result.error.message}`);
      break;
    case "TypeError":
      console.error(`Wrong type: ${result.error.message}`);
      break;
  }
}
```

## Tree-Shaking

Import only what you need:

```typescript
// Import everything
import * as PD from "@dao/probability-distributions";

// Import only continuous distributions
import { rnorm, rgamma } from "@dao/probability-distributions/continuous";

// Import only discrete distributions
import { rbinom, rpois } from "@dao/probability-distributions/discrete";

// Import only utilities
import { sample, shuffle } from "@dao/probability-distributions/utils";
```

## Custom Random Source

All distribution functions accept a custom random source for reproducibility:

```typescript
import { rnorm, createRandomSource } from "@dao/probability-distributions";

// Create a custom random source with more entropy
const random = createRandomSource(16);

// Use with any distribution
const samples = rnorm(100, { mean: 0, sd: 1 }, { random });

// Or use your own seeded PRNG for reproducibility
import seedrandom from "seedrandom";
const seededRng = seedrandom("my-seed");
const reproducible = rnorm(100, {}, { random: seededRng });
```

## API Reference

### Core

#### `prng(bytes?: number): number`

Generate a cryptographically secure random number in [0, 1).

```typescript
const random = prng();     // Default: 8 bytes of entropy
const highPrecision = prng(16); // 16 bytes for more precision
```

### Continuous Distributions

All continuous distributions follow this pattern:

```typescript
// Random variates
rXXX(n: number, params?: Params, options?: Options): number[]

// Density function
dXXX(x: number, params?: Params): number

// CDF
pXXX(x: number, params?: Params): number

// Quantile function
qXXX(p: number, params?: Params): number
```

### Discrete Distributions

Same pattern as continuous, but `d*` returns PMF (probability mass function).

### Utilities

#### `sample<T>(collection: T[], options?: SampleOptions): T[]`

Sample items from an array.

- `n`: Number of items (default: collection length = shuffle)
- `replace`: Sample with replacement (default: false)
- `weights`: Weights for each item

#### `shuffle<T>(array: T[]): T[]`

Shuffle an array using Fisher-Yates algorithm.

#### `rword(length: number, options?: WordOptions): string`

Generate random string.

- `alphabet`: Characters to use (default: lowercase letters)

## License

MIT
