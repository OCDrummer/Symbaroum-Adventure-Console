# Permanent Requirements and Regression Checklist

Status: approved baseline for both Symbaroum consoles; this document records expected behavior, not proof that current releases pass. Applies to Symbaroum 1e and Foundry VTT v13. AC = Adventure Console; EC = Encounter Console. Keep this shared baseline identical in both repositories. Add new approved requirements rather than silently replacing existing ones. If an implementation conflicts with this baseline, flag the conflict before deciding how to resolve it.

## Shared item management

| ID | Required behavior | Regression check |
|---|---|---|
| VAL-01 | For a variable-price world Item, Cost is blank and the description contains both `[[/roll 1d20]] [[1d20]]` (or the applicable formula). | Inspect the original raw description and Cost before and after multiple assignments. |
| VAL-02 | On acquisition, evaluate the second inline expression exactly once; replace it in the acquired description with the result, and set its Cost to that same result followed by ` each` (e.g. `17 each`). Preserve the clickable roll expression. | Stub a deterministic roll of 17; assert description has the clickable formula and literal 17, and Cost is exactly `17 each`. Assert only one roll. |
| VAL-03 | Never change world source Item cost, description, flags or valuation during assignment. Subsequent acquisitions roll independently. | Snapshot source document; assign to two characters using different roll results; compare source unchanged and receipts distinct. |
| VAL-04 | Preserve existing fixed costs, realized values, and acquired description on character-to-character transfer; no reroll. Reopening, reload, undo retry, approval retry and identification must not accidentally reroll a previously realized valuation. | Transfer 17-each item, reload and retry; compare cost and description. Test fixed-price and intentionally unpriced items separately. |
| VAL-05 | Apply same valuation behavior to direct directory drag, protected chat drag/claims, GM assignment and approved requests from either console. Quantity-based unit costs are explicit; do not merge separate acquisitions if that loses independent identification or valuation. | Exercise every acquisition path, including quantity >1, standalone and both modules enabled; verify per-unit value and no duplicate receipt. |
| VAL-06 | Audit bundled catalogs for hardcoded prices, including the legacy Ancient Cook's Skillet (24 thaler in the legacy catalog vs a variable-price standard curiosity). Repair damaged variable-price templates only when provenance is established; preserve legitimate fixed prices, customized templates and acquired inventory. | Compare canonical source and installed templates; preview proposed repairs before applying; inspect inventory unchanged. |
| ITEM-01 | World source items remain GM-only; player-facing cards and items must not expose hidden identity, powers, journal or source UUID before explicit revelation. | Test access as player; inspect chat payload and dropped item flags. |
| ITEM-02 | Ordinary and revealed versions use appropriate native item types, artwork and powers. Identification is independent per physical item, with supported attribute/level and modifier selection; GM receives result and controls reveal/conceal. | Identify one of two identical copies; verify other copy and source unchanged. |
| ITEM-03 | Item recovery supports GM assignment, protected player drag/request, configured approval and free claim workflows, and visible available/requested/claimed states. Prevent double claims even on concurrent requests. | Two players try to claim one item; only one obtains it. Check denied and approved flows. |
| ITEM-04 | Keep AC/EC reward ledgers independent; assignment receipt identifies recipient, quantity and physical owned item. Do not assume a discoverer where unknown. | Recover equivalent items from both pools; compare records. Test transfer and intact undo. |
| ITEM-05 | Currency distribution updates native character equipment entries for Thaler, Shillings, Ortegs, creating missing entries as required. | Assign currency to a character without existing entries, then to one with entries. Verify no duplicate currency entries. |

## Compact, consistent interface (both)

| ID | Required behavior | Regression check |
|---|---|---|
| UI-01 | Lists use compact one-line entries with brief descriptions, status and appropriate controls; expand only for details. | Check library, encounters, ruins, misfortunes, party and actor-link lists at normal and narrow widths. |
| UI-02 | Chat cards use consistent headers and compact controls; artwork, read-aloud, guidance and appropriate details can collapse independently; roll details at bottom. | Inspect all card types as GM and player. |
| UI-03 | Expand/collapse states persist by type and on previously posted cards, including stationary cards, after rerender/reload. | Toggle old and new cards in each category; rerender, reopen/reload and compare state. |
| UI-04 | Clickable names/artwork open correct native documents, with clear tooltips (e.g. Open Character Sheet: [Name]); GM-only journal icon; drag directly from linked name/art where supported. | Click, hover and drag as GM and player; verify no spoiler access and no redundant drag handles. |
| UI-05 | Party roster centralized in GM Tools; compact thumbnail, name, guide, sheet-link and inactive indicators; audit supports scan/link/unlink/ignore and duplicate actor names. | Test duplicate-name actor audit and roster changes. |
| UI-07 | Item directory content is grouped beneath the two console-specific roots; Adventure Finds keeps its existing category children, identity folders, Stigmas and Conditions are siblings beneath AC; EC identity and per-encounter Item folders beneath EC. Reparent managed folders in place on install/repair/startup; never touch personal folders. | Start with flat existing folders; install/repair twice and verify preserved folder IDs, item UUIDs, permissions, category contents, and no duplicate roots. |
| UI-06 | Preserve compact design and remembered last tab/preferences; no redundant Close buttons, placeholder diagnostics, or unnecessary explanatory copy. | Check actual rendered UI at standard/narrow sizes. |
| UI-08 | Keep each console launcher macro in its own module-named Macro folder, with launcher names Symbaroum Adventure Console and Symbaroum Encounter Console. Bundle the previously approved original custom artwork, `adventure-console.webp` and `encounter-console.webp`, after confirming the artwork. Do not use generic book or dice-target icons. On installation/repair/upgrade migrate recognized managed launchers in place, replacing legacy stock artwork without overwriting user-customized artwork, preserving macro IDs, hotbar assignments and user modifications. Never touch unrelated macros. | Test new installation and upgrade with legacy stock icons and existing hotbar shortcuts; confirm correct bundled artwork in macro directory and hotbars, no duplicates, no broken paths, and custom artwork untouched. |

