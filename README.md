# Symbaroum — Adventure Console

An unofficial GM module for Symbaroum TTRPG on Foundry Virtual Tabletop. The console brings regional travel, encounters, ruin discovery, excavation and treasure generation into a single workflow and provides native roll tables, illustrated player-facing finds, and reference journals for the GM. 

The compact user interface enables the GM to manage Travel, Encounters, Enemies, Special Terrain, Curiosities, Artifacts, and Mystical Items quickly and seamlessly -- automating game mechanics and enabling smooth gameplay in one convenient interface.

## Supported Foundry Versions

This module has been tested on Foundry V13.

## Installation

**Foundry VTT 13** • **Symbaroum 1e game system** • **Module version 1.1.13**

From Foundry's Setup screen, select **Add-on Modules → Install Module** and enter this manifest URL:

```text
https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/latest/download/module.json
```

Alternatively, download the ZIP from [Releases](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases) and extract the `symbaroum-adventure-console` folder into your Foundry User Data `Data/modules` directory.

Back up your world, enable **Symbaroum — Adventure Console**, and open the world as GM. World content installs automatically; no installer macro or confirmation is required. Wait for the completion notification. Interrupted installations retry automatically and resume on the next GM load. Run the macro of the same name from the Macro Directory or hotbar. The GM User Guide is in the module's journal folder.

## Features

- **Travel:** Orientation tests, automatic best-guide selection (including combined Bushcraft card levels), manual player-roll overrides, regional daily events with opening and closing chat banners, Check for Encounter, Generate Encounter, Generate Ruin, Generate Special Terrain, Generate Misfortune and Generate Vengeful Terrain. Standalone actions do not create travel-day banners. Detailed daily-event probabilities remain in the GM User Guide.
- **Excavation:** A tracked ruin with site capacity and remaining finds, per-character Vigilant and Discreet scores, optional automatic stationary checks (enabled by default, with a saved checkbox above Resolve Search Day), opening and closing search-day chat cards, sparse-site handling and manual success counts. Exhausted ruins stay tracked until the GM clears or replaces them; increasing Maximum Site Finds allows searching to resume without losing progress. Compact neutral-gray ruin-management cards confirm cap adjustments and explicit clearing.
- **GM Tools:** Random and category-specific finds, independent draws from all native tables, dice-expression quantities, slate-blue batch banners for zero or multiple results (single results need no separate banner), numbered find cards, and persistent preferences for ruin management.
- **Chat and items:** Expandable GM-only cards with journal links, draggable native Item links, clickable and draggable matching world Actor links for encounter enemies, illustrations for finds, and player-facing descriptions with native artifact powers.
- Three compact tabs, collapsible sections, saved configuration and a searchable, Title Case table dropdown.

### Bushcraft on a PC

A PC may have a single Bushcraft card with its level set to I, II or III, or multiple Bushcraft cards. The console adds the levels of that PC's cards, capped at effective level III. For example, one level II card or two level I cards both count as Bushcraft II; I + II counts as III. Levels are not combined across PCs.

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

The guide includes probability references, excavation examples, interface examples and fourteen refreshed GM chat examples. See the GM User Guide in Foundry for detailed instructions and [docs](docs/) for installation macros and audit references.


