# GM Chat Examples — result reference

[Home](Home.md) / Chat Examples


## Understanding Chat Cards

Read the heading first. Click a card header to expand it. On combined cards, expand the parent for the sequence and individual headings for narration and mechanics. Use the journal links to inspect the source. These resolution messages are GM whispers. Read only the narrative aloud.

| What you see | What to check when expanded |
|---|---|
| Orientation failure | A roll of 16 against 11 fails. Resolve the attached misfortune once. If it calls for two further results, follow their sections in order. |
| Special Terrain | A terrain-only daily result leads to its terrain and, when required, the Vengeful Terrain manifestation. Use the highlighted region. Other events on a mixed day have separate expandable sections inside Combined Expedition Encounter. |
| Encounter | Read the scenario suggestion and primary and secondary enemy rows. A fixed one needs no roll. Roll a variable quantity once. Drag the linked Actors to the scene. |
| Ruin discovery | A site with seven maximum finds starts at seven remaining. Finding two leaves five. Opening the ruin later keeps its progress. |
| Stationary failure | Check the failed Discreet roll and the habitat result together. No Encounter ends the check. Continue the search. |
| Search and conditions | Compare successful tests with the actual finds recovered. Each physical award keeps its own Item link. Read the grouped daily losses by character before applying any manual change. |
| Direct draws | Drawing a terrain trigger manually shows the raw entry. Use the procedural action if you want automatic follow-ups. |

### Follow one corrupted zone

The console uses a campaign shortcut for automatic encounters. Bright, Wild and Dark habitat results request one, three and five dangers respectively. Terrain severity similarly selects one, three or five. The printed Monster Codex (pp. 24–25) instead uses Table 1 to determine the count. To follow that procedure manually, roll 1d10 (1 gives one danger, 2–3 two, 4–7 three, 8–9 four, 10 five). Draw the danger table directly, replacing duplicates and any second Virulent result. Use this as an alternative to automatic generation so you do not count both sets.


Suppose the Wild terrain roll leads to three dangers. The form describes the zone. Danger rolls 1, 2, 9 and 11 yield Tainted air, Phantom attack and a small human-form manifestation. The second roll is rejected because one Virulent Corruption result already applies. A repeated result is also rejected. The sequence preserves rejected dice. Do not resolve them again.

![Collapsed zone](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Zone_Closed.png)

![Expanded zone](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Zone_Open.png)

Use the exposure interval on the first danger. On a turn that generates corruption, everyone in the area tests Resolute for Phantom attack. Failure costs a turn defending against illusions. Place no tokens for that effect. Roll the human-form group quantity once and use Blight-Born Human profiles. With only one materialized group there is no second wave. If another result also materializes a group, bring the weakest group first and separate arrivals by 1d6+5 turns. Daemon response depends on corruption generated in play.

### Reconcile the day

One completed travel day and five completed search days put you on Expedition Day 7. At a ruin searched five times the button also shows Site Search Day 6. After completion expect Expedition Day 8 and six searches at that site. A new site starts at search day 1. With manual completion enabled, finish the pending day once before expecting the expedition counter and daily effects to advance. A standalone draw spends no day.


## Find an example by tab

Most examples are embedded directly in their corresponding action guide. Use the links below to jump to them. Administrative actions (roster, preferences, count corrections, history filters) change the console or log, and do not necessarily create a chat message.

