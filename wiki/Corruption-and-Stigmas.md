# Conditions — Corruption and Stigmas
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
