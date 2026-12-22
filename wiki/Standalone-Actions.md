# Standalone Actions

[Home](Home) · [Getting Started](Getting-Started) · [Probability Reference](Probability-Orientation-and-Daily-Events)

## Follow-up Logic for Terrain and Misfortune

```mermaid
flowchart TD
 A["Generate Special Terrain"] --> B{"Regional terrain result"}
 B -->|Vengeful Terrain| C["Draw Vengeful Terrain"]
 B -->|Corrupted nature| D["Draw regional form and 1, 3, or 5 distinct dangers"]
 B -->|Other| E["Resolve card in play"]
 F["Generate Misfortune or failed orientation"] --> G{"Regional misfortune result"}
 G -->|From Bad to Worse| H["Draw two distinct additional misfortunes; no recursive wrapper"]
 G -->|Lair of Evil| I["Additional raw Encounter Check"]
 G -->|Other| J["Resolve misfortune in play"]
 H --> K["Apply any explicit Lair follow-up"]
```

A corruption sequence avoids duplicate dangers and a second Virulent Corruption family result. Encounter-generated corruption uses the current region unless a terrain-generated corruption zone has already been resolved during the same travel day. Follow-up cards are not counted as additional daily-event categories.

## Logic Flow

```mermaid
flowchart TD
 A{"Standalone Action"} -->|Check for Encounter| B["Raw habitat table"]
 B --> C{"No Encounter?"}
 C -->|Yes| N["No scene; stop"]
 C -->|No| D["Present scene"]
 A -->|Generate Encounter| E["Exclude No Encounter; preserve weights"]
 E --> F["Required scene draw"]
 D --> G{"Roll twice?"}
 F --> G
 G -->|Yes| H["Draw two distinct non-wrapper scenes"]
 G -->|No| I["One actual scene"]
 H --> J["For required action only: suggest 1d4 per scene"]
 I --> J
 J --> K["Show journal title and any matched world Actor links"]
 A -->|Generate Ruin| R["Draw ruin and initialize maximum finds"]
 A -->|Generate Special Terrain| S["Regional terrain table and explicit follow-ups"]
 A -->|Generate Misfortune| M["Regional misfortune and explicit follow-ups"]
 A -->|Generate Vengeful Terrain| V["Elemental manifestation table"]
 S --> T["No full travel day bookends"]
 M --> T
 R --> T
 V --> T
 K --> T
```

| Action | Meaning |
| --- | --- |
| Check for Encounter | Raw habitat roll. No Encounter is a possible result. |
| Generate Encounter | Draw a guaranteed encounter, excluding the No Encounter interval. Results retain their relative weights. Each actual scene gets an optional Suggested Scenario (1d4) in its chat card; all four scenarios remain available. Roll-twice results suggest a scene on each resulting card. |
| Generate Ruin | Draw a ruin and initialize its maximum finds. A new discovery can replace the active tracked site. |
| Generate Special Terrain | Regional terrain draw plus its required follow-ups. |
| Generate Misfortune | Regional misfortune draw plus explicit follow-ups. |
| Generate Vengeful Terrain | Draw from the shared Vengeful Terrain table; the chance of reaching it through special terrain varies by region. |

These actions are useful when improvising or resolving only one part of the day. They do not roll a full day of travel. Exact raw and required habitat probabilities are listed on [page 09](Probability-Habitats-and-Hazards). In generated encounter chat cards, enemy composition names become clickable Actor links when the matching Actor already exists in your world. Click the name to open its sheet, or drag the link to the canvas to place its prototype token. Exact names are preferred; recognized plural variants and separately listed enemies are supported. If there is no unique match, the name stays plain text. Actors added or renamed are recognized in subsequent draws; no Actors are installed by the console.

## Example: Generate Encounter

In Mountain habitat, Generate Encounter excludes No Encounter. A generated encounter draw of 8396 produces Wraith Owl Over the Silent Camp; a separate 1d4 suggests scenario 3. Expand the card to review all four options. If a unique Wraith Owl Actor exists in the world, the enemy name in the composition table is clickable and draggable. The GM can use the suggested scenario or choose a different one. The chat context reads Generated Encounter; no travel-day bookends appear for this action.

![Expanded Wraith Owl encounter with suggested scenario and native Actor link](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.14/assets/guide/Symbaroum_Chat_12_Actor_Linked_Encounter.png)

**Actor link.** The encounter title links to its GM journal page. The underlined Wraith Owl name links to an existing world Actor. The Exp. and Vet. quantities remain independent.
