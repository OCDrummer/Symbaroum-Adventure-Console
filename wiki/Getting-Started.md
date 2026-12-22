# Getting Started

[Home](Home) · [Getting Started](Getting-Started) · [Probability Reference](Probability-Orientation-and-Daily-Events)

## Installation

Install in Foundry Setup → Add-on Modules → Install Module with the manifest URL:

```text
https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/latest/download/module.json
```

Alternatively, obtain the full archive from [Releases](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases). Back up your world, enable the module, and launch the world as GM. The installer imports all managed content automatically. Do not reinstall to update: install the new module version and reopen the world.

## Logic Flow

```mermaid
flowchart TD
 A["Open Adventure Console"] --> T["Travel"]
 A --> E["Excavation"]
 A --> X["Expedition"]
 A --> G["GM Tools"]
 X --> P["Saved party, sites, history and conditions"]
 T --> O["Orientation and daily events"]
 T --> S["Standalone Actions"]
 O -->|Ruin discovered| E
 S -->|Generate Ruin| E
 E --> R["Resolve Search Day"]
 R --> F["Award finds using Item links"]
 G --> B["Treasure Generation"]
 G --> D["Direct Tables"]
```

The **Symbaroum — Adventure Console** is a GM-only companion for Symbaroum (1e) in Foundry VTT 13. It supports travel, encounters, hazards, excavation and treasure generation using the audited workbook pools. The GM remains responsible for interpreting results and adjudicating the campaign.

| Included | Quantity |
| --- | --- |
| Managed journal entries / pages | 32 / 1,831 |
| Native roll tables / results | 44 / 2,228 |
| Illustrated physical Items | 608 |
| Guide pages / GM chat captures | 13 / 19 |

## Start Here

First open GM Tools → Party Roster to set the party. Finish or discard any pending v36 operation before upgrading.


![Configure party membership — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.20/assets/guide/V37_GM_Roster.png)


1. Install or upgrade the module, enable it in your Symbaroum world, and open the world as GM. Content installs automatically; wait for the completion notification.
2. Open the Macro Directory, then **Symbaroum — Adventure Console**. Drag the launcher of the same name to your hotbar if desired. The same macro toggles the console open and closed, preserving saved interface preferences. During active rolls or confirmations, wait for completion before closing.
3. Choose Travel, Excavation, Expedition, or GM Tools. Each section can be expanded or collapsed. The top expand/collapse buttons act on the current tab and the location section. The last tab, section states, guide, PC scores, resolution choices and options are remembered.
4. In chat, click a card header to reveal GM information. The title links to its journal page; the separate Item link can be dragged to a character sheet.

## Fresh Installation

This release is a separate module with a new identity, new world documents and new preferences. It does not import, change, or delete content from the earlier Travel Console. Use a clean test world to avoid duplicates, or back up your existing world and remove old package content before installation. The nineteen chat examples use the console’s output with fixed example rolls. Foundry themes and native dice widgets may look different.

The fourth tab, [Expedition](Expedition), keeps the roster, saved ruins, completed travel-day count, conditions, history and export. Section help buttons open guide pages; the toolbar also toggles Compact Mode. The large, bold Travel Days counter in the toolbar displays completed travel days, including when automatic counting is disabled.

Normal startup verifies required managed content by ID without repeating the artwork probes or full refresh. First installation, upgrade, automatic repair of missing content and the explicit Install Missing Content macro still perform the full audit. Normal-session chat files use validated bundled artwork; previous installed artwork remains unchanged.
