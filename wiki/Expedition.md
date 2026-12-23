# GM Tools — Expedition Day and History
## 1. View or reset day counts
![Expedition counters and reset controls](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/V39_Expedition_Day.png)

1. Open **GM Tools → Expedition Day**. Travel days, exploration days, cumulative downtime and consecutive downtime have separate counts.
2. Complete travel in Adventure, search in Exploration and downtime in Conditions. The consecutive downtime counter resets when travel or exploration completes. Cumulative downtime remains until explicitly changed/reset.
3. Edit display counts without resolving conditions or rewinding internal elapsed time. Example: 3 travel + 2 exploration + 4 downtime = 9 completed days; the next day is 10. Set counts to zero for a new expedition; use selective Reset Expedition for broader clearing.

If manual completion is enabled, complete the pending day in its original tab before starting another. Do not resolve conditions twice for the same day.

## 2. Find and review history
![History with source, actor and event filters](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/V39_Expedition_History.png)

1. Open **GM Tools → Expedition History**. Filter by text, event type, source or PC, and page through results. Include archives to search older entries.
2. Inspect source labels: manual draws, travel, exploration, daily resolution, one-time/on-assignment effects, and manual adjustments. Known PC associations include the portrait and character name; unassigned group results are not attributed to a random PC.
3. Click a result thumbnail to open its Journal wherever available, a PC portrait to open the Actor, and **Chat** to revisit the original message (if still retained).
4. History includes condition and corruption changes, fixed/dice amounts, tests, stigma actions and tracking changes. Each recurring application has its own day record. A configuration change is separate from an actual change. Older records may lack source or Actor details.
5. Export the record as JSON before clearing. The normal active limit is 100; batches of 50 roll into GM-only archive journal pages. History is independent of operation recovery.

Disabling history asks for confirmation, then clears active and archived records; re-enabling starts fresh. Clearing history does not reverse effects or delete generated content. Clear archives separately when appropriate.
