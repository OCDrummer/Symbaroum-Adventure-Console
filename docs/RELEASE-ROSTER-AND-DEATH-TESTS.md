# Release verification — December 2026

This build changes roster selection, item transfers and identification, event cues, and compact interface controls. Automated tests use mocked Foundry documents and deterministic rolls, not a connected Foundry world. Back up before updating.

| Coverage | Validation |
|---|---|
| Automatic roster selection, exact exclusions, explicit NPC membership, token document resolution, standalone snapshot | Automated helper and integration tests |
| Ordinary/rare cue selection and hidden identity sound routing | Automated event tests |
| Item claim, transfer, recovery, and identity journal | Existing automated tests |
| Death episode/card rendering and player authorization (Adventure) | Automated helper tests |
| Manifest, ZIP integrity and bundled content | Release workflow verification |
| Actual two-client popup, live audio, actor sheets, stale/deleted cards, visual layout, migration | **Not yet verified in a live Foundry world** |

Previously known limitations around interrupted currency recovery, single-encounter editor duplication and complete maintenance coverage remain. Older untracked messages cannot be reliably identified for reversal. See the new walkthroughs for a practical live-world regression checklist.
