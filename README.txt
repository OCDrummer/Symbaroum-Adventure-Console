SYMBAROUM — ADVENTURE CONSOLE
Foundry VTT v13 • Complete installer v24 • Module version 1.1.7

INSTALL FRESH LOCALLY
1. Back up your Foundry world. Exit the world and stop Foundry.
2. Locate Foundry's User Data folder, then Data/modules.
3. Extract the new module folder directly into Data/modules:
       Data/modules/symbaroum-adventure-console/module.json
   Do not nest two identically named folders. Disable the old Travel
   Console in your world. Test in a new world if possible.
4. Start Foundry and load your Symbaroum world as GM. Enable
       Symbaroum — Adventure Console
   in Settings > Manage Modules, if not already enabled.
5. Open the world as GM. Installation begins automatically; wait for
   the completion notification. No installer macro or prompt is required.
   Interrupted installs retry automatically and resume on reload.
6. In the Macro Directory, locate the folder and launcher both named
       Symbaroum — Adventure Console
   Drag the macro to the hotbar if desired.
7. Open the GM User Guide under Journals > Symbaroum — Adventure Console.

The new Adventure Console has its own ID, symbaroum-adventure-console,
and independent stored settings, folders, journals, tables, Items and
macros. It does not migrate or delete previous Travel Console imports.
If both sets of documents are present, duplicate-looking entries may
appear. For a clean test, use a new world; for an existing world,
back up the world and deliberately remove unwanted old imports first.
Do not delete character inventory from earlier adventures. Old owned
Items may still refer to art in the old module folder; keep it disabled
but installed if needed. See the optional previous-module cleanup
macro in docs/Remove_Previous_Travel_Console_v13.txt.
The module must remain enabled and installed for its artwork and API.
The Adventure Console automatically installs missing managed content,
retains existing document IDs, and preserves custom table mechanics.
The optional confirmed manual recovery macro also restores audited
roll table mechanics.

THIS IS A COMPLETE PACKAGE, NOT AN INCREMENTAL PATCH
* 32 journals, 1,831 pages, including a 13-page GM guide.
* 44 roll tables and 2,228 results; the original pools, dice bounds,
  probabilities and internal table keys remain unchanged.
* 608 native world Items in Items > Symbaroum Adventure Finds: 249 Curiosities, 147 Mystical Treasures,
  105 Artifacts, 100 Books, 6 Monster Trophies, and 1 Debris.
  Item types: 568 Equipment, 33 Weapon and 7 Armor.
* 252 powered Items, 325 named native power entries, with the Artifact
  checkbox set where appropriate.
* All 608 physical Items and their GM cards use matching illustrations,
  with 186 local artwork files and stock-icon fallbacks. Non-find
  narrative and encounter cards remain unillustrated and neutral.
* Items have 2–5 sentence player-facing Appearance descriptions, no
  source-journal links, source section or GM-only read-aloud text.
  GM journals and chat cards preserve the GM guidance.
* GM chat cards are collapsible and whisper to the GM, with a clickable
  journal title and draggable Item links for finds. Quantity draws
  show 1 of n; dice formulas are evaluated once per quantity.
* Ten worked GM chat examples are rendered from current module output,
  including search-day opening cards, optional automatic stationary
  checks, and manual tests. The guide also includes UI schematics.

NEW INTERFACE
The console is organized into Travel, Excavation, and GM Tools.
Region and Habitat remain accessible above the active tab. All sections
collapse and remember state; the top Expand All and Collapse All buttons
apply to the active tab and Region and Habitat. Window height is adjusted
to fit the expanded content within the viewport. The current tab, guide,
Vigilant, PC Vigilant/Discreet, resolution choices, and GM options persist.

TRAVEL
* Orientation Test: select a guide or use a manual guide; select the
  modifier and automatic/manual resolution. The required target is shown.
  A recorded Orientation test persists until consumed by daily events,
  cleared, or invalidated by changing its inputs. Orientation failure
  resolves its misfortune once.
* Run Full Travel Day: Orientation (or a compatible recorded result),
  daily events, then all applicable follow-up rolls. Daily Events Only
  uses a recorded result or baseline and resolves follow-ups without
  rerolling Orientation. Neither action searches a ruin.
* Individual Travel Actions: Check for Encounter includes No Encounter;
  Guarantee an Encounter changes this to Generate Encounter, excluding
  No Encounter. Discover Ruin, Special Terrain, Misfortune and Vengeful
  Terrain remain available as independent actions.
* Daily Event Probabilities: current region's conditional distributions.

EXCAVATION
* The compact tracked-ruin status shows site, region, day, and remaining
  finds. Green Finds Remain; red Finds Exhausted. Clear Ruin is available
  through the trash icon at any time.
* Ruin Details: maximum site finds and progress; the adjusted cap field
  and button align. Adjusting the total retains recovered finds.
* Search Party: Roll PC Tests or Enter Successes (already-resolved
  Vigilant tests). Not Searching PCs are excluded from the stationary
  test. Sparse with Treasure is next to search controls.
* Stationary Discreet Test: automatic highest participating PC,
  a selected PC, or GM target override, with selected name/score shown.
  Manual Stationary Discreet Test makes an independent additional check
  without advancing the day. Immediately above Resolve Search Day, the
  saved Automatically Roll Stationary Discreet Tests checkbox is checked
  by default (automatic checks from Day 2). Uncheck it to skip them.
* Resolve Search Day: post a Start of Search Day card with the ruin,
  starting finds and PC count or entered successes; sequence enabled
  stationary and search rolls, generate
  each successful find immediately, combine failed PC searches and
  track remaining finds. Sparse sites require a further 50% find check.
  Each recovered find, including Debris, consumes one slot.
* New ruins initialize their maximum finds and replace the tracked ruin
  subject to confirmation preferences.

GM TOOLS
* Treasure Generation: select Random Finds, Curiosities, Mystical
  Treasures, Artifacts, Books or Debris; enter a whole number or dice
  expression. Standalone generation does not consume a tracked ruin.
* Direct Tables: search or select one of 44 tables; all dropdown labels
  are properly capitalized in Title Case and sorted. Enter a quantity
  or dice expression. Direct draws bypass procedural follow-ups except
  for ruin tracking. Native table visible names use the prefix
  Symbaroum Adventure • and the same Title Case labels.
* Options: confirm clearing a ruin with finds remaining (default on),
  confirm clearing a depleted ruin (default off), confirm replacing a
  ruin with finds remaining (default on), automatically clear exhausted
  ruins (default off), automatically switch to Excavation when a ruin
  is discovered (default off). Preferences are remembered per GM.

The obsolete Forgotten Thaler direct button/table remains removed.
The optional reference card and Item are retained.

GITHUB INSTALLATION AND UPDATES
In Foundry Setup > Add-on Modules, install or update using:
 https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/latest/download/module.json
Then enable the module in a Symbaroum world and log in as GM.

See docs/Release_Audit.txt for test scope and known limits.
