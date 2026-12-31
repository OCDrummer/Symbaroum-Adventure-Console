# Release 1.1.49

### 1.1.49 — Stable window sizing and expanded sound events

- Click-to-fit preserves width and top-left position; tab changes fit automatically by default (per-GM preference). Manual resizing stays available; expanding a section does not auto-resize.
- Compact aligned Display Settings and 14px sound checkboxes, with dark enabled category names and muted disabled names.
- 38 sound categories in gameplay order: three mutually exclusive day advances, Currency Removed, Item Claim Denied, and Condition Progressed.
- Updated GM handbook, Wiki, walkthroughs, screenshots and regression checklist. Foundry v13 remains the supported core; Symbaroum 6.1.7 source reviewed.

See GM Tools and the time and currency walkthroughs for the precise triggers. No new sound files supplied. Live Foundry multi-client tests, including Symbaroum 6.1.7, have not been run.

## Release verification

- PASS: 91 local Node regression tests (mocked Foundry APIs); all standalone gameplay/actor/item/scaling/cleanup and installer-smoke scripts passed.
- PASS: explicit denial vs automatic closure, recipient deduplication, actual currency removal, sound ordering, fit geometry and display defaults. Travel/Search/Downtime actual resolution and reused Orientation tested.
- PASS: reviewed Symbaroum 6.1.7 upstream source changes; native data field dependencies retained in reviewed paths. This is not a live compatibility certification.
- Release gate: hosted browser regression using actual shared styles and mock window API, generated renderer screenshots, documentation rebuild, manifest/archive verification, and Wiki publish.
- NOT RUN: live v13 world and multi-client audio, native actor sheets/effects and actual Foundry window positioning; no v14 support claimed.
