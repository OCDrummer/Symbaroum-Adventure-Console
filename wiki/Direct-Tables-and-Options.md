# Direct Tables and Options

[Home](Home) · [Getting Started](Getting-Started) · [Probability Reference](Probability-Orientation-and-Daily-Events)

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

See [Diseases and Infestations](Diseases-and-Infestations) for conditional misfortune/encounter chat cards, exposure, treatment and condition tracking in Expedition.

Select any of the 44 native tables (the searchable dropdown sorts them alphabetically in Title Case). Use a quantity or dice formula resolving to 0–100. Draw Selected Table produces independent raw results, with no procedural follow-ups except that the Ruins table initializes the tracked site. Actual habitat encounters and the nine Settlements & Outposts results receive a 1d4 Suggested Scenario on the same chat card. Water encounters with regional composition tables highlight the region of the selected table, regardless of the Travel tab setting. Vengeful Terrain highlights the Travel region without another die roll. No Encounter and Roll Twice wrappers receive no recommendation; a direct Roll Twice result is not automatically resolved. A slate-blue Direct Table Draw banner names the selected table and resolved quantity for two or more results, or reports no results for zero. A single result appears without a separate banner. The quantity die is attached once, to the banner when present or the single result otherwise. No closing banner is needed. For automatic terrain, encounter or daily-event follow-ups, use Travel instead.

Native roll table names now use the prefix **Symbaroum Adventure •**. The original internal pool keys, ranges, weights, formulas and links are preserved. Console actions use the shipped range definitions; edits to a native Foundry roll table affect its native draws, not the console’s internal pool. You can also roll native tables from the Roll Tables directory.

## GM Preferences

Options are saved per GM. By default, clearing or replacing a ruin with finds remaining requests confirmation. Clearing an exhausted ruin does not. Automatically switching to Excavation after discovery is optional and off by default. Exhausted ruins remain tracked so the GM can increase Maximum Site Finds. The trash icon always permits clearing a tracked site subject to the confirmation preferences.

### Convenience Controls

- The **Favorite Table** button pins the selected table in a Favorites group at the top of the searchable dropdown. Click Remove Favorite to unpin it. Favorites obey the search filter.
- **Recent Results** shows the newest 12 qualifying encounter, ruin and find results. Open the journal or the saved original chat message.
- **Compact Mode** slightly reduces spacing; it does not hide required fields or alter rolls. The top toolbar toggle and Options checkbox share the same saved preference.
- Click the **?** next to a section heading to open the relevant GM User Guide page.
- The status line shows progress during resolution; see [Expedition recovery](Expedition#recovery-of-an-interrupted-operation) if the operation is interrupted.

### Optional Encounter Suggestions

Suggest Encounter Scaling is an optional house rule, off by default. The cards retain the original Experienced and Veteran dice. The recommendation compares the saved roster's available PC count (or five if none is available) to the reference party of five; an optional party-size override of 1–30 takes precedence. Apply the ratio to variable group sizes only after choosing and evaluating the original composition. Do not scale unique or conditional enemies mechanically.

Suggest Disposition is separately optional and off by default. A suitable socially flexible encounter may receive an additional 1d4: 1 hostile, 2 wary, 3 neutral, 4 friendly. The GM ignores the suggestion if it conflicts with the narrative or an explicit threat. These additional suggestions do not change the original habitat draw, chosen scenario, or original quantity formula. The Travel tab also previews how many habitat results have matching world Actor links; this is an availability count, not a probability.
