# Rebuild validation and deployment

Version 1.1.37 — V13 audio-playback hotfix.

- PASS: local automated regression suite (52 tests; seven sound tests covering native Sound creation and loading, actual completion, queue spacing, streamed-audio ending, silence, errors, settings and recipient privacy).
- The release workflow reruns syntax, full test and packaging checks, verifies published manifest and module archive bytes, and regenerates the illustrated handbook and Wiki.
- NOT RUN: playback of the user's selected file inside their actual Foundry V13 world, or multi-client GM/player delivery. The audio API contract was verified against Foundry V13 public documentation and exercised with mock Sound objects. The user authorized this deployment for live testing. No reinstall or world reset is required.
