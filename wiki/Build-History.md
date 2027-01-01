# Build History

## 1.1.53 — January 1, 2027

- **Consolidated expedition chat:** mixed daily discoveries, orientation/misfortune results, search-day finds, and per-character conditions share compact cards. Expand for the original roll details, journals and controls.
- **Sequential audio:** ruin first, then terrain (only Vengeful Terrain if it manifests), then enemy/encounter; one cue per actual scene. Standalone encounter discovery remains independent.
- **GM-only summaries:** recovered Item actions, currency and party death-test review stay linked to authoritative records; critical corruption and owner-specific requests retain their own visibility.

[Illustrated walkthrough](Consolidated-Chat-Cards.md).

### 1.1.52 — Console Sounds and discovery batching

- Foundry VTT v13–v14 support retained; existing module IDs, campaign data and settings preserved.
- 326 supplied MP3s, including eight Vengeful Terrain files, and the revised two-tab default workbook. Adventure Console has 40 events; Encounter Console has 25.
- Adventure Console plays only the Vengeful Terrain cue for a resolved automatic elemental follow-up; standalone Vengeful Terrain also plays the cue. The compact combined card retains both rolls.
- Manual multi-find generation plays one exclusive ordinary or rare discovery cue per action, with separate later actions eligible to sound again. Existing explicit sound values remain unchanged.
- [Console Sounds collection](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/sound-collection-v1.1.0) includes the revised workbook and audio; the downloadable asset is Console Sounds.zip.

### 1.1.51 — Foundry v13/v14 support and bounded resizing

- Foundry v13/v14 compatibility boundary for native condition effects, table roll privacy and legacy console windows. Existing v13 behavior, module IDs and saved data formats are retained.
- **Auto-resize to Content** refits visible tabs and sections, including Sound Settings, keeping width and top-left position. Drag either window shorter to scroll; taller drags stop at natural content or the viewport. Click the handle to refit.
- Symbaroum 6.1.7 is required for Foundry v14. Automated API-contract and regression coverage; live Foundry v14 remains unverified. No world reset, content reimport or fresh console installation is required.


### 1.1.50 — Sound Collection and gameplay refinements

- 318 supplied MP3 files, spreadsheet defaults, master and per-event enable switches on for new installations, independently released Sound Collection.
- Restore Default Sounds, Items Revealed, day sound sequencing, compact resizing and receipt artwork.
- Encounters Collection retains its existing packages and artwork.


### 1.1.49 — Stable window sizing and expanded sound events

- Click-to-fit preserves width and top-left position; tab changes fit automatically by default (per-GM preference). Manual resizing stays available; expanding a section does not auto-resize.
- Compact aligned Display Settings and 14px sound checkboxes, with dark enabled category names and muted disabled names.
- 38 sound categories in gameplay order: three mutually exclusive day advances, Currency Removed, Item Claim Denied, and Condition Progressed.
- Updated GM handbook, Wiki, walkthroughs, screenshots and regression checklist. Foundry v13 remains the supported core; Symbaroum 6.1.7 source reviewed.

### 1.1.48 — Sound, artwork sharing and display controls

- Compact Sound Settings: master and individual enable switches, all five audiences, scrollable list, and local preview even when automatic sounds are disabled.
- 32 sound categories, with committed gameplay triggers and serialized playback followed by a 350 ms gap.
- Targeted native artwork sharing, distinct action/theme icons with tooltips, compact display settings and click-to-fit resizing.
- Updated handbook, native guides, wiki, and workflow examples.


[Home](Home.md) / Build History

Published releases, newest first. This list retains every public release; older build notes are preserved below where available.



## 1.1.47 — Compact workflows and stigma management

- Consistent compact Expedition Context, currency table alignment, and Session Notes with creation date and time.
- GM or PC death-test initiation from positive Toughness uses an explicit compact GM confirmation before setting Toughness to zero. PC requests require an active eligible owner.
- Stigmas reveal on assignment by default (saved preferences are retained); the GM can keep them hidden, then reveal with the eye control. Revealed assignments create a native Stigma: Name item. Direct removal, compact controls and aligned journal icons.
- Corruption Management counts all tracked rules, regardless of scheduling. Updated manuals, wiki and walkthroughs.

## 1.1.46 — Unified interface and shared timekeeping

