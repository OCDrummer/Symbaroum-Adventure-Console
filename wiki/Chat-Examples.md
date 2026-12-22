# Chat Examples

[Home](Home) · [Getting Started](Getting-Started) · [Probability Reference](Probability-Orientation-and-Daily-Events)

## Logic Flow

```mermaid
flowchart LR
 A["Quantity formula 1d6"] --> B["Roll 2 once"]
 B --> C["Batch banner: Quantity 2"]
 C --> D["Item 1 of 2; table roll"]
 D --> E["Item 2 of 2; table roll"]
 E --> F["No closing banner"]
```

The following are separate examples, not additional events at the already exhausted watchtower.

## Orientation failure and misfortune

The GM runs the Orientation Only test and rolls 17 against a target of 13. The failure automatically triggers a regional misfortune. In this example, the roll of 1 selects Abandoned Campsite. The failure banner and misfortune card are combined in one message. Expand the card for consequences; use the travel-day control when you want the full day sequence.

![Orientation failure combined with the Abandoned Campsite misfortune](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.14/assets/guide/Symbaroum_Chat_07_Orientation_Failure.png)

**Chat 7.** One red failure banner and its automatic follow-up card; no disconnected duplicate roll-table listing.

## Quantity expressions on direct tables

In Direct Tables select Books and enter 1d6 as the draw quantity. The quantity die is rolled once, yielding two. A Direct Table Draw banner names Books and displays Quantity: 2 (1d6), with the quantity die attached. Each result card is numbered 1 of 2 or 2 of 2 and identifies the quantity result. Individual table rolls remain attached to their respective messages. These standalone draws do not decrement a tracked ruin’s cap.

![Two Book cards numbered 1 of 2 and 2 of 2 with quantity and table dice](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.14/assets/guide/Symbaroum_Chat_08_Quantity_Draw.png)

**Chat 8.** One slate-blue DIRECT TABLE DRAW banner precedes both numbered cards. Each result has a separate clickable title and draggable Item link. The GM can open it or drag it onto a character sheet directly.

## Generate Multiple Books or Finds

In Treasure Generation, select Books and enter 1d6. In this example the quantity die yields two, so the GENERATING BOOKS card appears before both finds. This same batch logic applies to all supported categories and Random Finds. One result has no separate banner, and a zero quantity produces only a no-results banner. No end banner is needed; all these draws are independent of excavation.

![Generating Books slate-blue banner with two numbered book results](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.14/assets/guide/Symbaroum_Chat_13_Treasure_Batch.png)

**Treasure Generation.** The quantity die is attached once to the batch banner. Each book has its own table roll, journal title link and Item drag link.
