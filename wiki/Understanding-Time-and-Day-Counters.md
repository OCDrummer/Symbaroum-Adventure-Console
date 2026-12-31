# Understanding Time and Day Counters

[Home](Home.md) / Understanding Time and Day Counters


[Home](Home) · [Adventure](Adventure) · [Exploration](Exploration) · [Conditions](Conditions) · [GM Tools](GM-Tools)

## What the clocks mean

The console separates the current expedition day from counters that describe what the party has actually done. The top header is the **current** day, not the number of days already completed. A new expedition begins on Expedition Day 1 with every completed counter at zero.

| Term | Meaning | When it changes |
|---|---|---|
| Expedition Day | Current shared day | Increases once after a completed travel, exploration or downtime day |
| Completed Expedition Days | Total completed travel + search + cumulative downtime | Increases once when a day completes |
| Travel Days | Cumulative completed travel days | Resolve Travel Day or Daily Events Only, at completion |
| Search Days | Cumulative completed ruin search days, across all ruins | Resolve Site Search Day, at completion |
| Site Search Day | Search sequence for the active ruin only | Starts at 1 for each ruin; resumes when revisiting that ruin |
| Cumulative Downtime Days | Total completed downtime days throughout the expedition | Advance to Downtime Day |
| Consecutive Downtime Days | Uninterrupted current downtime streak | Increases on downtime; resets to zero on completed travel or exploration |
| Condition Day | Number of actual resolutions of that particular condition | Daily resolution or explicit Apply Now; not the expedition day |
| Elapsed expedition days | Internal monotonic clock used for duration and recovery | Increases only on actual day completion; adjusting/resetting display counts does not rewind it |

The compact header shows cumulative travel, search and downtime counts. Their sum is the completed expedition days; the current day is one greater. Open **GM Tools → Expedition Time Management** to see the full labels and both downtime counters.

![Expedition Time Management shows the separate counters.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Expedition_Time.png)

## A continuous ten-day expedition

Imagine the party travelling from Thistle Hold, searching the Broken Watchtower (Ruin A), resting in town, then exploring the Lantern Canal (Ruin B) and returning to the watchtower. All numerical counters below are shown **after** the day's completion.

| Day played | GM action | Travel | Exploration | Cumulative downtime | Consecutive downtime | Ruin search day | Next Expedition Day |
|---|---|---:|---:|---:|---:|---|---:|
| 1 | Adventure — travel | 1 | 0 | 0 | 0 | — | 2 |
| 2 | Adventure — travel, discover A | 2 | 0 | 0 | 0 | — | 3 |
| 3 | Exploration — search A | 2 | 1 | 0 | 0 | A: 1 | 4 |
| 4 | Exploration — search A again | 2 | 2 | 0 | 0 | A: 2 | 5 |
| 5 | Header — town rest | 2 | 2 | 1 | 1 | — | 6 |
| 6 | Header — town rest | 2 | 2 | 2 | 2 | — | 7 |
| 7 | Adventure — travel, discover B | 3 | 2 | 2 | 0 | — | 8 |
| 8 | Exploration — search B | 3 | 3 | 2 | 0 | B: 1 | 9 |
| 9 | Exploration — activate A and search | 3 | 4 | 2 | 0 | A: 3 | 10 |
| 10 | Header — downtime | 3 | 4 | 3 | 1 | — | 11 |

### How the GM plays day 4

1. In Exploration, activate the Broken Watchtower in **Discovered Ruins**. It retains one completed Site Search Day and its remaining finds.
2. Choose search participants and station tester. Click **Resolve Site Search Day**.
3. An opening card identifies Expedition Day 4 and Site Search Day 2. The closing card reports successes, finds recovered, remaining capacity and Next Expedition Day 5.
4. After completion the top header says Expedition Day 5. The Day 4 chat is correct: it records the day you just played.

![Example search bookends identify both the shared expedition day and site-local search day.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/identity/day-boundaries.png)

### How conditions fit into this story

After day 4 resolves, assign Arastor a tracked condition with **Track — Starting Next Day** before day 5 begins. If automatic condition resolution is enabled and the condition remains active, it resolves on expedition days 5, 6, 7 and 8 (Condition Days 1, 2, 3 and 4 respectively). A condition can advance during travel, exploration or downtime. **Apply Now** can resolve a selected condition independently without advancing expedition time.

A temporary stigma with one elapsed day of duration expires at the next completed expedition day, regardless of whether that was travel, exploration or downtime. Scene-end temporary corruption clearing is not a day advancement.

![Downtime chat shows the condition result and downtime day summary.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Downtime_Chat.png)

## Manual completion and actions that do not advance time

If **Complete Generated Travel and Search Days Manually** is on, generating the day's events records results but leaves that expedition day pending. Read the awaiting-completion message; use the shared **Complete Day & Resolve Conditions** action once after playing out the results. Only then do completed-day counts and elapsed-duration clocks move. Do not start another travel/search/downtime operation while pending.

Orientation Only, standalone encounter/treasure/table draws (except explicitly generating a tracked ruin), switching ruins, manual stationary checks, Apply Now, scene-end clearing, and editing health do not complete a day. Generating a tracked ruin changes the site selection but does not by itself advance time either.

## Correct a counting mistake