- Shared compact visual standard, right-aligned counts, installed-version indicator, contextual help and per-user window persistence.
- Integrated downtime advancement delegates to the Adventure Console; both show cumulative Travel, Search and Downtime Days, with a separate site search sequence.
- GM-only timestamped Session Notes and linked active encounter navigation.
- Updated in-game manuals, Wiki, walkthroughs and rendered examples.

## 1.1.45 — Pending Actions

- Shared compact action tracker, private reminders, outstanding test controls and day-advance protection.
- Existing User Manual shortcut and death-test action recovery.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.45)

## 1.1.44 — Compact GM workflows and corrections

- Shared compact inline Award / Remove Currency with editable whole-coin allocations, current balances and live remainder notices.
- Item Claim cards use the visible item identity; received-item currency formatting is consistent.
- Consistent Actor name or drag & drop token fields, exclusion counts and right-aligned integration controls.
- Search and travel cards separate expedition and activity-day numbers, use static find-category totals and show significant daily effects. Numbered day action buttons show the day about to be resolved.
- GM-editable standalone occurrence chances (house-rule defaults); guaranteed encounter selection and daily procedures retain their conditional weights. Compact direct table and condition controls.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.44)

## 1.1.43 — Compact controls, linked exclusions and valuations

- Consolidated roster name/UUID and drag-and-drop input; separate automatic exclusions, editable from either linked console.
- Compact integration indicator, standardized assignment and numeric fields, history navigation and search card, safer window resizing.
- Shared sound settings when integrated; standalone settings and sender playback corrected. Independent valuation for new books; preserve unique or conditional appraisals.

[Release verification](https://github.com/OCDrummer/Symbaroum-Adventure-Console/blob/main/docs/RELEASE-1.1.43.md)

## 1.1.42 — 2026-12-30

Configurable party exclusions, manual NPC and token-backed roster membership, discovery and receipt sound routing, identification and reversal refinements, compact interfaces and updated GM walkthroughs.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.42)

## 1.1.41 — 2026-12-29

Currency planning and receipt-aware currency repair, managed content validation and update review, scoped sound settings, revised documentation and navigation. Back up before upgrading. See docs/RELEASE-CANDIDATE-2026-12-29.md for regression status.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.41)

## 1.1.40 — 2026-12-29

Final compact alignment for the header and History checkbox. Compact Adventure Console: five tabs including History, a shared Advance Downtime Day action, inline recorded orientation, compact condition editors and selective reset. Existing expedition records and sound settings are preserved. Refreshed illustrated GM Guide, README and Wiki. Back up your world before updating. Automated validation is not a live Foundry world test.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.40)

## 1.1.39 — 2026-12-29

Final compact alignment for the header and History checkbox. Compact Adventure Console: five tabs including History, a shared Advance Downtime Day action, inline recorded orientation, compact condition editors and selective reset. Existing expedition records and sound settings are preserved. Refreshed illustrated GM Guide, README and Wiki. Back up your world before updating. Automated validation is not a live Foundry world test.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.39)

## 1.1.38 — 2026-12-29

Compact Adventure Console: five tabs including History, a shared Advance Downtime Day action, inline recorded orientation, compact condition editors and selective reset. Existing expedition records and sound settings are preserved. Refreshed illustrated GM Guide, README and Wiki. Back up your world before updating. Automated validation is not a live Foundry world test.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.38)

## 1.1.37 — 2026-12-29

Audio playback hotfix for Foundry V13: native Sound creation, reliable local previews and queued event sounds, improved file errors. Existing sound settings and world data are retained. Updated GM handbook and Wiki.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.37)

## 1.1.36 — 2026-12-29

Compact recovery and identification, identity-specific valuation, configured sound cues, scoped bulk reveal, persistent Death Test cards and neutral zero Adjust Finds; includes the updated illustrated GM handbook.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.36)

## 1.1.35 — 2026-12-28

Stable Adventure Console update: separated encounter occurrence and selection, guaranteed stationary encounters, compact claim and identification workflows, retrieval, currency awards, appraisal and remembered chat cards. Includes updated illustrated GM handbook.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.35)

## 1.1.33 — 2026-12-28

Stable upgrade for release-candidate installations. Retains the complete compact-card, recovery, identification, GM workflow and illustrated handbook release.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.33)

## 1.1.32-rc.1 — 2026-12-28

Live release candidate made available through the normal Foundry module update path at the GM’s request. Binary identification and new GM walkthroughs are included. Artwork and association worksheet expansion remain under review.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.32-rc.1)

## 1.1.32 — 2026-12-28

