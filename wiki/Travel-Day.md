# Adventure — Resolve a Travel Day

[Home](Home.md) / Travel Day


[Adventure overview](Adventure) · [Orientation setup](Orientation-Test)

## What this section does

Use these three controls to complete a travel day; choose one route through the procedure. A full day can use a saved Orientation outcome or resolve a new one, then generate the daily events, follow-ups and any applicable condition effects.


![Three Travel Controls — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Travel_Day.png)



[Home](Home) · [Getting Started](Getting-Started) · [Probability Reference](Probability-Orientation-and-Daily-Events)

## Logic Flow

```mermaid
flowchart TD
 A{"Travel control"} -->|Orientation Only| OO{"Compatible recorded result?"}
 OO -->|Yes| OS["Already recorded; stop without another roll"]
 OO -->|No| B["Resolve orientation; failure includes misfortune"]
 B --> C["Save result; stop here"]
 A -->|Run Full Travel Day| D{"Compatible recorded result?"}
 A -->|Daily Events Only| E{"Compatible recorded result?"}
 D -->|No| F["Start of Travel Day; resolve orientation and any misfortune"]
 D -->|Yes| H["Start of Travel Day; reuse result"]
 E -->|Yes| H
 E -->|No| G["Start of Travel Day; baseline"]
 F --> I["Draw region's selected daily-event table"]
 H --> I
 G --> I
 I --> J{"Any flags?"}
 J -->|No| P["Advance active conditions once if enabled"]
 P --> Z["End of Travel Day: no events"]
 J -->|Yes| K["If flagged: ruin, then terrain and terrain follow-ups"]
 K --> L{"Encounter or Enemies flagged?"}
 L -->|Yes| M["One required habitat draw plus explicit follow-ups; shared if both flags"]
 L -->|No| N["No required habitat draw"]
 M --> V["Advance active conditions once if enabled"]
 N --> V
 V --> Q["End of Travel Day: event category count and labels"]
 Q --> R["If ruin tracked: optionally Excavate"]
 Z --> S["Stop; no excavation searches"]
```

## Three Travel Controls

| Control | Procedure |
| --- | --- |
| Run Full Travel Day | Resolve Orientation (or use a compatible recorded result), resolve any failure misfortune, roll the proper Daily Events table, and resolve every flagged follow-up. |
| Orientation Only | Resolve and record Orientation, including a failure misfortune. Does not roll the Daily Events table. |
| Daily Events Only | Use the recorded Orientation result once (or baseline if none); resolve Daily Events and their follow-ups without another Orientation die. |

Once a recorded result is used on a daily-events roll, it is consumed. Changing guide, Vigilant, Bushcraft, required Bushcraft, region, habitat, modifier or Orientation resolution invalidates the recorded result. A manually selected pass or fail can continue directly through the full day without rolling Orientation. The full-day button reads Continue Travel Day only when a compatible Orientation result has been recorded.

## Daily Event Resolution

See [Diseases and Infestations](Diseases-and-Infestations) for conditional misfortune/encounter chat cards, exposure, treatment and condition tracking in Exploration.

1. Run Full Travel Day and Daily Events Only begin with a Start of Travel Day banner showing region, habitat, and applicable guide/Bushcraft or baseline details. It appears before the first roll of that action; recorded Orientation is identified, and Orientation Only and Standalone Actions do not create day banners. Roll the appropriate regional day-event table. Events may include ruins, encounters, enemies, special terrain, or a combination.
2. Resolve the flagged events; Encounter and Enemies share a required habitat draw when both are flagged. Each required scene has a Suggested Scenario (1d4) in its chat header, highlighted among the four available scenarios; the GM may choose another. Both dice are attached to the combined expedition message. Enemy composition names link to matching world Actors when available; see [page 04](Standalone-Actions). Special terrain and misfortune may trigger additional explicit follow-ups. The End of Travel Day banner lists the generated daily-event categories and their count (even when Encounter and Enemies share one scene). Orientation misfortunes and follow-up cards are not counted again. A skipped ruin is identified separately; no daily events produces a short no-events banner. The heading counts Daily Event Categories Generated, not individual scenes. No additional event card appears for a no-events result. If condition automation is enabled, active and recovering conditions advance once before the closing banner, even on days with no daily events.
3. A ruin result initializes the maximum finds and becomes the active tracked site, subject to the GM’s confirmation preferences. Use Excavate to switch to excavation, including when the ruin has Finds Exhausted.
4. See [page 08](Probability-Orientation-and-Daily-Events) for regional Daily Event probabilities, and pages 09–10 for habitat, hazard, excavation and treasure probabilities.

**Daily Events Only does not conduct PC excavation searches or generate the ruin’s buried finds.** A discovery initializes the site; actual recovery happens through Resolve Site Search Day.

