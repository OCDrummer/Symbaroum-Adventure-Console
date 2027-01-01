# Symbaroum Adventure Console

The Adventure Console provides a centralized environment for travel, wilderness exploration, expeditions, ruins, discoveries, corruption and character conditions.

**Current public release: [1.1.52](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/latest)** · Foundry VTT 13–14 · Symbaroum 1e

**Compatibility:** Use these same module releases on Foundry v13 or v14. On v14, use Symbaroum 6.1.7 (or a compatible later system release); v13 does not require a core upgrade. Automated tests cover both API branches; the manifest retains v13 as the verified generation because a licensed live v14 world was not available for native runtime testing. Back up and test a copy of the world before a core upgrade.

### Install in Foundry VTT

Copy the manifest URL (use the copy control on the code block):

```text
https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/latest/download/module.json
```

In Foundry Setup, choose **Add-on Modules → Install Module**, paste the URL and install. Back up your world before upgrading. Enable the module in your Symbaroum world and open it as GM.

**Important — Allow Installation to Complete**

Content installation may take a little time. Keep Foundry VTT open and allow the process to finish without interruption.

**Wait until Foundry displays the installation completion messages before using the console.**



### Current build highlights

- Revised Console Sounds collection: 326 MP3s and spreadsheet-defined defaults; one discovery cue per generation action, and exclusive Vengeful Terrain audio in the Adventure Console. Existing settings are retained.

- Foundry v13/v14 compatibility boundary for native condition effects, table roll privacy and legacy console windows. Existing v13 behavior, module IDs and saved data formats are retained.
- **Auto-resize to Content** refits visible tabs and sections, including Sound Settings, keeping width and top-left position. Drag either window shorter to scroll; taller drags stop at natural content or the viewport. Click the handle to refit.
- Symbaroum 6.1.7 is required for Foundry v14. Automated API-contract and regression coverage; live Foundry v14 remains unverified. No world reset, content reimport or fresh console installation is required.

- Consistent compact Expedition Context, currency table alignment, and Session Notes with creation date and time.
- GM or PC death-test initiation from positive Toughness uses an explicit compact GM confirmation before setting Toughness to zero. PC requests require an active eligible owner.
- Stigmas reveal on assignment by default (saved preferences are retained); the GM can keep them hidden, then reveal with the eye control. Revealed assignments create a native Stigma: Name item. Direct removal, compact controls and aligned journal icons.
- Corruption Management counts all tracked rules, regardless of scheduling. Updated manuals, wiki and walkthroughs.


### Core capabilities

**Travel and expedition management**
- Automated daily travel and exploration sequences.
- Orientation tests with modifiers, character selection and GM overrides.
- Regional encounter probabilities and automated encounter generation.
- Misfortunes, environmental hazards and vengeful terrain.
- Bright, Wild and Dark Davokar, Ambria, mountains, waterways and the underworld.
- Expedition day tracking and historical activity logs.
- Individual event resolution or full-day automation.

**Ruin exploration and discoveries**
- Extensive library of ruins and exploration sites.
- Automated character search and stationary exploration checks.
- Tracking of maximum discoveries and remaining finds.
- Support for sparse exploration sites.
- Curiosities, mystical treasures, artifacts, books and debris.
- Illustrated discoveries with descriptions, mechanical effects and GM guidance.

**Character conditions and corruption**
- Centralized party management.
- Diseases, poisons, infestations and persistent conditions.
- Automated daily attribute and Toughness adjustments.
- Fixed-value and dice-based effects.
- Optional resistance tests and character sheet integration.
- Temporary and permanent corruption management.
- Visual corruption tracking and threshold warnings.
- Stigma assignment, management and removal.
- Abomination transformation guidance and notifications.

**Foundry integration and GM tools**
- Interactive chat cards with expandable details.
- Actor and item linking with drag-and-drop functionality.
- Controlled item revelation, distribution and identification.
- Player item requests and GM approval workflows.
- Direct access to content libraries and rollable tables.
- Actor-link auditing and management.
- Configurable automation and persistent settings.
- Integrated journals, illustrated content and user documentation.

### Extensive ready-to-use content

The Adventure Console includes hundreds of original and adapted content entries, packaged as native Foundry documents.

| **2,228** | **608** | **1,949** |
| :---: | :---: | :---: |
| Roll table results | Discoverable items | Journal pages |
| **44** | **68** | **50** |
| Native roll tables | Illustrated stigmas | Original abomination transformations |

