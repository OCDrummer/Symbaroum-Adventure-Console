# Symbaroum — Adventure Console

**Documentation for module v1.1.19 (Package v36).**

An unofficial GM companion for Symbaroum 1e in Foundry VTT 13. Resolve days of travel, generate encounters and hazards, discover and excavate ruins, and manage persistent expeditions and award illustrated native Items without leaving a compact interface.

[Repository](https://github.com/OCDrummer/Symbaroum-Adventure-Console) · [Get the module](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/latest) · [Start here](Getting-Started)

> **GM material:** this wiki contains encounter, artifact and excavation examples intended for the gamemaster. The module does not install NPC Actors, and the GM retains narrative and rules adjudication.

| Included content | Count |
| --- | ---: |
| Journal entries | 32 |
| Journal pages | 1,831 |
| Native roll tables | 44 |
| Table results | 2,228 |
| Native find Items | 608 |
| Bundled find artwork | 186 |
| GM user-guide pages | 13 |
| GM chat examples | 19 |

## What’s New in v1.1.19

Condition cards now include Actor portraits, native Actor links, UUID tooltips, actual success/failure rolls, test targets, clear recovery results and a one-day manual loss override. Optional daily Toughness damage supports fixed values and dice expressions, with independent sheet updates. Normal startup avoids redundant full artwork probes and document refreshes, Actor lookups use direct world IDs, and initial recovery checkpoints are batched. All previous expedition and condition workflows, audited table ranges and Items are preserved.

## Choose Your Workflow

```mermaid
flowchart TD
 A["Open Adventure Console"] --> T["Travel"]
 A --> E["Excavation"]
 A --> X["Expedition"]
 A --> G["GM Tools"]
 X --> P["Roster, travel days, ruins, condition records and recovery"]
 T --> O["Orientation and daily events"]
 T --> S["Standalone Actions"]
 O -->|Ruin discovered| E
 S -->|Generate Ruin| E
 E --> R["Resolve Search Day"]
 R --> F["Award finds using Item links"]
 G --> B["Treasure Generation"]
 G --> D["Direct Tables"]
```

### Adventure Console

- [Home](Home)
- [Getting Started](Getting-Started)
- [Orientation Test](Orientation-Test)
- [Travel Day](Travel-Day)
- [Standalone Actions](Standalone-Actions)
- [Diseases and Infestations](Diseases-and-Infestations)
- [Expedition](Expedition)
- [Ruins and Excavation](Ruins-and-Excavation)
- [Worked Example: Day 1](Worked-Example-Ruin-Discovery)
- [Worked Example: Day 2](Worked-Example-Search-Day-Two)
- [Treasure Generation and Items](Treasure-Generation-and-Items)
- [Chat Examples](Chat-Examples)
- [Direct Tables and Options](Direct-Tables-and-Options)

### Probability Reference

- [Orientation and Daily Events](Probability-Orientation-and-Daily-Events)
- [Habitats and Hazards](Probability-Habitats-and-Hazards)
- [Excavation and Treasure](Probability-Excavation-and-Treasure)