| Tab | Corresponding examples |
|---|---|
| Adventure | [Orientation](Orientation-Test#worked-example-successful-navigation), [Travel Day](Travel-Day#worked-example-read-the-result-in-order), [Standalone Actions](Standalone-Actions#which-chat-output-should-i-expect) |
| Exploration | [Search and stationary tests](Ruins-and-Excavation#step-by-step-controls-and-matching-chat), [Discovery and Day 1](Worked-Example-Ruin-Discovery), [Day 2](Worked-Example-Search-Day-Two) |
| Conditions | [Health and downtime](Party-Health-and-Downtime#worked-example-recover-from-a-day-of-travel-in-town), [Condition effects](Diseases-and-Infestations#worked-examples), [Corruption and stigmas](Corruption-and-Stigmas#worked-example-one-time-corruption-below-the-threshold) |
| GM Tools | [History](Expedition#worked-example-find-borus-one-time-corruption), [Treasure and Direct Tables](Treasure-Generation-and-Items#worked-example-standalone-treasure-vs-a-direct-draw) |

## Additional chat examples

These retained earlier captures illustrate the same underlying workflow; current v43 screenshots are included in the action guides.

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

**Chat 8.** One slate-blue DIRECT TABLE DRAW banner precedes both numbered cards. Each result has a clickable title and Reveal Item action. Reveal only recovered finds, then distribute them from the recovery card.

## Generate Multiple Books or Finds

In Treasure Generation, select Books and enter 1d6. In this example the quantity die yields two, so the GENERATING BOOKS card appears before both finds. This same batch logic applies to all supported categories and Random Finds. One result has no separate banner, and a zero quantity produces only a no-results banner. No end banner is needed; all these draws are independent of excavation.

![Generating Books slate-blue banner with two numbered book results](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_13_Treasure_Batch.png)

**Treasure Generation.** The quantity die is attached once to the batch banner. Each book has its own table roll, journal title link and Reveal Item action.

The new Expedition history retains result references. Use History → Expedition History to open the original recorded card or its journal via the result thumbnail; archived ruin cards and awarded Items are not deleted when the active ruin is cleared.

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

![Combined attribute and Toughness resolution — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Condition_Chat.png)

Travel and search opening/closing banners now identify the expedition day being played, with a separate Travel Day or Site Search Day label. Automatic completion shows Next Expedition Day; manual completion shows Awaiting Day Completion. Downtime has a dedicated card. See [Understanding Time and Day Counters](Understanding-Time-and-Day-Counters). For unmatched enemy names, see [Actor Link Audit](Actor-Link-Audit).

## Reading the condensed daily cards

Start of Travel opens the location, guide and Bushcraft details. End of Travel lists orientation and the actual daily events. Start of Search lists the site, remaining finds and stationary check first when applicable. End of Search retains today’s find count and remaining finds in its header. A failed stationary check remains visible even when the body is collapsed. The corruption and dying warnings likewise remain visible. Downtime shows consecutive and total days plus any effects resolved.

Expand Artwork, the main body, encounter descriptions or GM guidance independently. The state of each card is retained and the latest choice becomes the default for that card type.

## Unidentified find

A magical discovery appears under its mundane name. Share the recovery card to allow authorized players to claim it. The GM can reveal its real identity directly on the card; if already assigned, use the eye button on its character Item sheet. See [Item Recovery and Distribution](Item-Recovery-and-Distribution).

### Day boundaries

Travel, search and downtime start and end cards use contrasting colors and distinct icons, without unrelated artwork. The expedition day and relevant activity count remain visible.

![Start and end of travel, search and downtime](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.32/assets/guide/identity/day-boundaries.png)

---

[← Previous: Encounter Console Integration](Encounter-Console-Integration.md)


## Day labels and historical find totals

The header gives the activity-specific day; the first body line gives the overall Expedition Day. For a ruin named **Temple in a Ravine**, these may differ:

| Card | First body line | Other information |
|---|---|---|
| END OF SITE SEARCH DAY — 1 | Temple in a Ravine · Expedition Day 3 | 3 successful Vigilant tests · 3 finds recovered · 4 finds left |
| START OF SITE SEARCH DAY — 2 | Temple in a Ravine · Expedition Day 4 | Bright Davokar · Forest · 7 PCs searching |
| END OF TRAVEL DAY — 2 | Expedition Day 2 | Orientation; Misfortune immediately after a failure; daily events |
| END OF DOWNTIME DAY — 1 | Expedition Day 5 | Consecutive downtime and daily effects |

At the end of Site Search Day 1, the GM-only category totals might read **2 Curiosities**, **1 Debris**, each on its own line. Nonzero categories only (including Mystical Treasures and Artifacts). Totals record what was originally found and do not change when items are revealed, identified, claimed or distributed. The live Reveal All Items control reflects remaining unrevealed discoveries separately. Stationary failure is shown before corruption, health and condition notices; significant daily losses or recoveries are summarized at the bottom. Detailed test cards remain separate. The primary button names always show the upcoming local search, cumulative travel or cumulative downtime day.

## Death test and stigma cards
When Toughness is positive, initiating either death-test roll first opens a compact GM-only confirmation. The player receives the normal roll card only after the GM has confirmed zero Toughness. See [Death Tests](Death-Tests.md).

A suggested stigma has an Assign icon. A normal revealed assignment sends the acquired card to the character's owners and GM; a deliberately hidden assignment sends only the GM card with the eye control. See [Corruption and Stigmas](Corruption-and-Stigmas.md) for the full card sequence.

## Sound and artwork example

A failed standalone Orientation test produces its failure cue, then its resolved misfortune cue. Reusing that saved test is silent. In any artwork section the image icon opens the recipient selector; selecting a player shows only the artwork, not the GM card or associated journal. See [Sound Settings](GM-Tools.md#sound-settings).
