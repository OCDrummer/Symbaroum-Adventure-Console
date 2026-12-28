Symbaroum Adventure & Encounter Consoles
Integrated GM tools for Symbaroum 1e and Foundry VTT v13
The Symbaroum Adventure Console and Symbaroum Encounter Console are complementary modules designed to streamline game preparation, automate complex game mechanics, reduce administrative overhead, and provide Game Masters with more time to focus on storytelling and player engagement.

Both modules embrace the atmosphere and mechanics of Symbaroum while providing extensive content, configurable automation, integrated Foundry functionality, and compact, interactive interfaces. They can be used independently or together to provide a more comprehensive campaign management experience.
1. Symbaroum Adventure Console
The Adventure Console provides a centralized environment for managing travel, wilderness exploration, expeditions, ruin exploration, discoveries, corruption, and character conditions. It combines automated game mechanics with extensive content libraries while allowing the GM to retain control over how events unfold.
Core capabilities
Travel and expedition management
- Automated daily travel and exploration sequences.
- Orientation tests with modifiers, character selection and GM overrides.
- Regional encounter probabilities and automated encounter generation.
- Misfortunes, environmental hazards and vengeful terrain.
- Support for Bright, Wild and Dark Davokar, Ambria, mountains, waterways and the underworld.
- Expedition day tracking and historical activity logs.
- Individual event resolution or full-day automation.
Ruin exploration and discoveries
- Extensive library of ruins and exploration sites.
- Automated character search and stationary exploration checks.
- Tracking of maximum discoveries and remaining finds at individual sites.
- Support for sparse exploration sites.
- Extensive libraries of discoverable content, including curiosities, mystical treasures, artifacts, books and debris.
- Illustrated discoveries with descriptions, mechanical effects and GM guidance.
Character conditions and corruption
- Centralized party management.
- Management of diseases, poisons, infestations and other persistent conditions.
- Automated daily attribute and Toughness adjustments.
- Fixed-value and dice-based effects.
- Optional resistance tests and character sheet integration.
- Temporary and permanent corruption management.
- Visual corruption tracking and threshold warnings.
- Stigma assignment, management and removal.
- Abomination transformation guidance and notifications.
Foundry integration and GM tools
- Interactive chat cards with expandable details.
- Actor and item linking with drag-and-drop functionality.
- Controlled item revelation and distribution.
- Player item requests and GM approval workflows.
- Direct access to content libraries and rollable tables.
- Actor-link auditing and management.
- Configurable automation and persistent settings.
- Integrated journals, illustrated content and user documentation.
Extensive ready-to-use content

The Adventure Console includes hundreds of original and adapted content entries, packaged as native Foundry documents.
2,228
Roll table results

608
Discoverable items

1,949
Journal pages

44
Native roll tables

68
Illustrated stigmas

50
Original abomination transformations




# Symbaroum Adventure Console

An unofficial GM module for Symbaroum TTRPG on Foundry Virtual Tabletop. The console brings regional travel, encounters, ruin discovery, excavation and treasure generation into a single workflow and provides native roll tables, illustrated player-facing finds, and reference journals for the GM. The module includes hundreds of new Curiosities, Mystical Treasures, Artifacts, Encounters, and more.

The compact user interface enables the GM to manage Travel, Encounters, Enemies, Special Terrain, Curiosities, Artifacts, and Mystical Items quickly and seamlessly -- automating game mechanics and enabling smooth gameplay in one convenient interface.

## Unidentified finds

Discover, share, distribute and identify every associated mystical treasure or artifact using its ordinary counterpart. Identification is independent per physical Item, with a private GM approval and native Symbaroum Item replacement. See the [illustrated identification walkthrough](wiki/Item-Recovery-and-Distribution.md).

## Download statistics

