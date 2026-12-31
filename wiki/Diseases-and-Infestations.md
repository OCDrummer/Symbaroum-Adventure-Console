# Conditions — Diseases and Infestations

[Home](Home.md) / Diseases and Infestations


[Conditions overview](Conditions) · [Party Health](Party-Health-and-Downtime)

## What this section does
Use it for a disease, parasite, infestation or custom lingering ailment acquired during play. Choose immediate application, recurring progression or both. The character's tracking source is set in Party Health, not separately on this record. Select the individual record (not merely a PC) to edit and treat it, since one PC can have several simultaneous conditions.
## 1. Create a condition
![New condition configuration with independent attribute and Toughness controls](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Expedition_Conditions.png)

1. Go to **Conditions → Diseases and Infestations**. If the character is missing, add them in **[GM Tools → Party Roster](Direct-Tables-and-Options)**.
2. With no existing row selected, choose the character and infection type in the shared form. If editing, use **Cancel Edit** to return to a blank form. The portrait opens the Actor sheet. The tracking indicator follows **Party Health → Edit Character Stats** rather than a separate checkbox.
3. Choose the test attribute/modifier. An established infection is already contracted; an exposure test determines whether a new infection occurs. Ordinary disease exposure uses Strong; Spite Sickness uses Cunning. Adjudicate other exposure rules from the relevant encounter, then establish the condition.
4. Configure **Affects Attribute** and/or **Affects Toughness**. The latter expands its independent settings. Built-in infections preserve their progression and recovery rules; Other permits custom amounts and triggers. A number such as 2 is fixed; 1d4 or 1d4+1 is rolled. Failed Test is the default for attribute loss; Every Active Day is an explicitly chosen custom effect, not the normal disease rule.
5. Choose **Track — Starting Next Day**, **Apply Immediately — Once Only**, or **Apply Immediately and Track Daily**. Add notes and click **Add Condition**.
   
**Example:** a custom fever tests Strong with −2, loses 1 Strong on failure and 1d4 Toughness on failure. A failed test and Toughness roll of 3 changes Strong 12 → 11 and Toughness 14 → 11. Both are stored in the PC's selected tracking source. The daily settings apply only once per completed day.

## 2. Select and edit an existing record
![Selected condition and shared edit/action controls](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Expedition_Tracked.png)

1. Select the specific condition row above the editor (a PC can have multiple conditions). The form fills with that record; edit and save or cancel.
2. Use shared controls to queue the next valid manual loss, restore automatic rolling, pause/resume, apply now, mark recovered, or remove. Applying now resolves an individual condition without advancing the global clock.
3. Mark recovered when treatment/recovery succeeds. A console-owned attribute penalty is restored without removing unrelated effects; prior Toughness damage is **not** automatically healed. Delete only when you intend to remove the record.
4. Review daily chat and [Expedition History](Expedition). Every completed resolution is recorded when history is enabled, even if no value changed; the default chat preference shows changes and failed tests.

The daily resolution switch controls automatic progression; with it off, select a record and apply now. Off-roster, absent and transformed party members are skipped in automatic resolution. Use the built-in progression rules and the GM reference journal for adjudication.


## Worked examples

### A. Established disease with daily progression
Arastor already contracted a disease in play. Choose established infection, the appropriate type, **Track — Starting Next Day**, then Add Condition. No extra exposure roll is requested. A scheduled assignment does not itself apply another day's loss. At completion of the next eligible travel, search or downtime day, the console resolves the built-in tests and progression. Built-in rules govern tests/recovery; use Other for custom amounts and triggers.

### B. Custom condition with attribute loss and Toughness damage

The captured example below uses Arastor, Other, Strong test, both Affects Attribute and Affects Toughness, and default loss amounts. The daily resolution rolls against Strong and applies independent Toughness damage. The resulting report includes test target and roll or manual outcome, the effective attribute change, and the Toughness before/after. The tracking indicator identifies whether sheet values are actually updated.

![Current v43 combined daily result: Strong test and separate attribute/Toughness changes.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Condition_Chat.png)

*Current v43 combined daily result: Strong test and separate attribute/Toughness changes.*


### C. Apply immediately without completing the day
Select a tracked record, then **Apply Now** if a specific incident warrants another resolution, or choose Apply Immediately — Once Only when assigning a single effect. This resolves only that record, not the entire party or the global expedition clock. For a scheduled entry the next daily resolution still occurs normally.

![Current v43: selected condition applied now, with actual test and damage reported.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Condition_Immediate_Chat.png)

*Current v43: selected condition applied now, with actual test and damage reported.*


### D. Recovery, queueing and cleanup

