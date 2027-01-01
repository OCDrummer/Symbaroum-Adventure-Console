# Adventure — Region, Guide and Orientation

[Home](Home.md) / Orientation Test


[Adventure overview](Adventure)

## What this section does

Set the travel environment and guide before a full travel day. The test determines route success and the event-table distribution; failure triggers a regional misfortune. Use Orientation Only when you want to pause between choosing the route and generating the rest of the day. The test alone does not complete a day.

## Region and Habitat

Choose the actual current region and habitat above Orientation Test. For example, Wild Davokar / Forest uses the Wild forest encounters and requires Bushcraft II by default. Changing the environment changes the displayed requirement and invalidates an incompatible recorded test.


![Orientation Test — console renderer with example actors](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Travel_Orientation.png)



[Home](Home) · [Getting Started](Getting-Started) · [Probability Reference](Probability-Orientation-and-Daily-Events)

## Reference: orientation logic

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

## Adventure — Region, Guide and Orientation

[Adventure overview](Adventure)

## What this section does

Set the travel environment and guide before a full travel day. The test determines route success and the event-table distribution; failure triggers a regional misfortune. Use Orientation Only when you want to pause between choosing the route and generating the rest of the day. The test alone does not complete a day.

## Region and Habitat

Choose the actual current region and habitat above Orientation Test. For example, Wild Davokar / Forest uses the Wild forest encounters and requires Bushcraft II by default. Changing the environment changes the displayed requirement and invalidates an incompatible recorded test.

1. Select the region and habitat. Choose Automatic — Best Guide, a named PC, or Manual Guide. Automatic examines current PC Vigilant and Bushcraft values, excludes PCs without Bushcraft or valid Vigilant, and chooses the highest effective Orientation target after the selected regional or GM-required Bushcraft penalty. A tied target favors a fully qualified guide, then higher Bushcraft. The current PC, Vigilant, Bushcraft and target are shown; automatic scores are locked. The choice recalculates before a roll and when the requirement changes. Select a named PC for individual control or Manual Guide to restore your saved manual values. If no eligible PC exists, select a manual guide if appropriate. A PC can have one Bushcraft card with its level set to I, II or III, or multiple Bushcraft cards with individual levels. The console adds the levels of cards belonging to the same PC, up to an effective maximum of III. For example, one level II card and two level I cards both count as Bushcraft II; a level I card plus a level II card counts as Bushcraft III. Levels from different PCs are never combined. A recognized Bushcraft card without a valid level counts as level I.
2. Choose a modifier. Required Bushcraft defaults to the selected regional or habitat tier, displayed directly in the dropdown (for example, II (Wild Davokar) — Automatic). Automatic uses Bright I, Wild II, Dark III, or Underworld III. Select a GM Override to deliberately set a different requirement; this choice remains in effect until you select Automatic again. A shortfall of one tier incurs −3, and two or more incurs −5; no eligible guide automatically fails.
3. Choose Automatic or Manual Pass, Pass by 5+, or Fail if the players already rolled. The target is displayed before the test.
4. Click Orientation Only to resolve the test, display its banner, and resolve a failure misfortune once. The result is recorded for the next Daily Events Only or full day. It survives relaunch. Changing Orientation inputs or clearing the recorded result invalidates it.

A qualified guide’s success chooses the success event distribution; success by five or more chooses the stronger distribution. An underqualified guide uses baseline events even after success. A failure triggers a regional misfortune and baseline events. See [page 08](Probability-Orientation-and-Daily-Events) for exact probabilities.

**Run Full Travel Day** changes to **Continue Travel Day** only after a valid Orientation result has actually been recorded. Selecting Manual — Pass, Pass by 5+, or Fail alone does not record a result. The saved Expedition roster determines eligible automatic guides.

When an Orientation failure has been recorded, the status reads **Orientation Completed — Failure · Misfortune Generated**. The GM adjudicates the generated misfortune; Continue Travel Day reuses the recorded Orientation result.

## Worked example: successful navigation

With **Manual Guide**, Vigilant 13 and Bushcraft II in Wild Davokar, the normal modifier is 0 and target is 13. If the GM chooses **Manual — Pass by 5+** because the players already rolled 8, click Orientation Only. The green banner is the recorded result, not an additional player roll. Click Continue Travel Day to use it.

![Current v43 orientation success output for a recorded manual pass by 5+.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Orientation_Success_Chat.png)

*Current v43 orientation success output for a recorded manual pass by 5+.*


## Worked example: failure

A roll of 17 against target 13 fails; the regional misfortune is generated at once. Resolve its narration and consequences in play; if infection or corruption must be added, go to [Conditions](Conditions). Continue the travel day without rolling the failure a second time.

![Example of a failure and attached Abandoned Campsite misfortune (earlier chat capture; same procedural relationship).](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_07_Orientation_Failure.png)

*Example of a failure and attached Abandoned Campsite misfortune (earlier chat capture; same procedural relationship).*


Next: [Resolve a Travel Day](Travel-Day).


## Recorded Orientation

After rolling, the Orientation Test section header shows the result on the right, for example **Passed · 8 vs 12**. A muted green background indicates success; a muted red one indicates failure. A manual result has no invented die value. Click the small reset icon only if you need to clear the recorded result; it does not undo an already resolved misfortune. **Resolve Travel Day** reuses a recorded Orientation.

---

[← Previous: Adventure](Adventure.md) · [Next: Travel Day →](Travel-Day.md)

### Consolidated chat workflow

When the failed test triggers a misfortune, inspect its attached result in the orientation card. Independent manual misfortune rolls still produce a separate result. [Illustrated walkthrough](Consolidated-Chat-Cards.md).
