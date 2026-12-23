# Conditions

[Home](Home) · [Getting Started](Getting-Started)

## Overview

Use Conditions to monitor the party’s current health and handle changes between encounters and across days. It is the shared workspace for Toughness, eight attributes, temporary/permanent corruption, diseases, infestations and stigmas. You can enter an immediate effect, create a recurring effect, treat or pause an existing record, or advance a day of rest. The tracking mode is set per character so the same health record is used across all of these sections.


## What you can accomplish

| Section | Use it to | Chat output |
|---|---|---|
| Daily Condition Resolution | Advance a downtime day | Eligible condition/corruption/stigma results; no travel encounter |
| Party Health Overview | Compare compact bars, edit character stats, change tracking mode, clear temporary corruption | Health update or end-of-scene note |
| Diseases and Infestations | Track infections or custom effects, resolve once/daily, treat or pause | Test results and actual attribute/Toughness changes |
| Corruption Management | Add/subtract either corruption type immediately or daily, optionally test Resolute | Change card or threshold warning |
| Active Stigmas | Assign, review, edit, heal or delete marks | Assignment/healing cards; changes also recorded in history |

![Party Health Overview: compact side-by-side bars; click a row to select the PC for shared actions; click the portrait for its sheet.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.25/assets/guide/V42_Party_Health.png)

*Party Health Overview: compact side-by-side bars; click a row to select the PC for shared actions; click the portrait for its sheet.*


## Typical GM workflow

1. First establish membership in [GM Tools → Party Roster](Direct-Tables-and-Options#1-party-roster). Check each PC's mode under **Party Health Overview → Edit Character Stats**. Pick Sheet Linked for actual sheet updates, or Console Only if you prefer separate tracked values.
2. If an encounter causes immediate damage/corruption, select the character and apply the appropriate one-time adjustment. Configure an infection or recurring corruption if the effect continues each day.
3. When the party rests in town for a full day, press **Advance Downtime Day & Resolve Conditions** once at the top. Do not use this button again after the same completed travel/search day: those tabs already invoke daily effects. Set scheduling/preferences according to your campaign.
4. Review the compact chat cards and bars. Each effect identifies the PC and the outcome. A threshold warning can require a stigma decision; an abomination warning requires immediate GM adjudication.
5. Select individual records to edit, pause, heal or remove. Review [GM Tools → Expedition History](Expedition) for the full audit, including events filtered out of compact chat.

![Example condition resolution: a test, attribute penalty, rolled Toughness loss and sheet result.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.25/assets/guide/V42_Condition_Chat.png)

*Example condition resolution: a test, attribute penalty, rolled Toughness loss and sheet result.*


## Use the detailed guides

- [Daily Condition Resolution and Party Health](Party-Health-and-Downtime) — tracking modes, day management, manual healing/damage and scene end.
- [Diseases and Infestations](Diseases-and-Infestations) — how to create and use condition records, immediate and recurring examples.
- [Corruption and Stigmas](Corruption-and-Stigmas) — thresholds, daily tests, selecting a stigma and transformation.

## Feedback during operations

The footer appears only during processing or when an error needs attention. Completed operations clear the status line; results remain in GM chat and History. If an interrupted operation is displayed, resolve or discard the checkpoint before starting another action. Close the console using its title-bar X (or the launch macro toggle), not an extra bottom button.

When no condition is tracked, select an On Assignment immediate option to apply once; **Apply Now** appears after selecting an existing tracked condition. Assign Stigma remains disabled until both character and stigma are selected. Use [Understanding Time and Day Counters](Understanding-Time-and-Day-Counters) to distinguish Condition Day from Expedition Day and elapsed recovery time.