Stable release: compact and consistent cards, shared presentation preferences, protected Item recovery and identification, updated GM workflows and illustrated handbook.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.32)

## 1.1.31 — 2026-12-27

Foundry v13 • Package v48. Hidden-identity curiosities, persistent selective identification and appraisal, individual Item recovery, native stigma Traits, compact cards and revised GM walkthroughs.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.31)

## 1.1.30 — 2026-12-27

Foundry v13 • Package v47. Compact day cards, shared persistent card presentation, linked ruins, additional finds, party health and death tests, reorganized GM tools and illustrated walkthroughs.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.30)

## 1.1.29 — 2026-12-27

Foundry v13 • Package v46. Protected item recovery, separate source pools, shared GM-authorized transfer, player claim modes, quantities, recovery history and illustrated GM walkthrough. Automated mock tests.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.29)

## 1.1.28 — 2026-12-27

Foundry v13 • Package v45. Optional Encounter Console integration launcher and cross-module walkthroughs; native Actor Link Audit confirmation, clear Remove Link / Stop Ignoring controls, improved tooltips, compatibility and Resolute regression tests, updated handbook and illustrated wiki.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.28)

## 1.1.27 — 2026-12-27

Foundry v13 • Package v44. Renamed the module, console window and managed launch macro to Symbaroum Adventure Console. Existing module ID and world content preserved.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.27)

## 1.1.26 — 2026-12-26

Foundry v13 • Package v43. Guided Actor Link Audit under GM Tools → Options, persistent exact matches, compact roster, expedition and site day labels, grouped terrain, misfortune and corrupted-zone results with rerolls. See the updated User Manual and Wiki for worked examples. Tested in mock Foundry and browser fixtures. Back up your world before updating.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.26)

## 1.1.25 — 2026-12-23

Foundry VTT v13 • Package v42. Standalone Actor Link Audit with world-specific confirmed UUID mappings, unified Discovered Ruins, participant validation and stationary portrait fix, global region/habitat, consistent expedition time terminology, explicit GM abomination correction, scene-end protection, compact action ordering and updated GM handbook with practical examples and browser-rendered screenshots. Existing 44 tables, 608 Items and 118 corruption entries retained. Mock Foundry validation; verify in a backup live world before campaign use.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.25)

## 1.1.24 — 2026-12-23

Foundry VTT v13 • Package v41. Compact responsive party health dashboard and collapsible legend; color-coded corruption thresholds; unified character stats and protected tracking-mode transitions; consistent add/edit workflows; contextual scene-end confirmations; enhanced automatic stigma recovery; concise operation status and redundant button removal, fixed-width dice control and icon rendering. Official Symbaroum 1e corruption mechanics retained. Expanded tab-by-tab GM journal and Wiki, with browser-rendered examples and tested chat workflows. Existing 44 tables, 608 Items and 118 corruption entries retained.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.24)

## 1.1.23 — 2026-12-23

Foundry VTT v13 • Package v40. Compact responsive party health dashboard and collapsible legend; color-coded corruption thresholds; unified character stats and protected tracking-mode transitions; consistent add/edit workflows; contextual scene-end confirmations; enhanced automatic stigma recovery; concise operation status and redundant button removal. Official Symbaroum 1e corruption mechanics retained. Expanded tab-by-tab GM journal and Wiki, with browser-rendered examples and tested chat workflows. Existing 44 tables, 608 Items and 118 corruption entries retained. Mock Foundry validation; verify in a backup live world before campaign use.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.23)

## 1.1.22 — 2026-12-23

Foundry VTT v13 • Package v39. Shared selectable party, disease, recurring corruption and stigma editors; central per-PC health tracking; eight attributes; clickable portraits and artwork; source-aware condition, corruption and draw history; compact daily chat and configurable threshold suggestions. Revised tab-by-tab GM journal and wiki with browser-rendered screenshots. Existing 44 tables, 608 Items and 118 corruption entries retained. Mock Foundry validation; test in a backup Foundry world before campaign use.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.22)

## 1.1.21 — 2026-12-23

Foundry VTT v13 • Package v38. New Adventure, Exploration, Conditions and GM Tools layout; time counters and optional history; party Toughness and corruption overview, recurring and immediate corruption, stigma assignment and integrated threshold warnings. 118 illustrated entries, companion workbook and updated GM guide/wiki. Existing 44 roll tables and 608 find Items preserved. Mock Foundry and browser fixture validation; live system testing in a backup world recommended.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.21)

