# Symbaroum — Adventure Console

An unofficial GM module for Symbaroum TTRPG on Foundry Virtual Tabletop. The console brings regional travel, encounters, ruin discovery, excavation and treasure generation into a single workflow and provides native roll tables, illustrated player-facing finds, and reference journals for the GM. The module includes hundreds of new Curiosities, Mystical Treasures, Artifacts, Encounters, and more.

The compact user interface enables the GM to manage Travel, Encounters, Enemies, Special Terrain, Curiosities, Artifacts, and Mystical Items quickly and seamlessly -- automating game mechanics and enabling smooth gameplay in one convenient interface.

## Supported Foundry Versions

This module has been tested on Foundry V13.

## Installation

**Foundry VTT 13** • **Symbaroum game system** • **Module version 1.1.19**

From Foundry's Setup screen, select **Add-on Modules → Install Module** and enter this manifest URL:

```text
https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/latest/download/module.json
```

Alternatively, download the ZIP from [Releases](https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases) and extract the `symbaroum-adventure-console` folder into your Foundry User Data `Data/modules` directory.

Back up your world, enable **Symbaroum — Adventure Console**, and open the world as GM. World content installs automatically; no installer macro or confirmation is required. Wait for the completion notification. Interrupted installations retry automatically and resume on the next GM load. Run the macro of the same name from the Macro Directory or hotbar. Click the same macro again to close the console, and again to reopen it with its saved preferences. The toggle waits for active operations to complete. The GM User Guide is in the module's journal folder.

## Overview

The Adventure Console enables the GM to easily manage many aspects relating to travel, ruins and site excavation, expeditions, along with a robust set of GM tools and options -- all in one compact user interface.

## Travel

The GM can easily manage daily travel, as the Adventure Console handles the rules for Exploration Guides, Orientation tests, and levels of Bushcraft ability.
It allows the GM to generate encounters, misfortunes, ruins, and terrain.

<img width="616" height="774" alt="image" src="https://github.com/user-attachments/assets/4c8e9cc2-cdf4-4d72-a470-b0de7c0f2363" />

## Excavation

The GM can easily manage searching for Finds within a Ruin over multiple days. Stationary tests are automatically done from day 2, per the core game rules.

<img width="614" height="661" alt="image" src="https://github.com/user-attachments/assets/b858d023-8d5d-494e-9aaa-395e063c9918" />

## Expedition

The GM can easily manage and automatically log present and past Ruin sites encountered, and also conditions that party members incur.
Disease impacts are automatically tracked as days of travel progress.
If GM desires, the impacts can be transmitted directly to the affected character's sheets.

<img width="613" height="971" alt="image" src="https://github.com/user-attachments/assets/fb5bf38e-a815-4be3-ab09-40a603d6be6e" />

## GM Tools

The GM can directly draw ad hoc results from tables related to all aspects of above. Also, there are a rich set of options the GM can set at their discretion.

<img width="619" height="1003" alt="image" src="https://github.com/user-attachments/assets/b5ee0533-cac8-467c-b576-afac2c25e16a" />

## Version 1.1.19

- **New:** Character portraits, clickable Actor names and UUID tooltips; automatic dice/test targets and success/failure, queued manual loss, and optional fixed or rolled daily Toughness damage with separate sheet opt-in.
- **Performance:** Current-version normal startup skips unnecessary artwork probes and full managed-document refresh; complete ID checks and repair paths retained. Direct Actor UUID lookup and one atomic initial recovery checkpoint reduce repeat work.
- Automatically resolve tracked conditions after a completed travel or search day (on by default). Manual advancement remains available when automation is off.
- Optional per-condition **Apply to Character Sheet** and saved default in GM Tools → Options (off initially). Weak, Moderate and Strong diseases and Spite Sickness use individual temporary attribute effects; base attributes and other effects are preserved.
- Queue Loss saves a manual outcome for the next elapsed day, including zero. Restore Automatic Roll cancels that override. After resolution, the selector returns to Automatic Roll; chat displays the actual test targets, dice, and outcomes. Recovery removes only the condition’s own modifier.
- Select All in Reset Expedition, larger Travel Days label, clearer recorded Orientation status. Bulk reset is record-only; unlink active sheet effects first.
- Expanded GM User Guide and Wiki: exposure, progression, treatments, parasite rules, examples for every condition, and GM chat examples.
- All previous table ranges, item data and illustrations retained.

## Features

- **Travel:** Orientation tests, automatic best-guide selection (including combined Bushcraft card levels), manual player-roll overrides, regional daily events with opening and closing chat banners, Check for Encounter, Generate Encounter, Generate Ruin, Generate Special Terrain, Generate Misfortune and Generate Vengeful Terrain. Both encounter actions suggest one of four scenarios when an encounter occurs; Check for Encounter may still return No Encounter. Stationary and Lair of Evil encounters use the same recommendation. Vengeful Terrain automatically highlights the selected Davokar regional profile without another roll. Water encounters with regional quantities highlight the applicable table. Vengeful Terrain and Lair of Evil merge their automatic trigger and resulting encounter into a single chat message, preserving both original rolls and links. The Standalone Actions section does not create travel-day banners. End-of-day counts represent daily event categories, not individual scenes. Detailed daily-event probabilities remain in the GM User Guide.
- **Excavation:** An active tracked ruin with saved history, site capacity and remaining finds, per-character Vigilant and Discreet scores, optional automatic stationary checks (enabled by default, with a saved checkbox above Resolve Search Day), opening and closing search-day chat cards with distinct counts of successful Vigilant tests and recovered finds, sparse-site handling and manual success counts. Exhausted ruins stay tracked until the GM clears or switches them; saved sites remain in Expedition; increasing Maximum Site Finds allows searching to resume without losing progress. Excavate remains available at exhausted sites. Compact neutral-gray ruin-management cards confirm cap adjustments and explicit clearing.
- **GM Tools:** Random and category-specific finds, independent draws from all native tables (with optional recommendations on encounter results including Settlements & Outposts), dice-expression quantities, slate-blue batch banners for zero or multiple results (single results need no separate banner), numbered find cards, and persistent preferences for ruin management.
- **Chat and items:** Expandable GM-only cards with journal links, draggable native Item links, clickable and draggable matching world Actor links for encounter enemies, illustrations for finds, and player-facing descriptions with native artifact powers.
- Four compact tabs, collapsible sections, section-level guide links, saved Compact Mode, a searchable Title Case table dropdown, recent results, and live progress.
- **Expedition:** Persistent party roster, completed travel-day count, saved ruin history and restoration, condition and disease records (automatic daily advancement, optional character-sheet synchronization, queued manual losses, manual per-condition advancement when automation is off), activity history with JSON export, separate confirmed find/all-history clearing, saved ruin removal, condition cleanup and a selective Reset Expedition action with a Select All checkbox, and recovery for interrupted travel/Orientation/search/condition operations. Clearing the active ruin preserves its progress; Remove Ruin and Clear All Ruins in Expedition permanently remove saved site records after confirmation. Optional scaling and disposition suggestions leave the original encounter odds unchanged.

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

The guide includes probability references, excavation examples, interface examples, 19 GM chat examples, and a condition reference with progression, recovery, treatment, parasite rules and worked examples for every tracked condition type. See the GM User Guide in Foundry for detailed instructions and [docs](docs/) for installation macros and audit references.



## Documentation

[GitHub Wiki](https://github.com/OCDrummer/Symbaroum-Adventure-Console/wiki) · [Wiki source pages](wiki/Home.md) · [Diseases and Infestations](wiki/Diseases-and-Infestations.md)
