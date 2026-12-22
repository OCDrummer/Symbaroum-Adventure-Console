# Expedition

[Home](Home) · [Travel Day](Travel-Day) · [Ruins and Excavation](Ruins-and-Excavation) · [Diseases and Infestations](Diseases-and-Infestations)

The Expedition tab holds persistent campaign state for the current GM in the current world. Travel and Excavation still operate on one active ruin at a time, while Expedition retains previously discovered sites.

## Expedition Day

The counter represents **completed travel days**, not the day number of an active excavation. Run Full Travel Day and Daily Events Only each advance it after a successful resolution if automatic counting is enabled (default). Orientation Only, Standalone Actions, manual stationary tests and search days do not advance it. Set the count directly or advance it manually to cover time spent resting, searching or resolving a day outside the module. The counter is bookkeeping, not an automatic ration or corruption rule. Conditions have an independent saved automation preference: completed travel and search days, as well as Advance Day Manually, progress active conditions once when enabled. Set Day Count and Reset Day Count do not progress conditions. **Reset Day Count** confirms resetting only the completed travel-day count to zero. Excavation days and past history remain unchanged.

## Party Roster

Open Party Roster, select the relevant world Actors, and click **Save Selected PCs**. The saved roster constrains automatic guide selection, excavation participation and Discreet selection, the party-size scaling suggestion and the PC name suggestions for new conditions. An explicitly empty roster is not the same as automatic selection.

**Use Automatic Party** restores the default player-owned or assigned world Actors plus selected scene-token Actors. Linked Actors are deduplicated. Unavailable saved Actors are identified in the summary; select their token in the relevant scene or update the roster. **Refresh Party and Scores** in Excavation rereads current sheet attributes; it does not replace the saved roster. Manual Vigilant/Discreet and resolution preferences remain per Actor.

## Discovered Ruins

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

After actual exposure or a qualifying attack, use Diseases and Infestations to add the affected character, confirmed condition, current affected attribute score and notes. **Automatically Resolve Conditions Each Day** is enabled by default: completing a travel or search day or clicking Advance Day Manually advances each active or recovering record once. Disable it to reveal individual Advance Day buttons. Queue Loss saves the final daily attribute loss after player rolls, treatment or rerolls; it applies at the next condition advance without advancing time immediately. Restore Automatic Roll discards that saved override. The selector returns to Automatic Roll after each resolved active disease day; a queued override survives relaunch. Individual Advance Day advances only that condition, not the expedition counter. By default, neither condition rolls nor manual outcomes modify Actor sheets. For Weak, Moderate and Strong Disease and Spite Sickness, check Apply to Character Sheet per record to apply and recover only its own temporary attribute effect. The saved default is in GM Tools → Options; existing records are unchanged when the default changes. **Clear Recovered** removes only records marked Recovered; active and recovering conditions stay. **Clear All Conditions** removes every tracked condition after confirmation. Uncheck Apply to Character Sheet on any linked records first; bulk clear/reset does not leave managed effects behind. See [Diseases and Infestations](Diseases-and-Infestations) for full rules, daily loss and recovery tables, treatments, creature-specific rules and worked examples for all seven tracker types.

## History and Recent Results

The history retains up to 500 result and activity entries, displaying the newest 30 in Expedition. GM Tools → Recent Results displays the latest 12 suitable encounter, ruin and find results. Journal opens the source; Chat opens the original recorded GM message if still present in the world. **Export Expedition Record** in Expedition History downloads the full retained expedition JSON, including saved sites, roster and conditions. Export is a record, not an import or undo mechanism.

**Clear Finds History** removes only recorded find results, including curiosities, artifacts, mystical treasures, books, debris, monster trophies and regional find tables; travel, encounter, ruin and search summaries remain. **Clear All History** removes every history entry. Both are beside Export Expedition Record and also remove the corresponding Recent Results. Export first if you want to keep an archive. Both require confirmation and are disabled when there are no matching entries or recovery is pending. Neither changes the travel-day count, roster, saved or active ruins and their remaining finds, tracked conditions, existing Foundry chat messages, or awarded Items.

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

For an Active condition, Configure beside **Daily Toughness Damage** opens the independent damage settings (None, Fixed Damage, Roll Damage). Use a number or dice expression such as 1d4 or 2d6+1; optionally apply it to the exact Actor sheet. See [Optional Daily Toughness Damage](Diseases-and-Infestations#optional-daily-toughness-damage).
