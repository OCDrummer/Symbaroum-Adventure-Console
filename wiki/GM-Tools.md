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

## Display Settings

Three aligned checkbox rows: **Show Encounter Theme Text** (on), **Expand Artwork by Default** (on), and **Auto-resize to Content** (on); then **Reset Display Preferences**. Hover over any control or the section help button to learn its purpose. Theme text can be hidden once you recognize the icons; tooltips remain. The artwork default applies to the console and new chat cards; individual remembered states take precedence. Reset is specific to the GM and console and changes presentation only: theme names and artwork on, GM Tools and Pending Actions collapsed, active encounter/current phase and Read Aloud/GM Guidance expanded, chat body and artwork open, Roll Details closed. The default width is 620px, with automatic content height within the screen. Adventure opens on Adventure; Encounter opens Active Encounter if active, otherwise Library. Clicking the lower-right resize handle without dragging fits the visible content, preserving width and top-left position; repeated clicks do not move the window. The height is capped by the available screen space. Auto-resize to Content refits the window when changing tabs or expanding or collapsing sections. Opening Sound Settings scrolls the section into view if needed; its event list retains its own scrollbar. Closing any section removes unused window space. Disable it to retain your manually sized window on tab and section changes. Drag the handle to resize horizontally or make either console shorter; longer content scrolls. Vertical expansion stops at the content height or the available screen space, whichever is smaller. Reset turns automatic resizing back on.

**Worked example:** Open GM Tools and expand Sound Settings. The window grows only to the available content/screen height and brings the sound settings into view. Collapse it: the window shrinks without changing its width or top-left position. Drag the lower-right handle upward to make the console shorter; scroll the contents to work in that size. Drag downward and the window cannot exceed its natural content height. Disable Auto-resize to Content to retain your manually chosen height across tab/section changes. Click the handle once to fit explicitly.

The interface examples below use the module renderer with sample data.

**Show Artwork to Players** (image icon) is distinct from Reveal Item to Players (share nodes), Reveal True Identity (eye), Conceal True Identity (crossed eye), Open Journal Entry (book), and Open Item Sheet (external arrow). Click the artwork icon, select one, several or all connected players in the compact recipient selector, then choose Share Artwork (N). The artwork icon switches to Hide Artwork from Players for the previously selected recipients. It opens an image popout, not a revealed item or journal; selection does not change ownership, identities, or chat visibility.

![Display Settings](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.52/assets/guide/Display_Settings.png)

![Artwork Recipient Selection](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.52/assets/guide/Artwork_Recipients.png)

## Sound Settings

**Enable Sounds** controls automatic playback globally. Each of the 40 rows also has an enable checkbox. Dark semibold names indicate enabled events; disabled names are gray. All checkboxes are 14 × 14 pixels; the file, audience and volume are retained. Scroll within the event list (approximately ten rows visible); the master switch stays above it. Select a sound using the folder, clear it with ×, choose the audience and set volume. The play button previews locally for the GM even if automatic playback is disabled. Unconfigured sound paths, 0% and None are silent. The five audience options are **Player** (active owner of the affected character; requesting player where applicable), **GM**, **All Players** (excludes GMs), **Everyone**, and **None**. When integrated, the Adventure Console settings are authoritative; standalone consoles use their own settings. Existing custom and intentionally blank assignments are preserved on upgrades. New installations start with Enable Sounds and individual event switches checked, using the included spreadsheet defaults. New categories use the supplied mapping when specified; a blank mapping is silent. **Restore Default Sounds** below the scrollable list restores the displayed events’ default files, audiences, volumes and individual enable checkboxes after confirmation. The master Enable Sounds switch stays unchanged. When integrated, shared defaults also apply to the companion console; its unrelated event settings are unaffected.

Sound cues are serialized on each recipient's client: the next cue starts after the prior sound finishes and a 350 ms gap. Independent actual results may therefore play sequentially. The gap does not substitute for waiting for playback completion.

![Sound Settings](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.52/assets/guide/Compact_Sound_Settings.png)



### Bundled Sound Collection

The installation includes **Console Sounds** with 326 MP3s and **Consoles Sound Default Settings.xlsx**. In GM Tools → Sound Settings, click the folder icon beside an event to browse the module’s Console Sounds folder (or browse to your own audio). Hover over controls for their purpose. The path can be cleared with ×, previewed locally with ▶, and the audience and volume changed independently. Restore Default Sounds is a text-only button below the scroll list; confirm to replace the displayed event defaults without changing the master switch. Existing custom and deliberately empty paths survive upgrades.

The independent [Console Sounds.zip collection](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/sound-collection-v1.1.0) is available separately; both consoles already include it. The **Encounters Collection** is a separate download.

Committed day advancement plays its specific day cue first, followed by day-caused results; a separately completed manual day plays the advancement cue when actually completed. A compound misfortune plays its cue once; a failed Stationary Discreet test queues its failure before the resulting encounter. Items Revealed plays once for a successful single or bulk discovery reveal, not for identity reveal or inventory receipt. All cues wait for actual prior playback completion plus 350 ms.

### Shared sound events (both consoles)

The first three rows in each console are day advancement cues. The remaining shared events follow console-specific gameplay events, in the order shown.

