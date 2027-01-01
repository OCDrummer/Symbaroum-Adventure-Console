# Rebuild validation and deployment

Version 1.1.37 — V13 audio-playback hotfix.

- PASS: local automated regression suite (52 tests; seven sound tests covering native Sound creation and loading, actual completion, queue spacing, streamed-audio ending, silence, errors, settings and recipient privacy).
- The release workflow reruns syntax, full test and packaging checks, verifies published manifest and module archive bytes, and regenerates the illustrated handbook and Wiki.
- NOT RUN: playback of the user's selected file inside their actual Foundry V13 world, or multi-client GM/player delivery. The audio API contract was verified against Foundry V13 public documentation and exercised with mock Sound objects. The user authorized this deployment for live testing. No reinstall or world reset is required.

## 2026-12-31 sound and interface release gate

- [x] Shared 40-event registry, 32 Adventure / 19 Encounter, five audiences, master/individual gating, queue completion plus 350 ms and hidden-recipient tests.
- [x] Committed encounter state-diff tests: start, resume, suspend, complete, abandon, phase transitions, event and objective changes.
- [x] Existing JavaScript automated suites evaluated locally; release CI repeats them and validates packaged artifacts. Adventure standalone travel/terrain/actor/currency/recovery and installer smoke checks passed.
- [ ] Live Foundry GM/player multi-client audio, image popouts, resizing and real-world runtime verification: not accessible in the build environment.
- [ ] Updated renderer screenshots and packaging must pass the hosted release workflow. No new audio files are bundled.

## Sound Collection release validation — 2026-12-31

- PASS: independent public Sound Collection workflow verified all 318 MP3s, ZIP integrity, the enclosed workbook and byte-identical downloaded asset; no change to the latest module tag.
- PASS: 39 AC / 25 EC mappings, category order, SHA-256 verification, all audio files unique, native defaults enabled, explicit blanks and master switch preserved.
- PASS: automated actual AC day-action tests and shared regression tests (cue ordering, deduplication, ownership/receipt, approval/reveal, artwork targeting, window geometry).
- PASS: local install archive integrity and catalog links after restoring existing artwork; no encounter artwork regenerated.
- NOT RUN locally: native multi-client Foundry v13 / Symbaroum 6.1.7 play, artwork popout close, browser audio unlock and window behavior. Updated screenshot capture and published Wiki are release-workflow gates; EC collection-specific tests use the existing independently published Encounters Collection.

## 1.1.51 — Dual core compatibility and window resizing (2026-12-31)

- PASS (local): module JavaScript syntax, generation-aware native effect and private table option contract tests, v13/v14 namespace fallback, window geometry, pointer gesture, section toggle and saved display preference mocks. Existing AC installer/controller regression checks also passed, including strict v14 effect creation, progression and removal.
- Hosted release workflow gates publication on regenerated illustrated handbook/screenshots, Chromium layout tests, full regression suites and package integrity, then verifies the regular release, manifest, archive and wiki.
- NOT RUN: native Foundry v13/v14 client-server worlds or licensed multi-client runtime. Local Chromium binary is unavailable; hosted CI performs browser-layout fixture checks. Manifest permits 13–14 but retains verified 13 until actual live v14 verification. Existing user data and prior stable release remain intact.

## 1.1.52 — Console Sounds revision and discovery batches

- PASS: all 326 audio files match the supplied SHA-256 list and all 40 Adventure / 25 Encounter workbook mappings resolve. The Vengeful Terrain workbook filename typo was normalized to the existing filename convention.
- PASS: actual Adventure controller tests cover standalone and triggered Vengeful Terrain, all 12 region/elemental combinations, combined chat result, day cue ordering, and one discovery cue per multi-item generation action (including independent later actions).
- PASS: shared sound event registry tests exercise existing explicit silence and custom paths, shared integration preferences, audience selection and queue spacing.
- NOT RUN: native licensed Foundry v13/v14 world and multi-client audio. Local Chromium executable unavailable; hosted workflow must run browser fixtures before publication.
