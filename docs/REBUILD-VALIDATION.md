# Rebuild validation

The rebuilt source is a validation candidate. The normal published manifest remains unchanged until release validation is complete. Use a backed-up disposable Foundry V13 Symbaroum world to verify live behavior, including earlier chat cards, permissions, hotbar artwork, roster changes, embedded item valuation, transfer/retry, identification, and separate character acquisitions.

The screenshots are generated from the actual console renderers using mocked Foundry data; the source/owned comparison is an illustrative item-sheet example derived from the valuation helper. They are not screenshots of a live Foundry world. The local execution environment lacks a Chromium executable; the existing non-publishing GitHub validation workflow has a Chromium installation step. Run the full release validation before publishing or changing the latest manifest.
