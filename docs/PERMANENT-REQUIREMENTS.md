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


- Journal organization: all installation and repair paths must reuse one canonical top-level module folder per document type. Upgrades consolidate verified module-owned duplicate journal roots in place, preserving document UUIDs, content, and permissions. Delete only empty verified duplicate roots; never delete similarly named unflagged folders.

- Live recovery-card layout regression: journal and true-identity controls must be small inline icons aligned to the right of clickable names (light on colored headers), not full-size vertically stacked buttons. Assign/Reveal/Manage actions form a compact left-aligned icon group in the colored item header, including when fully assigned. Apply render-time normalization to existing chat cards, preserve GM-only permissions, tooltips and functionality. Check ordinary/concealed, available/assigned and long titles in narrow Foundry chat.

- Recovery journal links: GM-only header and true-identity book icons must open the associated native journal or exact catalog page, including existing assigned cards. Use explicit UUID, identity journalCard, managed flags and encounter reward link fallback; do not silently fail on stale/missing references. Test Fine Sand Hourglass → Artifacts:13 (Xtala’s Hourglass), page selection, missing references, and player privacy. No ownership or document identity changes.

- Distinguish sharing a recovery discovery from identifying an item: GM header toolbar must have an icon-only Reveal Item action with a distinct share icon (fa-share-nodes) and explicit mouseover/accessible label; the identity eye (tooltip Reveal True Identity) belongs beside the GM-only true object name, not the mundane header or footer. Once identified, the conceal eye belongs beside the revealed object title. Keep identification available for assigned physical copies. For already public discoveries show Visible to Players, not an unexplained missing button; recover a native reveal that left the private claim ledger unsynchronized. Sharing must never disclose hidden identity or GM-only details. Keep the journal icon beside the title on the right, and group Assign, Reveal and Manage icons on the left beneath discovery details; allow wrapping at narrow widths. Test private/public, ordinary/hidden, assigned, and player-only views.

- Recovery card subsection headings (Artwork, Assignments, Powers, True Identity, Roll Details) use the same compact 12px weight and aligned chevrons/padding. Share action uses only the distinct icon and Reveal Item to Players tooltip; retain public status text.

- Approved universal item-card toolbar: all recovery categories use a single left-aligned action group in the colored header, ordered Assign/Claim, Share, Manage Distribution (gear last, no right-side float). Actions are accessible when collapsed, including old chat cards; GM-only true identity and journal actions stay separate.

- Identification preview journal links must be side-specific: open the ordinary item sheet from its name, show a mundane journal icon only if a separate valid mundane journal exists, and show the true artifact journal beside its true title. Never repeat a single journal UUID in both columns; reverse the correct link placement on conceal. Keep icons inline and GM-only. Test Fine Sand Hourglass → Xtala’s Hourglass with a single catalog reference and independently linked pairs.

- Identification request cards use one GM-only compact Review Identification (clipboard-check) icon on the right of the item name. Remove the Actions placeholder and inline approve/deny icons; the review popup contains the only Approve/Decline decision controls. Preserve pending, completed, and player-only states, automatic GM popup and reopening behavior, including older pending cards.

- Identity-specific valuation (critical live regression): never carry a mundane realized price or formula into a distinct revealed item, even when both formulas happen to match. Use the true template fixed cost, independently realized variable cost, or blank Cost plus unappraised value description. Retain the separate once-rolled ordinary and true values in each physical grant so conceal/reveal round trips and transfers never reroll. For Fine Sand Hourglass 14 each → Xtala’s Hourglass, true Cost is blank and value line is Unique item; unappraised. Repair only verified unchanged prior-build contaminated acquired copies in place (receipt, formula, numeric result, inventory fingerprint), preserve other items and GM edits, and flag ambiguous items for review. Test unappraised, fixed, variable, same-formula, multiple copies, reload/retry and conceal.

- Successful identification cards: the previous item name is historical text; the result name is the sole clickable name and opens the exact realized owned physical copy, never a source template. Persist a non-secret physical grant reference to resolve changed embedded IDs after conceal/reveal and transfers, enforce actor ownership on every click, and migrate older authorized successful cards without duplicating inventory. Report unavailable items visibly.

- Sound Settings (both consoles): compact per-event file picker, clear, volume percentage, audience (Player / GM / All Players / None), and local GM-only Test. Ten optional events: identity reveal, item received, encounter discovered, encounter started, corruption threshold, abomination warning, death test success/failure, encounter completed, rare treasure. Blank file, None or zero volume is silent. Player is an affected actor's active owner (the requesting owner for identification); no affected actor means no Player sound. GM and All Players are exclusive audiences. Defaults do not broadcast private events; configuring All Players intentionally announces the event. Use shared preferences when AC is active, standalone EC preferences otherwise. Queue playback per listening client, waiting for the previous cue to end plus 350 ms, including previews; never replay past events on reload. Trigger only committed new actions, not failed tests, rejected claims, resumed encounters or opening chat cards (death-test failures have their deliberately configured cue). Test with two independent player clients and GM, both consoles, consecutive actions, unset files and bad audio.

- AC Adjust Finds uses a narrow centered numeric field, starting at zero and resetting to zero after a successful adjustment. Applying zero is a strict no-op (no changes to site, counts, history, chat or persistence). Preview zero as No Change; retain signed adjustment and negative confirmation.

- Automatic and batch discovery sharing: GM Tools → Item Recovery & Distribution has Automatically Reveal Finds, off by default; affects future finds only. Reveal All Items appears only on GM-only completed travel/search/downtime/day-complete cards or resolved encounter (Completed/Abandoned) cards with outstanding unrevealed discoveries from that exact elapsed day or encounter run. Confirm bulk sharing, retain individual share actions, hide when none remain, keep item identity, approval/assignment rules, private roll/guidance and source permissions unchanged. Never infer a legacy Adventure find’s day if not recorded; share individually instead. Verify separate days, repeat runs, partial failures, player view, reload, and both settings modes.

- Persistent Death Tests (AC): GM Tools → Death Test Rolls defaults to GM Rolls; Player Rolls allows GM to send one card to the owner of an eligible party character at zero Toughness. One GM-authored card per dying episode contains the exact roll history, signed modifier (default zero, retained on subsequent rolls), three failure skulls and status. Authenticate owner and active GM, check episode/revision and reject duplicate/stale/terminal rolls; natural 1 and 20 precede modifier, 2–10 unchanged, 11–19 failure, third failure or natural 20 stops rolling and immediately notifies GM. GM confirms death on same card, then mark party member Dead, preserve inventory and history. Reset/reversal closes old card. First failure, second failure, fatal result and recovery use independent sound settings (fatal default Everyone, including GM; silent with no file; never repeat on confirmation). Native-sheet count sync preserves known card roll history; external native dice are not reconstructed. Verify live multi-client, closed console request, retry, modifier, recovery and confirmation. This supersedes the earlier generic death-failure cue and ten-event count (now twelve).

- Death Test roll controls, modifier and compact right-side ? show the natural 1/20 exceptions, effective 2–10 and 11–19 ranges, 3-failure GM confirmation, and signed modifier clamping.