| Event | Default Audience | Trigger |
|---|---|---|
| Travel Day Advanced | GM | Travel day successfully committed |
| Search Day Advanced | GM | Search day successfully committed |
| Downtime Day Advanced | GM | Downtime day successfully committed |
| Find Discovered | GM | Ordinary find generation action (once, regardless of quantity) |
| Rare Treasure Discovered | GM | Rare find generation action (once, instead of ordinary when mixed); hidden details remain private |
| Items Revealed | All Players | Successful single or bulk discovery sharing |
| Identification Requested | GM | New approval-required identification request |
| Identification — Success | Player | New successful actual test, including another attempt on the same item |
| Identification — Failure | Player | New failed actual test |
| Identity Reveal | Player | True identity actually revealed |
| Item Claim Requested | GM | New approval-required claim |
| Item Claim Denied | Player | Explicit GM denial of a pending claim, only the requesting owner by default; not withdrawal, approval, cancellation or automatic closure |
| Item Received | Player | Ordinary item successfully added to the recipient’s character |
| Rare Treasure Received | Player | Visible rare treasure successfully added to the recipient’s character, instead of ordinary receipt |
| Currency Received | Player | Successful currency award, once per affected owner per distribution batch |
| Currency Removed | Player | Successfully deducted or retrieved currency, once per affected owner per removal batch |
| Pending Action Reminder | Player | Actual private reminder |

Only the committed day's type plays, never all three. A cancelled or blocked advancement, counter correction, standalone roll, pending day, or rerender is silent. When integrated, Adventure Console is the day authority; Encounter Console only delegates and does not produce a duplicate sound. Standalone Encounter Console advances downtime only; the other day settings synchronize when integrated. Related result sounds use the existing serialized queue. New events use the spreadsheet default when specified; existing settings are preserved.

### Adventure Console sound events

| Event | Default Audience | Trigger |
|---|---|---|
| Orientation — Success | GM | New successful test (standalone or travel) |
| Orientation — Failure | GM | New failed test; actual misfortune separately |
| Misfortune Occurred | GM | Resolved misfortune, not a redraw/wrapper |
| Stationary Discreet — Failure | GM | New failed Stationary Discreet test; encounter separately |
| Encounter Discovered | GM | Actual general encounter |
| Enemy Encountered | GM | Enemies flag: replaces generic encounter cue for the same result |
| Special Terrain Encountered | GM | Actual special terrain result without a resolved Vengeful Terrain follow-up |
| Vengeful Terrain Encountered | GM | Direct or automatic Vengeful Terrain manifestation; replaces the Special Terrain cue |
| Ruin Discovered | GM | Actual ruin discovery |
| Condition Acquired | Player | Actual condition acquired; hidden GM-only |
| Condition Progressed | Player | Actual daily worsening or stage transition, or actual Toughness damage; once per affected recipient per daily batch; hidden effects GM-only |
| Condition Recovered | Player | Recovery, once per eligible recipient per daily batch |
| Toughness Recovered | Player | Positive console-managed healing, not direct sheet edits or corrections |
| Stigma Acquired | Player | Hidden acquisition GM-only; player cue on reveal |
| Stigma Removed | Player | Actual removal or recovery; hidden GM-only |
| Death Tests Required | GM | Required death tests |
| Death Test Requested | Player | New actual request |
| Death Test — First Failure | Player | First failure |
| Death Test — Second Failure | Player | Second failure |
| Death Test — Recovery | Player | Actual death-test healing; no additional Toughness Recovered |
| Death Test — Character Death | Everyone | GM-confirmed death only |
| Corruption Threshold Reached | Player | Actual threshold crossing |
| Abomination Warning | Player | Actual warning |

**Walkthrough:** perform a failed Orientation test independently. Orientation — Failure plays, then Misfortune Occurred when the misfortune is resolved. Resolve Travel Day using that saved Orientation result: neither repeats. Reset and perform a genuinely new test to hear the applicable cue. A failed Stationary Discreet test and its generated encounter play in sequence. Encounter and Enemies (or All Four Events) share one habitat procedure, so Enemy Encountered replaces Encounter Discovered for the same result. No generic cue plays for a clear check.

If no sound plays, preview the configured file and check Foundry's Interface volume and mute settings. An unavailable file produces a warning. The module includes the Sound Collection in Console Sounds. The GM should test actual recipient audio and artwork popouts in a live multi-client Foundry world.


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

**Progression example:** after a day resolves, a disease causes actual attribute loss or advances to a new stage. Condition Progressed plays once per eligible recipient even if multiple conditions progress. A routine duration countdown, no-change test or ordinary stigma expiry does not trigger this cue; expiry uses Stigma Removed. Stigmas currently have duration rather than automatic severity stages. Hidden progression is GM-only; a complete condition recovery uses Condition Recovered instead.

**Receipt sound troubleshooting:** Check that Enable Sounds and the applicable event are enabled, a playable file and nonzero volume are selected, and the audience is Player. An unrevealed rare item uses Item Received; a revealed rare item uses Rare Treasure Received. The player must be connected, own the recipient character, have clicked into Foundry to unlock audio, and have audible interface volume. The receipt sound plays automatically; the player need not click the card. GM-only preview tests the file on the GM’s client, not delivery to the player.

**Worked example:** Generate three artifacts in one action: three result cards, one Rare Treasure Discovered cue. Generate another artifact separately: another cue. In Adventure Console, if Special Terrain triggers Vengeful Terrain, the combined card contains both rolls and only the Vengeful Terrain cue plays. The new Adventure-only setting follows Special Terrain; its default is `vengeful-terrain-encountered-3.mp3`. The Encounter Console continues to show its own 25 supported settings.

![Vengeful Terrain sound entry (renderer fixture)](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.52/assets/guide/Compact_Vengeful_Terrain_Sounds.png)
