# Probability: Orientation and Daily Events

[Home](Home.md) / Probability Orientation and Daily Events


[Home](Home) · [Getting Started](Getting-Started) · [Probability Reference](Probability-Orientation-and-Daily-Events)

## Logic Flow

```mermaid
flowchart LR
 A["Orientation outcome"] -->|Failure or underqualified| B["Baseline day-event table"]
 A -->|Qualified pass 0–4| C["Success day-event table"]
 A -->|Qualified pass 5+| D["Success 5+ day-event table"]
 B --> E["One d1000 draw: jointly determines flags"]
 C --> E
 D --> E
 E --> F["Ruin / Encounter / Enemies / Terrain combinations"]
```

These are exact probabilities calculated from the shipped ranges, not simulations. All nine event tables cover 1–1000 exactly once. Percentages are conditional on selecting that orientation table; flags overlap, so do not sum them.

## Orientation outcomes (qualified guide)

| Modified target | Failure / misfortune | Pass 0–4 | Pass by 5+ |
| --- | --- | --- | --- |
| 5 | 75.0% | 25.0% | 0.0% |
| 8 | 60.0% | 25.0% | 15.0% |
| 10 | 50.0% | 25.0% | 25.0% |
| 12 | 40.0% | 25.0% | 35.0% |
| 13 | 35.0% | 25.0% | 40.0% |
| 15 | 25.0% | 25.0% | 50.0% |
| 18 | 10.0% | 25.0% | 65.0% |
| 20 | 0.0% | 25.0% | 75.0% |
| 23 | 0.0% | 10.0% | 90.0% |

For target T: P(pass) = clamp(T, 0, 20)/20; P(pass by 5+) = clamp(T − 5, 0, 20)/20. Ordinary pass is the difference. An underqualified guide has these success/failure odds at the penalized target but always uses the baseline event table. With no eligible guide, misfortune is automatic. Manual results replace the orientation die and are not random.

## Event flag probabilities

| Region / orientation | Ruins | Encounter | Enemies | Terrain |
| --- | --- | --- | --- | --- |
| Bright • baseline | 35.0% | 25.0% | 60.0% | 24.9% |
| Bright • success | 44.9% | 25.0% | 54.9% | 19.8% |
| Bright • success 5+ | 45.0% | 25.0% | 50.0% | 14.8% |
| Wild • baseline | 45.0% | 15.0% | 70.0% | 40.0% |
| Wild • success | 55.0% | 15.0% | 65.1% | 34.9% |
| Wild • success 5+ | 55.0% | 15.0% | 60.0% | 30.0% |
| Dark • baseline | 55.1% | 10.1% | 85.0% | 55.1% |
| Dark • success | 65.0% | 9.8% | 80.0% | 50.0% |
| Dark • success 5+ | 65.0% | 10.0% | 75.0% | 45.1% |

## Joint and daily-event probabilities

| Region / orientation | No flags | Enc. or enemies | Both | All four | Any flags |
| --- | --- | --- | --- | --- | --- |
| Bright • baseline | 14.6% | 70.0% | 15.0% | 1.3% | 85.4% |
| Bright • success | 14.9% | 66.2% | 13.7% | 1.2% | 85.1% |
| Bright • success 5+ | 17.5% | 62.5% | 12.5% | 0.8% | 82.5% |
| Wild • baseline | 8.4% | 74.5% | 10.5% | 1.9% | 91.6% |
| Wild • success | 8.7% | 70.3% | 9.8% | 1.9% | 91.3% |
| Wild • success 5+ | 10.7% | 66.0% | 9.0% | 1.5% | 89.3% |
| Dark • baseline | 2.7% | 86.6% | 8.5% | 2.6% | 97.3% |
| Dark • success | 3.2% | 81.8% | 8.0% | 2.6% | 96.8% |
| Dark • success 5+ | 4.3% | 77.5% | 7.5% | 2.2% | 95.7% |

Baseline: enemy flag probability

Bright — 60.0%

Wild — 70.0%

Dark — 85.0%

## Unconditional day example

For a qualified Vigilant 13 guide with no modifier, ordinary pass is 25%, great pass is 40%, and failure is 35%. Weight each orientation-specific row by 35%, 25%, 40% respectively. Initial misfortune probability is 35% in each region for this example.

| Region | Misfortune | Ruins | Enemies | Terrain | Any master flag |
| --- | --- | --- | --- | --- | --- |
| Bright | 35.0% | 41.5% | 54.7% | 19.6% | 84.2% |
| Wild | 35.0% | 51.5% | 64.8% | 34.7% | 90.6% |
| Dark | 35.0% | 61.5% | 79.8% | 49.8% | 96.5% |

At fixed target 13, the chance of at least one failed orientation in seven independent travel days is 95.1%. This does not mean every failure causes combat. Event flags indicate potential scenes, not automatically hostile battles.

The v1.1.22 expedition, recovery and convenience features do not change these audited source-table probabilities. Optional disposition recommendations add a separate 1d4 for suitable scenes; optional scaling is advisory only and does not change the shipped quantities.