## 1.1.20 — 2026-12-22

Foundry VTT v13 • Package v37. Centralized searchable Party Roster; unified condition editor, independent attribute and Toughness effects, automatically detected fixed/dice expressions, grouped character chat and history; 100-entry active history with verified journal archive batches and export. Guide organized by console tabs with browser-rendered examples. All 44 tables, 608 Items and prior artwork preserved. Mock Foundry tests and browser fixture passed; verify live Foundry sheet integration in a test world.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.20)

## 1.1.19 — 2026-12-22

Foundry VTT v13 • Package v36. Character portraits, linked Actor names and UUID guidance, actual disease test rolls, Automatic Roll and queued manual loss, optional fixed or rolled daily Toughness damage with separate sheet opt-in and safe recovery. Faster normal startup, direct Actor lookups, and batched recovery initialization. Updated journal, nineteen chat examples and wiki. All 44 audited tables, 608 Items and bundled artwork retained. Mock Foundry tests passed; verify live sheet integration in a test world.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.19)

## 1.1.18 — 2026-12-22

Foundry VTT v13 • Package v35. Automatic elapsed-day condition progression, queued manual loss, optional per-condition character sheet effects with saved default off, recovery and unlinking, Select All expedition reset, larger Travel Days counter and clearer Orientation status. Complete condition rules, treatment tables, worked examples and GM chat examples in the journal and wiki. All 44 audited tables, 608 Items and bundled artwork retained. Mock Foundry tests passed; verify live sheet integration in a test world.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.18)

## 1.1.17 — 2026-12-22

Foundry VTT v13 • Package v34. Faster hotbar reopen, cached Actor and Item links, parallel chat enrichment and consolidated expedition/recovery writes. Optional encounter scaling supports party size or custom multiplier, original and green scaled fixed/dice quantities, and single-roll results. Hotbar toggle and selective expedition cleanup for finds, all history, saved ruins, conditions, roster and day count. All 44 audited tables, 608 Items and bundled artwork retained. Updated 13-page GM guide, 18 existing chat illustrations and 16 Wiki pages plus sidebar. Mock Foundry tests passed; live-client performance and layout verification recommended.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.17)

## 1.1.16 — 2026-12-22

Foundry VTT v13 • Package v33. Faster party and actor matching, on-demand section rendering, fewer redundant database writes, compact recovery checkpoints, responsive Diseases and Infestations controls, searchable alphabetical tables without favorites, and confirmed Clear History beside Export Expedition Record. Clearing history preserves saved ruins, campaign state, chat and awarded Items. Diseases remain GM-tracked; Actor sheets are not modified. All 44 audited roll tables, 608 native Items and artwork retained. Updated 13-page journal guide, 18 chat examples, and 16 Wiki pages plus sidebar. Automated mock Foundry/installation/archival verification passed.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.16)

## 1.1.15 — 2026-12-22

Foundry VTT v13 • Package v32. Expedition tab with persistent party roster, saved ruins, day counter, disease/infestation records, result history and JSON export. Undo active-ruin switches/clears; resumable travel, Orientation and search; Compact Mode, guide shortcuts, favorites, recent results and optional encounter suggestions. Improved raw/required/direct scenario recommendations and combined Vengeful Terrain / Lair of Evil cards. All 44 audited roll tables, 608 native Items and artwork retained. Updated 13-page journal guide, 18 chat examples, and 16 Wiki pages plus sidebar. Automated mock Foundry/installation/archival verification passed.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.15)

## 1.1.14 — 2026-12-22

Foundry VTT v13. Standalone Actions and Generated Encounter terminology; context-aware manual Stationary Discreet tests; no redundant follow-up message for no-event days; travel event category counts and separate successful Vigilant tests / actual recovered finds; Excavate remains available at exhausted sites. Updated 13-page GM guide, 14 chat examples and source Wiki pages with Mermaid workflows. Includes 44 roll tables, 608 native find Items and bundled artwork. All automated mock-client and archive validation passed.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.14)

## 1.1.13 — 2026-12-21

Foundry VTT v13. Encounter composition links open existing matched world Actors and support dragging to the canvas. Slate-blue batch cards distinguish zero and multiple treasure or table draws; single results carry their own quantity roll. Neutral-gray RUIN CLEARED and MAXIMUM FINDS UPDATED cards, uppercase Stationary Discreet headings, and the refreshed 13-page GM guide with 14 chat examples. Complete package with 44 roll tables, 608 native find Items and bundled artwork. Automated mock-client and archive validation completed.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.13)

