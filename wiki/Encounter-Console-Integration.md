# Encounter Console Integration

[Home](Home.md) / Encounter Console Integration


[Home](Home) · [GM Tools](GM-Tools) · [Understanding Time and Day Counters](Understanding-Time-and-Day-Counters)

The two modules have different jobs: **Adventure Console** manages travel, exploration, downtime, the party and its conditions. **Encounter Console** runs longer stories with narrative phases, objectives, events, actors, rewards and encounter history. Either module works independently. Encounter Console 1.1.1 or later can read the Adventure Console saved expedition context.

## 1. Enable Both Modules

1. Install [Symbaroum Encounter Console](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/latest), then enable both modules in Foundry's **Manage Modules**.
2. In Adventure Console, open **GM Tools → Options → Encounter Console Integration**. The status is Available when the companion is enabled and ready. Click **Open Encounter Console** (or use its own launcher).
3. In Encounter Console, open **GM Tools → Adventure Console Integration**. Check **Enable Integration**. This is the only connection switch; Adventure Console has no second switch to configure.
4. Confirm that the compact connected line shows the intended expedition day, region, habitat and party count. Use the primary GM account to manage both consoles.

![Available companion and launcher under Adventure Console Options](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.28/assets/guide/V45_Encounter_Integration.png)

*Adventure Console opens the companion without altering its encounter state. Available means the companion can be opened, not that integration is enabled.*

See the [Encounter Console integration guide](https://github.com/OCDrummer/Symbaroum-Encounter-Console/wiki/Integration) for the connection control and connected-mode example.

## 2. What Is Synchronized?

| Data | Change it in Adventure Console | Effect in connected Encounter Console |
|---|---|---|
| Expedition day | Complete a travel, exploration or downtime day | The shared displayed day changes; eligible elapsed-day encounter timers advance once. |
| Region and habitat | Adventure → Region and Habitat | The encounter context updates. Use Current Context in Library to apply it to filtering. |
| Party membership | GM Tools → Party Roster | Added/removed Actors update the companion's party list. Existing encounter documents are not deleted. |
| Local story minutes, phase, combat and objectives | Not synchronized | Remain managed separately by Encounter Console. |

A day starts with the next expedition-day number. For example, after eight completed days, **Expedition Day 9** is displayed. Correcting or resetting displayed day counts does not rewind elapsed time or undo encounters. Initial connection establishes the current elapsed-day baseline and does not replay old expedition days.

## 3. Worked Example — Change the Party and Habitat

1. On Expedition Day 9, use Party Roster to add the PCs and set **Bright Davokar / Forest** in Adventure.
2. Open Encounter Console, enable integration and note the party count.
3. In Adventure Console, remove a character from the saved roster and select **Wild Davokar / Water**.
4. Encounter Console's saved context refreshes. The removed Actor still exists in Foundry. Click **Use Current Context** in its Library if you want to apply current filters.
5. Choose a suitable extended encounter and start it. Existing active encounter context reflects the location where it started; changing expedition location does not rewrite its narrative or rewards.

## 4. Worked Example — Advance a Day While the Encounter is Suspended

Suspend an extended encounter on Day 9 and close its window. In Adventure Console, complete **Advance to Downtime Day**. Adventure Console records one completed day and resolves its configured daily effects. When you reopen Encounter Console, its current expedition day is 10; eligible suspended-day events and deadlines have caught up. Resume the encounter without losing objectives, notes or the current phase.

A completed travel or exploration day has the same elapsed-day effect. If manual day completion is enabled in Adventure Console, the day does not count until you complete it. Rolling a standalone table, generating a find, using End of Scene, switching phases, or advancing local encounter minutes does not advance the expedition day.

## 5. Standalone and Disconnected Use

![Adventure Console remains usable without the companion installed](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.28/assets/guide/V45_Encounter_Standalone.png)

*The launcher is disabled when the companion is not installed. Travel, searches, treasure and conditions remain available.*

| Situation | Result |
|---|---|
| Encounter Console not installed or disabled | Adventure Console works normally; the launcher shows Not Installed or Disabled. |
| Adventure Console window closed | The persisted context stays available; no need to reopen both windows. |
| Encounter Console window closed | The active module can receive saved updates; eligible elapsed-day changes are reconciled when needed. |
| Adventure Console disabled | Encounter Console retains its last known context and may operate on its own. |
| Integration unchecked in Encounter Console | It manages independent party, location and day fields; Adventure Console is unchanged. |

Integration does not copy Actors, duplicate loot, run encounters automatically or transfer condition tracking. It reads primary-GM saved state, rather than polling either window. The Adventure Console remains responsible for its party-health and daily condition rules. When connected, use Adventure Console to advance days; do not separately advance the same elapsed day in the companion.

---

[← Previous: Understanding Time and Day Counters](Understanding-Time-and-Day-Counters.md) · [Next: Chat Examples →](Chat-Examples.md)

Standalone Encounter membership and name exclusions are restored after unlinking. Use [Party, discoveries and item ownership](Party-Discovery-and-Ownership.md) for the current roster example.

## Header and connection example

The link icon on the right of the expedition header shows Integrated or Standalone (hover for the explanation); click it to reach Integration controls. Both headers show Advance to Downtime Day N. While linked, either button invokes the Adventure Console procedure; the Encounter Console does not maintain a second clock. Both controls are unavailable during resolution. Connection status and party roster status are separate. Roster comparison uses membership and statuses rather than row ordering. A missing/inactive companion has no integration controls. If the companion is available, **Open Encounter Console** is an independent launcher even when integration is unchecked.


See [Pending Actions](Pending-Actions.md) for outstanding requests, contextual controls, private reminders and day-advance protection.


See [Unified Console Interface and Time](Unified-Interface-and-Time.md) for synchronized controls, current counters and interface conventions; [Session Notes](Session-Notes.md) for timestamped GM notes.
