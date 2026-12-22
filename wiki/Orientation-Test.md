# Orientation Test


![Orientation Test — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.20/assets/guide/V37_Travel_Orientation.png)



[Home](Home) · [Getting Started](Getting-Started) · [Probability Reference](Probability-Orientation-and-Daily-Events)

## Logic Flow

```mermaid
flowchart TD
 A["Select Region, Habitat and required Bushcraft"] --> B{"Guide mode?"}
 B -->|Automatic| C["Read each PC Vigilant and sum Bushcraft levels"]
 C --> D["Exclude ineligible PCs; compare effective targets"]
 D --> E["Select highest target; qualified wins a tie"]
 B -->|Named PC| F["Read that PC's score and combined Bushcraft"]
 B -->|Manual Guide| G["Use saved GM-entered Vigilant and Bushcraft"]
 E --> H{"Eligible guide?"}
 F --> H
 G --> H
 H -->|No| X["Automatic failure: misfortune and baseline events"]
 H -->|Yes| I["Compute target: Vigilant + modifier - shortfall penalty"]
 I --> J{"Resolution mode?"}
 J -->|Automatic| K["Roll d20; margin = target - roll"]
 J -->|Manual| L["Use GM pass, pass by 5+, or fail"]
 K --> M{"Result?"}
 L --> M
 M -->|Fail| X
 M -->|Pass| Q{"Bushcraft qualified?"}
 Q -->|No| R["Baseline daily events; no misfortune"]
 Q -->|Yes| N{"Margin 5+?"}
 N -->|Yes| U["Orientation Success 5+ table"]
 N -->|No| V["Orientation Success table"]
 X --> Z["Record orientation if Orientation Only"]
 R --> Z
 U --> Z
 V --> Z
```

## Orientation Test

1. Select the region and habitat. Choose Automatic — Best Guide, a named PC, or Manual Guide. Automatic examines current PC Vigilant and Bushcraft values, excludes PCs without Bushcraft or valid Vigilant, and chooses the highest effective Orientation target after the selected regional or GM-required Bushcraft penalty. A tied target favors a fully qualified guide, then higher Bushcraft. The current PC, Vigilant, Bushcraft and target are shown; automatic scores are locked. The choice recalculates before a roll and when the requirement changes. Select a named PC for individual control or Manual Guide to restore your saved manual values. If no eligible PC exists, select a manual guide if appropriate. A PC can have one Bushcraft card with its level set to I, II or III, or multiple Bushcraft cards with individual levels. The console adds the levels of cards belonging to the same PC, up to an effective maximum of III. For example, one level II card and two level I cards both count as Bushcraft II; a level I card plus a level II card counts as Bushcraft III. Levels from different PCs are never combined. A recognized Bushcraft card without a valid level counts as level I.
2. Choose a modifier. Required Bushcraft defaults to the selected regional or habitat tier, displayed directly in the dropdown (for example, II (Wild Davokar) — Automatic). Automatic uses Bright I, Wild II, Dark III, or Underworld III. Select a GM Override to deliberately set a different requirement; this choice remains in effect until you select Automatic again. A shortfall of one tier incurs −3, and two or more incurs −5; no eligible guide automatically fails.
3. Choose Automatic or Manual Pass, Pass by 5+, or Fail if the players already rolled. The target is displayed before the test.
4. Click Orientation Only to resolve the test, display its banner, and resolve a failure misfortune once. The result is recorded for the next Daily Events Only or full day. It survives relaunch. Changing Orientation inputs or clearing the recorded result invalidates it.

A qualified guide’s success chooses the success event distribution; success by five or more chooses the stronger distribution. An underqualified guide uses baseline events even after success. A failure triggers a regional misfortune and baseline events. See [page 08](Probability-Orientation-and-Daily-Events) for exact probabilities.

**Run Full Travel Day** changes to **Continue Travel Day** only after a valid Orientation result has actually been recorded. Selecting Manual — Pass, Pass by 5+, or Fail alone does not record a result. The saved Expedition roster determines eligible automatic guides.

When an Orientation failure has been recorded, the status reads **Orientation Completed — Failure · Misfortune Generated**. The GM adjudicates the generated misfortune; Continue Travel Day reuses the recorded Orientation result.
