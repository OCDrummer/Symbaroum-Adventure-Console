# Conditions — Daily Resolution and Party Health

[Home](Home.md) / Party Health and Downtime


[Conditions overview](Conditions)

## What these sections do
Use Daily Condition Resolution when a whole day elapses outside travel or exploration. Use Party Health Overview whenever you need to review or change one character's current values. The top button advances time; the shared health buttons do not. Start here before configuring diseases or corruption.
## 1. Complete a day of downtime
![Daily Condition Resolution at the top of Conditions](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Daily_Conditions.png)

1. Open **Conditions**. Check the current expedition day and consecutive downtime.
2. Click **Advance Downtime Day** when the party has spent a day resting, recovering or remaining in town. The internal elapsed-day counter advances once, and eligible daily conditions, corruption and stigma expiry resolve.
3. Review the compact GM chat and **[History → Expedition History](Expedition)**. If you generated a travel/search day but did not complete it, complete it using the header action first. Do not resolve a second day for the same events.

Travel and exploration days use their respective tabs. Neither advancing a day nor recovering from disease automatically clears temporary corruption.

## 2. Select and manage a PC
![Compact dashboard with side-by-side Toughness and Corruption, mixed tracking modes and a selected PC](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Party_Health.png)

*Compact dashboard with side-by-side Toughness and Corruption, mixed tracking modes and a selected PC.*

1. Click a character row. Its highlight identifies the PC that the shared buttons below the roster will affect. Click the portrait instead to open the sheet.
2. Compare Toughness current/maximum and corruption total/Resolute. Purple represents permanent and gold temporary corruption; the two numbers below each corruption bar show their respective amounts. Threshold is half Resolute rounded up.
3. Click **Legend** for a key to the tracking/state icons and threshold colors. The console remembers whether it is expanded. Linked and console-only tracking are independent of active party status; a stigma indicator opens Active Stigmas.
4. Click **Edit Character Stats** to update current Toughness, corruption and console-only attributes. In linked mode the sheet controls attributes and derived maximum Toughness. Click **Clear Temp. Corruption** to clear just the selected PC; use **End Scene — Clear Party Temporary Corruption** for eligible party members.

![Expand the legend whenever the status icons or color key need clarification](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Health_Legend.png)

*Expand the legend whenever the status icons or color key need clarification.*

| Threshold state | Cue | GM response |
|---|---|---|
| Below half Resolute (rounded up) | Green label and marker | Continue normally. |
| Total reaches/exceeds that threshold | Orange label and marker | Review the integrated warning and choose a stigma when appropriate. |
| Total reaches/exceeds Resolute | Bright red label, marker and total | Stop routine PC resolution and adjudicate the abomination. |

At a narrow window width, the character name appears above the two shorter bars rather than crowding the columns.
![Responsive dashboard at reduced window width](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Health_Narrow.png)

*Responsive dashboard at reduced window width.*

The selected action row replaces separate buttons for every character. You can scroll through party members and click a different PC before using the controls.

See [Diseases and Infestations](Diseases-and-Infestations), [Corruption and Stigmas](Corruption-and-Stigmas), and [GM Tools](Direct-Tables-and-Options) for roster and default tracking options.


## Worked example: recover from a day of travel in town

Assume the party is resting for two days. On day 1, click **Advance Downtime Day** once. Active conditions, recurring corruption and stigma expiry run automatically as applicable; on the second day, click once again. Do not separately advance the same time using GM Tools.

![Current v43: an elapsed day produces compact disease/attribute and Toughness resolution chat for eligible tracked records.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Downtime_Chat.png)

*Current v43: an elapsed day produces compact disease/attribute and Toughness resolution chat for eligible tracked records.*

If no tracked effect produces a message, a separate downtime banner is not guaranteed: the expedition counters and history still show completion. View consecutive and cumulative downtime in [GM Tools → Expedition Time Management](Expedition).

## Worked example: take damage or heal now

Boru takes 2 damage, beginning at 14/15. Select Boru, click **Edit Character Stats**, choose **Sheet Linked — Write Toughness & Corruption to Sheet**, change Current Toughness to 12 and click Apply. Leave both corruption values unchanged. His sheet and health bar now show 12/15. To heal later, enter the resulting current Toughness, without exceeding the maximum. Roll any healing dice in Foundry first, then enter the result. Console-only PCs can edit the same field without writing to the sheet.