## 1.1.12 — 2026-12-21

Foundry VTT v13. Matching start/end travel-day banners; consistent Generate action labels; exhausted ruins retained for GM overrides and compact Ruin Cleared cards; standalone treasure batch banners with resolved quantity; streamlined Travel interface with probability references retained in the GM guide. The guide explains single or multiple Bushcraft cards and combined levels. Complete package with 44 roll tables, 608 native find Items, artwork, and updated documentation. Automated mock-client and archive validation completed.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.12)

## 1.1.11 — 2026-12-21

Foundry VTT v13. Required-scene suggestions included in encounter cards; regional Required Bushcraft display; independent Check for Encounter and Generate Encounter buttons; compact End of Travel Day banner. Complete package with 44 roll tables, 608 native find Items, artwork, and updated GM guide. Automated mock-client and archive validation completed.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.11)

## 1.1.10 — 2026-12-21

Complete Foundry VTT v13 release. Fresh Adventure Console identity, Travel / Excavation / GM Tools, 44 roll tables, 608 native find Items, all bundled find artwork, and the GM guide. Automated mock-client and archive validation completed.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.10)

## 1.1.9 — 2026-12-21

Complete Foundry VTT v13 release. Fresh Adventure Console identity, Travel / Excavation / GM Tools, 44 roll tables, 608 native find Items, all bundled find artwork, and the GM guide. Automated mock-client and archive validation completed.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.9)

## 1.1.8 — 2026-12-21

Complete Foundry VTT v13 release. Fresh Adventure Console identity, Travel / Excavation / GM Tools, 44 roll tables, 608 native find Items, all bundled find artwork, and the GM guide. Automated mock-client and archive validation completed.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.8)

## 1.1.7 — 2026-12-21

Complete Foundry VTT v13 release. Fresh Adventure Console identity, Travel / Excavation / GM Tools, 44 roll tables, 608 native find Items, all bundled find artwork, and the GM guide. Automated mock-client and archive validation completed.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.7)

## 1.1.6 — 2026-12-21

Complete Foundry VTT v13 release. Fresh Adventure Console identity, Travel / Excavation / GM Tools, 44 roll tables, 608 native find Items, all bundled find artwork, and the GM guide. Automated mock-client and archive validation completed.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.6)

## 1.1.5 — 2026-12-21

Complete Foundry VTT v13 release. Fresh Adventure Console identity, Travel / Excavation / GM Tools, 44 roll tables, 608 native find Items, all bundled find artwork, and the GM guide. Automated mock-client and archive validation completed.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.5)

## 1.1.4 — 2026-12-21

Complete Foundry VTT v13 release. Fresh Adventure Console identity, Travel / Excavation / GM Tools, 44 roll tables, 608 native find Items, all bundled find artwork, and the GM guide. Automated mock-client and archive validation completed.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.4)

## 1.1.3 — 2026-12-21

Complete Foundry VTT v13 release. Fresh Adventure Console identity, Travel / Excavation / GM Tools, 44 roll tables, 608 native find Items, all bundled find artwork, and the GM guide. Automated mock-client and archive validation completed.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.3)

## 1.1.2 — 2026-12-21

Complete Foundry VTT v13 release. Fresh Adventure Console identity, Travel / Excavation / GM Tools, 44 roll tables, 608 native find Items, all bundled find artwork, and the GM guide. Automated mock-client and archive validation completed.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.2)

## 1.1.1 — 2026-12-21

Complete Foundry VTT v13 release. Fresh Adventure Console identity, Travel / Excavation / GM Tools, 44 roll tables, 608 native find Items, all bundled find artwork, and the GM guide. Automated mock-client and archive validation completed.

[Release assets and notes](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/tag/v1.1.1)


## Preserved detailed earlier build notes

## Version 1.1.42 (Package v57)

- Add compact currency planning, award/removal controls and receipt-aware repair.
- Add managed content review and validation; legacy mismatches require a GM review.
- Scope sound settings to supported events, with shared settings when integrated.
- Refresh installation information, guide navigation and walkthrough text.

## Version 1.1.40 (Package v56)

- Enforce compact History checkbox and label alignment using the native grid’s specificity.

## Version 1.1.39 (Package v55)

- Final compact alignment: expedition day and downtime button remain on one line; archived-history checkbox sits alongside its label.

## Version 1.1.38 (Package v54)

