# Conditions — Corruption Management and Active Stigmas

[Home](Home.md) / Corruption and Stigmas


[Conditions overview](Conditions) · [Party Health](Party-Health-and-Downtime)

## What these sections do
Corruption Management changes temporary or permanent values on the chosen PC immediately, through recurring rules or both. Optional Resolute tests decide whether the amount applies. The progress bar and threshold cards use total corruption; Active Stigmas handles the separate visible marks and their recovery. Do not use an infection's attribute loss to simulate corruption.
## 1. Add, subtract or schedule corruption
![Corruption Management editor](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Corruption_Management.png)

1. In the shared form (Cancel Edit if editing), choose the PC, Temporary or Permanent, Add or Subtract, and a fixed amount or dice expression.
2. Select timing: immediate, every day, or both. Select No Test or apply on a passed/failed Resolute test; a signed modifier is available for either test outcome and disabled for No Test.
3. The source indicator matches Party Health. Console Only still accumulates values in the local progress bars; Sheet Linked writes to the Actor.
4. Click the save/apply button. Immediate operations resolve now; recurring rules appear in the list.

**Example:** +1 temporary per day without a test represents a corrupting location. To represent recovery, subtract 1d4 temporary on a successful Resolute test with +2. Corruption cannot become negative.

## 2. Edit an existing recurring rule
![Select one recurring rule to populate its shared editor](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Corruption_Editing.png)

Select the specific rule, not merely the character; save edits without applying an extra day's corruption. Use the shared Apply Now, Pause/Resume or Remove actions as appropriate. Removing a schedule does not reverse previously applied corruption. Click PC art to open the sheet. Each actual application and configuration change is recorded in [Expedition History](Expedition), if enabled.

