# Worked Example: Day 2 and Awarding Finds

[Exploration overview](Exploration) · [Home](Home) · [Getting Started](Getting-Started) · [Probability Reference](Probability-Orientation-and-Daily-Events)

These worked sequences use earlier chat captures for the same underlying rolls; v39 adds expedition-day context, thumbnails and shared controls. See the [current v43 search-day example](Exploration#typical-gm-workflow).

## Logic Flow

```mermaid
flowchart TD
 A["Day 2 begins with 2 finds remaining"] --> B["Boru: Discreet 12, roll 17: fail"]
 B --> C["Encounter Check: Rope in the Broken Well"]
 C --> D["Ari passes; recovers Blackened Lock Key"]
 D --> E["Boru passes; sparse check yields no find"]
 E --> F["Eira passes; recovers Feud Crystal"]
 F --> G["Ragna fails"]
 G --> H["3 tests passed, 2 finds recovered, 0 remain"]
 H --> I{"GM decision"}
 I -->|Retain| J["Exhausted site stays tracked"]
 I -->|Adjust maximum to 6| K["4 recovered; 2 remaining"]
 I -->|Clear Ruin| L["Active selection cleared; saved ruin and awarded Items retained"]
```

Continue searching the same watchtower with two finds remaining. The same four PCs participate; Soren is still Not searching. Sparse with Treasure remains enabled.

## 4. Automatic stationary check

Press **Resolve Expedition Day** again. The Start of Search Day 2 card announces two finds remaining, four searching PCs and the required stationary test. On Day 2 and later, the console automatically runs the stationary Discreet test before the search rolls unless the GM disables automatic tests. This example uses the default enabled setting. It uses the highest Discreet among participating searchers: Boru (12), not Soren (14). A roll of 17 fails, triggering an Encounter Check. The example result is The Rope in the Broken Well. An additional 1d4 suggests a scenario on the encounter card; the GM can choose any of the four. The console then proceeds with the configured searches; adjudicate the encounter in play.

![Stationary Discreet failure with raw habitat scenario triggered](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_04_Stationary_Encounter.png)

**Chat 4.** The amber/brown stationary failure banner distinguishes it from red Vigilant search failures. The same message includes the resulting encounter card and its Suggested Scenario.

## 5. Resolve searches and the remaining finds

Ari passes and discovers the Blackened Lock Key. Boru passes his Vigilant test, but the sparse-site check produces no find. This is a successful search, not a failed Vigilant test, and does not use capacity. Eira passes and discovers the Feud Crystal. Ragna fails. The end-of-day summary shows 3 Successful Vigilant Tests and 2 Finds Recovered, the failed stationary check and no finds remaining.

![Day 2 chat with three successful tests, sparse no find, two actual rewards, one failure and zero finds remaining](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_05_Search_Day_Two.png)

**Chat 5.** START OF SEARCH DAY 2 → stationary failure and habitat card → PC search results → END OF SEARCH DAY 2. Two physical finds consume the last two capacity slots. The successful-search count is not a treasure count. A sparse-site no-find is identified separately in chat.

## 6. Award the artifact and finish excavation

Expand Eira’s Feud Crystal card to review the GM description, powers and binding details. Click Reveal Item and assign it to Eira from the recovery card. The Item has its own native Artifact checkbox and Power tab; the GM card retains source references and GM guidance.

![Expanded Feud Crystal artifact card with illustration, mechanics, and Item link](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_06_Expanded_Artifact.png)

**Chat 6.** The chat card and linked journal remain GM resources. Awarding the Item does not grant players access to the GM journal.

Site exhausted

The watchtower now has zero finds remaining. Resolve Expedition Day is disabled; Explore remains available. The exhausted ruin remains active until the GM clears it with the trash icon or switches sites. Its progress is saved in Exploration. Increase Maximum Site Finds to resume searching if the GM decides more finds are available.

## Adjust or Clear the Tracked Ruin

The GM can keep the exhausted Ancient watchtower tracked. In Ruin Details, enter a new Maximum Site Finds of 6 and press Adjust Maximum Finds. Four previously recovered finds remain recorded, leaving two available. To stop tracking the site, use the Clear Ruin trash icon at any time and confirm if required by the saved options. Clearing does not remove awarded items.

![Maximum finds updated and ruin cleared neutral-gray cards](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_11_Ruin_Management.png)

**Ruin Management.** The first card confirms the updated maximum, recovered and remaining finds. The second confirms a separate, explicit GM clear action.

## Optional: Disable Automatic Stationary Tests

For a separate site, The Court of Whispering Pillars, the GM chooses Enter Successes and enters one successful Vigilant test. Before resolving Search Day 2, uncheck **Automatically Roll Stationary Discreet Tests** just above Resolve Expedition Day. The preference persists. This affects only automatic stationary checks, not Vigilant searches, the site cap, or the separate manual test.

![Start and end of Search Day 2 with automatic stationary tests disabled and one debris find](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_09_Automatic_Stationary_Disabled.png)

**Chat 9.** The opening card explicitly marks the automatic stationary check as skipped. One successful test yields debris worth 7 thaler, leaving eight finds. No stationary roll or failure card is generated.

## Manual Stationary Discreet Test

To perform a separate stationary check, select the participating PC or GM target override in Stationary Discreet Test and press **Manual Stationary Discreet Test**. This remains available even when automatic checks are disabled. It does not advance the search day or consume finds.

![Independent manual Stationary Discreet test successfully rolled against target 12](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_10_Manual_Stationary_Test.png)

**Chat 10.** MANUAL STATIONARY DISCREET — SUCCESS appears on the green header; Boru passes with a roll of 7 against Discreet 12. A failed manual test triggers an Encounter Check with the Manual Stationary Discreet Test context, regardless of the current search day. If an encounter occurs, its card includes an optional Suggested Scenario.

> **Package v46:** For the current reward-card workflow, see [Item Recovery and Distribution](Item-Recovery-and-Distribution). Older screenshot examples may show the legacy GM-only native Item link. Use Reveal Item on new console find cards instead.