| UI-09 | Compact section headers use small right-side ? help, control hover tips, readable title-case labels and contrast including progress-modal headings. | Render GM Tools, dialogs, and chat on light/dark themes and test long title wrapping. |
| UI-10 | Both consoles automatically remember card/section state by type and existing message; no Card Management settings. Always suppress private GM roll placeholders. | Toggle old and new cards, reload, check GM and player views. |
| UI-11 | GM narration header Opening — Read Aloud; public header Scene Description. Suggested scenario heading uses Scenario N — Suggested. | Verify suggested scenes and separate GM/public cards. |
| UI-12 | Journal folders are console-specific; move the private recovery journal and managed identity folder beneath the corresponding console root without changing IDs or permissions. | Install/repair twice; verify existing personal documents untouched. |
| UI-13 | Compact Item Recovery & Distribution in one row with spaced control groups. | Check normal and narrow widths. |

## Adventure Console (AC)

| ID | Required behavior | Regression check |
|---|---|---|
| AC-01 | Daily travel and exploration resolve orientation before dependent misfortunes; respect region/habitat and configured probabilities; GM override and full-day or individual resolution available. | Force success and failure; check appropriate misfortune and encounter behavior, with no double day advance. |
| AC-02 | Stationary checks after first day, with Discreet/Vigilant tests and appropriate failure card; maintain consistent roll details and state. | Visit same site on day 1 and later days; force each check outcome. |
| AC-03 | Track discovered ruins, site cap and finds left; support sparse site, manual find adjustments and explicit GM override without accidental cap overrun. | Search a sparse and normal site to the cap; test override and manual adjustment. |
| AC-04 | Expedition day and travel/exploration/downtime counters, Start/End of Day and Search cards, confirmed reset and archive/history; display corrections do not rewind elapsed effects. | Advance each day type, correct displayed day and verify elapsed effects remain unchanged. |
| AC-05 | Party conditions support immediate and daily fixed/dice effects on attributes and Toughness, optional resistance tests/modifiers and documented recovery. | Apply condition to linked and unlinked PC; advance days and remove condition. |
| AC-06 | Track temporary and permanent corruption following documented Symbaroum rules; threshold/abomination warnings, fixed/dice changes, stigma assignment/removal/duration and GM correction. | Test below/at/above thresholds, permanent gain, recovery and expiry; compare native sheet. |
| AC-07 | Death tests linked to character, with modifier, manual Toughness zero option, success recovery and failure markers/reset as documented. | Exercise success/failure/reset and confirm correct character is changed. |
| AC-08 | Preserve native roll tables, GM journals, illustrated finds and original content libraries, with no inadvertent loss or duplication on reinstall. | Compare catalog IDs/counts and install twice; verify links, images and permissions. |

## Encounter Console (EC)

| ID | Required behavior | Regression check |
|---|---|---|
| EC-01 | Independent module; Library, Active Encounter, Encounter Editor/Builder, History and GM Tools; filter/search/roll eligible encounters and activate even while collapsed. Roll selection alone does not activate. | Select by region/habitat/challenge; roll and activate from collapsed entry. |
| EC-02 | Current phase clearly highlighted; allow nonlinear jumps and manage non-current statuses; preserve objectives, events, notes and progress. | Jump forward/back, resume, and check statuses and retained data. |
| EC-03 | Phase-specific read-aloud, private GM guidance, native actors/items/roll tables, contextual rewards, objectives, scaling and consequences. GM-only lifecycle/phase cards; separate player-facing content. | Run a sample from start to completion; verify privacy and phase context. |
| EC-04 | Manual and configured event triggers, objectives, counters and explicit elapsed/combat/day thresholds with no duplicate firing; GM adjudicates effects. | Trigger each condition, reload and verify events fire once. |
| EC-05 | Suspend, resume, complete, abandon, replay and archive; preserve notes/history and independent runs. | Suspend across multiple sessions and replay completed encounter. |
| EC-06 | SEEF JSON and ZIP imports/exports, validation, independent duplication, bundled assets and native document links, duplicate-ID skipping and bulk progress with per-package errors. | Import known and invalid ZIPs, duplicate, edit copied document, export and import into clean world. |
| EC-07 | No live AI dependency or API keys; optional external authoring kit. Bundled samples and separate collection remain documented. | Run standalone offline after installation; verify sample and collection links. |