![Edit Character Stats includes all eight attributes and health/corruption fields](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Health_Editor.png)

*Edit Character Stats includes all eight attributes and health/corruption fields.*
![Health Updated confirms the actual Toughness before and after the change](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Health_Adjust_Chat.png)

*Health Updated confirms the actual Toughness before and after the change.*

## Switching tracking modes: choose the source deliberately

| Mode | What is used on Apply |
|---|---|
| Console Only | The displayed editable values become independent local values. Future console effects do not update the Actor. |
| Sheet Linked — Adopt Sheet | Sheet values become authoritative; differing console values are replaced. |
| Sheet Linked — Write Toughness & Corruption to Sheet | Entered current Toughness and both corruption values are written; attributes and maximum Toughness still come from the sheet. |

**Example:** Idogai has 14/14 on the sheet. Switch to Console Only, set Toughness to 10/14 and apply. The sheet stays 14/14. Re-link by adopting the sheet to return the console to 14/14; choose Write Toughness & Corruption to Sheet to transfer 10/14 instead. The confirmation shows differing attributes, Toughness, corruption and threshold, and explicitly warns when the new values meet a corruption limit. Cancel preserves both sets of values. Changing the dropdown without applying preserves the editable draft.

![Before switching, review the differences and confirm only if the new source is correct](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Mode_Switch_Confirm.png)

*Before switching, review the differences and confirm only if the new source is correct.*
![Tracking Mode Changed is recorded in chat and history, including the old and new modes](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Mode_Changed_Chat.png)

*Tracking Mode Changed is recorded in chat and history, including the old and new modes.*

Unresolved attribute penalties (including conditions awaiting adjudication) block switching so a managed modifier is not lost or applied twice. Resolve or remove the condition safely first. Existing disease records, recurring corruption rules and stigmas are otherwise retained; future effects use the selected mode. Recovery follows normal rules. Reconcile any threshold consequences caused by manual synchronization with the GM instead of automatically adding corruption a second time.

The chat and History retain prior changes; they are not a full character backup. Back up the world before major changes.

## End a scene

Select **Clear Temp. Corruption** for one PC or **End Scene — Clear Party Temporary Corruption** for the party. Confirm the selected scope if enabled; No/Cancel leaves values untouched. This does not advance time or remove permanent corruption. It is independent of scheduled temporary stigma recovery.

![Current v43 end-of-scene note: selected temporary corruption cleared; no expedition time advanced.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Scene_End_Chat.png)

*Current v43 end-of-scene note: selected temporary corruption cleared; no expedition time advanced.*



![Only the selected character’s temporary corruption is cleared](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_PC_Clear_Confirm.png)

*Only the selected character’s temporary corruption is cleared.*
![Party-wide confirmation explicitly names the party scope](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Party_Clear_Confirm.png)

*Party-wide confirmation explicitly names the party scope.*

For an accidental transformation, see [Corruption and Stigmas — GM correction](Corruption-and-Stigmas). A bright red status icon identifies an abomination even if the current total was edited below Resolute; the numeric bar and threshold color reflect actual current values only. Clearing party temporary corruption skips abominations. See [Understanding Time and Day Counters](Understanding-Time-and-Day-Counters).

## Quick actions between scenes

![Compact health controls at a narrow console width](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.30/assets/guide/V47_Narrow_Health.png)

Click the PC portrait to open the sheet. Select a row for Edit Stats or Clear PC's Corruption. Clear Party Corruption clears only temporary corruption for the party. With zero Toughness, use the separate Death Tests section.

### Death Tests

Death Tests show dying characters at zero Toughness and any eligible character the GM explicitly selects. Each row shows the name, failure count, linkage icon, modifier and actions. For a GM-entered manual result, choose the character, enter a natural d20 result and a signed modifier; if the character is currently above zero Toughness, the dialog explains that the manual test will first set it to zero. Natural 1 restores 1d4 Toughness and clears the failures; natural 20 requires GM death confirmation. Other results use the modified total. For a linked Symbaroum character, the native failed-death-roll count is used and updated. Reset clears the death record and failure counter without restoring Toughness.

## Walkthrough — Death Tests during a dangerous expedition

1. Arastor reaches zero Toughness after a wound or condition. Open **Conditions → Death Tests**. The dying PC appears automatically; healthy PCs stay out of the list. The 1/3 count immediately beside the name means one failed death roll has been recorded. A chain icon means the console reads and updates the linked character sheet; a broken chain means console-only tracking.
2. Choose **Roll** to roll a d20, or **Manual** to enter the actual d20 result from a roll made elsewhere. Do not roll against Resolute. For a GM-adjudicated modifier use the − and + controls. A negative modifier helps and a positive modifier worsens the result; the console uses natural 1 and 20 before applying any modifier. This optional modifier is a house-rule aid, not a default rule requirement.
3. A natural 1 restores **1d4 Toughness** (capped at maximum), clears the fail count and ends Death Tests. Results 2–10 leave the character dying without adding a failure. Results 11–19 add one failure. A natural 20, or three failures, requires the GM to confirm death. For modified results other than natural 1/20, the effective result remains in the 2–19 range.
4. If using the optional PC selector, choosing a standing character does not change Toughness. Initiating a test asks the GM to confirm that Toughness will be set to zero. Cancel leaves the character unchanged.
5. A linked character’s native failed-death-roll count is used to synchronize the skulls on their sheet. Clear the count with the reset icon (hover for the tooltip) when correcting a mistake. **Reset does not heal**: a PC at zero Toughness remains incapacitated. Heal normally or roll a natural 1 to recover.
6. **Confirm Death** marks the character Dead without deleting the character sheet, items or history. The default notification goes privately to the affected player. A confirmed death is corrected with **Reverse Death**, not an ordinary reset. Reverse Death clears the death count but does not restore Toughness.


![A dying PC: failure count immediately after the name, linked-sheet icon, modifier and roll controls.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.36/assets/guide/Compact_Death_Tests.png)

*A dying PC: failure count immediately after the name, linked-sheet icon, modifier and roll controls.*

### When players roll on their own sheet

A sheet-linked PC also uses the sheet’s native death-failure counter when the Adventure Console is closed. A player rolling on the sheet updates the count; when the GM opens the console the saved row reflects those changes. A console roll writes the same native count to the sheet. When the sheet’s Toughness returns above zero, failed death rolls clear. Review a pending death in Death Tests and confirm it rather than deleting the Actor. A console-only PC must be managed in the console.


### Rolling from one persistent Death Test card

In **GM Tools → Death Test Settings**, choose **GM Rolls** (the default) or **Player Rolls**. In **Conditions → Death Tests**, select an eligible character at zero Toughness and choose **Send to Player**. Their owner and the GM receive one compact card. The player chooses a signed modifier (default 0; retained after each roll until changed) and clicks **Roll Death Test**. The active GM resolves the roll authoritatively; if the Adventure Console is closed it opens on the GM client to process the request. The GM can also roll on the same card. Each result updates the same card with its natural roll, modifier, effective result and outcome. Native sheet rolls continue to synchronize failure counts but their unrecorded exact dice are not fabricated in card history.

A third failure or natural 20 changes the card to **Death Pending**, disables rolling, notifies the GM, and plays the optional fatal cue (Everyone by default, including the GM). Only the GM can choose **Confirm Death**. Confirmation updates the same card to **Dead**, marks the roster character Dead, and preserves the complete history and inventory. It does not replay the fatal sound. Correct with **Reverse Death** in Death Tests. A natural 1 recovers 1d4 Toughness and ends the episode.

In **GM Tools → Sound Settings**, choose separate files, volume and audiences for First Failure, Second Failure, Character Death and Recovery. No file means no sound; cues queue without overlap. A roll which leaves the character still dying without adding a failure is silent.

Hover over the Death Test card’s ? icon, Roll Death Test button, or modifier field to see the roll ranges and natural 1/20 exceptions. The GM console Roll and Manual buttons show the same tooltip.


![One dying character card, the retained modifier and the two-column roll-range tooltip.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.36/assets/guide/Compact_Death_Test_Card.png)

![The same episode after the GM confirms the death; all roll history remains.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.36/assets/guide/Compact_Death_Confirmed.png)

---

[← Previous: Conditions](Conditions.md) · [Next: Diseases and Infestations →](Diseases-and-Infestations.md)
