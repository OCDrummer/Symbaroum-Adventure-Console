# GM Tools — Treasure Generation and Items

[Home](Home.md) / Treasure Generation and Items


[GM Tools overview](GM-Tools) · [Direct Tables](Direct-Tables-and-Options#3-direct-tables)

## What this section does
Generate additional finds, rewards or books independently of a ruin. The number is the quantity of treasure results, not the number of search successes. Each physical Item can be awarded separately; direct or treasure generation does not decrement site capacity.


![Standalone Finds — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_GM_Treasure.png)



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
 M --> N["Reveal Item; assign from recovery card"]
```

## Standalone Finds

Select Random Finds, Curiosities, Mystical Treasures, Artifacts, Books, or Debris. Enter a whole number or dice formula such as 3, 1d6, or 1d4+1 (0–100 finds). Click the Generate button for the selected find type. A muted slate-blue Generating banner appears for two or more finds, showing the resolved quantity and dice formula if used. A quantity of zero shows only a no-results banner; a single find appears without a separate banner. The quantity die is evaluated once and attached to the banner when present, or to the single result otherwise. Result cards keep their 1 of n numbering and collapsible contents. Standalone generation does not consume the tracked ruin cap.

Random Finds uses the current region’s 1d20 distribution. Category-specific draws bypass that find-type roll. See [page 10](Probability-Excavation-and-Treasure) for the exact probabilities. Independent finds can repeat unless the GM substitutes another reward.

## Award an Item

Open the compact find card to review appearance and GM-only information. The journal title opens the GM card. Click **Reveal Item** in the header; then assign or drag from the player-facing recovery card. Item descriptions are player-facing, omitting source and GM narration; artifacts have native power entries.

Search rewards appear in History → Expedition History; standalone treasure does not reduce any saved ruin’s capacity. Resume an interrupted search rather than starting another search day.


## Worked example: standalone treasure vs. a direct draw

In Treasure Generation choose Books; enter 2 for quantity, click Generate Treasure. Compare the banner and numbered cards with Direct Tables → Books → quantity 2 → Draw Selected Table. The actual cards link the installed Journal and native Item; each result is logged as an independent draw.

![Current v43 treasure generation: batch and two result cards.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Treasure_Chat.png)

*Current v43 treasure generation: batch and two result cards.*

![Current v43 direct-table generation: direct-draw banner and individual result cards.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Direct_Draw_Chat.png)

*Current v43 direct-table generation: direct-draw banner and individual result cards.*


## Award and review a find

An expanded result reveals GM-only narration, powers, appearance and value. Click the Journal image/title and click **Reveal Item**, then distribute from its recovery card. Do not drag the GM Journal as the player Item.

![Example expanded curiosity card (earlier capture): illustration, read-aloud, appearance, value and native Item link.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_03_Expanded_Curiosity.png)

*Example expanded curiosity card (earlier capture): illustration, read-aloud, appearance, value and native Item link.*

![Example expanded artifact card (earlier capture): reference guidance and separate player Item link.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_06_Expanded_Artifact.png)

*Example expanded artifact card (earlier capture): reference guidance and separate player Item link.*




## Mundane counterparts

A roll of Mystical Treasure or Artifact yields its associated ordinary-looking counterpart. Ordinary curiosity rolls remain ordinary. Concealed replicas are not additional roll-table entries. The source weights and regional find-type probabilities stay unchanged. The GM may share, assign or identify the find from its recovery card, or give the concealed template directly from the Items directory. [Identification walkthrough](Item-Recovery-and-Distribution).

For variable prices, the Items-directory template retains both inline rolls and a blank Cost; only the owned copy receives a realized unit cost. See the [worked example](Item-Recovery-and-Distribution.md#variable-value--source-versus-acquired-copy).

---

[← Previous: Item Recovery and Distribution](Item-Recovery-and-Distribution.md) · [Next: Understanding Time and Day Counters →](Understanding-Time-and-Day-Counters.md)

**Discovery sounds:** One cue per generation action, even if you generate several items at once. If a batch includes a rare treasure, the rare cue replaces the ordinary cue; separate actions can each play a sound.