| EC-08 | GM Tools: compact region/habitat line, integration checkbox and Connected status on one line, Party Roster with portraits/status and direct Manage Party link; Standalone editable, Out of Sync amber. Naming dropdown uses readable labels and per-copy override. Maintenance two rows with long-title tooltip. User Manual first, Creation Kit second. Remove redundant History Management and Card Management. | Render all states and test each control. |
| EC-09 | History uses compact one-line records and toolbar, one-line expanded stats, action icons and persistent log. Bottom note explains automatic archival of oldest 50 at over 100 resolved records. | Test long names, archiving, search, resume, deletion protection. |
| EC-10 | Combine Encounter Started with first phase card; subsequent phases have distinct cards; player narration separate. | Start, re-enter, suspend/resume, verify card count and privacy. |
| EC-11 | Document collection download, extraction, Library Import Packages, progress, per-package summary, skips/retry, and future weekly encounter import with screenshots. | Import valid and duplicate ZIPs; verify manual walkthrough. |

## Integration

| ID | Required behavior | Regression check |
|---|---|---|
| INT-01 | Both modules operate standalone; optional single-switch integration supports existing saved data. AC is expedition time authority when connected. | Test AC only, EC only, both connected and disconnected. |
| INT-02 | Sync persisted region, habitat, expedition day and party even when consoles are closed; allow current context for selection. Active encounter retains original context and participants unless explicitly edited. | Change roster/region; verify active encounter snapshot unchanged and library context refreshed. |
| INT-03 | Advance eligible active/suspended encounter deadlines with completed expedition days; local minutes/combat rounds do not advance expedition days; corrections do not replay elapsed days. | Advance days with window closed, suspend and resume; test local time and displayed counter correction. |
| INT-04 | Shared card preferences and shared recovery implementation behave consistently regardless of active modules; no cross-pool duplication. | Test all module enable/load order combinations and compare shared implementation versions. |

| INT-05 | Synchronize the authoritative AC roster immediately and on EC open, respect saved removals, exclude Party pseudo-actor, preserve participation status and active-run snapshots; distinguish Connected vs Synchronized vs Out of Sync. | Remove Party and a normal PC, toggle integration, reload and verify exact active roster. |

## Content and naming

| ID | Required behavior | Regression check |
|---|---|---|
| CNT-01 | Original encounter content rotates regions, type and challenge; supports read-aloud, GM guidance, stats, scaling, roll tables, rewards and artwork. Clearly label homebrew and verified official references. | Review new encounter against index and sample format; avoid repeats. |
| CNT-02 | Follow Symbaroum cultural naming conventions, specific barbarian clan published patterns and ordinary Ambrian naming; avoid overused names and accidental duplication of major published NPCs. | Review names against previous content and relevant published examples. |

## Documentation and release gate

| ID | Required behavior | Regression check |
|---|---|---|
| REL-01 | Preserve existing README organization, diagrams, graphics, badges, and installation links. Update relevant descriptions without flattening layout. | Compare before/after Markdown and rendered GitHub page. |
| REL-02 | Update affected GM journal, GitHub wiki and README as appropriate; include practical instructions, worked examples, and current screenshots of changed UI. Label mockups if not live screenshots. | Review docs against changed code and render sample pages. |
| REL-03 | Keep established latest manifest URLs, module IDs and native world data. Verify version, ZIP contents and manifest targets. Release only explicitly authorized module(s). | Compare manifests and release asset names; test installation and upgrade in backed-up test world. |
| REL-04 | Review performance, privacy, duplicate prevention, migration and retry behavior for touched workflows. Never report a test or release as passed without evidence. | Record automated/manual results, exact version/commit and known limitations. |
| REL-05 | Before any change, consult this baseline and affected documentation. Before release, mark applicable checks PASS/FAIL/NOT RUN with evidence; resolve failures or obtain explicit acceptance of limitations. Do not mark untested checks passed. | Attach dated regression report to release notes or change record. |

### Release report template

- Module(s), version(s), commit(s), test world/system version:
- Changed requirements:
- PASS (test evidence):
- FAIL (blockers):
- NOT RUN (reason/remaining risk):
- Documentation and screenshot verification:
- Manifest/package verification:
- Authorization and release scope:

