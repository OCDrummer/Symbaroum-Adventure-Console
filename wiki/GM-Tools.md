# GM Tools — Configure the expedition

Configure how your campaign handles day completion, party membership, ruins, encounters, corruption, conditions and shared chat cards. Open only the section you need.

## Time and party

![Expedition Time Management](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.30/assets/guide/V47_Time.png)

**Expedition Time Management** — adjust the displayed day counts, confirm downtime and choose whether full travel/search days complete automatically or await your approval. Changing the day count is not a way to reverse condition progress.

![Party roster and tracking preference](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.30/assets/guide/V47_Party_Roster.png)

**Party Roster** — add characters by name or from the Actors directory. Set participation status independently of whether a character searches a ruin. Choose Sheet Linked or Console Only as the default health tracking mode. Search Party → Manage Party returns you here.

## Rolls and campaign preferences

| Section | Use it to |
|---|---|
| Treasure Generation | Draw a quantity or dice formula from the selected finds pool. |
| Direct Tables | Search for a table and make one or more draws. |
| Ruin Management Settings | Confirm clearing, replacing or switching ruins; choose automatic switch to Exploration. |
| Encounter Settings | Enable disposition suggestions and optional party scaling. |
| Corruption & Stigma Settings | Confirm temporary corruption clearing, choose stigma collection and assignment, and choose transformation behavior. |
| Condition Resolution Settings | Choose how much daily condition resolution appears in GM chat. |
| Encounter Console Integration | Open the companion console and see whether it is available. |
| Actor Link Audit | Link encounter references to your world Actors. |
| Reset and Maintenance | Open the selective Reset Expedition dialog. |
| Expedition History | Search, export, archive or clear the expedition records. |

## Item recovery and distribution


Choose who may distribute revealed finds. GM assigns benefits a shared party inventory, GM approval lets players request items, and Players claim lets each owner claim available items. The history icon opens your recovered item records. See [Item Recovery and Distribution](Item-Recovery-and-Distribution).

## Chat card presentation

Expand or collapse any card or its individual sections directly in chat. Each existing card retains its own state; the latest choice also becomes the default for new cards of the same type. Artwork, narration, guidance and Roll Details are independent. No separate Card Management settings are needed. Private GM roll placeholders are always suppressed from player chat.

## Reset Expedition

Click the reset icon by the day count from any tab, or open Reset and Maintenance. Choose only records you mean to reset; Select All chooses every listed category. Continue opens a second confirmation describing what will be removed. Export history before clearing it. Awarded items, character sheets, installed journals, roll tables and unselected records are not reverted.

## Identification rolls

Under **Item Recovery & Distribution**, choose **Player rolls** or **Auto-roll**. Witchsight corruption is automatic. Identification is performed from an Item sheet, not a separate identification manager. See [Item Recovery and Distribution](Item-Recovery-and-Distribution).


**Identification rolls** controls who initiates the attribute roll. Witchsight corruption is applied to the actual character sheet. When the console is closed, open **Review Corruption** on the GM-only chat card to review thresholds and stigma consequences.

## Keep the console compact

Under Corruption & Stigma Settings, the three aligned fields govern collection, assignment and Abomination handling. Confirmation and automatic reveal are separate checkboxes. Condition Resolution Settings controls daily reporting and reveal behavior.

![Revised party roster](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.35/assets/guide/Compact_Party_Roster.png)

![Recovery and identification controls](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.35/assets/guide/Compact_Item_Recovery.png)

## Item folder organization

Managed Item folders are grouped beneath **Symbaroum Adventure Console**: Symbaroum Adventure Finds (with its category subfolders), Ordinary Curiosities, Unidentified Mystical Treasures, Unidentified Artifacts, Revealed Relics, Stigmas and Conditions. The updated content installers reparent existing managed folders in place, preserving folder IDs, Item UUIDs and permissions. Personal folders and actor inventory are not moved. Back up the world before upgrading; verify the hierarchy in the Items directory after a full content install or repair.

Under Journals, **Symbaroum Adventure Console → Private Records** contains managed recovery, identification and history records; **Hidden-Identity Curiosities** is also a child of the console journal root. The macro launcher is in the identically named Macro folder. No unrelated folder or document is moved.
