# Symbaroum — Adventure Console

An independent GM companion for Symbaroum TTRPG on Foundry Virtual Tabletop v13. The console brings regional travel, encounters, ruin discovery, excavation and treasure generation into a single workflow and provides native roll tables, illustrated player-facing finds, and reference journals for the GM.

## Installation

**Foundry VTT 13** • **Symbaroum 1e game system** • **Module version 1.1.6**

From Foundry's Setup screen, select **Add-on Modules → Install Module** and enter this manifest URL:

```text
https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/latest/download/module.json
```

Alternatively, download the ZIP from [Releases](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases) and extract the `symbaroum-adventure-console` folder into your Foundry User Data `Data/modules` directory.

Back up your world, enable **Symbaroum — Adventure Console**, and open the world as GM. World content installs automatically; no installer macro or confirmation is required. Wait for the completion notification. Interrupted installations retry automatically and resume on the next GM load. Run the macro of the same name from the Macro Directory or hotbar. The GM User Guide is in the module's journal folder.

This is a fresh module ID. It does not migrate or automatically remove documents created by the earlier Travel Console. Disable the previous module if present, and use a clean world or deliberately remove old imports after backing up. The optional cleanup script in `docs/Remove_Previous_Travel_Console_v13.txt` only targets previous-module world documents and empty folders; it does not remove character inventory.

## Features

- **Travel:** Orientation tests, manual player-roll overrides, regional daily events, encounter checks, guaranteed encounters, misfortune, special terrain and ruin discovery.
- **Excavation:** A tracked ruin with site capacity and remaining finds, per-character Vigilant and Discreet scores, optional automatic stationary checks (enabled by default, with a saved checkbox above Resolve Search Day), opening and closing search-day chat cards, sparse-site handling and manual success counts.
- **GM Tools:** Random and category-specific finds, independent draws from all native tables, dice-expression quantities, and persistent preferences for ruin management.
- **Chat and items:** Expandable GM-only cards with journal links, draggable native Item links, illustrations for finds, and player-facing descriptions with native artifact powers.
- Three compact tabs, collapsible sections, saved configuration and a searchable, Title Case table dropdown.

## Included Content

| Contents | Count |
|---|---:|
| Journal entries | 32 |
| Journal pages | 1,831 |
| Native roll tables | 44 |
| Table results | 2,228 |
| Native find Items | 608 |
| Bundled find artwork | 186 |
| GM guide pages | 13 |

The guide includes probability references, excavation examples, interface schematics and eight simulated GM chat captures. See [README.txt](README.txt) for detailed local instructions and [docs](docs/) for installation macros and audit references.

## Validation

Source files, range coverage, simulated installation, travel and excavation rules, item-link behavior, assets, and namespace separation are checked by the automated tests in this repository. These tests use a mock Foundry client; live GM testing is still recommended. This is an unofficial community tool, not an official Foundry or Symbaroum product.

## Build and release

The GitHub Actions release workflow validates the module and packages the source into the correctly named module folder. The release includes the install ZIP and the matching standalone `module.json` manifest. New versions should have unique version and download values in `module.json`.