- Five compact tabs: Adventure, Exploration, Conditions, History and GM Tools; standalone treasure and table rolls remain in Adventure.
- A single shared Advance Downtime Day action, concise orientation result in the section header and independent history/archive reset choices.
- Condition, corruption and stigma assignment forms open only when needed. Existing expedition data, chat, sound settings and actor inventory are preserved.
- Refreshed GM User Guide, Wiki and walkthroughs explain time, daily effects, recorded results and history.

## Version 1.1.37 (Package v53)

- Fixed the Foundry V13 sound creation path used for the GM preview and event playback. The queue waits for each cue to finish, then leaves a 350 ms gap. Improved warnings identify missing or unreadable files. Existing sound settings are preserved.

## Version 1.1.36 (Package v52)

- Compact recovery header icons, distinct item sharing and true-identity controls, side-specific journal links, and a single identification review.
- Independent item valuations and exact owned-item success links; no mundane price carried into an artifact.
- Optional sound files, audiences, volume and local preview; a 350 ms gap between consecutive playback.
- Bulk reveal of remaining discoveries from one resolved day or encounter; optional automatic reveal for future finds only.
- One persistent player/GM Death Test card with roll history, signed modifier, compact roll-range tooltip and GM confirmation. Zero Adjust Finds is a no-op.

## Version 1.1.35 (Package v51)

Stable update for installations of 1.1.32-rc.1. All console features and illustrated GM workflows from Package v49 are retained.

## Version 1.1.32 (Package v49)

Compact, consistent GM and player cards; private item recovery, identification and distribution; linked Death Tests; grouped conditions, stigmas and corruption; expedition and encounter archives; and refreshed illustrated GM walkthroughs.

## Version 1.1.29 (Package v46)

Protected Item Recovery: reveal a found item without sharing its source. Assign, claim, approve, distribute quantities, undo intact assignments. [Illustrated walkthrough](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki/Item-Recovery-and-Distribution).

## Version 1.1.28 (Package v45)

Optional Encounter Console launcher and [step-by-step integration guide](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki/Encounter-Console-Integration). One connection switch in Encounter Console; existing saved expedition flags remain compatible. Contextual button guidance, native duplicate-link confirmation, explicit Remove Link / Stop Ignoring and viewport-bounded audit. Updated GM User Guide, wiki and browser-rendered examples.

## Version 1.1.27 (Package v44)

Renamed the displayed module, console window and managed launcher to Symbaroum Adventure Console. Existing module ID, world data and customized launcher names are preserved.

## Version 1.1.26 (Package v43)

Open **GM Tools → Options → Actor Link Audit** and scan once. Review duplicate choices when useful. The [audit guide](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki/Actor-Link-Audit) covers saved links and exceptions. The [chat guide](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki/Chat-Examples) explains combined terrain results, rejected danger rolls, and the distinction between expedition and site days.

## Version 1.1.25 (Package v42)

- **v42:** responsive compact party dashboard with collapsible legend; color-coded threshold markers; consistent add/edit forms; consolidated Edit Character Stats; protected tracking-mode transitions and separate party/PC scene-end confirmations; improved recovery cards; compact transient progress and no redundant Close button.
- **Official corruption mechanics:** Symbaroum 1e core pp. 176–177 and official errata v1.1.4; total vs permanent threshold, permanent consequence on gains, expiry/recovery, and GM review of external changes. Original narrative content is optional.
- **Adventure:** numbered day banners, travel workflow, optional pending manual day completion.
- **Exploration:** ruin management and saved sites, searches, stationary tests and finds.
- **Conditions:** compact party health, immediate/daily diseases and infestations, independent attribute and Toughness changes, fixed/dice corruption additions and reductions, optional Resolute tests and modifiers, threshold and abomination warnings, individual stigma management.
- **History:** search, review, export or selectively clear current and archived expedition records.
- **GM Tools:** centralized roster, travel/exploration/cumulative and consecutive downtime counts, configuration, reset and maintenance.
- 68 illustrated stigma entries (18 paraphrased published examples and 50 original) plus 50 original abomination transformations with original narration and GM guidance.
- GM journal and wiki organized by tab and function with illustrated examples and practical walkthroughs.
- Complete or review interrupted operations before upgrading. Back up your world. Retained data migrates; changing display day counters does not rewind elapsed condition time.

See the [Wiki](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki) for instructions and examples. The release includes the companion corruption catalog workbook.

