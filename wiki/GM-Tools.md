# GM Tools — Configure the expedition

[Home](Home.md) / GM Tools


Configure how your campaign handles day completion, party membership, ruins, encounters, corruption, conditions and shared chat cards. Open only the section you need.

## Time and party

![Expedition Time Management](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.30/assets/guide/V47_Time.png)

**Expedition Time Management** — adjust the displayed day counts, confirm downtime and choose whether full travel/search days complete automatically or await your approval. Changing the day count is not a way to reverse condition progress.

![Party roster and tracking preference](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.30/assets/guide/V47_Party_Roster.png)

**Party Roster** — add characters by name or from the Actors directory. Set participation status independently of whether a character searches a ruin. Choose Sheet Linked or Console Only as the default health tracking mode. Search Party → Manage Party returns you here.

## Rolls and campaign preferences

| Section | Use it to |
|---|---|
| Treasure Generation | Draw a quantity or dice formula from the selected finds pool. |
| Direct Tables | Search for a table and make one or more draws. |
| Ruin Management Settings | Confirm clearing, replacing or switching ruins; choose automatic switch to Exploration. |
| Encounter Settings | Enable disposition suggestions and optional party scaling. |
| Corruption & Stigma Settings | Confirm temporary corruption clearing, choose stigma collection and assignment, and choose transformation behavior. |
| Condition Resolution Settings | Choose how much daily condition resolution appears in GM chat. |
| Encounter Console Integration | Open the companion console and see whether it is available. |
| Actor Link Audit | Link encounter references to your world Actors. |
| Reset and Maintenance | Open the selective Reset Expedition dialog. |
| Expedition History | Search, export, archive or clear the expedition records. |

## Item recovery and distribution


Choose who may distribute revealed finds. GM assigns benefits a shared party inventory, GM approval lets players request items, and Players claim lets each owner claim available items. The history icon opens your recovered item records. See [Item Recovery and Distribution](Item-Recovery-and-Distribution).

## Chat card presentation

Expand or collapse any card or its individual sections directly in chat. Each existing card retains its own state; the latest choice also becomes the default for new cards of the same type. Artwork, narration, guidance and Roll Details are independent. No separate Card Management settings are needed. Private GM roll placeholders are always suppressed from player chat.

## Reset Expedition

Click the reset icon by the day count from any tab, or open Reset and Maintenance. Choose only records you mean to reset; Select All chooses every listed category. Continue opens a second confirmation describing what will be removed. Export history before clearing it. Awarded items, character sheets, installed journals, roll tables and unselected records are not reverted.

## Identification rolls

Under **Item Recovery & Distribution**, choose **Player rolls** or **Auto-roll**. Witchsight corruption is automatic. Identification is performed from an Item sheet, not a separate identification manager. See [Item Recovery and Distribution](Item-Recovery-and-Distribution).


**Identification rolls** controls who initiates the attribute roll. Witchsight corruption is applied to the actual character sheet. When the console is closed, open **Review Corruption** on the GM-only chat card to review thresholds and stigma consequences.

## Keep the console compact

Under Corruption & Stigma Settings, the three aligned fields govern collection, assignment and Abomination handling. Confirmation and automatic reveal are separate checkboxes. Condition Resolution Settings controls daily reporting and reveal behavior.

![Revised party roster](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Party_Roster.png)

![Recovery and identification controls](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Item_Recovery.png)

## Item folder organization

Managed Item folders are grouped beneath **Symbaroum Adventure Console**: Symbaroum Adventure Finds (with its category subfolders), Ordinary Curiosities, Unidentified Mystical Treasures, Unidentified Artifacts, Revealed Relics, Stigmas and Conditions. The updated content installers reparent existing managed folders in place, preserving folder IDs, Item UUIDs and permissions. Personal folders and actor inventory are not moved. Back up the world before upgrading; verify the hierarchy in the Items directory after a full content install or repair.

Under Journals, **Symbaroum Adventure Console → Private Records** contains managed recovery, identification and history records; **Hidden-Identity Curiosities** is also a child of the console journal root. The macro launcher is in the identically named Macro folder. No unrelated folder or document is moved.

## Sound Settings

Each console has a compact Sound Settings section in GM Tools. Select an audio file with the folder icon, clear it with ×, choose the audience, adjust the volume, and use the play icon to preview locally. No file means no sound; **None** or 0% volume also silences the event. **Player** means the active owner of the affected character (requesting owner for identification), **GM** means active GMs, and **All Players** excludes GMs. For party-wide events choose All Players or GM; Player has no target if there is no affected character. All Players may announce otherwise private event timing; select Player or GM for private discoveries.

Events and routing: see [Party, discoveries and item ownership](Party-Discovery-and-Ownership.md). Adventure additionally supports Ruin Discovered, Encounter Discovered, corruption and abomination, Death Tests Required, Death Test Requested, First Failure, Second Failure, Recovery and Character Death.

The fatal cue plays on GM-confirmed death; a dying result without an additional failure is silent.


![Sound Settings: select a file, target an audience, set volume and test locally.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Sound_Settings.png)

**Example:** choose a short chime for Identity Reveal, set Player and 45%, then use the play button to preview. Choose a different cue for Item Received. Leave all other rows blank until you want them.


**If a sound does not play:** verify Foundry’s Interface audio slider and global mute, and click the row’s play button to test the selected file locally. An unavailable or unsupported file produces a warning identifying that file. This preview does not need an identification or other gameplay event, and does not affect other clients. The V13 sound playback hotfix preserves previously selected files, volume and audience settings.

## Selective reset

**Reset and Maintenance → Reset Expedition** lets you choose Day Counts & Orientation, Saved Ruins & Excavation Progress, Active History, Archived History, or Tracked Conditions. Nothing is selected initially. Export your expedition record first. Party roster, health, awarded items and chat remain unchanged. Linked conditions must be safely unlinked before removing their tracking records.

---

[← Previous: Corruption and Stigmas](Corruption-and-Stigmas.md) · [Next: Currency →](Currency.md)

- [Currency](Currency.md)
- [Content Maintenance](Content-Maintenance.md)

## Current roster and sound workflow

See [Party, discoveries and item ownership](Party-Discovery-and-Ownership.md) for exact exclusion settings, standalone roster editing, token/actor mapping, receipt and discovery sounds.

See [Death tests — GM and player walkthrough](Death-Tests.md) for rolling, recovery, reset, start-of-day warnings and audio. Reset and Maintenance uses one row of four buttons; hover for scope. Encounter Settings retains the scaling-mode dropdown and compact party-size override, with a 1d4 optional NPC disposition suggestion for suitable social encounters.


See [Pending Actions](Pending-Actions.md) for outstanding requests, contextual controls, private reminders and day-advance protection.


See [Unified Console Interface and Time](Unified-Interface-and-Time.md) for synchronized controls, current counters and interface conventions; [Session Notes](Session-Notes.md) for timestamped GM notes.

**Help and Documentation** displays the installed module version on the right, even when collapsed. Each question mark opens its relevant manual chapter.

When Reset Expedition includes Day Counts & Orientation, the current GM-only Session Notes journal is archived, not deleted. Adjust Day Counts and Reset All Day Counts are display corrections and leave notes in place.