A manual queued loss is for resolving the *next* applicable progression; select Automatic Roll to restore automatic testing. The next use records the outcome in the condition card. Select Mark Recovered after treatment has succeeded to stop progression and restore console-owned attribute penalties; use Remove to discard the selected record. Neither heals Toughness automatically. Clear Recovered removes only recovered entries; Clear All Conditions removes the tracked records without changing Actor sheets. These management operations need not produce a standalone chat message — see the updated row and History when enabled. Review any sheet-owned penalties before clearing all records.

### How to read the condition cards

- The top line identifies the character, infection and condition day. The portrait opens the Actor.
- The test target, die outcome and pass/fail indicator show why the effect applied.
- Read attribute change and Toughness change independently; a rule can affect one or both.
- A manual outcome is identified as such. Do not roll the same test again just because a player has already provided the result.
- Actual sheet updates are identified; Console Only values are maintained in the console, not on the Actor.

Use [Corruption and Stigmas](Corruption-and-Stigmas) if the source also causes corruption, and [Expedition History](Expedition) for the persistent record.



## Shared editor: understand loss triggers

Click a tracked row to edit it. **Save Changes** preserves that record; **Cancel Edit** resets the form without changing it. With no record selected, the full-width **Add Condition** button creates a new record. The shared actions below the editor affect only the selected record.

| On Assignment | Failed-test trigger | Unconditional trigger |
|---|---|---|
| Track — Starting Next Day | Failed Daily Test | Every Active Day |
| Apply Immediately — Once Only | Failed Test | Always |
| Apply Immediately and Track Daily | Each Failed Test | Every Resolution |

The wording changes for both attribute and Toughness loss so it is clear how often it applies. Official disease-specific progression still uses its prescribed tests rather than the custom loss trigger.

**Example:** Arastor has Strong 13. In Other / GM Tracked, enable Affects Attribute, choose Strong as the test and affected attribute, modifier 0, loss 1 and Failed Daily Test. Enable Affects Toughness, set 1d4 loss and Every Active Day. Track daily. On a failed roll of 16 the attribute loses 1; if damage rolls 3, current Toughness drops 3. The next day uses the updated effective value. On a successful test the attribute stays unchanged but the unconditional Toughness effect still runs. With Test Attribute None and Every Active Day, no attribute test is required. These custom settings represent GM-directed effects, not automatic changes to the official infection rules.

![Adding a custom condition with separate attribute and Toughness settings](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Expedition_Conditions.png)

*Adding a custom condition with separate attribute and Toughness settings.*
![Select a tracked condition to edit it or manage its next resolution](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Expedition_Tracked.png)

*Select a tracked condition to edit it or manage its next resolution.*
![Daily result shows the actual tests, damage and changed values](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Condition_Chat.png)

*Daily result shows the actual tests, damage and changed values.*

## Walkthrough — manage multiple conditions on a single PC

Boru has Moderate Disease and Spite Infestation. Open **Conditions → Diseases and Infestations**. Expand Boru’s group; both conditions are listed together. Select Moderate Disease to populate the shared editor with that condition. Change its permitted duration, notes or daily settings and save. Click **+ Add Condition** to start a different record instead of overwriting the existing one.

For an original condition, choose the test attribute and its modifier, then enable **Affects Attribute** or **Affects Toughness** only when needed. Configure a fixed loss (such as 2) or a dice formula (such as 1d4), and choose when the loss applies. The linked/console-only icon next to the character identifies the tracking source.

Choose **Reveal to Player** to notify the affected player privately and show their condition updates. Leave it unchecked to track the effects without naming the condition. In **GM Tools → Condition Resolution Settings**, Auto-reveal Conditions controls the default for new assignments.

Clearing **Automatically Resolve Daily Conditions** is not a cure and does not make conditions permanent. It only pauses automatic progression. Existing effects remain active. Select the condition and use **Apply Now** when you want to advance it manually, or use **Mark Recovered** when the condition actually ends.


![Grouped conditions for a PC and the shared condition editor.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Conditions.png)

*Grouped conditions for a PC and the shared condition editor.*

### Assign from a card or the Items directory

As GM, drag a condition name from a compatible chat card, or a condition reference from the Conditions folder in Items, onto a party member’s sheet. The console opens **Conditions → Diseases and Infestations** with that PC and condition selected. Review the duration, treatment, attribute or Toughness effects, and choose assignment. Cancelling applies nothing. The condition is tracked here rather than adding an extra inventory trait. If a PC has multiple conditions, expand the PC group, then each condition to inspect details; select Edit to populate the shared form.

---

[← Previous: Party Health and Downtime](Party-Health-and-Downtime.md) · [Next: Corruption and Stigmas →](Corruption-and-Stigmas.md)
