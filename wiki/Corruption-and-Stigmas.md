# Conditions — Corruption Management and Active Stigmas

[Conditions overview](Conditions) · [Party Health](Party-Health-and-Downtime)

## What these sections do
Corruption Management changes temporary or permanent values on the chosen PC immediately, through recurring rules or both. Optional Resolute tests decide whether the amount applies. The progress bar and threshold cards use total corruption; Active Stigmas handles the separate visible marks and their recovery. Do not use an infection's attribute loss to simulate corruption.
## 1. Add, subtract or schedule corruption
![Corruption Management editor](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/V39_Corruption_Management.png)

1. Select **New Condition**, then choose the PC, Temporary or Permanent, Add or Subtract, and a fixed amount or dice expression.
2. Select timing: immediate, every day, or both. Select No Test or apply on a passed/failed Resolute test; a signed modifier is available for either test outcome and disabled for No Test.
3. The source indicator matches Party Health. Console Only still accumulates values in the local progress bars; Sheet Linked writes to the Actor.
4. Click the save/apply button. Immediate operations resolve now; recurring rules appear in the list.

**Example:** +1 temporary per day without a test represents a corrupting location. To represent recovery, subtract 1d4 temporary on a successful Resolute test with +2. Corruption cannot become negative.

## 2. Edit an existing recurring rule
![Select one recurring rule to populate its shared editor](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/V39_Corruption_Editing.png)

Select the specific rule, not merely the character; save edits without applying an extra day's corruption. Use the shared Apply Now, Pause/Resume or Remove actions as appropriate. Removing a schedule does not reverse previously applied corruption. Click PC art to open the sheet. Each actual application and configuration change is recorded in [Expedition History](Expedition), if enabled.

## 3. Understand thresholds
Symbaroum 1e Core Rulebook p. 176 and [official errata v1.14](https://freeleaguepublishing.com/wp-content/uploads/2023/08/Symbaroum_Errata_v1.14-1.pdf): corruption threshold is half Resolute rounded up. Combined temporary and permanent corruption reaching the threshold produces a stigma. The console's positive corruption operation reaching/above threshold applies its 1d4 permanent consequence. Total corruption at or above Resolute is the abomination limit. Example: Resolute 13, threshold 7, temporary 4 and permanent 2. Add 1 temporary; if the 1d4 consequence is 2, total becomes 9/13. GM adjudicates exceptions.
![Integrated threshold warning with PC portrait and stigma illustration](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/V39_Stigma_Chat.png)

The single prominent card shows values, the consequence, and the stigma suggestion. Click PC art for the Actor, stigma art for the Journal. Default is GM approval; set automatic or manual selection and the collection in **[GM Tools → Options](Direct-Tables-and-Options)**. External sheet changes are detected while the console is open; after reopening only the net change can be detected. The GM checks the rule consequence; no duplicate automatic 1d4 is added.

## 4. Assign, edit or heal a stigma
![Compact stigma roster and inline assignment editor](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/V39_Stigmas.png)

1. Select **Assign Stigma** for a new mark, or click an existing row to edit it. Select PC and collection, filter by name, choose an entry or randomize. Preview the art and description. Click art to open the Journal.
2. Temporary marks default to one elapsed expedition day. Permanent marks normally persist until permanent corruption falls below the threshold. Enable override to set a different temporary duration or prevent automatic permanent recovery.
3. Save; select the existing record for Heal or Delete. Heal records recovery; Delete corrects a mistaken assignment. Changing notes alone does not restart its duration. See **[Party Health](Party-Health-and-Downtime)** for stigma indicators.
4. The companion workbook combines 18 paraphrased published examples and 50 original stigmas with an origin column. The verified published examples are not an exhaustive survey of every rulebook.

## 5. Abomination
![High-priority integrated abomination warning](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/V39_Abomination_Chat.png)

At or above Resolute, the single pronounced red warning supersedes the ordinary threshold warning for that operation. The PC is marked Abomination and excluded from routine resolution. The suggested transformation has original narration, artwork and GM guidance. Choose or reroll a transformation with the controls within the same card; no automatic Actor conversion or stat block is applied. The GM decides control, scene consequences and any reversal. There are 50 original transformations in the Journal and companion workbook.


## Worked example: one-time corruption below the threshold

Boru has Resolute 13, temporary 1 and permanent 1. Select Character: Boru; Corruption: temporary; Change: add; Amount or Dice: 1; On Assignment: Apply Immediately (one time); Test: No Test. Enter Source / Notes (for example, Relic exposure) and click Add Condition. Temporary 1 → 2, permanent stays 1. Total 3 is below threshold 7, so this is an ordinary result rather than a threshold warning.

![Current v39 ordinary corruption card: source, fixed amount, test method and before/after temporary/permanent values.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/main/assets/guide/wiki-v39/Corruption_Ordinary_Chat.png)

*Current v39 ordinary corruption card: source, fixed amount, test method and before/after temporary/permanent values.*


## Worked example: scheduled change with or without a test

To impose a corrupting environment, select Track — Resolve Each Day and amount 1, temporary Add, No Test. Save. Nothing is applied just by creating the schedule. At the next completed day it runs once. Select that row later to edit, pause, resume, apply now or remove.

For a recovery rule, select Subtract, 1d4, Permanent or Temporary, **Resolute — On Success**, and enter the appropriate signed modifier. A result of 16 against Resolute 13 + 2 = 15 fails and does not subtract anything; a roll of 12 succeeds, and a hypothetical amount roll of 3 reduces the selected type by up to 3, bounded at zero. An **On Failure** rule instead applies its configured change when the test fails.

![Current v39 example of a failed Resolute test for an On Success recovery operation: no reduction applied.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/main/assets/guide/wiki-v39/Corruption_Test_Chat.png)

*Current v39 example of a failed Resolute test for an On Success recovery operation: no reduction applied.*


A configuration edit/pause/removal is logged, if enabled, and does not necessarily post a chat card. The actual execution has its own result entry. Compare with [Expedition History](Expedition).

## Worked example: assign a stigma manually

Under **Active Stigmas**, choose Assign Stigma and select the character and a catalog mark. Set Temporary duration (one day by default) or Permanent. Use Override Default Recovery to customise the duration or manual-only permanent recovery. Save. The separate manual assignment card carries the mark, portrait/art, and description.

![Current v39 Stigma Acquired card from a deliberate manual assignment.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/main/assets/guide/wiki-v39/Stigma_Assign_Chat.png)

*Current v39 Stigma Acquired card from a deliberate manual assignment.*


Click the selected stigma row to use **Heal** once the GM has determined that it has recovered. This removes the active mark, **not** corruption points. **Delete** corrects a mistaken assignment; it is distinct from healing and may appear only in the log.

![Current v39 Stigma Healed card confirming recovery of a selected mark.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/main/assets/guide/wiki-v39/Stigma_Heal_Chat.png)

*Current v39 Stigma Healed card confirming recovery of a selected mark.*


## Read threshold warnings

The orange warning reports the threshold, PC, before/after corruption, consequence and proposed stigma. Decide how to assign, or choose another mark according to Options. The pronounced red abomination warning takes precedence if the operation reaches the abomination limit. Click the transformation illustration for its journal and use the selection control to choose another if desired. The console marks the PC's state, not an automated creature conversion. Check thresholds manually if Resolute itself changes during condition resolution; such crossings have not been separately verified.

Next: [Party Health](Party-Health-and-Downtime) to clear temporary corruption at scene end and [GM Tools → History](Expedition) to review the result.

