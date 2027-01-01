# Consolidated Chat Cards — Follow a complete expedition day

[Home](Home.md) / [Travel Day](Travel-Day.md) / Consolidated Chat Cards / [Ruin Discovery](Worked-Example-Ruin-Discovery.md)

The Adventure Console groups results created by **one resolution action**. Expand the parent card to see the component results; expand a component to see its original die roll, source journal, actors, quantities and GM instructions. Standalone actions still create their own cards. GM-only results are not published as player narration.

## 1. Mixed daily events

On a travel day, the daily event rolls may indicate a ruin, an enemy, terrain, an encounter, or combinations of those. The combined heading lists only the flags actually rolled. Expand the original daily roll details to audit them. Encounter and Enemies flags together use one regional encounter scene, with its scenario description, enemy composition, quantities and links available inside.

![Combined expedition result](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.53/assets/guide/Compact_Combined_Expedition.png)

| Example flags | What the GM sees | Discovery audio order |
|---|---|---|
| Ruin only | Ruin description and site progress | Ruin |
| Enemies only | Regional encounter and enemy composition | Enemy/encounter |
| Terrain only | Terrain result | Terrain |
| Terrain manifests Vengeful Terrain | One terrain section containing the manifestation | Vengeful Terrain only |
| Ruins + Enemies | Both components, including actor links in the enemy section | Ruin, then enemy |
| Ruins + Enemies + Terrain | All actual results | Ruin, terrain, enemy |
| Encounter + Enemies + Ruins + Terrain | All four flags, but one encounter scene and one audio cue for it | Ruin, terrain (or Vengeful Terrain), encounter |

The sound queue waits until the preceding clip ends and retains a short gap. Disabled or missing cues are skipped. Audience, volume and delay still follow Sound Settings. A separate **Generate Encounter** or successful standalone encounter check still announces **Encounter Discovered** without spending another expedition day.

## 2. Orientation and misfortune

A successful orientation test ends that test. A failure that produces a misfortune attaches the result to the orientation card. One triggered misfortune is normal; if **From Bad to Worse** produces additional results, inspect the actual attached results in order. A separate manual misfortune roll is independent.

![Orientation and linked misfortune](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.53/assets/guide/Compact_Orientation_Misfortune.png)

## 3. Search a ruin

Open a site with remaining finds, select participants, then Resolve Search Day. If two tests succeed but only one find remains, one item is recovered; the tests and actual results are not interchangeable. The Search Day Results card includes the search outcomes and remaining counts. Expand Recovered Items, then expand an individual item to reveal, identify, assign or review it using the normal controls. Item actions use their original records; do not generate another item simply to distribute it. The separate stationary encounter check, when required, remains separate.

![Search day result and expandable finds](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.53/assets/guide/Compact_Search_Results.png)

Player requests and receipts may remain separate because they have different recipients. GM-only item and identification history is not disclosed. Deleting a chat message does not delete the recovery ledger; use Restore Item Card or the recovery ledger to restore the record. Earlier cards continue to work without being rewritten.

## 4. End-of-day review

Read the compact, artwork-free day summary. If conditions progress, review the affected characters and their actual losses, recovery or remaining duration. Expand each character instead of scrolling through one card per routine condition.

![Party conditions](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.53/assets/guide/Compact_Party_Conditions.png)

Routine corruption results are grouped separately. A critical threshold requiring adjudication can retain a dedicated card; an associated stigma assignment is shown with that threshold, while manually assigned stigmas remain separate. Owner-specific stigma notifications retain their visibility.

When multiple characters need death tests, the GM gets a party review card with individual skull counts and access to the existing tests; character-specific PC rolls and private notifications remain separate.

![Party death-test review](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.53/assets/guide/Compact_Party_Deaths.png)

Currency distribution and bulk finds similarly group a single action without merging different recipients' inventory records. An independent recovery roll remains independent. Supply and shortage warnings reflect existing encounter-specific trackers; the console does not invent a new global supply rule. Review Pending Actions before advancing; explicit reminders may still appear separately.

## 5. Verify and continue

Confirm the expedition advances only once, each find appears once in the recovery ledger, and every required roll or pending action has been addressed. Collapse the completed card; click it again to review the detail. Older saved cards retain their prior presentation.

The screenshots in this guide show the release card renderers in a deterministic browser fixture, including narrow chat dimensions; they are not captures of a licensed live Foundry world.

[Previous: Travel Day](Travel-Day.md) · [Next: Worked Example — Ruin Discovery](Worked-Example-Ruin-Discovery.md) · [Search Day Two](Worked-Example-Search-Day-Two.md)