## 3. Understand thresholds
Symbaroum 1e Core Rulebook p. 176 and [official errata v1.14](https://freeleaguepublishing.com/wp-content/uploads/2023/08/Symbaroum_Errata_v1.14-1.pdf): corruption threshold is half Resolute rounded up. A temporary stigma is triggered by combined corruption reaching the threshold; a permanent stigma is triggered independently when permanent corruption alone reaches it. The initial positive corruption gain reaching the threshold and each subsequent positive gain there invoke the official 1d4 permanent consequence (no recursive reapplication to the same consequence). Total corruption at or above Resolute is the abomination limit. The player chooses a fitting stigma; random suggestions are optional and the GM may approve or choose a different mark. Example: Resolute 13, threshold 7, temporary 4 and permanent 2. Add 1 temporary; if the 1d4 consequence is 2, total becomes 9/13. GM adjudicates exceptions.
![Integrated threshold warning with PC portrait and stigma illustration](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Stigma_Chat.png)

The single prominent card shows values, the consequence, and the stigma suggestion. Click PC art for the Actor, the stigma name or artwork for its Item, and the book icon for its Journal. Default is GM approval; set automatic or manual selection and the collection in **[GM Tools → Options](Direct-Tables-and-Options)**. External sheet changes are detected while the console is open; after reopening only the net change can be detected. The GM checks the rule consequence; no duplicate automatic 1d4 is added.

## 4. Assign, edit or heal a stigma
![Compact stigma roster and inline assignment editor](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Stigmas.png)

1. Choose the PC and collection in the shared form, filter by name, choose an entry or click the dice icon (tooltip: Random Stigma). Click Assign Stigma to save; selecting an existing row populates the editor. Preview the art and description. Click art to open the Journal.
2. Temporary marks default to one elapsed expedition day. Permanent marks normally persist until permanent corruption falls below the threshold. Enable override to set a different temporary duration or prevent automatic permanent recovery.
3. Save; select the existing record for Heal or Delete. Heal records recovery; Delete corrects a mistaken assignment. Changing notes alone does not restart its duration. See **[Party Health](Party-Health-and-Downtime)** for stigma indicators.
4. The companion workbook combines 18 paraphrased published examples and 50 original stigmas with an origin column. The verified published examples are not an exhaustive survey of every rulebook.

## 5. Abomination
![High-priority integrated abomination warning](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Abomination_Chat.png)

At or above Resolute, the single pronounced red warning supersedes the ordinary threshold warning for that operation. The PC is marked Abomination and excluded from routine resolution. The suggested transformation has original narration, artwork and GM guidance. Choose or reroll a transformation with the controls within the same card; no automatic Actor conversion or stat block is applied. The GM decides control, scene consequences and any reversal. There are 50 original transformations in the Journal and companion workbook.


## Worked example: one-time corruption below the threshold

Boru has Resolute 13, temporary 1 and permanent 1. Select Character: Boru; Corruption: temporary; Change: add; Amount or Dice: 1; On Assignment: Apply Immediately — Once Only; Test: No Test. Enter Source / Notes (for example, Relic exposure) and click **Apply / Schedule Corruption**. Temporary 1 → 2, permanent stays 1. Total 3 is below threshold 7, so this is an ordinary result rather than a threshold warning.

![Current v43 ordinary corruption card: source, fixed amount, test method and before/after temporary/permanent values.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Corruption_Ordinary_Chat.png)

*Current v43 ordinary corruption card: source, fixed amount, test method and before/after temporary/permanent values.*


## Worked example: scheduled change with or without a test

To impose a corrupting environment, select Track — Starting Next Day and amount 1, temporary Add, No Test. Save. Nothing is applied just by creating the schedule. At the next completed day it runs once. Select that row later to edit, pause, resume, apply now or remove.

For a recovery rule, select Subtract, 1d4, Permanent or Temporary, **Resolute — On Success**, and enter the appropriate signed modifier. A result of 16 against Resolute 13 + 2 = 15 fails and does not subtract anything; a roll of 12 succeeds, and a hypothetical amount roll of 3 reduces the selected type by up to 3, bounded at zero. An **On Failure** rule instead applies its configured change when the test fails.

![Current v43 example of a failed Resolute test for an On Success recovery operation: no reduction applied.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Corruption_Test_Chat.png)

*Current v43 example of a failed Resolute test for an On Success recovery operation: no reduction applied.*


A configuration edit/pause/removal is logged, if enabled, and does not necessarily post a chat card. The actual execution has its own result entry. Compare with [Expedition History](Expedition).

## Worked example: assign a stigma manually

Under **Active Stigmas**, select the character and a catalog mark in the form. Set Temporary duration (one day by default) or Permanent. Use Override Default Recovery to customise the duration or manual-only permanent recovery. Save. The separate manual assignment card carries the mark, portrait/art, and description.

![Historical example: Stigma Acquired card from a deliberate manual assignment.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Stigma_Assign_Chat.png)

*Historical example: Stigma Acquired card from a deliberate manual assignment.*


Click the selected stigma row to use **Heal** once the GM has determined that it has recovered. This removes the active mark, **not** corruption points. **Delete** corrects a mistaken assignment; it is distinct from healing and may appear only in the log.

![Current v43 Stigma Healed card confirming recovery of a selected mark.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Stigma_Heal_Chat.png)

*Current v43 Stigma Healed card confirming recovery of a selected mark.*


## Read threshold warnings

The orange warning reports the threshold, PC, before/after corruption, consequence and proposed stigma. Decide how to assign, or choose another mark according to Options. The pronounced red abomination warning takes precedence if the operation reaches the abomination limit. Click the transformation illustration for its journal and use the selection control to choose another if desired. The console marks the PC's state, not an automated creature conversion. The console also rechecks thresholds when a tracked condition changes Resolute. Review any required rule consequences that are not caused by a new corruption gain.

Next: [Party Health](Party-Health-and-Downtime) to clear temporary corruption at scene end and [GM Tools → History](Expedition) to review the result.



## Worked example: stigma becomes permanent and later recovers

A PC with Resolute 13 has threshold 7. With temporary 5 and permanent 2, combined corruption reaches 7 and the PC is eligible for a temporary stigma. If the additional official 1d4 consequence leaves permanent below 7, the stigma is temporary. If later corruption raises permanent alone to 7, the permanent stigma trigger is evaluated independently even though combined corruption was already above 7. If the resulting total reaches 13, the abomination card takes precedence.

Temporary recovery is processed after one elapsed expedition day by default, not when clearing temporary corruption at scene end. The automatic recovery card reports the reason and the current corruption values. A permanent stigma is not time-limited; reducing permanent below the threshold causes recovery, even if there is still some temporary corruption. A GM override can extend a temporary duration or require manual healing.

![Automatic temporary stigma recovery after its duration elapses](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Temporary_Stigma_Healed.png)

*Automatic temporary stigma recovery after its duration elapses.*
![Permanent stigma recovery shows before and after corruption and the threshold](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Permanent_Stigma_Healed.png)

*Permanent stigma recovery shows before and after corruption and the threshold.*

**Editing:** Click a stigma row to load its settings. Save Changes and Cancel Edit sit side by side; Heal and Delete operate only on the selected stigma. Use the compact + Assign Stigma button to start a new assignment. The dice icon changes the preview without applying the record. PC portraits open sheets and stigma artwork opens journals.
![Selected stigma editor with its shared actions](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Stigma_Editing.png)

*Selected stigma editor with its shared actions.*
![Threshold labels and markers follow the current combined corruption state, with bright red abomination values](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Party_Health_Thresholds.png)

*Threshold labels and markers follow the current combined corruption state, with bright red abomination values.*

## Correct an accidental abomination transformation

Threshold colors reflect the current total corruption: green below the corruption threshold, orange at or above it, bright red at or above Resolute. The separate red abomination status icon remains until a GM explicitly corrects the transformation. Ordinary scene-end clearing and routine daily effects skip genuine abominations.

If you entered an incorrect amount, select the PC in Party Health Overview and click **Undo Abomination Transformation**. Choose whether to restore recorded pre-transformation corruption (if available and below Resolute) or keep current values. For the latter, first use Edit Character Stats to correct total corruption below Resolute. Legacy transformations without prior status ask you to choose the appropriate party status. Confirm the correction; the console records it in chat and history, with no time advancement. This does not change any Actor stats or tokens you manually transformed yourself.

![Abomination correction control](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Abomination_Correction.png)

Leave genuine abominations transformed. Do not treat the correction as normal corruption healing.

![The GM correction is explicitly recorded in chat.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Abomination_Undo_Chat.png)

### Stigma Items and journals

The Stigmas folder contains native Symbaroum Trait Items with **No Levels** checked. The GM can click an item title to view the Stigma, or drag its underlined name or artwork to a character sheet to assign it. The journal reference is separate and remains GM-only. Use the active stigma controls to select the recipient, duration and recovery rule. The assignment creates a Trait on the character; healing or removing the assigned stigma removes the associated Trait. Existing character Traits that were not assigned through the console are not removed.

## Walkthrough — recurring corruption and stigma assignment

1. Open **Conditions → Corruption Management** and select Fenya. Choose Temporary, Add, a formula such as 1d4, and Track — Starting Next Day. The optional Resolute test determines whether the change applies. Save the recurring rule.
2. Complete an expedition day. If the addition crosses Fenya’s corruption threshold, the prominent GM warning shows the old and new values, the threshold, and the consequences. Fenya’s player receives a private threshold notification, without the hidden stigma name.
3. In approval mode, click the Assign This Stigma (person-plus) icon or Choose Another. The Adventure Console comes to the foreground, opens Conditions and scrolls to Active Stigmas. Review the prefilled character and proposed stigma; choose another with the searchable Stigma field or dice button.
4. Choose Temporary or Permanent. Temporary marks recover after one elapsed expedition day by default. Enable Override Recovery to set a different number of days with the counter. Permanent marks recover when permanent corruption falls below the threshold unless manual recovery is selected. Reveal to Player is enabled by default on new settings; uncheck it only when discovery should occur later. Existing GM preferences are preserved.
5. Click Assign Stigma. A revealed stigma immediately creates the native **Stigma: [Name]** item on the character and sends the acquired card to the GM and the character’s owners. A hidden stigma stays GM-only with no native item or acquired notification to the player; click the eye icon in its private card to reveal and create the item later. The separate journal icon opens the detailed reference.
6. The active list groups stigmas by character. Select a row to edit the existing record; Heal records recovery and Delete corrects a mistaken assignment. The trash icon on an expanded stigma row also removes it after confirmation. When a mark ends, the player is notified privately as well as the GM. The native assigned stigma is removed without affecting unrelated items.
7. In Corruption Management, subtracting more than the tracked temporary or permanent amount stops at zero; nothing spills into the other corruption type. For example subtracting 1d4 with a result of 4 from 2 temporary corruption leaves temporary corruption 0 and permanent corruption unchanged. A recurring subtraction remains scheduled.


![Grouped active stigmas, searchable selection and duration controls.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Stigmas.png)

*Grouped active stigmas, searchable selection and duration controls.*


![GM settings for stigma collection, assignment and transformation.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Corruption_Settings.png)

*GM settings for stigma collection, assignment and transformation.*

---

[← Previous: Diseases and Infestations](Diseases-and-Infestations.md) · [Next: GM Tools →](GM-Tools.md)

## Timing at assignment

| On Assignment | Effect |
|---|---|
| Track — Starting Next Day | Record now; resolve at the next daily resolution. |
| Apply Immediately — Once Only | Apply now; do not create a daily record. |
| Apply Immediately and Track Daily | Apply now, then once per subsequent completed expedition day. |

Use the on-screen test and amount/dice fields; no automatic duplicate application on assignment.

## Stigma card sequence
| Step | GM | Player |
|---|---|---|
| Suggested stigma | Private suggestion with person-plus Assign icon and option to choose another | No stigma identity shown |
| Assign with Reveal to Player checked | Acquired card; character item created | Acquired card and native **Stigma: [Name]** |
| Assign with Reveal to Player unchecked | Private Acquired card with crossed-eye reveal control | No acquired card or item |
| Later click eye | Reveal recorded; eye updates | Revealed card and native item |
| Remove | Confirm with trash icon; associated item removed | Revealed item removed, unrelated items preserved |

Corruption Management displays the total number of **Tracked** rules. This includes rules scheduled to start on a subsequent day, as well as daily recurring rules. A once-only application is not a tracked rule.

Sound Settings: only a committed day plays its Travel Day Advanced, Search Day Advanced or Downtime Day Advanced cue. Actual daily condition progression plays Condition Progressed once per affected recipient, with hidden effects GM-only; a duration countdown is silent and actual removal/recovery uses its own cue. See [GM Tools](GM-Tools.md#sound-settings).

### Consolidated chat workflow

Routine daily corruption results share a separate corruption summary. A serious threshold may still need its own card. The originating threshold includes its related stigma assignment; a standalone stigma is independent. [Illustrated walkthrough](Consolidated-Chat-Cards.md).
