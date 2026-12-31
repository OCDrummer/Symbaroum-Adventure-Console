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
