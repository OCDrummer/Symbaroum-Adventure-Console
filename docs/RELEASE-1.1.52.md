# 1.1.52 — Console Sounds, discovery batching and terrain audio

- Foundry VTT v13–v14 support retained; existing module IDs, campaign data and settings preserved.
- 326 supplied MP3s, including eight Vengeful Terrain files, and the revised two-tab default workbook. Adventure Console has 40 events; Encounter Console has 25.
- Adventure Console plays only the Vengeful Terrain cue for a resolved automatic elemental follow-up; standalone Vengeful Terrain also plays the cue. The compact combined card retains both rolls.
- Manual multi-find generation plays one exclusive ordinary or rare discovery cue per action, with separate later actions eligible to sound again. Existing explicit sound values remain unchanged.
- [Console Sounds collection](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/sound-collection-v1.1.0) includes the revised workbook and audio; the downloadable asset is Console Sounds.zip.

### Upgrade

Use the existing latest manifest. Back up first and wait for the completion message in Foundry. v14 requires Symbaroum 6.1.7 or a later compatible system. No reimport or reset is required.

### Validation

Publication is gated on automated regression and Chromium renderer fixtures, archive/manifest validation and Wiki synchronization. Native Foundry multiplayer and live v14 world testing are not available; v13 remains the verified manifest generation.
