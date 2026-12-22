# Symbaroum — Adventure Console

An unofficial GM module for Symbaroum TTRPG on Foundry Virtual Tabletop. The console brings regional travel, encounters, ruin discovery, excavation and treasure generation into a single workflow and provides native roll tables, illustrated player-facing finds, and reference journals for the GM. The module includes hundreds of new Curiosities, Mystical Treasures, Artifacts, Encounters, and more.

The compact user interface enables the GM to manage Travel, Encounters, Enemies, Special Terrain, Curiosities, Artifacts, and Mystical Items quickly and seamlessly -- automating game mechanics and enabling smooth gameplay in one convenient interface.

## Supported Foundry Versions

This module has been tested on Foundry V13.

## Installation

**Foundry VTT 13** • **Symbaroum game system** • **Module version 1.1.17**

From Foundry's Setup screen, select **Add-on Modules → Install Module** and enter this manifest URL:

```text
https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/latest/download/module.json
```

Alternatively, download the ZIP from [Releases](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases) and extract the `symbaroum-adventure-console` folder into your Foundry User Data `Data/modules` directory.

Back up your world, enable **Symbaroum — Adventure Console**, and open the world as GM. World content installs automatically; no installer macro or confirmation is required. Wait for the completion notification. Interrupted installations retry automatically and resume on the next GM load. Run the macro of the same name from the Macro Directory or hotbar. Click the same macro again to close the console, and again to reopen it with its saved preferences. The toggle waits for active operations to complete. The GM User Guide is in the module's journal folder.

<img width="618" height="735" alt="image" src="https://github.com/user-attachments/assets/38d0c3fe-aecc-4560-a83a-bbbd77f0a0d1" />

## Version 1.1.17

- Faster hotbar reopen, cached world Item and Actor lookups, concurrent chat enrichment, and fewer database round trips for recorded encounters and excavation updates. Startup still verifies installed content; interrupted operations remain recoverable.
- Three optional encounter-scaling modes (Disabled, Scale by Party Size, Custom Multiplier). Eligible Experienced/Veteran fixed counts and dice show green scaled suggestions; click the original quantity formula once to see both results. No source odds change.
- Hotbar macro toggles the console open or closed. Expedition cleanup includes separate Clear Finds History, Clear All History, Remove Ruin, Clear All Ruins, Clear Recovered, Clear All Conditions, Reset Day Count, and selective Reset Expedition.
- Diseases and Infestations buttons wrap cleanly on narrow windows. Tracking remains GM-only; Actor sheets are not modified.
- Direct Tables remain searchable and alphabetically sorted; table favorites have been removed.
- Export Expedition Record sits beside the confirmed history-clear controls. Clearing finds or all history updates Recent Results without deleting chat or awarded Items.

## Features

- **Travel:** Orientation tests, automatic best-guide selection (including combined Bushcraft card levels), manual player-roll overrides, regional daily events with opening and closing chat banners, Check for Encounter, Generate Encounter, Generate Ruin, Generate Special Terrain, Generate Misfortune and Generate Vengeful Terrain. Both encounter actions suggest one of four scenarios when an encounter occurs; Check for Encounter may still return No Encounter. Stationary and Lair of Evil encounters use the same recommendation. Vengeful Terrain automatically highlights the selected Davokar regional profile without another roll. Water encounters with regional quantities highlight the applicable table. Vengeful Terrain and Lair of Evil merge their automatic trigger and resulting encounter into a single chat message, preserving both original rolls and links. The Standalone Actions section does not create travel-day banners. End-of-day counts represent daily event categories, not individual scenes. Detailed daily-event probabilities remain in the GM User Guide.
- **Excavation:** An active tracked ruin with saved history, site capacity and remaining finds, per-character Vigilant and Discreet scores, optional automatic stationary checks (enabled by default, with a saved checkbox above Resolve Search Day), opening and closing search-day chat cards with distinct counts of successful Vigilant tests and recovered finds, sparse-site handling and manual success counts. Exhausted ruins stay tracked until the GM clears or switches them; saved sites remain in Expedition; increasing Maximum Site Finds allows searching to resume without losing progress. Excavate remains available at exhausted sites. Compact neutral-gray ruin-management cards confirm cap adjustments and explicit clearing.
- **GM Tools:** Random and category-specific finds, independent draws from all native tables (with optional recommendations on encounter results including Settlements & Outposts), dice-expression quantities, slate-blue batch banners for zero or multiple results (single results need no separate banner), numbered find cards, and persistent preferences for ruin management.
- **Chat and items:** Expandable GM-only cards with journal links, draggable native Item links, clickable and draggable matching world Actor links for encounter enemies, illustrations for finds, and player-facing descriptions with native artifact powers.
- Four compact tabs, collapsible sections, section-level guide links, saved Compact Mode, a searchable Title Case table dropdown, recent results, and live progress.
- **Expedition:** Persistent party roster, completed travel-day count, saved ruin history and restoration, condition and disease records, activity history with JSON export, separate confirmed find/all-history clearing, saved ruin removal, condition cleanup and a selective Reset Expedition action, and recovery for interrupted travel/Orientation/search operations. Clearing the active ruin preserves its progress; Remove Ruin and Clear All Ruins in Expedition permanently remove saved site records after confirmation. Optional scaling and disposition suggestions leave the original encounter odds unchanged.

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

The guide includes probability references, excavation examples, interface examples and 18 GM chat examples. See the GM User Guide in Foundry for detailed instructions and [docs](docs/) for installation macros and audit references.



## Documentation

[GitHub Wiki](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki) · [Wiki source pages](wiki/Home.md)
