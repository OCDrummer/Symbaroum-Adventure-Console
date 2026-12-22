# Direct Tables and Options

[Home](Home) · [Getting Started](Getting-Started) · [Probability Reference](Probability-Orientation-and-Daily-Events)

## Party Roster


![Selected party members — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.20/assets/guide/V37_GM_Roster.png)

Manage membership exclusively here. Search by partial name or full Actor UUID; results are capped at ten and list folder and UUID. Add a world Actor or drag one from the Actors directory. Remove changes membership, never deletes the actor. Sheet opens the actor and UUID copies its identifier. Adding/removing switches automatic selection to a saved roster. Use Automatic Party restores existing player-owned/assigned/controlled Actor selection. An empty manual roster remains empty.


![Actor search results — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.20/assets/guide/V37_GM_Roster_Search.png)

All other tabs consume the roster; search participation remains an independent per-day setting. Removing an Actor pauses their conditions automatically; rejoining resumes them. The module retains per-GM roster preferences in the current world.

## Which Tool Should I Use?

| Goal | Control |
| --- | --- |
| Resolve travel, Orientation and flagged follow-ups | Run Full Travel Day |
| Check the ordinary habitat odds | Check for Encounter |
| Guarantee a scene | Generate Encounter |
| Generate terrain with follow-ups | Generate Special Terrain |
| Recover items from the current ruin and spend its capacity | Resolve Search Day |
| Generate extra items without consuming a ruin slot | Treasure Generation |
| Draw a raw result from a specific table | Direct Tables |

## Logic Flow

```mermaid
flowchart TD
 A["Select table and quantity"] --> B["Evaluate quantity"]
 B --> C{"Quantity?"}
 C -->|0| D["No-results banner"]
 C -->|1| E["Draw directly"]
 C -->|2 or more| F["Batch banner"] --> E
 E --> G{"Ruins table?"}
 G -->|Yes| H{"Replacement confirmed or not required?"}
 H -->|No| STOP["Retain existing site; stop batch"]
 H -->|Yes| CAP["Draw ruin and initialize cap"]
 G -->|No| I["Raw result; recommend scenario or region where applicable"]
 CAP --> J{"More requested draws?"}
 I --> J
 J -->|Yes| E
 J -->|No| K["End; no closing banner"]
```

## Direct Tables


![Search and draw tables — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.20/assets/guide/V37_GM_Direct.png)


See [Diseases and Infestations](Diseases-and-Infestations) for conditional misfortune/encounter chat cards, exposure, treatment and condition tracking in Expedition.

Select any of the 44 native tables (the searchable dropdown sorts them alphabetically in Title Case). Use a quantity or dice formula resolving to 0–100. Draw Selected Table produces independent raw results, with no procedural follow-ups except that the Ruins table initializes the tracked site. Actual habitat encounters and the nine Settlements & Outposts results receive a 1d4 Suggested Scenario on the same chat card. Water encounters with regional composition tables highlight the region of the selected table, regardless of the Travel tab setting. Vengeful Terrain highlights the Travel region without another die roll. No Encounter and Roll Twice wrappers receive no recommendation; a direct Roll Twice result is not automatically resolved. A slate-blue Direct Table Draw banner names the selected table and resolved quantity for two or more results, or reports no results for zero. A single result appears without a separate banner. The quantity die is attached once, to the banner when present or the single result otherwise. No closing banner is needed. For automatic terrain, encounter or daily-event follow-ups, use Travel instead.

Native roll table names now use the prefix **Symbaroum Adventure •**. The original internal pool keys, ranges, weights, formulas and links are preserved. Console actions use the shipped range definitions; edits to a native Foundry roll table affect its native draws, not the console’s internal pool. You can also roll native tables from the Roll Tables directory.

## Recent Results


![Recent results — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.20/assets/guide/V37_GM_Recent.png)

Shows the latest 12 eligible results from active history. Use Expedition History or archives for older results.

## Reset Expedition

Use **Reset Expedition** under Options for a new expedition. Select individual categories or use **Select All**, then confirm; unchecked categories and Foundry documents remain. See [Expedition — Reset Expedition](Expedition#reset-expedition) for the exact scope.

## GM Preferences


![Options controls — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.20/assets/guide/V37_GM_Options.png)


Options are saved per GM. By default, clearing or replacing a ruin with finds remaining requests confirmation. Clearing an exhausted ruin does not. Automatically switching to Excavation after discovery is optional and off by default. Exhausted ruins remain tracked so the GM can increase Maximum Site Finds. The trash icon always permits clearing a tracked site subject to the confirmation preferences.

### Condition Sheet Updates

**Apply Conditions to Character Sheets by Default** is off initially and is saved per GM. It sets the default checkbox for newly added eligible diseases only; existing tracking records are not changed. The GM chooses the actual world Actor and can override per condition. Automatically Resolve Conditions Each Day is separately controlled in Expedition. See [Diseases and Infestations](Diseases-and-Infestations#optional-character-sheet-updates).

### Convenience Controls

- **Recent Results** shows the newest 12 qualifying encounter, ruin and find results. Open the journal or the saved original chat message. Use Clear Finds History to remove only recorded finds or Clear All History to empty both lists, in Expedition.
- **Compact Mode** slightly reduces spacing; it does not hide required fields or alter rolls. The top toolbar toggle and Options checkbox share the same saved preference.
- Click the **?** next to a section heading to open the relevant GM User Guide page.
- The status line shows progress during resolution; see [Expedition recovery](Expedition#recovery-of-an-interrupted-operation) if the operation is interrupted.

### Optional Encounter Suggestions

Encounter Scaling is an optional house rule in GM Tools → Options. Select Disabled (default), Scale by Party Size (available roster divided by five, optionally override with 1–30 PCs; if none are available, use five), or Custom Multiplier (0.1–10, replacing rather than multiplying the party ratio). Both override values are retained independently. Eligible Experienced and Veteran quantities retain their originals and display green Suggested totals or ranges. Click the original dice formula once to evaluate it and show both the rolled and scaled results in chat; the result also appears on the original card. Fixed quantities are scaled to the nearest whole number; zero remains zero and a present group remains at least one. For example, ×1.25 makes a fixed 4 become 5, and 2d4+3 has a suggested range of 6–14; an original roll of 8 suggests 10. Fixed unique entities, scene-specific fixed populations, conditional substitutions, and ambiguous compositions stay unchanged. Invalid custom values leave original quantities unchanged. Choose original or suggested quantities as the GM sees fit; no Actor or encounter probability is changed.

| Quantity | Original | Suggested (×1.25) |
|---|---:|---:|
| Goblin Warriors, fixed | 4 | 5 |
| Goblin Warriors, dice | `2d4+3` | 6–14 |
| Click the original die; result is 8 | 8 | 10 |
| Unique fixed leader | 1 | 1 (unchanged) |

The console caches actor and Item lookups and avoids a full installation audit each time it is reopened. A first startup, actual missing managed content, or a manual installation still requires verification. The status line reports progress during longer operations.

Suggest Disposition is separately optional and off by default. A suitable socially flexible encounter may receive an additional 1d4: 1 hostile, 2 wary, 3 neutral, 4 friendly. The GM ignores the suggestion if it conflicts with the narrative or an explicit threat. These additional suggestions do not change the original habitat draw, chosen scenario, or original quantity formula. The Travel tab also previews how many habitat results have matching world Actor links; this is an availability count, not a probability.