[GitHub Repository](https://github.com/OCDrummer/Symbaroum-Adventure-Console) · [GM User Guide and Wiki](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki)

---

## Companion module and integration

**[Symbaroum Encounter Console](https://github.com/OCDrummer/Symbaroum-Encounter-Console)** helps the GM create, import and run extended encounters, tracking narrative phases, objectives, events, actors and rewards. It is a separate, optional module with its own library and persistent encounter state.

When linked, Encounter Console reads the expedition day, region, habitat and party managed in Adventure Console, shares automatic exclusions and common sound preferences, and can use the current location to filter the encounter library. It does not replace travel, ruin exploration, conditions or corruption management. Both can run independently; see the [Encounter Console documentation](https://github.com/OCDrummer/Symbaroum-Encounter-Console/wiki) for its complete workflow.

```mermaid
flowchart TD
    A["<b>ADVENTURE CONSOLE</b><br/>Travel • Exploration • Discoveries<br/>Conditions • Corruption • Misfortunes<br/>Party and Expedition Management"]
    B["<b>SYNCHRONIZED CONTEXT</b><br/>Party • Region • Habitat • Expedition Day"]
    C["<b>ENCOUNTER CONSOLE</b><br/>Extended Encounters • Narrative Phases<br/>Objectives • Events • Actors • Rewards<br/>Encounter Creation and Management"]
    A --> B --> C
    style A fill:#dce9df,stroke:#678e70,color:#172b1c
    style B fill:#eeeeee,stroke:#888888,stroke-dasharray:4 3,color:#222222
    style C fill:#f2e6d1,stroke:#b08b50,color:#382b17
```

## Download statistics

[![Module ZIP downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FOCDrummer%2FSymbaroum-Adventure-Console%2Fmain%2Fstats%2Fdownloads.json&query=%24.total&label=Module%20ZIP%20downloads&color=blue)](stats/README.md) [![Latest release ZIP downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FOCDrummer%2FSymbaroum-Adventure-Console%2Fmain%2Fstats%2Fdownloads.json&query=%24.latest_downloads&label=Latest%20release%20ZIP%20downloads&color=brightgreen)](stats/README.md) [![GitHub stars](https://img.shields.io/github/stars/OCDrummer/Symbaroum-Adventure-Console?label=GitHub%20stars)](https://github.com/OCDrummer/Symbaroum-Adventure-Console/stargazers)

[View downloads by version, latest counts, and seven-day trends](stats/README.md). Statistics are refreshed daily via GitHub Actions and count only installable module ZIP files, not manifests or supplementary files. Downloads include updates and repeat downloads; they are not unique users.

## Compact expedition workflow

Use **Adventure** for Orientation, travel events, treasure and direct tables; **Exploration** for a ruin search; **Conditions** for health and ongoing effects; **History** for records; **GM Tools** for configuration. The header’s **Advance Downtime Day** completes one day without generating travel or search events. It is not an extra daily step after travel or exploration.

## Included Content

| Contents | Count |
|---|---:|
| Journal entries | 34 |
| Journal pages | 1,949 |
| Native roll tables | 44 |
| Table results | 2,228 |
| Native find Items | 608 |
| Bundled find artwork | 186 |
| GM guide pages | 13 |

The guide includes probability references, excavation examples, interface examples, 19 GM chat examples, and a condition reference with progression, recovery, treatment, parasite rules and worked examples for every tracked condition type. See the GM User Guide in Foundry for detailed instructions and [docs](docs/) for installation macros and reference material.



## Documentation

[GitHub Wiki](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki) · [Wiki source pages](wiki/Home.md)

Package v42 adds the standalone **Actor Link Audit**, unified Discovered Ruins, shared region/habitat controls, consistent expedition time terminology, and explicit GM correction of accidental abomination transformations. See the [GM Tools handbook](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki/GM-Tools), [Actor Link Audit](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki/Actor-Link-Audit) and [Understanding Time and Day Counters](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki/Understanding-Time-and-Day-Counters).

## Recent changes

### 1.1.52 — Console Sounds and discovery batching

- Foundry VTT v13–v14 support retained; existing module IDs, campaign data and settings preserved.
- 326 supplied MP3s, including eight Vengeful Terrain files, and the revised two-tab default workbook. Adventure Console has 40 events; Encounter Console has 25.
- Adventure Console plays only the Vengeful Terrain cue for a resolved automatic elemental follow-up; standalone Vengeful Terrain also plays the cue. The compact combined card retains both rolls.
- Manual multi-find generation plays one exclusive ordinary or rare discovery cue per action, with separate later actions eligible to sound again. Existing explicit sound values remain unchanged.
- [Console Sounds collection](https://github.com/OCDrummer/Symbaroum-Encounter-Console/releases/tag/sound-collection-v1.1.0) includes the revised workbook and audio; the downloadable asset is Console Sounds.zip.

### 1.1.51 — Foundry v13/v14 support and bounded resizing

- Foundry v13/v14 compatibility boundary for native condition effects, table roll privacy and legacy console windows. Existing v13 behavior, module IDs and saved data formats are retained.
- **Auto-resize to Content** refits visible tabs and sections, including Sound Settings, keeping width and top-left position. Drag either window shorter to scroll; taller drags stop at natural content or the viewport. Click the handle to refit.
- Symbaroum 6.1.7 is required for Foundry v14. Automated API-contract and regression coverage; live Foundry v14 remains unverified. No world reset, content reimport or fresh console installation is required.

## Bug Reports & Suggestions

Feedback is welcome! If you encounter a problem, have an idea for a new feature, or see an opportunity to improve the workflow, please use the GitHub Issues page for this module.

- [Report a bug](https://github.com/OCDrummer/Symbaroum-Adventure-Console/issues/new?template=bug_report.md)
- [Request a feature](https://github.com/OCDrummer/Symbaroum-Adventure-Console/issues/new?template=feature_request.md)
- [Browse bug reports](https://github.com/OCDrummer/Symbaroum-Adventure-Console/issues?q=is%3Aissue%20label%3Abug) · [Browse feature requests](https://github.com/OCDrummer/Symbaroum-Adventure-Console/issues?q=is%3Aissue%20label%3Aenhancement)

For bug reports, include your module, Foundry VTT and Symbaroum system versions, whether integration is enabled, steps to reproduce, expected and actual results, and relevant screenshots or error messages. For suggestions, describe what you would like to change and how it would help your game. Please check existing issues before posting, and remove sensitive or private campaign information from attachments.

[**Full build history and release notes**](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki/Build-History)
