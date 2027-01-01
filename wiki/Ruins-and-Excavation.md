# Exploration — Manage and Search Ruins

[Home](Home.md) / Ruins and Excavation


[Exploration overview](Exploration)

## What this section does

Track a site discovered in Adventure or drawn directly, decide who searches and which tests to use, and recover a limited number of actual finds. You may revisit previously saved sites. Each completed search day counts as one expedition day, with the site’s own day count tracked separately.


![Track and Search a Ruin — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Excavation_Ruin.png)



[Home](Home) · [Getting Started](Getting-Started) · [Probability Reference](Probability-Orientation-and-Daily-Events)

## Capacity and Stationary Checks

- Site maximum = the original rolled capacity or later GM override.
- Remaining = maximum minus recovered finds. Each recovered result, including debris, consumes one slot.
- A successful Vigilant test can yield no find because of the sparse check or because the site is exhausted. The summary separates those successful tests from physically recovered finds. Roll PC Tests still resolves participating tests when capacity runs out mid-day; Enter Successes uses the entered count and stops generating finds once the cap is reached.
- Automatic stationary checks start on Day 2 only when the preference is enabled. A manual stationary test is independent and does not advance the search day. A failure can generate an encounter but does not itself use a find slot.
- A site with zero remaining is retained. **Explore** still opens it so the GM can increase maximum finds; **Resolve Travel Day** is disabled until finds are available.

## Logic Flow

See [Diseases and Infestations](Diseases-and-Infestations) for conditional misfortune/encounter chat cards, exposure, treatment and condition tracking in Exploration.

```mermaid
flowchart TD
 A["Generate or discover ruin"] --> B["Roll maximum finds once; remaining = maximum"]
 B --> C{"Resolve Site Search Day?"}
 C -->|No| T["Keep tracked; GM may adjust or clear"]
 C -->|Yes| D{"Remaining > 0?"}
 D -->|No| T
 D -->|Yes| E["Start of Site Search Day; next day number"]
 E --> F{"Day 2+ and auto stationary enabled?"}
 F -->|Yes| G["Discreet test using selected participating PC or GM target"]
 G -->|Fail| H["Guaranteed encounter; suggest a scenario"]
 G -->|Pass| I["Resolve Vigilant searches"]
 H --> I
 F -->|No| I
 I --> J{"Successful test?"}
 J -->|No| K["Record failed PC test"]
 J -->|Yes| L{"Remaining > 0?"}
 L -->|No| M["No find: cap exhausted"]
 L -->|Yes| N{"Sparse with Treasure?"}
 N -->|Yes| O{"1d2 = 1?"}
 O -->|No| P["Successful test, no find"]
 O -->|Yes| Q["Roll regional find type, then item or debris appraisal"]
 N -->|No| Q
 Q --> R["Post find card, decrement remaining by 1"]
 R --> S{"More PC tests, or entered successes with capacity?"}
 K --> S
 M --> S
 P --> S
 S -->|Yes| I
 S -->|No| V["Advance active conditions once if enabled"]
 V --> U["End of Site Search Day: tests passed, finds recovered, remaining"]
 U --> C
```

## Track and Search a Ruin

1. Use Generate Ruin (or discover one during a travel day); its maximum find formula is rolled once. The compact gold status shows the site, day and remaining finds. The status turns red with Finds Exhausted when remaining finds reach zero. The ruin stays tracked, allowing the GM to increase Maximum Site Finds and resume searching. Explore remains available even when Finds Exhausted. Use the trash icon (Clear Ruin) to stop tracking at any time; a compact neutral-gray RUIN CLEARED card identifies the site in chat.
2. In Ruin Details, adjust the maximum when needed; recovered finds are retained and the cap cannot be set below the number recovered. A matching MAXIMUM FINDS UPDATED card shows the maximum, recovered and remaining finds.
3. Choose Roll PC Tests to roll Vigilant or enter each PC’s manual pass/fail; Not Searching excludes them. Choose Enter Successes when players have already rolled: enter only successful Vigilant tests. Switch to Roll PC Tests to set participants, then return to Enter Successes. The manual count cannot exceed the eligible participants.
4. Enable Sparse with Treasure only for a sparse site. Each successful search then has the additional 50% find check; no find consumes no slot.
5. Choose the stationary Discreet tester: Automatic (highest participating PC), a named participating PC, or a GM target override. The selected name and score appear in the section. Day 2 and later automatically run the test, regardless of search resolution mode, when Automatically Roll from Day 2 is checked in the Stationary Discreet Test section (default). Uncheck it to skip automatic tests. This per-GM preference is saved; manual stationary tests remain available independently. A failure guarantees a regional encounter. If a scene occurs, a 1d4 suggests one of its four scenarios, without restricting the GM’s choice. The manual button runs an additional stationary test without advancing the day; its success or failure banner identifies it as manual. With automatic tests enabled, a manual test does not replace the next day’s automatic test.
6. Click Resolve Site Search Day. A Start of Site Search Day card shows the ruin, starting finds remaining, participating PC count (or the entered successful Vigilant test count), and whether the Day 2+ automatic stationary test is required or skipped. It appears before the rolls. The day number advances by one (for example, a site showing Day 2 is about to start Search Day 3). Each recovered find immediately rolls its type and item, decrementing the site cap by one (even debris). Results are tied to the site’s original region and habitat. If automatic condition resolution is enabled, each active or recovering condition advances once before the closing card, independently of the completed travel-day counter. The day summary separately reports Successful Vigilant Tests, Finds Recovered, and remaining finds; a stationary failure is reported only when applicable.

