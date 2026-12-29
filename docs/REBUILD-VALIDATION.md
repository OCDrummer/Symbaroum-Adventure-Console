# Rebuild validation and deployment

Version 1.1.36.

- PASS: local automated regression suite (49 tests plus catalog, installer, console action and actor/link walkthroughs).
- The release workflow regenerates the illustrated handbook, checks all automated tests and package integrity, and verifies the latest release asset bytes and Wiki synchronization.
- Screenshots are captured from real module renderers with mocked Foundry documents, not a live Foundry campaign. Local Chromium could not launch; browser capture is performed in release CI.
- NOT RUN locally: live Foundry V13 GM/player multi-client checks, including audio playback and owner targeting, legacy item valuation, card permissions and death confirmation. The module owner requested a build for testing in Foundry; use a backup and disposable world before updating a campaign.