In **GM Tools → Expedition Time Management**, edit the four counters and click **Adjust Day Counts**. For example, correct 2 travel days to 3 after discovering you overlooked a day in your notes. This changes display totals, not prior chat/history, conditions or elapsed durations. **Reset All Day Counts** resets display counters and preserves existing records and elapsed duration clocks. It is not a substitute for resolving a day or for switching sites.

See [Expedition Time Management and History](Expedition), [Travel Day](Travel-Day), [Ruins and Excavation](Ruins-and-Excavation) and [Conditions](Conditions).


## Optional Encounter Console

See [Encounter Console Integration](Encounter-Console-Integration) for how saved expedition day, region, habitat and party propagate to the extended encounter manager. Day-counter corrections do not rewind elapsed time. Neither window has to remain open.


### Day boundaries

Travel, search and downtime start and end cards use contrasting colors and distinct icons, without unrelated artwork. The expedition day and relevant activity count remain visible.

![Start and end of travel, search and downtime](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.32/assets/guide/identity/day-boundaries.png)


## Which button should I use?

- Travel to another place: **Adventure → Resolve Travel Day**.
- Search a ruin: **Exploration → Resolve Site Search Day**.
- Spend a day resting, negotiating, waiting or working without travel/search: **Advance to Downtime Day** in the header.

All three complete exactly one expedition day and resolve enabled daily condition effects. A downtime day is not an automatic extra day or healing action. If manual completion is enabled, complete the pending travel or search day once in the header; do not advance downtime as well.

![Shared day counter and Advance to Downtime Day action](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Time_Header.png)

---

[← Previous: Treasure Generation and Items](Treasure-Generation-and-Items.md) · [Next: Encounter Console Integration →](Encounter-Console-Integration.md)

## Worked example — progression of expedition and ruin time

A **Site Search Day** describes excavation at one specific ruin. A completed search day advances **one cumulative search day** in the overall expedition totals; search days count across ruins. Travel and downtime advance the shared expedition day, but not the exploration or ruin-search counters. Changing the active ruin does not reset the previous site's progress. The following illustrative itinerary shows why:

| Expedition day played | Action | Travel total | Exploration total | Downtime total | Site A searches | Site B searches | Next day |
|---:|---|---:|---:|---:|---:|---:|---:|
| 1 | Travel; discover Site A (17 finds) | 1 | 0 | 0 | 0 | 0 | 2 |
| 2 | Search A; 3 finds, 14 left | 1 | 1 | 0 | 1 | 0 | 3 |
| 3 | Search A; 2 finds, 12 left; rare item included | 1 | 2 | 0 | 2 | 0 | 4 |
| 4 | Downtime | 1 | 2 | 1 | 2 | 0 | 5 |
| 5 | Travel; discover B | 2 | 2 | 1 | 2 | 0 | 6 |
| 6 | Search B; no finds | 2 | 3 | 1 | 2 | 1 | 7 |
| 7 | Return/select A; travel | 3 | 3 | 1 | 2 | 1 | 8 |
| 8 | Search A; 1 ordinary find, 11 left | 3 | 4 | 1 | 3 | 1 | 9 |

Discovering a ruin doesn't spend its first search day. Day 2 triggers the ordinary discovery sound once; day 3 triggers the rare sound instead; day 6 is silent; day 8 triggers the ordinary sound once. At day start, dying characters are listed separately, with a GM reminder cue. Daily effects resolve once when the day completes. Manually adding/subtracting finds or editing the displayed counters is a correction, not an additional search day.


## Day labels and historical find totals

The header gives the activity-specific day; the first body line gives the overall Expedition Day. For a ruin named **Temple in a Ravine**, these may differ:

| Card | First body line | Other information |
|---|---|---|
| END OF SITE SEARCH DAY — 1 | Temple in a Ravine · Expedition Day 3 | 3 successful Vigilant tests · 3 finds recovered · 4 finds left |
| START OF SITE SEARCH DAY — 2 | Temple in a Ravine · Expedition Day 4 | Bright Davokar · Forest · 7 PCs searching |
| END OF TRAVEL DAY — 2 | Expedition Day 2 | Orientation; Misfortune immediately after a failure; daily events |
| END OF DOWNTIME DAY — 1 | Expedition Day 5 | Consecutive downtime and daily effects |

At the end of Site Search Day 1, the GM-only category totals might read **2 Curiosities**, **1 Debris**, each on its own line. Nonzero categories only (including Mystical Treasures and Artifacts). Totals record what was originally found and do not change when items are revealed, identified, claimed or distributed. The live Reveal All Items control reflects remaining unrevealed discoveries separately. Stationary failure is shown before corruption, health and condition notices; significant daily losses or recoveries are summarized at the bottom. Detailed test cards remain separate. The primary button names always show the upcoming local search, cumulative travel or cumulative downtime day.


See [Pending Actions](Pending-Actions.md) for outstanding requests, contextual controls, private reminders and day-advance protection.

Sound Settings: only a committed day plays its Travel Day Advanced, Search Day Advanced or Downtime Day Advanced cue. Actual daily condition progression plays Condition Progressed once per affected recipient, with hidden effects GM-only; a duration countdown is silent and actual removal/recovery uses its own cue. See [GM Tools](GM-Tools.md#sound-settings).