[![Module ZIP downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FOCDrummer%2FSymbaroum-Adventure-Console%2Fmain%2Fstats%2Fdownloads.json&query=%24.total&label=Module%20ZIP%20downloads&color=blue)](stats/README.md) [![Latest release ZIP downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FOCDrummer%2FSymbaroum-Adventure-Console%2Fmain%2Fstats%2Fdownloads.json&query=%24.latest_downloads&label=Latest%20release%20ZIP%20downloads&color=brightgreen)](stats/README.md) [![GitHub stars](https://img.shields.io/github/stars/OCDrummer/Symbaroum-Adventure-Console?label=GitHub%20stars)](https://github.com/OCDrummer/Symbaroum-Adventure-Console/stargazers)

[View downloads by version, latest counts, and seven-day trends](stats/README.md). Statistics are refreshed daily via GitHub Actions and count only installable module ZIP files, not manifests or supplementary files. Downloads include updates and repeat downloads; they are not unique users.

## Supported Foundry Versions

This module has been tested on Foundry V13.

## Installation

**Foundry VTT 13** • **Symbaroum game system** • **Module version 1.1.33**

From Foundry's Setup screen, select **Add-on Modules → Install Module** and enter this manifest URL:

```text
https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/latest/download/module.json
```

Alternatively, download the ZIP from [Releases](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases) and extract the `symbaroum-adventure-console` folder into your Foundry User Data `Data/modules` directory.

Back up your world, enable **Symbaroum — Adventure Console**, and open the world as GM. World content installs automatically; no installer macro or confirmation is required. Wait for the completion notification. Interrupted installations retry automatically and resume on the next GM load. Run the macro of the same name from the Macro Directory or hotbar. Click the same macro again to close the console, and again to reopen it with its saved preferences. The toggle waits for active operations to complete. The GM User Guide is in the module's journal folder.

## Version 1.1.33 (Package v50)

Stable update for installations of 1.1.32-rc.1. All console features and illustrated GM workflows from Package v49 are retained.

## Version 1.1.32 (Package v49)

Compact, consistent GM and player cards; private item recovery, identification and distribution; linked Death Tests; grouped conditions, stigmas and corruption; expedition and encounter archives; and refreshed illustrated GM walkthroughs.

## Version 1.1.29 (Package v46)

Protected Item Recovery: reveal a found item without sharing its source. Assign, claim, approve, distribute quantities, undo intact assignments. [Illustrated walkthrough](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki/Item-Recovery-and-Distribution).

## Version 1.1.28 (Package v45)

Optional Encounter Console launcher and [step-by-step integration guide](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki/Encounter-Console-Integration). One connection switch in Encounter Console; existing saved expedition flags remain compatible. Contextual button guidance, native duplicate-link confirmation, explicit Remove Link / Stop Ignoring and viewport-bounded audit. Updated GM User Guide, wiki and browser-rendered examples.

## Version 1.1.27 (Package v44)

Renamed the displayed module, console window and managed launcher to Symbaroum Adventure Console. Existing module ID, world data and customized launcher names are preserved.

## Version 1.1.26 (Package v43)

Open **GM Tools → Options → Actor Link Audit** and scan once. Review duplicate choices when useful. The [audit guide](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki/Actor-Link-Audit) covers saved links and exceptions. The [chat guide](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki/Chat-Examples) explains combined terrain results, rejected danger rolls, and the distinction between expedition and site days.

## Version 1.1.25 (Package v42)

- **v42:** responsive compact party dashboard with collapsible legend; color-coded threshold markers; consistent add/edit forms; consolidated Edit Character Stats; protected tracking-mode transitions and separate party/PC scene-end confirmations; improved recovery cards; compact transient progress and no redundant Close button.
- **Official corruption mechanics:** Symbaroum 1e core pp. 176–177 and official errata v1.1.4; total vs permanent threshold, permanent consequence on gains, expiry/recovery, and GM review of external changes. Original narrative content is optional.
- **Adventure:** numbered day banners, travel workflow, optional pending manual day completion.
- **Exploration:** ruin management and saved sites, searches, stationary tests and finds.
- **Conditions:** compact party health, immediate/daily diseases and infestations, independent attribute and Toughness changes, fixed/dice corruption additions and reductions, optional Resolute tests and modifiers, threshold and abomination warnings, individual stigma management.
- **GM Tools:** centralized roster, travel/exploration/cumulative and consecutive downtime counts, optional history with confirmed clearing, archived log/export, treasure and direct tables.
- 68 illustrated stigma entries (18 paraphrased published examples and 50 original) plus 50 original abomination transformations with original narration and GM guidance.
- GM journal and wiki organized by tab and function with illustrated examples and practical walkthroughs.
- Complete or review interrupted operations before upgrading. Back up your world. Retained data migrates; changing display day counters does not rewind elapsed condition time.

See the [Wiki](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki) for instructions and examples. The release includes the companion corruption catalog workbook.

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

