# Symbaroum Adventure & Encounter Consoles

**Current public release: [1.1.42](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/latest)** · Foundry VTT 13 · Symbaroum 1e

### Install in Foundry VTT

Copy the manifest URL (use the copy control on the code block):

```text
https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/latest/download/module.json
```

In Foundry Setup, choose **Add-on Modules → Install Module**, paste the URL and install. Back up your world before upgrading. Enable the module in your Symbaroum world and open it as GM.

**Important — Allow Installation to Complete**

Content installation may take a little time. Keep Foundry VTT open and allow the process to finish without interruption.

**Wait until Foundry displays the installation completion messages before using the console.**


**Testing note:** Automated regression checks pass. Live Foundry VTT v13 migration, GM/player popup and audio behavior, interrupted transactions, the single-encounter editor duplicate path, and full maintenance coverage require further testing. Use a backed-up test world. See the [release verification report](docs/RELEASE-ROSTER-AND-DEATH-TESTS.md).

### Current build highlights

- Manual world Actor/NPC and token-backed roster membership in both standalone consoles; configurable automatic-party name exclusions with a named preview; linked roster synchronization.
- Independent discovery and receipt sounds; concealed rare rewards are indistinguishable from mundane receipts.
- New owner receipts, identification retry after transfer, tracked transformation-card reversal.
- Compact GM/PC death tests with private owner popup, aligned skulls, modifiers, separate 1d4 recovery, and start-of-day reminders; compact maintenance and scaling controls.

**Walkthroughs:** [Party, discoveries and item ownership](wiki/Party-Discovery-and-Ownership.md) · [Death tests](wiki/Death-Tests.md) · [Time counters](wiki/Understanding-Time-and-Day-Counters.md)

### Integrated GM tools for Symbaroum 1e and Foundry VTT v13

The **Symbaroum Adventure Console** and **Symbaroum Encounter Console** are complementary modules designed to streamline game preparation, automate complex game mechanics, reduce administrative overhead, and provide Game Masters with more time to focus on storytelling and player engagement. Both can operate independently or together.

## 1. Symbaroum Adventure Console

The Adventure Console provides a centralized environment for travel, wilderness exploration, expeditions, ruins, discoveries, corruption and character conditions.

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

## 2. Symbaroum Encounter Console

The Encounter Console provides a structured environment for creating, importing, managing and running extended encounters featuring narrative developments, challenges, combat, exploration, meaningful decisions and rewards. It functions as both an encounter management tool and an expandable library of ready-to-run adventures.

### Core capabilities

**Extended encounter library**
- Searchable library of ready-to-run extended encounters.
- Filtering by region, habitat, challenge level and encounter status.
- Combat, investigation, social interaction, exploration and other classifications.
- Random encounter selection based on current filters.
- Encounter previews, illustrations, background information and GM guidance.
- Three bundled original encounters and 40 additional encounters in a separate collection.

**Encounter execution and management**
- Structured, multi-phase narrative encounters.
- Phase-specific read-aloud text and private GM guidance.
- Flexible, nonlinear progression between narrative phases.
- Encounter and phase-specific objectives.
- Manual and automated event triggers.
- Configurable counters, timers and deadlines.
- Combat-round, elapsed-time and expedition-day triggers.
- Phase-specific actors, creatures, items, powers, roll tables and handouts.
- Private GM notes and encounter outcomes.
- Suspend, resume, complete, abandon and replay encounters.

**Combat and Foundry integration**
- Native Foundry actors and creature statistics.
- Drag-and-drop actors directly onto the scene.
- Linked character sheets, abilities, items and journals.
- Contextual roll tables and randomized discoveries.
- Party-size scaling support.
- Foundry combat-round tracking.
- Interactive GM chat cards that update as encounters progress.
- Separate player-facing narration and discovery cards.

**Treasure, rewards and item management**
- Phase-specific rewards and recoverable treasures.
- Private GM revelation of discovered items.
- Player item requests and GM approval.
- Direct assignment and distribution of rewards.
- Quantity tracking and independent encounter reward ledgers.
- Identification of previously unidentified mystical treasures and artifacts.
- Protection against premature disclosure of hidden items and encounter information.

