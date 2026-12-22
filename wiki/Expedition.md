# Expedition

[Home](Home) · [Travel Day](Travel-Day) · [Ruins and Excavation](Ruins-and-Excavation) · [Diseases and Infestations](Diseases-and-Infestations)

The Expedition tab holds persistent campaign state for the current GM in the current world. Travel and Excavation still operate on one active ruin at a time, while Expedition retains previously discovered sites.

## Expedition Day

The counter represents **completed travel days**, not the day number of an active excavation. Run Full Travel Day and Daily Events Only each advance it after a successful resolution if automatic counting is enabled (default). Orientation Only, Standalone Actions, manual stationary tests and search days do not advance it. Set the count directly or advance it manually to cover time spent resting, searching or resolving a day outside the module. The counter is bookkeeping, not an automatic ration, corruption or disease rule.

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

## Conditions

After actual exposure or a qualifying attack, use Diseases and Infestations to add the affected character, confirmed condition, current affected attribute score and notes. Resolve Day rolls the applicable disease tests or advances a GM-tracked parasite timer. Enter Loss records the actual daily loss after manual rolls, treatment and rerolls. It does not modify Actor sheets. See [Diseases and Infestations](Diseases-and-Infestations) for all severity, treatment and parasite details.

## History and Recent Results

The history retains up to 500 result and activity entries, displaying the newest 30 in Expedition. GM Tools → Recent Results displays the latest 12 suitable encounter, ruin and find results. Journal opens the source; Chat opens the original recorded GM message if still present in the world. **Export Expedition Record** in Expedition History downloads the full retained expedition JSON, including saved sites, roster and conditions. Export is a record, not an import or undo mechanism.

**Clear History**, beside Export Expedition Record, asks for confirmation and clears both Expedition History and Recent Results. Export first if you want to keep an archive. The button is disabled when history is empty or an interrupted operation is awaiting recovery. Clearing history does not change the travel-day count, roster, saved or active ruins and their remaining finds, tracked conditions, existing Foundry chat messages, or awarded Items. Records are GM-only flags and are not shared automatically between GMs.

## Recovery of an Interrupted Operation

```mermaid
flowchart TD
 A["Start travel, Orientation or search"] --> B["Save original inputs and state"]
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