A depleted site remains active until cleared or switched. All discovered sites and their progress remain available in Exploration. No automatic clearing occurs. Use the worked examples on pages 05a and 05b for GM chat output.

Use Exploration → Discovered Ruins to reopen a previously saved site. Clear Ruin only clears the active selection; it preserves its maximum, remaining finds, region, habitat and search day. Undo Last Clear or Switch is available only until the current active site changes.


**Removing saved ruins:** Clear Ruin in Travel or Excavation archives the active site. To permanently remove a saved site, use its Remove Ruin icon in Exploration → Discovered Ruins, or Clear All Ruins to remove every site. Both require confirmation; excavation progress for removed sites is lost, but chat, awarded Items and Expedition History are preserved.

## Discovered Ruins

![Discovered ruins](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Expedition_Ruins.png)

## Step-by-step controls and matching chat

### 1. Ruin Details — capacity and active site

![Ruin Details: maximum and remaining capacity.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Excavation_Ruin.png)

*Ruin Details: maximum and remaining capacity.*

Enter a signed change in **Adjust Finds**, then click **Apply**. The compact field starts at 0 and resets to 0 after a successful adjustment. Applying 0 does nothing and produces no chat or history entry. For example, with four recovered out of four, enter +2 to make two finds available again. Clearing the active selection keeps the saved site; permanently removing a saved site is different.

![Earlier example of Maximum Finds Updated and Ruin Cleared confirmation cards.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_11_Ruin_Management.png)

*Earlier example of Maximum Finds Updated and Ruin Cleared confirmation cards.*


### 2. Search Party — Vigilant tests

![Search Party: select the search method, participating PCs and sparse-site option.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Excavation_Party.png)

*Search Party: select the search method, participating PCs and sparse-site option.*

Click **Roll PC Tests**; choose automatic/manual outcomes for each named PC or Not Searching. Alternatively, choose **Enter Successes** after players roll. Switch to **Roll PC Tests** to change participation, then return to **Enter Successes**; settings are retained and entered successes cannot exceed participants. A successful test does not automatically guarantee a find on a sparse site.

![Earlier search example: success cards with actual rewards and grouped failures.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_02_Search_Day_One.png)

*Earlier search example: success cards with actual rewards and grouped failures.*


### 3. Stationary Discreet Test — danger of remaining in place

![Stationary Discreet Test: choose the tester or manual target.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Excavation_Stationary.png)

*Stationary Discreet Test: choose the tester or manual target.*

Select Automatic or choose a PC/GM target. Enable automatic checks for search day 2 onward; use **Manual Stationary Discreet Test** for an additional check without advancing the site/global day. Failure triggers a guaranteed conditional encounter selection; the result need not be hostile.

![Earlier example: failed stationary test and resulting encounter.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_04_Stationary_Encounter.png)

*Earlier example: failed stationary test and resulting encounter.*

![Earlier example: manual stationary test succeeds, no full day advances.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_10_Manual_Stationary_Test.png)

*Earlier example: manual stationary test succeeds, no full day advances.*


### 4. Resolve Site Search Day — complete the action

Press **Resolve Travel Day** only when ready to search. Read the opening and closing cards. Distinguish passed tests, recovered finds and remaining cap; apply the encounter narration as desired. With manual completion, resolve the pending day once you finish playing out the scene.

![Earlier search-day chat example (current bookend labels are shown in the updated time guide): start, find and end summary.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/identity/day-boundaries.png)

*Earlier search-day chat example (current bookend labels are shown in the updated time guide): start, find and end summary.*


### 5. Discovered Ruins — return to an earlier site

Choose Activate beside a saved site. Undo Last Clear or Switch restores the preceding active site as available. Saved-site removal/clear-all explicitly discards site progress; it does not undo awarded Items. If the operation generates a confirmation card, it identifies the site. Compare the ruin-management example above. For a clear worked sequence, see [Day 2 and Awarding Finds](Worked-Example-Search-Day-Two).

**Screen order:** Discovered Ruins → Ruin Details → Search Party → Stationary Discreet Test (including the automatic check option) → Resolve Site Search Day. The active ruin is first in the saved list. Search controls are disabled without an active site. The closing card identifies the expedition day played, the site-local Site Search Day, and either Next Expedition Day or Awaiting Day Completion. See [time terminology](Understanding-Time-and-Day-Counters).

