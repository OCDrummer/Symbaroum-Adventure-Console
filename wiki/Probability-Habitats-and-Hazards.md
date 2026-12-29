# Probability: Habitats and Hazards

[Home](Home.md) / Probability Habitats and Hazards


[Home](Home) · [Getting Started](Getting-Started) · [Probability Reference](Probability-Orientation-and-Daily-Events)

## Logic Flow

```mermaid
flowchart LR
 A["Habitat table"] --> B["Check for Encounter: full range"]
 A --> C["Generate Encounter: no-encounter interval removed"]
 B --> D["Clear check: no selection"]
 C --> E["Conditional probabilities: raw p / (1 - pNone)"]
```

## Check for Encounter versus Generate Encounter

A normal standalone check uses a separate 1d10000 occurrence roll; a number in the lower no-encounter interval ends the check. All other outcomes trigger a second roll on the native encounter selection table. The selection tables contain only real encounters and the Roll Twice follow-up. A failed stationary test always rolls the selection table; during normal full-day travel the regional daily-events tables already decide whether an encounter or enemy scene is triggered. Do not roll the occurrence gate again.

The source rules distinguish travel encounter and enemy checks and stationary attention (Symbaroum 1e GM Guide, pp. 98–99, Tables 27–28; Adventure Pack 1, Treasure Hunts in Davokar, Random Encounters). The expanded habitat occurrence percentages and conditional mixed encounter pools below are the console's house-table design; they are not claimed to be printed core percentages. Original weights remain exactly proportional.

For example, in Bright forest, a standalone check of 1000 is clear; a check of 5000 triggers a 1d7800+2200 selection. A stationary failure goes straight to 1d7800+2200, never rolling the occurrence die.

| Habitat | No encounter chance | Occurrence check | Selection formula |
| --- | --- | --- | --- |
| Bright forest | 22.0% | 1d10000 | 1d7800+2200 |
| Wild forest | 15.0% | 1d10000 | 1d8500+1500 |
| Dark forest | 7.0% | 1d10000 | 1d9300+700 |
| Bright water | 18.0% | 1d10000 | 1d8200+1800 |
| Wild water | 13.0% | 1d10000 | 1d8700+1300 |
| Dark water | 3.0% | 1d10000 | 1d9700+300 |
| Mountain | 22.0% | 1d10000 | 1d7800+2200 |
| Underworld | 12.0% | 1d10000 | 1d8800+1200 |

Conditional Generate Encounter odds are obtained by dividing a raw outcome probability by (1 − no-encounter occurrence probability). In Dark forest, Strong or Mighty is 24% raw and 25.81% conditional on a required scene. The explicit Roll twice branch creates further conditional draws, so these figures describe the initial result only.

| Habitat | None | Atmosphere | Weak | Ordinary | Challenging |
| --- | --- | --- | --- | --- | --- |
| Bright forest | 22.0% | 18.0% | 18.5% | 19.5% | 17.5% |
| Wild forest | 15.0% | 15.0% | 19.0% | 20.0% | 19.0% |
| Dark forest | 7.0% | 8.0% | 17.0% | 19.0% | 22.0% |
| Bright water | 18.0% | 17.0% | 8.0% | 36.0% | 17.8% |
| Wild water | 13.0% | 12.0% | 7.0% | 33.0% | 27.9% |
| Dark water | 3.0% | 7.0% | 5.0% | 31.0% | 39.0% |
| Mountain | 22.0% | 15.0% | 10.0% | 22.0% | 23.0% |
| Underworld | 12.0% | 8.0% | 10.0% | 26.0% | 27.0% |

| Habitat | Strong | Mighty | Varies | Roll twice | Strong/Mighty required |
| --- | --- | --- | --- | --- | --- |
| Bright forest | 3.7% | 0.3% | 0.4% | 0.1% | 5.1% |
| Wild forest | 10.0% | 1.0% | 0.6% | 0.4% | 12.9% |
| Dark forest | 17.0% | 7.0% | 2.0% | 1.0% | 25.8% |
| Bright water | 2.8% | 0.0% | 0.2% | 0.2% | 3.4% |
| Wild water | 6.0% | 0.0% | 0.6% | 0.5% | 6.9% |
| Dark water | 11.2% | 0.0% | 1.8% | 2.0% | 11.5% |
| Mountain | 6.0% | 0.5% | 1.2% | 0.3% | 8.3% |
| Underworld | 12.0% | 3.0% | 1.5% | 0.5% | 17.0% |

## Initial misfortune severity (given failure)

| Severity | Bright | Wild | Dark |
| --- | --- | --- | --- |
| Minor | 45.0% | 25.0% | 10.0% |
| Moderate | 35.0% | 38.0% | 24.0% |
| Severe | 18.0% | 30.0% | 42.0% |
| Dire | 0.0% | 5.0% | 20.0% |
| Compound | 2.0% | 2.0% | 4.0% |

For a qualified target 13 in Wild Davokar: failure 35% × severe 30% = 10.5% chance of an initial severe misfortune on that travel day. Compound results can produce extra outcomes; severity percentages above describe only the initial roll.

## Terrain conditional on a terrain flag

| Region | Vengeful | Any corrupted | Slight | Ordinary | Severe |
| --- | --- | --- | --- | --- | --- |
| Bright | 2.0% | 3.0% | 2.0% | 1.0% | 0.0% |
| Wild | 5.0% | 8.0% | 4.0% | 3.0% | 1.0% |
| Dark | 8.0% | 18.0% | 8.0% | 6.0% | 4.0% |

For example, a Dark baseline terrain flag occurs 55.1% of days; its corrupted-nature chance is 18%, so terrain-origin corrupted nature occurs 9.918% of those baseline days. Additional corruption can arise from habitat scenes; do not treat the terrain-origin figure as total corruption exposure.

## Conditional form / patron results

| Form | Bright | Wild | Dark |
| --- | --- | --- | --- |
| Blight Mists | 65.0% | 40.0% | 25.0% |
| Night Mirrors | 25.0% | 30.0% | 25.0% |
| Black Lands | 9.0% | 25.0% | 35.0% |
| World Wounds | 1.0% | 5.0% | 15.0% |

Vengeful Terrain: Gobble Gnome 40%, Ire Sylph 30%, Hunger Fury 20%, Undine 10%. Corrupted Nature danger table: 20 equal initial entries (5% each); subsequent draws reject duplicates and additional Virulent Corruption.

| Pact patron | Wild | Dark | Underworld |
| --- | --- | --- | --- |
| Arch Troll | 30.0% | 25.0% | 45.0% |
| Lindworm | 30.0% | 20.0% | 0.0% |
| Necromage | 25.0% | 25.0% | 30.0% |
| Shelob | 15.0% | 25.0% | 25.0% |
| Winter Elf | 0.0% | 5.0% | 0.0% |

The v1.1.22 expedition, recovery and convenience features do not change these audited source-table probabilities. Optional disposition recommendations add a separate 1d4 for suitable scenes; optional scaling is advisory only and does not change the shipped quantities.

