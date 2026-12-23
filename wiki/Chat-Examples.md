# GM Chat Examples — result reference

## Find an example by tab

Most examples are embedded directly in their corresponding action guide. Use the links below to jump to them. Administrative actions (roster, preferences, count corrections, history filters) change the console or log, and do not necessarily create a chat message.

| Tab | Corresponding examples |
|---|---|
| Adventure | [Orientation](Orientation-Test#worked-example-successful-navigation), [Travel Day](Travel-Day#worked-example-read-the-result-in-order), [Standalone Actions](Standalone-Actions#which-chat-output-should-i-expect) |
| Exploration | [Search and stationary tests](Ruins-and-Excavation#step-by-step-controls-and-matching-chat), [Discovery and Day 1](Worked-Example-Ruin-Discovery), [Day 2](Worked-Example-Search-Day-Two) |
| Conditions | [Health and downtime](Party-Health-and-Downtime#worked-example-recover-from-a-day-of-travel-in-town), [Condition effects](Diseases-and-Infestations#worked-examples), [Corruption and stigmas](Corruption-and-Stigmas#worked-example-one-time-corruption-below-the-threshold) |
| GM Tools | [History](Expedition#worked-example-find-borus-one-time-corruption), [Treasure and Direct Tables](Treasure-Generation-and-Items#worked-example-standalone-treasure-vs-a-direct-draw) |

## Additional chat examples

These retained earlier captures illustrate the same underlying workflow; current v42 screenshots are included in the action guides.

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

![Orientation failure combined with the Abandoned Campsite misfortune](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_07_Orientation_Failure.png)

**Chat 7.** One red failure banner and its automatic follow-up card; no disconnected duplicate roll-table listing.

## Quantity expressions on direct tables

In Direct Tables select Books and enter 1d6 as the draw quantity. The quantity die is rolled once, yielding two. A Direct Table Draw banner names Books and displays Quantity: 2 (1d6), with the quantity die attached. Each result card is numbered 1 of 2 or 2 of 2 and identifies the quantity result. Individual table rolls remain attached to their respective messages. These standalone draws do not decrement a tracked ruin’s cap.

![Two Book cards numbered 1 of 2 and 2 of 2 with quantity and table dice](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_08_Quantity_Draw.png)

**Chat 8.** One slate-blue DIRECT TABLE DRAW banner precedes both numbered cards. Each result has a separate clickable title and draggable Item link. The GM can open it or drag it onto a character sheet directly.

## Generate Multiple Books or Finds

In Treasure Generation, select Books and enter 1d6. In this example the quantity die yields two, so the GENERATING BOOKS card appears before both finds. This same batch logic applies to all supported categories and Random Finds. One result has no separate banner, and a zero quantity produces only a no-results banner. No end banner is needed; all these draws are independent of excavation.

![Generating Books slate-blue banner with two numbered book results](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_13_Treasure_Batch.png)

**Treasure Generation.** The quantity die is attached once to the batch banner. Each book has its own table roll, journal title link and Item drag link.

The new Expedition history retains result references. Use GM Tools → Expedition History to open the original recorded card or its journal via the result thumbnail; archived ruin cards and awarded Items are not deleted when the active ruin is cleared.

## Combined Follow-ups and Regional Suggestions

**Chat 15: special terrain result 96 triggers Hunger Fury (8); the two dice, trigger and Bright regional recommendation are together.**

![GM chat example](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_15_Combined_Vengeful_Terrain.png)

**Chat 16: Orientation failure, Lair of Evil, extra raw encounter and suggested scenario share one card.**

![GM chat example](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_16_Combined_Lair_of_Evil.png)

**Chat 17: regional water composition excerpt; Wild is recommended, while Bright and Dark quantities remain available.**

![GM chat example](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_17_Regional_Water.png)

**Chat 18: direct Settlements & Outposts draw suggests one of four scenes without resolving automatic follow-ups.**

![GM chat example](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_18_Settlement_Scenario.png)


## Condition Progression

GM-only progression cards appear before the end of a completed travel or excavation day when condition advancement is enabled. A linked condition adds the actual sheet update: **Character sheet updated · Strong 10 → 9 · Condition modifier −1**. On recovery its own effect is removed; Console Only records update tracked values rather than the Actor. See the [worked condition examples](Diseases-and-Infestations#worked-examples).

Grouped daily condition progression and recovery sections display the world Actor portrait and a clickable Actor name when the character can be identified. Hover over the name or portrait to see its full UUID. Tracking-only conditions use an exact, unique world Actor name if no UUID has been saved; a missing or ambiguous Actor instead shows a generic portrait and plain name. Identification does not enable sheet updates.

Automatic disease cards display the actual attribute test target and each d20 result, marking Success (green) or Failure (red). For example, a Moderate Disease at target 9 rolls 6 (success) and 14 (failure): Strong 9 → 8 / 10, Loss 1. Strong Disease lists its unavoidable loss; a queued manual outcome identifies the GM-entered loss and states that no tests rolled. Recovery shows the restored points. The final status and the actual sheet change are reported separately.

## Daily Toughness Damage

Optional direct or rolled damage appears alongside any attribute result. In this example a 1d4 roll inflicts 3 current Toughness points (12 → 9 of 15). The card identifies the Actor and sheet result. Console Only updates the local tracked values, not the Actor.

![Combined attribute and Toughness resolution — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.25/assets/guide/V42_Condition_Chat.png)

Travel and search opening/closing banners now identify the expedition day being played, with a separate Travel Day or Ruin Search Day label. Automatic completion shows Next Expedition Day; manual completion shows Awaiting Day Completion. Downtime has a dedicated card. See [Understanding Time and Day Counters](Understanding-Time-and-Day-Counters). For unmatched enemy names, see [Actor Link Audit](Actor-Link-Audit).
