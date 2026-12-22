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
 G -->|No| I["Raw result; no procedural follow-ups"]
 CAP --> J{"More requested draws?"}
 I --> J
 J -->|Yes| E
 J -->|No| K["End; no closing banner"]
```

## Direct Tables

Select any of the 44 native tables (the searchable dropdown sorts them alphabetically in Title Case). Use a quantity or dice formula resolving to 0–100. Draw Selected Table produces independent raw results, with no procedural follow-ups except that the Ruins table initializes the tracked site. A slate-blue Direct Table Draw banner names the selected table and resolved quantity for two or more results, or reports no results for zero. A single result appears without a separate banner. The quantity die is attached once, to the banner when present or the single result otherwise. No closing banner is needed. For automatic terrain, encounter or daily-event follow-ups, use Travel instead.

Native roll table names now use the prefix **Symbaroum Adventure •**. The original internal pool keys, ranges, weights, formulas and links are preserved. Console actions use the shipped range definitions; edits to a native Foundry roll table affect its native draws, not the console’s internal pool. You can also roll native tables from the Roll Tables directory.

## GM Preferences

Options are saved per GM. By default, clearing or replacing a ruin with finds remaining requests confirmation. Clearing an exhausted ruin does not. Automatically switching to Excavation after discovery is optional and off by default. Exhausted ruins remain tracked so the GM can increase Maximum Site Finds. The trash icon always permits clearing a tracked site subject to the confirmation preferences.