## Example: Daily Events Only

With no recorded Orientation, this action draws from the baseline daily-event table. In Wild Davokar, a roll of 1 results in no events. The opening banner identifies the baseline; the closing banner reports no daily events. No Orientation test or excavation is rolled. For a complete travel day with ruin discovery, see [page 05a](Worked-Example-Ruin-Discovery).

![Baseline daily-event draw with no daily events and bookends](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_14_Daily_Events_Only.png)

**Daily Events Only.** The start and end cards surround the daily-event result, even when no event is generated.

Completed Full Travel Days and Daily Events Only advance travel time once; with manual completion enabled, the day remains pending until completed. Orientation Only and Standalone Actions do not. Each completed day invokes eligible daily effects once; see [Diseases and Infestations](Diseases-and-Infestations). See [Expedition](Expedition) for the independent day count, saved ruins and interrupted-operation recovery.

## Worked example: read the result in order

Choose Wild Davokar / Forest, then **Daily Events Only** if you deliberately want a baseline day (no recorded Orientation). The example has no events. In the GM chat, the beginning/ending banners identify the current expedition day. There is no need to generate more events simply because the result is uneventful.

![Earlier layout example: start, daily-events outcome and end of the travel day.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Travel_Day_Chat.png)

*Earlier layout example: start, daily-events outcome and end of the travel day.*


When Ruins is selected, the card announces the discovered site and its maximum finds. Use **Explore** to move to the Exploration tab; the discovery itself did not search the site. For the full discovery sequence with corresponding cards, follow [Worked Example: Ruin Discovery](Worked-Example-Ruin-Discovery).

When an encounter or misfortune produces an ongoing effect, enter it under [Diseases and Infestations](Diseases-and-Infestations) or [Corruption Management](Corruption-and-Stigmas). These records resolve at subsequent daily completions.

## Run a full travel day

![Adventure tab and full travel controls](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.30/assets/guide/V47_Travel.png)

Choose region and habitat, set the guide and Bushcraft requirement, then resolve the travel day. The opening card identifies the guide, location and relevant scores. Orientation shows success or failure; a triggered misfortune appears with its follow-up. At the end, review generated events and any corruption or dying warnings. The date is in the card header, so there is no separate next-day line.

Expand or collapse artwork and other sections directly in chat; the console remembers the choice.


### Day boundaries

Travel, search and downtime start and end cards use contrasting colors and distinct icons, without unrelated artwork. The expedition day and relevant activity count remain visible.

![Start and end of travel, search and downtime](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.32/assets/guide/identity/day-boundaries.png)

---

[← Previous: Orientation Test](Orientation-Test.md) · [Next: Standalone Actions →](Standalone-Actions.md)


## Day labels and historical find totals

The header gives the activity-specific day; the first body line gives the overall Expedition Day. For a ruin named **Temple in a Ravine**, these may differ:

| Card | First body line | Other information |
|---|---|---|
| END OF SITE SEARCH DAY — 1 | Temple in a Ravine · Expedition Day 3 | 3 successful Vigilant tests · 3 finds recovered · 4 finds left |
| START OF SITE SEARCH DAY — 2 | Temple in a Ravine · Expedition Day 4 | Bright Davokar · Forest · 7 PCs searching |
| END OF TRAVEL DAY — 2 | Expedition Day 2 | Orientation; Misfortune immediately after a failure; daily events |
| END OF DOWNTIME DAY — 1 | Expedition Day 5 | Consecutive downtime and daily effects |

At the end of Site Search Day 1, the GM-only category totals might read **2 Curiosities**, **1 Debris**, each on its own line. Nonzero categories only (including Mystical Treasures and Artifacts). Totals record what was originally found and do not change when items are revealed, identified, claimed or distributed. The live Reveal All Items control reflects remaining unrevealed discoveries separately. Stationary failure is shown before corruption, health and condition notices; significant daily losses or recoveries are summarized at the bottom. Search test details and actual finds share Search Day Results. The primary button names always show the upcoming local search, cumulative travel or cumulative downtime day.

Sound Settings: only a committed day plays its Travel Day Advanced, Search Day Advanced or Downtime Day Advanced cue. Actual daily condition progression plays Condition Progressed once per affected recipient, with hidden effects GM-only; a duration countdown is silent and actual removal/recovery uses its own cue. See [GM Tools](GM-Tools.md#sound-settings).

### Consolidated chat workflow

For a mixed result, expand Combined Expedition Encounter, then the individual ruin, terrain or enemy section. Check the event flags and original dice before continuing. The encounter/Enemies flags share one scene. [Illustrated walkthrough](Consolidated-Chat-Cards.md).
