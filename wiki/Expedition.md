# Expedition

[Home](Home) · [Travel Day](Travel-Day) · [Ruins and Excavation](Ruins-and-Excavation) · [Diseases and Infestations](Diseases-and-Infestations)

The Expedition tab holds persistent campaign state for the current GM in the current world. Travel and Excavation still operate on one active ruin at a time, while Expedition retains previously discovered sites.

## Expedition Day


![Day controls — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.20/assets/guide/V37_Expedition_Day.png)


The counter represents **completed travel days**, not the day number of an active excavation. Run Full Travel Day and Daily Events Only each advance it after a successful resolution if automatic counting is enabled (default). Orientation Only, Standalone Actions, manual stationary tests and search days do not advance it. Set the count directly or advance it manually to cover time spent resting, searching or resolving a day outside the module. The counter is bookkeeping, not an automatic ration or corruption rule. Conditions have an independent saved automation preference: completed travel and search days, as well as Advance Day Manually, progress active conditions once when enabled. Set Day Count and Reset Day Count do not progress conditions. **Reset Day Count** confirms resetting only the completed travel-day count to zero. Excavation days and past history remain unchanged.

## Party Roster
Party membership is maintained only in GM Tools → Party Roster. Travel guides, Excavation participation and the Diseases and Infestations selector reference that roster. See [GM Tools and Options](Direct-Tables-and-Options#party-roster).

## Discovered Ruins


![Saved ruin controls — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.20/assets/guide/V37_Expedition_Ruins.png)


```mermaid
flowchart TD
 A["Generate ruin or daily event discovers one"] --> B{"Active ruin with remaining finds?"}
 B -->|Confirmation required| C{"GM approves switch?"}
 C -->|No| D["Keep active ruin"]
 C -->|Yes| E["Archive active site's progress"]
 B -->|No confirmation needed| E
 E --> F["Roll new site's maximum finds once"]
 F --> G["Make new site active"]
 G --> H["Excavate, adjust cap or clear"]
 H --> I["Save progress in Discovered Ruins"]
 I --> J{"Activate a saved site?"}
 J -->|Yes| K["Restore its exact cap, remaining finds, region, sparse setting and search day"]
 J -->|No| G
```

Generate Ruin always creates a new site record, even if the same ruin type is rolled. Activate a previously discovered site from the list to revisit it without rerolling its maximum or restoring recovered finds. Clear Ruin (trash icon) removes the active selection, not the saved record. Exhausted sites remain saved and can be reopened by adjusting Maximum Site Finds.

**Undo Last Clear or Switch** restores the previous active ruin after confirmation, only if the current site has not changed since the switch. A successful search, cap adjustment or sparse-setting change invalidates that shortcut. Both ruins remain in history and previously awarded Items remain where they were placed. You can still manually activate any saved site.

**Remove Ruin** (the trash icon beside each saved ruin) permanently removes that record and its excavation progress after confirmation. Removing the active site also clears the active excavation. **Clear All Ruins** removes all saved sites, including the active one, and clears the ruin-undo shortcut. Removing a site used by the undo shortcut also invalidates that shortcut. This is different from Clear Ruin in Travel/Excavation, which archives the active site. Expedition History and previously awarded Items are not deleted.

## Conditions
![Condition configuration — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.20/assets/guide/V37_Expedition_Conditions.png)

Select a party member and condition type, and configure attribute and Toughness effects independently in one form. Built-in disease mechanics are unchanged. Enter a number or dice expression; choose Failed Test or Every Active Day for custom effects. One Apply to Character Sheet checkbox controls both. Edit Condition uses the same form. Auto progression pauses when a linked Actor leaves the party; the record remains, manual advance is available, and automatic progression resumes when the Actor rejoins. See [Diseases and Infestations](Diseases-and-Infestations) for treatment rules and examples.

## History and Recent Results
![Paginated history — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.20/assets/guide/V37_Expedition_History.png)

The latest 100 entries remain active; if exceeded, the oldest 50 move at a time into GM-only world Journal pages in **Adventure Console — Expedition History Archives**. A journal is scoped to the current GM and archive expedition ID. Structured records are stored on each page. The console verifies the saved archive before removing any active entries. If an archive write fails, active records are retained and the GM notified; the next completed action retries.

Previous/Next browses 20 active entries at a time. View Archives opens the latest archive journal; browse older ones directly in the Journal directory. Export Expedition Record includes active and retained archived entries with the saved roster, ruins and conditions. Archived entries are not rendered in normal operation. Export is not an undo/import mechanism. Clear Finds History and Clear All History apply to active history and Recent Results only. Clear Archives requires separate confirmation. Reset Expedition does not erase archives. Previously discarded v36 records cannot be recovered.

Daily condition log entries include character UUID, condition identity, day, test and target, attribute and Toughness values, rolls, cumulative Toughness damage, and sheet update messages. Editing or removal preserves earlier history.

## Reset Expedition

GM Tools → Options → **Reset Expedition** opens a checklist: Travel Day Count; Saved Ruins (including the active ruin); Expedition History (including Recent Results); Diseases and Infestations; and Party Roster (restore automatic party). Nothing is selected by default. Select individual categories or check **Select All** to select every category; uncheck it to deselect all. A partially selected checklist shows a mixed-state Select All checkbox. Click Continue, then confirm the listed selections. Unselected records, guide/GM preferences and per-character overrides are preserved; an incompatible recorded Orientation is invalidated by a roster change. Clear any remaining recorded Orientation separately to start a new day. Reset is disabled during pending recovery. If Diseases and Infestations is selected, unlink any linked conditions before proceeding. Export the expedition before resetting if an archive is needed. No installed documents, awarded Items, Actor attributes or chat messages are deleted. Unlinking a condition removes only its managed Effect; bulk reset itself does not write to Actor sheets.

```mermaid
flowchart TD
 A["Reset Expedition in Options"] --> B["Select categories or Select All (all unchecked initially)"]
 B --> C{"Continue and confirm?"}
 C -->|No| D["Keep all records"]
 C -->|Yes| E["Reset only selected categories"]
 E --> F["Keep other campaign records, documents and awards"]
``` Records are GM-only flags and are not shared automatically between GMs.

## Recovery of an Interrupted Operation

```mermaid
flowchart TD
 A["Start travel, Orientation, search or condition operation"] --> B["Save original inputs and state"]
 B --> C["Persist each evaluated die and confirmation"]
 C --> D["Flag and post each GM chat card"]
 D --> E{"Operation complete?"}
 E -->|No| C
 E -->|Yes| F["Commit progress and clear recovery record"]
 C -->|Error or interruption| G["Interrupted Operation panel"]
 D -->|Error or interruption| G
 G --> H{"Resume or discard?"}
 H -->|Resume| I["Replay recorded steps and skip delivered cards"]
 I --> C
 H -->|Discard| J["Keep completed progress and abandon remaining steps"]
```

Resume Operation reuses the starting inputs (saved once) and the compact log of recorded dice/confirmation choices. Completed chat cards are not posted again; search capacity is rebuilt from the saved starting state so completed finds are not deducted twice. Other roll actions are locked until you resume or discard. Discard Recovery requires confirmation and retains saved partial progress; it never removes awarded Items. An unrecorded roll (for example, a crash during evaluation) may still need to be rolled. A checkpoint from another version requires discarding rather than replaying a potentially changed procedure. Recovery is scoped to the active GM, world and module; it is not a concurrent multi-GM transaction or a general Foundry undo feature.