## Adjust additional finds without losing recovered items

Open **Discovered Ruins** in Exploration. Enter a positive or negative number in **Adjust Finds**, read the live preview, then click **Apply**. This increases maximum and remaining finds by the same quantity, preserving the recovered count. A negative adjustment reduces the maximum and remaining finds together, but cannot lower the maximum below the number recovered.

![Preview the new remaining and maximum finds before applying](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.30/assets/guide/V47_Add_Finds.png)

Click a ruin's title to read its journal; use Activate to switch active sites. The summary lists completed search days, recovered finds and remaining finds.

The search-party method selections can be configured before a ruin is selected. Choose who searches and how; the actual search resolution still requires an active site. Travel Day, Search Day and Expedition Day are separate counters. Administrative start and end cards use day markers rather than repeated scene artwork.

## Worked example — a successful search in a sparse ruin

1. Start in **Exploration** and activate the ruin. In **Search Party**, use Roll PC Tests or Enter Successes. In Roll PC Tests, the full Vigilant and Discreet attribute names appear above their scores.
2. Enable **Sparse with Treasure**. Hover over it for the rule: after each successful search, there is only a 50% chance of recovering a find.
3. In the **Stationary Discreet Test** section, select the tester. The header shows their Discreet score and success chance. Enable **Automatically Roll from Day 2** if you want the console to check for encounters during subsequent search days. Close the section if you do not need to change the settings.
4. Resolve Site Search Day. Hugly rolls 6 against Vigilant 10: the primary test succeeds. The console rolls 1d2 for sparse treasure. A 1 passes; the green secondary result appears directly beneath the Vigilant result and the find is generated. A 2 fails; the amber secondary line explains that the search yields no find. No find slot is consumed on failure.
5. The end-of-search card counts actual recovered finds, not merely successful Vigilant tests. Hover over the secondary result for the actual die and 50% chance.

### Adjust the finds remaining without changing recovered items

A ruin has 20 recovered finds out of 41, leaving 21. Enter **+1** under Adjust Finds. The preview reads **New: 22/42 left**. Apply to make one additional find available. To correct an overestimate, enter **−2**, review the preview and confirm the reduction. The maximum cannot fall below recovered finds; items already recovered remain in inventories and history.


![Adjust Finds changes maximum and remaining finds together.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Ruins.png)

*Adjust Finds changes maximum and remaining finds together.*


![Choose participating PCs and search method; enable Sparse with Treasure where applicable.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Search_Party.png)

*Choose participating PCs and search method; enable Sparse with Treasure where applicable.*


![Select the stationary tester and enable automatic tests in this section.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Stationary.png)

*Select the stationary tester and enable automatic tests in this section.*


**Last search.** The active green ruin row shows search days, recovered/maximum, remaining inventory and the count from the most recent completed search on the second line. “Last search: 0 Finds” means a search completed without recovering anything; a dash indicates no recorded search yet. Adjust Finds changes the maximum/remaining stock, not the last search count. Example: 10/10 recovered, no finds left, Last search: 3 Finds. Add 1 to the cap; it becomes 10/11 recovered, 1 find left, Last search: 3 Finds.

---

[← Previous: Exploration](Exploration.md) · [Next: Worked Example Ruin Discovery →](Worked-Example-Ruin-Discovery.md)


## Day labels and historical find totals

The header gives the activity-specific day; the first body line gives the overall Expedition Day. For a ruin named **Temple in a Ravine**, these may differ:

| Card | First body line | Other information |
|---|---|---|
| END OF SITE SEARCH DAY — 1 | Temple in a Ravine · Expedition Day 3 | 3 successful Vigilant tests · 3 finds recovered · 4 finds left |
| START OF SITE SEARCH DAY — 2 | Temple in a Ravine · Expedition Day 4 | Bright Davokar · Forest · 7 PCs searching |
| END OF TRAVEL DAY — 2 | Expedition Day 2 | Orientation; Misfortune immediately after a failure; daily events |
| END OF DOWNTIME DAY — 1 | Expedition Day 5 | Consecutive downtime and daily effects |

At the end of Site Search Day 1, the GM-only category totals might read **2 Curiosities**, **1 Debris**, each on its own line. Nonzero categories only (including Mystical Treasures and Artifacts). Totals record what was originally found and do not change when items are revealed, identified, claimed or distributed. The live Reveal All Items control reflects remaining unrevealed discoveries separately. Stationary failure is shown before corruption, health and condition notices; significant daily losses or recoveries are summarized at the bottom. Detailed test cards remain separate. The primary button names always show the upcoming local search, cumulative travel or cumulative downtime day.

### Consolidated chat workflow

A ruin found during a multi-event travel action is part of Combined Expedition Encounter. Expand the Ruins section and open the original journal to begin excavation. [Illustrated walkthrough](Consolidated-Chat-Cards.md).
