# 1.1.51 — Foundry v13/v14 support and bounded resizing

- Foundry v13/v14 compatibility boundary for native condition effects, table roll privacy and legacy console windows. Existing v13 behavior, module IDs and saved data formats are retained.
- **Auto-resize to Content** refits visible tabs and sections, including Sound Settings, keeping width and top-left position. Drag either window shorter to scroll; taller drags stop at natural content or the viewport. Click the handle to refit.
- Symbaroum 6.1.7 is required for Foundry v14. Automated API-contract and regression coverage; live Foundry v14 remains unverified. No world reset, content reimport or fresh console installation is required.

### Upgrade

Use the existing latest manifest on Foundry v13 or v14. Keep Symbaroum 6.1.7 or later compatible version for v14. Back up first and wait for module installation completion in Foundry. Existing campaign data, module IDs, sound settings, encounter collection and integration are retained. Previous stable releases remain available.

### Validation

Release CI gates publication on syntax, automated regression, real Chromium layout fixtures, complete archive/manifest integrity and Wiki synchronization. Generation-specific API and controller tests exercise both branches. Native Foundry v14 world or multi-client runtime was not available; v14 is enabled, with v13 retained as the manifest verified generation. Test a copied world before a core upgrade.
