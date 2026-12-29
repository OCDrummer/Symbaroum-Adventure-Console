# Probability: Excavation and Treasure

[Home](Home.md) / Probability Excavation and Treasure


[Home](Home) · [Getting Started](Getting-Started) · [Probability Reference](Probability-Orientation-and-Daily-Events)

## Logic Flow

```mermaid
flowchart LR
 A["Successful Vigilant tests"] --> B{"Sparse?"}
 B -->|No| C["Eligible finds"]
 B -->|Yes| D["50% independent check per success"]
 D --> C
 C --> E["Cap at remaining site slots"]
 E --> F["Recovered finds by region's d20 type distribution"]
 F --> G["Category table or debris value"]
```

## Find-type distribution (one 1d20 per recovered find)

| Region | Debris | Curiosity | Mystical | Artifact |
| --- | --- | --- | --- | --- |
| Bright | 1–5 (25%) | 6–15 (50%) | 16–19 (20%) | 20 (5%) |
| Wild | 1–4 (20%) | 5–13 (45%) | 14–18 (25%) | 19–20 (10%) |
| Dark | 1–2 (10%) | 3–11 (45%) | 12–18 (35%) | 19–20 (10%) |

One actual find consumes one slot, including debris. Random standalone finds use the same odds without consuming the site cap. Each roll is independent, with replacement; narrative substitutions may alter campaign outcomes.

Artifact probability per recovered find

Bright — 5.0%

Wild — 10.0%

Dark — 10.0%

## At least one artifact

| Recovered finds | Bright | Wild | Dark |
| --- | --- | --- | --- |
| 1 | 5.0% | 10.0% | 10.0% |
| 3 | 14.3% | 27.1% | 27.1% |
| 5 | 22.6% | 41.0% | 41.0% |
| 10 | 40.1% | 65.1% | 65.1% |

Formula: 1 − (1 − p)^n for n independent recovered finds. This is a category probability, not a guarantee a unique artifact may be awarded twice.

## Conditional catalog odds

| Pool | Formula | Chance per result |
| --- | --- | --- |
| Books / Ruins | 1d100 | 1.00% |
| Curiosities | 1d199 | 0.503% |
| Valuable curiosities | 1d99 | 1.010% |
| Knick-knacks | 1d100+99 | 1.00% |
| Black Pitch Mire | 1d9+199 | 11.11% |
| Ambal Seba / Southern curiosities | 1d20+208 / 1d20+228 | 5.00% |
| Mystical treasures | 1d143 | 0.699% |
| Artifacts default | 1d12 | 8.33% |
| Artifacts expanded | 1d30 | 3.33% |
| Artifacts southern | 1d6+30 | 16.67% |

Debris appraisal is 1d10 thaler (mean 5.5 T), rolled once per debris find. Other valuations use their individual cards. An individual artifact in the default pool has a 0.417% chance per Bright recovered find, or 0.833% in Wild/Dark, before any GM uniqueness substitution.

## Ruin capacity audit

| Metric | Value |
| --- | --- |
| Zero-capacity ruins | 20.0% |
| Average maximum, all 100 sites | 7.98 |
| Average maximum, nonempty sites only | 9.97 |
| Largest possible rolled capacity | 38 |
| Smallest nonzero rolled capacity | 3 |

The capacity distribution is calculated from the actual 100 site entries and their dice expressions (each site has 1% selection probability); no additional cap is rolled per PC or per day. The cap is not a guarantee that everything will be found in one visit.

## Expected finds per search day

For each eligible automatic searcher with Vigilant V, P(pass) = V/20. Probability of actual discovery before cap is V/20 normally, V/40 for sparse sites. Expected uncapped finds are the sum of those probabilities. Example: five PCs each at Vigilant 13 pass an average of 3.25 tests, recovering 3.25 finds normally or 1.625 finds in a sparse site before capping.

| Remaining cap | Expected normal finds | Expected sparse finds |
| --- | --- | --- |
| 1 | 0.99 | 0.86 |
| 2 | 1.94 | 1.38 |
| 3 | 2.71 | 1.58 |
| 5 | 3.25 | 1.63 |

The capped expectation is E[min(C, X)], where C is remaining capacity and X is the number of successful independent discovery attempts. The table uses the exact binomial distribution for the five equal-score PCs. For a stationary Discreet target of 12, failure is 40%; in Wild forest, a raw nonempty habitat result occurs 85% of those failures, or 34% of Search Days 2+ when automatic stationary checks are enabled (not necessarily combat). With automatic checks disabled, this automatic source of encounters is absent; manual stationary tests remain available.

Release audit

All 44 original pools, 2,220 selection ranges, nine daily flag distributions and eight raw habitat distributions were compared to the supplied workbook. Misfortune severity weights were checked independently. The shipped module is the source for these odds. Additional scenarios, GM choices, custom tables and alternative published procedures change actual play outcomes.

The v1.1.22 expedition, recovery and convenience features do not change these audited source-table probabilities. Optional disposition recommendations add a separate 1d4 for suitable scenes; optional scaling is advisory only and does not change the shipped quantities.

