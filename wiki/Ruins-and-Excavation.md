# Ruins and Excavation


![Track and Search a Ruin — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/V39_Excavation_Ruin.png)



[Home](Home) · [Getting Started](Getting-Started) · [Probability Reference](Probability-Orientation-and-Daily-Events)

## Capacity and Stationary Checks

- Site maximum = the original rolled capacity or later GM override.
- Remaining = maximum minus recovered finds. Each recovered result, including debris, consumes one slot.
- A successful Vigilant test can yield no find because of the sparse check or because the site is exhausted. The summary separates those successful tests from physically recovered finds. Roll PC Tests still resolves participating tests when capacity runs out mid-day; Enter Successes uses the entered count and stops generating finds once the cap is reached.
- Automatic stationary checks start on Day 2 only when the preference is enabled. A manual stationary test is independent and does not advance the search day. A failure can generate an encounter but does not itself use a find slot.
- A site with zero remaining is retained. **Excavate** still opens it so the GM can increase maximum finds; **Resolve Search Day** is disabled until finds are available.

## Logic Flow

See [Diseases and Infestations](Diseases-and-Infestations) for conditional misfortune/encounter chat cards, exposure, treatment and condition tracking in Exploration.

```mermaid
flowchart TD
 A["Generate or discover ruin"] --> B["Roll maximum finds once; remaining = maximum"]
 B --> C{"Resolve Search Day?"}
 C -->|No| T["Keep tracked; GM may adjust or clear"]
 C -->|Yes| D{"Remaining > 0?"}
 D -->|No| T
 D -->|Yes| E["Start of Search Day; next day number"]
 E --> F{"Day 2+ and auto stationary enabled?"}
 F -->|Yes| G["Discreet test using selected participating PC or GM target"]
 G -->|Fail| H["Encounter Check; suggest a scenario if an encounter occurs"]
 G -->|Pass| I["Resolve Vigilant searches"]
 H --> I
 F -->|No| I
 I --> J{"Successful test?"}
 J -->|No| K["Record failed PC test"]
 J -->|Yes| L{"Remaining > 0?"}
 L -->|No| M["No find: cap exhausted"]
 L -->|Yes| N{"Sparse with Treasure?"}
 N -->|Yes| O{"1d2 = 1?"}
 O -->|No| P["Successful test, no find"]
 O -->|Yes| Q["Roll regional find type, then item or debris appraisal"]
 N -->|No| Q
 Q --> R["Post find card, decrement remaining by 1"]
 R --> S{"More PC tests, or entered successes with capacity?"}
 K --> S
 M --> S
 P --> S
 S -->|Yes| I
 S -->|No| V["Advance active conditions once if enabled"]
 V --> U["End of Search Day: tests passed, finds recovered, remaining"]
 U --> C
```

## Track and Search a Ruin

1. Use Generate Ruin (or discover one during a travel day); its maximum find formula is rolled once. The compact gold status shows the site, day and remaining finds. The status turns red with Finds Exhausted when remaining finds reach zero. The ruin stays tracked, allowing the GM to increase Maximum Site Finds and resume searching. Excavate remains available even when Finds Exhausted. Use the trash icon (Clear Ruin) to stop tracking at any time; a compact neutral-gray RUIN CLEARED card identifies the site in chat.
2. In Ruin Details, adjust the maximum when needed; recovered finds are retained and the cap cannot be set below the number recovered. A matching MAXIMUM FINDS UPDATED card shows the maximum, recovered and remaining finds.
3. Choose Roll PC Tests to roll Vigilant or enter each PC’s manual pass/fail; Not Searching excludes them. Choose Enter Successes when players have already rolled: enter only successful Vigilant tests. Edit Participating PCs to identify who is present for the stationary test.
4. Enable Sparse with Treasure only for a sparse site. Each successful search then has the additional 50% find check; no find consumes no slot.
5. Choose the stationary Discreet tester: Automatic (highest participating PC), a named participating PC, or a GM target override. The selected name and score appear in the section. Day 2 and later automatically run the test, regardless of search resolution mode, when Automatically Roll Stationary Discreet Tests is checked immediately above Resolve Search Day (default). Uncheck it to skip automatic tests. This per-GM preference is saved; manual stationary tests remain available independently. A failure triggers an Encounter Check (which can return No Encounter). If a scene occurs, a 1d4 suggests one of its four scenarios, without restricting the GM’s choice. The manual button runs an additional stationary test without advancing the day; its success or failure banner identifies it as manual. With automatic tests enabled, a manual test does not replace the next day’s automatic test.
6. Click Resolve Search Day. A Start of Search Day card shows the ruin, starting finds remaining, participating PC count (or the entered successful Vigilant test count), and whether the Day 2+ automatic stationary test is required or skipped. It appears before the rolls. The day number advances by one (for example, a site showing Day 2 is about to start Search Day 3). Each recovered find immediately rolls its type and item, decrementing the site cap by one (even debris). Results are tied to the site’s original region and habitat. If automatic condition resolution is enabled, each active or recovering condition advances once before the closing card, independently of the completed travel-day counter. The day summary separately reports Successful Vigilant Tests, Finds Recovered, and remaining finds; a stationary failure is reported only when applicable.

A depleted site remains active until cleared or switched. All discovered sites and their progress remain available in Exploration. No automatic clearing occurs. Use the worked examples on pages 05a and 05b for GM chat output.

Use Exploration → Discovered Ruins to reopen a previously saved site. Clear Ruin only clears the active selection; it preserves its maximum, remaining finds, region, habitat and search day. Undo Last Clear or Switch is available only until the current active site changes.


**Removing saved ruins:** Clear Ruin in Travel or Excavation archives the active site. To permanently remove a saved site, use its Remove Ruin icon in Exploration → Discovered Ruins, or Clear All Ruins to remove every site. Both require confirmation; excavation progress for removed sites is lost, but chat, awarded Items and Expedition History are preserved.

## Discovered Ruins

![Discovered ruins](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/V39_Expedition_Ruins.png)
