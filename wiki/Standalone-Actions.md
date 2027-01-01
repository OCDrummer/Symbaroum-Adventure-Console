# Adventure — Standalone Actions

[Home](Home.md) / Standalone Actions


[Adventure overview](Adventure)

## What this section does

Use the individual buttons when the GM needs one event — for example, an encounter during a rest, a misfortune triggered by a failed player test, or a new ruin outside the travel sequence. Set Region and Habitat first. None of these actions completes an expedition day. Unlike raw Direct Tables, these controls resolve their prescribed follow-ups.


![Standalone Actions — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Travel_Actions.png)



[Home](Home) · [Getting Started](Getting-Started) · [Probability Reference](Probability-Orientation-and-Daily-Events)

## Follow-up Logic for Terrain and Misfortune

```mermaid
flowchart TD
 A["Generate Special Terrain"] --> B{"Regional terrain result"}
 B -->|Vengeful Terrain| C["One combined trigger + elemental card; highlight selected region"]
 B -->|Corrupted nature| D["Draw regional form and 1, 3, or 5 distinct dangers"]
 B -->|Other| E["Resolve card in play"]
 F["Generate Misfortune or failed orientation"] --> G{"Regional misfortune result"}
 G -->|From Bad to Worse| H["Draw two distinct additional misfortunes; no recursive wrapper"]
 G -->|Lair of Evil| I["One combined lair + raw Encounter Check card"]
 G -->|Other| J["Resolve misfortune in play"]
 H --> K["Apply any explicit Lair follow-up"]
```

When Special Terrain produces Vengeful Terrain, the original terrain result appears as a compact linked trigger strip above the elemental encounter, not as a separate card. The same chat message holds the original terrain and elemental dice; expand Read Aloud for the trigger narration. Lair of Evil similarly combines its linked misfortune trigger with its extra occurrence check and, if triggered, the encounter selection card. If Orientation failed, the failure banner and original die remain attached. Multi-result Corrupted Nature, Roll Twice and From Bad to Worse retain their separate cards and procedural guidance. Direct Table Draws continue to produce raw wrappers without automatically resolving their follow-ups.

A corruption sequence avoids duplicate dangers and a second Virulent Corruption family result. Encounter-generated corruption uses the current region unless a terrain-generated corruption zone has already been resolved during the same travel day. Follow-up cards are not counted as additional daily-event categories.

## Logic Flow

```mermaid
flowchart TD
 A{"Standalone Action"} -->|Check for Encounter| B["Occurrence check (1d100 vs GM chance)"]
 B --> C{"Check clear?"}
 C -->|Yes| N["No scene; stop"]
 C -->|No| D["Present scene"]
 A -->|Generate Encounter| E["Select a guaranteed encounter; preserve weights"]
 E --> F["Required scene draw"]
 D --> G{"Roll twice?"}
 F --> G
 G -->|Yes| H["Draw two distinct non-wrapper scenes"]
 G -->|No| I["One actual scene"]
 H --> J["Suggest 1d4 per actual scene"]
 I --> J
 J --> K["Show journal title and any matched world Actor links"]
 A -->|Generate Ruin| R["Draw ruin and initialize maximum finds"]
 A -->|Generate Special Terrain| S["Regional terrain table and explicit follow-ups"]
 A -->|Generate Misfortune| M["Regional misfortune and explicit follow-ups"]
 A -->|Generate Vengeful Terrain| V["Draw elemental; highlight selected region"]
 S --> T["No full travel day bookends"]
 M --> T
 R --> T
 V --> T
 K --> T
```

| Action | Meaning |
| --- | --- |
| Check for Encounter | Roll the regional occurrence chance first; a clear check does not draw a scene. On a trigger, roll the selection table. Each actual encounter gets a Suggested Scenario (1d4); Roll Twice suggests one for each resulting scene. |
| Generate Encounter | Draw a guaranteed encounter, from the regional encounter selection table. Results retain their relative weights. Each actual scene gets an optional Suggested Scenario (1d4) in its chat card; all four scenarios remain available. Roll-twice results suggest a scene on each resulting card. |
| Generate Ruin | Draw a ruin and initialize its maximum finds. A new discovery can switch the active tracked site; saved progress remains in Exploration. |
| Generate Special Terrain | Regional terrain draw plus its required follow-ups. |
| Generate Misfortune | Regional misfortune draw plus explicit follow-ups. |
| Generate Vengeful Terrain | Draw from the shared Vengeful Terrain table; the chance of reaching it through special terrain varies by region. The card recommends and highlights the selected Davokar region (including Water for Choking Undine). All three regional profiles remain available. No extra die is rolled for the recommendation. |

