# Getting Started

[Home](Home.md) / Getting Started


**Important — Allow Installation to Complete**

Content installation may take a little time. Keep Foundry VTT open and allow the process to finish without interruption.

**Wait until Foundry displays the installation completion messages before using the console.**

## Foundry core compatibility

Use the same stable manifest for Foundry 13 and 14. Leave an existing v13 world on v13 unless you intend to upgrade the core. For v14, install Symbaroum 6.1.7 or a later compatible system release. Both consoles automatically select the API for the running generation; no integration setting, reset or collection reimport is necessary. V14 is enabled and covered by automated API-contract tests; v13 remains the manifest's verified generation until native v14 runtime verification.

Before moving a campaign to a new core generation, back up all User Data and test with a separate v14 installation and a copied world. For rollback use the original v13 backup, not a world already migrated by v14. After installation, wait for the Foundry completion messages. With both consoles enabled, verify integration, a day advance, a GM-only roll, and a linked condition on a test Actor before using the live campaign.

## Install and open the console

1. Back up your Foundry world and finish or carefully discard any interrupted operation before upgrading.
2. At Foundry Setup → Add-on Modules, install this manifest:
```text
https://github.com/OCDrummer/Symbaroum-Adventure-Console/releases/latest/download/module.json
```
3. Enable **Symbaroum Adventure Console** in your Symbaroum world. Wait for automatic installation as the active GM. The module installs its reference journals, roll tables, Items and GM guide; do not manually duplicate them.
4. Run the **Symbaroum Adventure Console** macro; run it again to close/reopen. Expand sections with their headings and use the question-mark help links where available.

## Establish one party

Open [GM Tools → Party Roster](Direct-Tables-and-Options#1-party-roster). Search and add each PC, or use the automatic party. The same roster drives guides, search PCs and condition selectors.
![GM Tools: the central party roster.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_GM_Roster.png)

*GM Tools: the central party roster.*

In [Conditions → Party Health](Party-Health-and-Downtime), verify values and tracking mode per PC. Sheet Linked makes supported edits to their actual sheets; Console Only maintains separate tracked values. Existing penalties should be reviewed before changing modes.

## Pick a tab according to the scene

| Tab | Main job | A typical action |
|---|---|---|
| [Adventure](Adventure) | Travelling | Choose Wild Davokar and forest, then run a travel day |
| [Exploration](Exploration) | Searching a ruin | Activate a site, choose participating PCs, resolve a search day |
| [Conditions](Conditions) | Health, infection, corruption, stigma and downtime | Apply an immediate effect or resolve a town recovery day |
| [GM Tools](GM-Tools) | Roster, counters, history, standalone draws and preferences | Search/add a PC, draw treasure or review what occurred |

## Understand days

One completed travel day, search day or downtime day advances the expedition once. Orientation Only, standalone draws, manual stationary checks, Apply Now for a condition, and an end-of-scene corruption clear do not advance global time. With manual day completion enabled, resolve the pending day on its original tab before starting another.

## Read the results

![Example current travel-day result with start and end cards.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Travel_Day_Chat.png)

*Example current travel-day result with start and end cards.*

GM whisper cards give you the roll, result, narration and linked references. Open a portrait for a PC sheet, a relevant thumbnail/title for the Journal, or click Reveal Item to create a recovery card, then assign the item. Reopen previous results in [Expedition History](Expedition). See [Chat Examples](Chat-Examples) for output patterns.

## Navigate the handbook

Begin at the tab overview. Each section guide explains the purpose, when to use it, the controls, a worked example, and the corresponding chat when the action generates one. Setup-only actions have no chat card; their result appears in the console or history.


## Optional Encounter Console

See [Encounter Console Integration](Encounter-Console-Integration) for how saved expedition day, region, habitat and party propagate to the extended encounter manager. Day-counter corrections do not rewind elapsed time. Neither window has to remain open.



### Updating from an earlier release candidate

If Foundry lists an older version as current, update to **1.1.37** from Setup → Add-on Modules → Update. If the old result remains cached, restart Foundry, then open Install Module and paste the current manifest URL shown above. The same module ID is retained, so you do not need to remove your world documents or reset your console data. Back up your world before updating.

---

[Next: Adventure →](Adventure.md)


See [Unified Console Interface and Time](Unified-Interface-and-Time.md) for synchronized controls, current counters and interface conventions; [Session Notes](Session-Notes.md) for timestamped GM notes.
