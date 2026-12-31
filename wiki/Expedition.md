# GM Tools — Expedition Time Management and History

[Home](Home.md) / Expedition


[GM Tools overview](GM-Tools)

## What these sections do
Use Expedition Day to review and correct time counts without conflating travel, exploration and downtime; use Expedition History for the single audit trail of events and effect changes. This is where the GM returns to chat or journal cards instead of maintaining duplicate recent-results sections.
## 1. View or reset day counts
![Expedition counters and reset controls](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Expedition_Time.png)

1. Open **GM Tools → Expedition Time Management**. Travel days, search days, cumulative downtime and consecutive downtime have separate counts.
2. Complete travel in Adventure, search in Exploration and downtime using the header action. The consecutive downtime counter resets when travel or exploration completes. Cumulative downtime remains until explicitly changed/reset.
3. Edit display counts without resolving conditions or rewinding internal elapsed time. Example: 3 travel + 2 exploration + 4 downtime = 9 completed days; the next day is 10. Set counts to zero for a new expedition; use selective Reset Expedition for broader clearing.

If manual completion is enabled, complete the pending day using the header action before starting another. Do not resolve conditions twice for the same day.

## 2. Find and review history
![History with source, actor and event filters](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_History.png)

1. Open **History → Expedition History**. Filter by text, event type, source or PC, and page through results. Include archives to search older entries.
2. Inspect source labels: manual draws, travel, exploration, daily resolution, one-time/on-assignment effects, and manual adjustments. Known PC associations include the portrait and character name; unassigned group results are not attributed to a random PC.
3. Click a result thumbnail to open its Journal wherever available, a PC portrait to open the Actor, and **Chat** to revisit the original message (if still retained).
4. History includes condition and corruption changes, fixed/dice amounts, tests, stigma actions and tracking changes. Each recurring application has its own day record. A configuration change is separate from an actual change. Older records may lack source or Actor details.
5. Export the record as JSON before clearing. The normal active limit is 100; batches of 50 roll into GM-only archive journal pages. History is independent of operation recovery.

Disabling history asks for confirmation, then clears active and archived records; re-enabling starts fresh. Clearing history does not reverse effects or delete generated content. Clear archives separately when appropriate.


## Worked example: travel to town and recover

The party has three travel days, two search days and four downtime days: nine completed days; expedition day 10 is next. If you have been in the current town for two days, set consecutive downtime to 2, not 4. In this example, **Adjust Day Counts** corrects the displayed counts without executing effects. **Advance to Downtime Day** in the header counts as a downtime day and executes eligible effects.

![When time actually advances, eligible conditions can produce these cards. Adjusting counters alone does not rerun conditions.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Downtime_Chat.png)

*When time actually advances, eligible conditions can produce these cards. Adjusting counters alone does not rerun conditions.*

Reset All Day Counts preserves elapsed time used by conditions and stigma durations. Never reset merely to start searching another ruin.

## Worked example: find Boru's one-time corruption

1. Open Expedition History and leave Enable Expedition History checked.
2. Filter Character = Boru, Event Type = corruption; narrow Source to One-Time (or Daily Resolution to see a recurring application).
3. Read the entry's day, source and before/after changes. Click **Chat** to open the original result if it still exists. Click the PC portrait to open the sheet.
4. Remove filters when looking for group travel/search results, because not every result is associated with a PC.

![Current v43 history filtered to Boru corruption changes.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/History_Filtered.png)

*Current v43 history filtered to Boru corruption changes.*

![The matching ordinary corruption chat card that produced the one-time result.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Corruption_Ordinary_Chat.png)

*The matching ordinary corruption chat card that produced the one-time result.*


History filtering, exporting and clearing are administrative operations, not new dice rolls; they don't generate new adventure cards. Existing chat is not erased by clearing history. Use archive inclusion to search past records. With history disabled, the log is erased after confirmation; effects still continue according to their configured rules.



## Optional Encounter Console

See [Encounter Console Integration](Encounter-Console-Integration) for how saved expedition day, region, habitat and party propagate to the extended encounter manager. Day-counter corrections do not rewind elapsed time. Neither window has to remain open.


## History tab

Open **History** to find previous travel, search, downtime and condition records. Filter by event, character or source; include archived records when needed. Export the expedition record before clearing active history or archives. Older entries automatically archive into private GM journals.


See [Unified Console Interface and Time](Unified-Interface-and-Time.md) for synchronized controls, current counters and interface conventions; [Session Notes](Session-Notes.md) for timestamped GM notes.