**Encounter creation, customization and sharing**
- Integrated JSON-based encounter editor.
- Standard Extended Encounter Format (SEEF).
- Creation, modification and duplication of encounters.
- Validation and preview before installation.
- Import and export of individual encounters or portable ZIP packages.
- Bulk import of encounter collections.
- Installation of associated actors, items, journals, roll tables and artwork.
- Creation templates for developing encounters manually or with external AI tools.
- No live AI dependency, subscriptions or API keys required.

**History and administration**
- Persistent encounter progress and history.
- Tracking of active, available, suspended, completed and abandoned encounters.
- Archived encounter records.
- Content installation, repair and maintenance tools.
- Configurable GM preferences.
- Illustrated GM handbook with practical walkthroughs.

| **43** | **3** | **40** |
| :---: | :---: | :---: |
| Original extended encounters | Bundled encounters | Additional encounters |

[GitHub Repository](https://github.com/OCDrummer/Symbaroum-Encounter-Console) · [GM User Guide and Wiki](https://github.com/OCDrummer/Symbaroum-Encounter-Console/wiki)

---

## 3. Integrated module experience

Although both modules operate independently, connecting them creates a unified environment for managing wilderness adventures and extended narrative encounters.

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

### Integration capabilities

- Synchronized party roster and expedition context.
- Shared region and habitat information.
- Synchronized expedition-day progression.
- Context-sensitive extended encounter selection.
- Expedition-driven encounter deadlines and events.
- Background synchronization even when console windows are closed.
- Independent encounter progress and reward tracking.
- Consistent GM and player chat-card experiences.
- Optional integration through a single configuration setting.

### At a glance

| Capability | Adventure Console | Encounter Console |
|---|:---:|:---:|
| Wilderness travel | ✓ | — |
| Random encounters | ✓ | ✓ |
| Extended narrative encounters | — | ✓ |
| Ruin exploration | ✓ | — |
| Treasure generation | ✓ | Contextual |
| Item recovery and distribution | ✓ | ✓ |
| Item identification | ✓ | ✓ |
| Disease and condition automation | ✓ | — |
| Corruption management | ✓ | — |
| Stigma and abomination management | ✓ | — |
| Narrative phase management | — | ✓ |
| Objectives and event triggers | — | ✓ |
| Encounter creation and editing | — | ✓ |
| Portable encounter packages | — | ✓ |
| Interactive chat cards | ✓ | ✓ |
| Native Foundry documents | ✓ | ✓ |
| Persistent history | ✓ | ✓ |
| Standalone operation | ✓ | ✓ |
| Illustrated documentation | ✓ | ✓ |

## 4. Benefits for Game Masters

- **Less preparation:** Extensive libraries of ready-to-use encounters, discoveries and game content.
- **Less administration:** Automation of repetitive mechanics, calculations and tracking.
- **Smoother gameplay:** Immediate access to relevant information without constantly consulting rulebooks.
- **Greater immersion:** Illustrated discoveries, atmospheric narration and detailed encounters.
- **Greater GM control:** Configurable automation, manual overrides and protected GM information.
- **Greater replayability:** Randomized content, flexible narrative progression and expandable encounter libraries.
- **Extensibility:** Original content, customized encounters and community-created encounter packages.
- **Persistent campaign continuity:** Retained expedition information, character conditions, encounter progress and historical records.

**The Adventure Console manages the journey. The Encounter Console brings the stories along that journey to life.**

Both are unofficial, complementary tools designed specifically for Symbaroum 1e and Foundry VTT v13.

---

## Symbaroum Adventure Console — Installation and reference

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

**Foundry VTT 13** • **Symbaroum game system** • **Module version 1.1.42**

From Foundry's Setup screen, select **Add-on Modules → Install Module** and enter this manifest URL:

```text
https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/latest/download/module.json
```

Alternatively, download the ZIP from [Releases](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases) and extract the `symbaroum-adventure-console` folder into your Foundry User Data `Data/modules` directory.

Back up your world, enable **Symbaroum — Adventure Console**, and open the world as GM. World content installs automatically; no installer macro or confirmation is required. Wait for the completion notification. Interrupted installations retry automatically and resume on the next GM load. Run the macro of the same name from the Macro Directory or hotbar. Click the same macro again to close the console, and again to reopen it with its saved preferences. The toggle waits for active operations to complete. The GM User Guide is in the module's journal folder.

## Version 1.1.42 (Package v57)

- Add compact currency planning, award/removal controls and receipt-aware repair.
- Add managed content review and validation; legacy mismatches require a GM review.
- Scope sound settings to supported events, with shared settings when integrated.
- Refresh installation information, guide navigation and walkthrough text.

## Version 1.1.40 (Package v56)

- Enforce compact History checkbox and label alignment using the native grid’s specificity.

## Version 1.1.39 (Package v55)

- Final compact alignment: expedition day and downtime button remain on one line; archived-history checkbox sits alongside its label.

## Version 1.1.38 (Package v54)

- Five compact tabs: Adventure, Exploration, Conditions, History and GM Tools; standalone treasure and table rolls remain in Adventure.
- A single shared Advance Downtime Day action, concise orientation result in the section header and independent history/archive reset choices.
- Condition, corruption and stigma assignment forms open only when needed. Existing expedition data, chat, sound settings and actor inventory are preserved.
- Refreshed GM User Guide, Wiki and walkthroughs explain time, daily effects, recorded results and history. Automated regression tests and screenshots use representative data; verify installed system behavior in a backed-up world.

## Version 1.1.37 (Package v53)

- Fixed the Foundry V13 sound creation path used for the GM preview and event playback. The queue waits for each cue to finish, then leaves a 350 ms gap. Improved warnings identify missing or unreadable files. Existing sound settings are preserved.

## Version 1.1.36 (Package v52)

- Compact recovery header icons, distinct item sharing and true-identity controls, side-specific journal links, and a single identification review.
- Independent item valuations and exact owned-item success links; no mundane price carried into an artifact.
- Optional sound files, audiences, volume and local preview; a 350 ms gap between consecutive playback.
- Bulk reveal of remaining discoveries from one resolved day or encounter; optional automatic reveal for future finds only.
- One persistent player/GM Death Test card with roll history, signed modifier, compact roll-range tooltip and GM confirmation. Zero Adjust Finds is a no-op.

## Version 1.1.35 (Package v51)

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
- **History:** search, review, export or selectively clear current and archived expedition records.
- **GM Tools:** centralized roster, travel/exploration/cumulative and consecutive downtime counts, configuration, reset and maintenance.
- 68 illustrated stigma entries (18 paraphrased published examples and 50 original) plus 50 original abomination transformations with original narration and GM guidance.
- GM journal and wiki organized by tab and function with illustrated examples and practical walkthroughs.
- Complete or review interrupted operations before upgrading. Back up your world. Retained data migrates; changing display day counters does not rewind elapsed condition time.

See the [Wiki](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki) for instructions and examples. The release includes the companion corruption catalog workbook.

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



### 1.1.35 — Workflow refinements

- Preserve variable-price source Items and roll once per acquired copy.
- Restore custom hotbar launchers and organize managed documents without replacing UUIDs.
- Remember chat-card expansion states automatically and keep private dice out of player chat.
- Keep expedition and party roster synchronized across both consoles.

Additional GM guide topics: [Currency](wiki/Currency.md) · [Content Maintenance](wiki/Content-Maintenance.md).

## Bug Reports & Suggestions

Feedback is welcome! If you encounter a problem, have an idea for a new feature, or see an opportunity to improve the workflow, please use the GitHub Issues page for this module.

- [Report a bug](https://github.com/OCDrummer/Symbaroum-Adventure-Console/issues/new?template=bug_report.md)
- [Request a feature](https://github.com/OCDrummer/Symbaroum-Adventure-Console/issues/new?template=feature_request.md)
- [Browse bug reports](https://github.com/OCDrummer/Symbaroum-Adventure-Console/issues?q=is%3Aissue%20label%3Abug) · [Browse feature requests](https://github.com/OCDrummer/Symbaroum-Adventure-Console/issues?q=is%3Aissue%20label%3Aenhancement)

For bug reports, include your module, Foundry VTT and Symbaroum system versions, whether integration is enabled, steps to reproduce, expected and actual results, and relevant screenshots or error messages. For suggestions, describe what you would like to change and how it would help your game. Please check existing issues before posting, and remove sensitive or private campaign information from attachments.