These actions are useful when improvising or resolving only one part of the day. Water encounters with region-specific enemy composition tables highlight the selected region’s Experienced and Veteran quantities, alongside the optional scenario; no quantity is automatically rolled. All three regional tables remain visible. They do not roll a full day of travel. Exact raw and required habitat probabilities are listed on [page 09](Probability-Habitats-and-Hazards). In all encounter chat cards generated by the Travel and Excavation procedures, enemy composition names become clickable Actor links when the matching Actor already exists in your world. Click the name to open its sheet, or drag the link to the canvas to place its prototype token. Exact names are preferred; recognized plural variants and separately listed enemies are supported. If there is no unique match, the name stays plain text. Actors added or renamed are recognized in subsequent draws; no Actors are installed by the console.

## Example: Generate Encounter

See [Diseases and Infestations](Diseases-and-Infestations) for conditional misfortune/encounter chat cards, exposure, treatment and condition tracking in Exploration.

In Mountain habitat, Generate Encounter always draws an encounter. A generated encounter draw of 8396 produces Wraith Owl Over the Silent Camp; a separate 1d4 suggests scenario 3. Expand the card to review all four options. If a unique Wraith Owl Actor exists in the world, the enemy name in the composition table is clickable and draggable. The GM can use the suggested scenario or choose a different one. The chat context reads Generated Encounter; no travel-day bookends appear for this action.

![Expanded Wraith Owl encounter with suggested scenario and native Actor link](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_12_Actor_Linked_Encounter.png)

**Actor link.** The encounter title links to its GM journal page. The underlined Wraith Owl name links to an existing world Actor. The Exp. and Vet. quantities remain independent.

The matched-Actor availability preview on Travel reflects the current world and habitat. Optional party-size or custom-multiplier scaling (green suggested quantities; the original die rolls once) and disposition suggestions live in GM Tools → Options; they do not alter encounter or find probabilities. See [Direct Tables and Options](Direct-Tables-and-Options#optional-encounter-suggestions).

See [Combined Follow-ups and Regional Suggestions](Chat-Examples#combined-follow-ups-and-regional-suggestions) for all four new examples.

## Which chat output should I expect?

### Check for Encounter / Generate Encounter
Use Check when no encounter is an acceptable result; Generate when introducing an actual scene deliberately. The card contains the suggested scenario and applicable creature composition. Click the enemy name if a matching world Actor was found. 

![Example encounter with linked composition and suggested scenario (earlier chat capture).](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_12_Actor_Linked_Encounter.png)

*Example encounter with linked composition and suggested scenario (earlier chat capture).*


### Generate Ruin
The result card tracks a site and its maximum find count. Move to [Exploration](Exploration) to search.

![Ruin discovery is the central card in this earlier travel sequence; standalone discovery omits the start/end travel banners.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_01_Ruin_Discovery.png)

*Ruin discovery is the central card in this earlier travel sequence; standalone discovery omits the start/end travel banners.*


### Generate Special Terrain / Generate Vengeful Terrain
Special Terrain rolls the regional terrain table; Vengeful Terrain directly chooses an elemental manifestation. A terrain trigger and its required elemental follow-up are combined in one message with both rolls. Only Vengeful Terrain Encountered plays; ordinary terrain uses Special Terrain Encountered.

![Special Terrain example: trigger and elemental follow-up combined, with region recommendation.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_15_Combined_Vengeful_Terrain.png)

*Special Terrain example: trigger and elemental follow-up combined, with region recommendation.*


### Generate Misfortune
Resolve the indicated obstacle and any explicit follow-up. A Lair of Evil can include the additional encounter in the same message. If no Orientation test was made, there is no orientation failure header in the standalone result.

![Illustrative Lair of Evil follow-up; this earlier capture also includes the Orientation failure that triggered it.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_16_Combined_Lair_of_Evil.png)

*Illustrative Lair of Evil follow-up; this earlier capture also includes the Orientation failure that triggered it.*


For direct raw draws instead, use [GM Tools → Direct Tables](Direct-Tables-and-Options#3-direct-tables).



![Check for Encounter and stationary failure](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Encounter_Occurrence.png)

Every direct habitat table draw selects a real occurrence. The Roll Twice result still follows the existing two-scene procedure for automatic encounter generation, with separate scenario recommendations.

---

[← Previous: Travel Day](Travel-Day.md) · [Next: Exploration →](Exploration.md)
