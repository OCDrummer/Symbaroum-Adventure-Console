# Treasure Generation and Items


![Standalone Finds — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.21/assets/guide/V38_GM_Treasure.png)



[Home](Home) · [Getting Started](Getting-Started) · [Probability Reference](Probability-Orientation-and-Daily-Events)

## Logic Flow

```mermaid
flowchart TD
 A["Choose Find Type and enter quantity / dice"] --> B["Evaluate quantity once"]
 B --> C{"Resolved quantity?"}
 C -->|0| D["No-results batch banner; stop"]
 C -->|1| E["No separate batch banner"]
 C -->|2 or more| F["Slate-blue batch banner"]
 E --> G{"Random Finds?"}
 F --> G
 G -->|Yes| H["Regional d20: Debris, Curiosity, Mystical, Artifact"]
 G -->|No| I["Use selected category directly"]
 H --> J["Draw item or appraise debris"]
 I --> J
 J --> K["Number result; show journal title and Item link"]
 K --> L{"More requested finds?"}
 L -->|Yes| G
 L -->|No| M["Stop; tracked ruin unchanged"]
 M --> N["Drag Item to PC sheet when appropriate"]
```

## Standalone Finds

Select Random Finds, Curiosities, Mystical Treasures, Artifacts, Books, or Debris. Enter a whole number or dice formula such as 3, 1d6, or 1d4+1 (0–100 finds). Click the Generate button for the selected find type. A muted slate-blue Generating banner appears for two or more finds, showing the resolved quantity and dice formula if used. A quantity of zero shows only a no-results banner; a single find appears without a separate banner. The quantity die is evaluated once and attached to the banner when present, or to the single result otherwise. Result cards keep their 1 of n numbering and collapsible contents. Standalone generation does not consume the tracked ruin cap.

Random Finds uses the current region’s 1d20 distribution. Category-specific draws bypass that find-type roll. See [page 10](Probability-Excavation-and-Treasure) for the exact probabilities. Independent finds can repeat unless the GM substitutes another reward.

## Award an Item

Open the compact find card to review appearance and GM-only information. The journal title opens the GM card. Drag the separate native Item link from the header onto a character sheet. Item descriptions are player-facing, omitting source and GM narration; artifacts have native power entries.

Search rewards appear in Exploration History and GM Tools → Recent Results; standalone treasure does not reduce any saved ruin’s capacity. Resume an interrupted search rather than starting another search day.
