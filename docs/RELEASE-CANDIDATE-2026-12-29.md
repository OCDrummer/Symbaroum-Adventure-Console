# December 29, 2026 release verification and known limitations

This regular release, explicitly authorized by the maintainer for hands-on testing, contains currency allocation, duplicate package policy / conflict protections, maintenance, scoped sound settings, native actor metadata, and draft navigation/installation guide updates. The remaining limitations below are intentionally disclosed for hands-on testing.

| Check | Result | Evidence |
|---|---|---|
| Existing and targeted unit tests | PASS | Adventure: 61; Encounter: 89 |
| Adventure scripted smoke tests | PASS | Six scripts; standalone startup/repair, guide-note retention, previous workflows |
| JavaScript syntax | PASS | All scripts checked with node --check before package generation |
| Collection schema and workbook | PASS | 43 definitions; 15 worksheets; 134 images; workbook data matches definitions |
| Candidate module archive | PASS | Both packaging scripts completed and checked archive contents |
| Full native Foundry fresh-install and upgrade test | NOT RUN | Live Foundry v13 world with native system Items unavailable |
| Live multi-client currency, partial failure recovery, and concurrent edits | NOT RUN | Requires a live test world; removal retry and managed merge require further review |
| Import all older collection versions / live actor changes | NOT RUN | Exact previous-definition baseline and conservative checks added; full migration matrices remain unverified |
| Single encounter import duplicate behavior | NOT COMPLETE | Batch path updated; single editor path retains prior behavior |
| Full cross-console compactness and actual interface screenshot refresh | NOT COMPLETE | Documentation text/navigation updated; no new live Foundry screenshots |
| Unified EC Content Updates categories and AC all content types | NOT COMPLETE | Reviewed actor rebuild and partial catalog field review exist; full unified coverage remains incomplete |
| Publication and native GitHub Wiki sync | CI verification | Verify GitHub Actions outcome and release assets |

The maintainer explicitly authorized regular public release to permit testing despite these disclosed limitations. Automated test success does not establish live Foundry compatibility. Back up the Foundry world before upgrading.
