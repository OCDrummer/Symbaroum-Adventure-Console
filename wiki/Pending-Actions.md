# Pending Actions

[Home](Home.md) / Pending Actions

The GM-only **Pending Actions** section is above the tabs, below Region and Habitat / Expedition Context. Expand it to see **Awaiting GM** and **Awaiting Players**. Each group and category remembers its collapsed state on this client. The amber header indicates outstanding actions; a neutral header shows 0 Pending when nothing needs attention.

![Example of the expanded Pending Actions section, rendered from the console interface](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Pending_Actions.png)

| Awaiting GM — 3 | Controls |
|---|---|
| Brackish — Claim Minor Hymnal to Prios | Approve / Deny |
| Arastor — Claim Silver Brooch | Approve / Deny |
| Party — Air Supply Running Low | Review |

| Awaiting Players — 2 | Controls |
|---|---|
| Idogai — Death Test | GM Roll / Cancel Test / Open / Remind |
| Fenja — Identification: Weathered Decorative Object | GM Roll / Cancel Test / Open / Remind |

Each individual row uses **Subject — Pending Action**; hover for longer context and button actions. The standard ? button opens the relevant manual. Empty categories/groups disappear; the count reflects actual outstanding records, not the number of chat messages. When the modules are integrated, both show the combined count; standalone shows its own records. Only the active GM resolves actions; other GM views update from saved records.

## Claims and identification

1. A player claims a shared item. In GM Approval mode the existing private recovery record becomes an Item Claim row. Approve or Deny performs the normal claim workflow, even if its chat card was deleted. The current visible identity is used, never an unrevealed true name.
2. A player uses the attempt-identification action on an owned item. The existing immediate roll continues to work: a successful test or Ask GM produces a decision in Awaiting GM. Review opens the usual identification approval dialog; approving may reveal the true identity, while declining does not.
3. In Player Rolls mode, the optional **Request Roll** submits the chosen ability, attribute and modifier without rolling. The GM selects **Authorize Roll**, and the request moves to Awaiting Players. The private prompt rolls once; the GM can also roll or cancel. A failed check closes the request; success returns it to the GM for the usual identification decision. A new physical attempt is not created by a reminder.
4. A pending request survives restarting Foundry because it is held in the original private record. Do not share private journals with players.

## Remind a player

The bell sends a private reminder to the eligible online player(s), referencing the existing test rather than issuing another test. The button is disabled for **60 seconds per action** after a successful reminder, with the tooltip Reminder Recently Sent. Offline owners show Player Offline. Reminders are always initiated by the GM; they do not repeat automatically. Configure **Pending Action Reminder** in Sound Settings; the default is silent. Use GM Roll when the player is unavailable and Cancel Test when the request is no longer appropriate. Cancellation of a death-roll request does not erase prior failures or restore Toughness.

## Day advancement

Before starting a Travel, Search, Downtime or standalone Expedition Day, the console checks its pending actions (both consoles when integrated). Either header delegates linked day advancement to Adventure Console, which retains authoritative timekeeping. Both buttons are disabled during resolution.

| State | Result |
|---|---|
| No pending actions | Proceed normally. |
| Outstanding nonblocking claims, identification or narrative events | View Pending Actions or advance the day. Records remain pending. |
| Requested death/recovery test or death confirmation outstanding | Resolve it first; no new day begins. |
| Generated day waiting for manual completion | Complete that day using the existing control; it cannot start another day. |

For example, a claim and an identification request produce a warning but do not prevent completing Travel Day 3. If a death test was also requested, resolve or cancel the outstanding roll request first. The next attempt advances the clock only once. Synchronous Orientation, Stationary Discreet, ruin-search, condition and corruption checks normally resolve during their existing procedure; they do not create fictitious player requests. Existing interrupted-operation recovery still applies.

## Encounter events

New narrative events that fire without automatic state actions are added to Awaiting GM. Review displays their originating encounter, phase, trigger and narrative guidance. After adjudicating the consequence, select **Resolve**; **Defer** leaves it pending; **Dismiss** records that it was intentionally skipped. Open Pending Action navigates to the originating encounter. Triggered events with automatic counter/objective actions are already applied and are not queued; review never executes those effects twice. Previously fired events are not retroactively assumed unresolved. Temporarily suspended encounter events disappear until resumed; claims and identification requests remain available.

## User Manual

GM Tools → Help and Documentation → User Manual opens the existing illustrated GM User Guide. It is below Reset and Maintenance. It does not create another journal.

[← GM Tools](GM-Tools.md) · [Next: Understanding Time and Day Counters →](Understanding-Time-and-Day-Counters.md)


See [Unified Console Interface and Time](Unified-Interface-and-Time.md) for synchronized controls, current counters and interface conventions; [Session Notes](Session-Notes.md) for timestamped GM notes.

### Consolidated chat workflow

Review Pending Actions before advancing a day even when chat is collapsed. Reveal or review item cards through their original record; explicit reminders and owner-specific requests remain separate. [Illustrated walkthrough](Consolidated-Chat-Cards.md).
