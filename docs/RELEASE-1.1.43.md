# Adventure Console 1.1.43 — release verification

## Automated release gate

| Check | Result | Evidence |
|---|---|---|
| Native JavaScript syntax, engine and recovery regression checks | PASS | Node syntax checks, six standalone regression programs and Node test suite. |
| Roster and automatic exclusions | PASS (automated) | Exact-name normalization, manual Actor/NPC membership, token-to-world-Actor resolution, no duplicates, hidden integration when companion is absent, separate exclusion section. |
| Valuation catalog | PASS (data inspection) | All 608 find definitions inspected for price or explicit appraisal. 100 book templates gain original 1d10+10 appraisal. Unique unappraised artifacts, numeric quality variants, six condition-dependent trophy values, fixed and existing variable prices retained. |
| Search-day audio and shared settings | PASS (automated) | Exclusive ordinary/rare decision, GM-only concealed discovery, standalone namespace versus linked shared namespace, playback queue, missing/failed audio handling. |
| Expedition day, conditions, recovery, cleanup and history | PASS (automated) | Existing comprehensive regression programs, including interrupted/resumed operations and time contract. |
| Public release, archive and illustrated handbook | CI release gate | GitHub Actions runs capture scripts, syntax checks, all regression tests and archive/manifest validation before publishing; verifies latest release and downloads archive. |
| Live Foundry VTT v13 closed-window integration, actual audio, GM/player interactions, layouts and migration | NOT RUN | No licensed live Foundry installation or user's world is accessible here. Use a backed-up test world before upgrading your campaign. The reported getComputedStyle failure was addressed by avoiding legacy setPosition resizing, not reproduced in live Foundry. |
| Local browser screenshot capture | NOT RUN locally | Chromium executable unavailable on the local executor; GitHub Actions installs Chromium and must pass the browser capture and layout checks. |

User explicitly authorized regular public releases after automated verification, with the live-world testing limitation documented.

## GM smoke checklist after installing both releases

1. Standalone: type a name or drop an Actor/Token into Find and Add Character. Add identical member again: no duplicate. Add automatic exclusion via textbox and remove with ×; a saved roster is unaffected.
2. Link in Encounter Console. Change exclusions from either window (including with Adventure closed), verify synchronized roster, day and region. Unlink and verify Encounter retains local party; open Encounter Console independently.
3. Configure distinct discovery sounds to GM. Resolve search day with ordinary finds, then with a rare reward; exactly one cue each. Verify GM and player settings, secrecy and separate receipt audio. Try both standalone and linked.
4. Advance a downtime day, change tab and collapse sections; red getComputedStyle error should not recur. Inspect condition/stigma input alignment, history empty navigation and search-day chat header.
5. Assign two copies of the same variable-value item independently; check Cost and description on each, leave source unchanged. Verify unique/conditional items and existing grants are preserved.
