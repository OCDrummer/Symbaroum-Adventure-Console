# Conditions — Daily Resolution and Party Health

[Home](Home.md) / Party Health and Downtime


[Conditions overview](Conditions)

## What these sections do
Use Daily Condition Resolution when a whole day elapses outside travel or exploration. Use Party Health Overview whenever you need to review or change one character's current values. The top button advances time; the shared health buttons do not. Start here before configuring diseases or corruption.
## 1. Complete a day of downtime
![Daily Condition Resolution at the top of Conditions](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Daily_Conditions.png)

1. Open **Conditions**. Check the current expedition day and consecutive downtime.
2. Click **Advance to Downtime Day** when the party has spent a day resting, recovering or remaining in town. The internal elapsed-day counter advances once, and eligible daily conditions, corruption and stigma expiry resolve.
3. Review the compact GM chat and **[History → Expedition History](Expedition)**. If you generated a travel/search day but did not complete it, complete it using the header action first. Do not resolve a second day for the same events.

Travel and search days use their respective tabs. Neither advancing a day nor recovering from disease automatically clears temporary corruption.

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

Assume the party is resting for two days. On day 1, click **Advance to Downtime Day** once. Active conditions, recurring corruption and stigma expiry run automatically as applicable; on the second day, click once again. Do not separately advance the same time using GM Tools.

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

# Death tests — GM and player walkthrough

Open **Conditions → Death Tests**. A character at zero Toughness is listed. The GM chooses when to roll (including during combat rounds); day-start reminders do not roll automatically. The compact table has aligned Character, Failures (three skulls), Modifier, Roll and reset columns. Red skulls indicate recorded failures.

| Character | Failures | Modifier | Roll |
|---|---|---:|---|
| Brackish | ☠︎ ○ ○ | +2 | GM Roll / PC Roll |
| Test | ○ ○ ○ | 0 | GM Roll / PC Roll |

- **GM Roll:** resolve the d20 now using the shown signed modifier.
- **PC Roll:** send the authorized character's active player owner a fresh private status card and popup with skulls, current Toughness, the GM-selected modifier and Roll 1d20. If dismissed, the current card can still be used. Only the GM or an eligible matching owner can resolve it. The roll is processed by the authoritative GM.
- Each newly prompted roll replaces prior tracked death cards for that actor. Missing/deleted old messages are harmless. The current result card updates and keeps roll history.
- **Recovery Rolls** in GM Tools → Death Test Settings determines whether a successful death test automatically prompts the player for the separate recovery roll or leaves it for the GM. The current card has one **Roll 1d4** button. The GM or the eligible character owner can resolve it; only the current pending revision is accepted.
- **Reset** (curved-arrow icon) clears failure count and tracked cards, not Toughness. The actor still has zero Toughness until healed. A confirmed death has a separate Reverse Death correction; inventory and history are not erased.

| Natural d20 / effective result | Outcome | Cue |
|---|---|---|
| Natural 1 | Success; clear failures; recovery 1d4 pending | Death Test — Recovery |
| 2–10 | Still dying; no new failure | None |
| 11–19 (first failure) | One red skull | Death Test — First Failure |
| 11–19 (second failure) | Two red skulls | Death Test — Second Failure |
| Natural 20 or third failure | Death pending; only GM can confirm | Character Death on GM confirmation |
| Roll 1d4 after recovery | Restore up to maximum Toughness; clear failures | Death Test — Recovery again |

Natural 1 and 20 override the modifier. Other modified results are clamped between 2 and 19. For sheet-linked tracking the native sheet failure counter is synchronized.

**Illustrative progression:** Brackish has zero Toughness. The GM prompts a PC Roll at +2; a natural 9 becomes 11 and adds a skull. On the next combat round the GM prompts another roll; previously tracked card is removed and the new card shows one skull. A natural 1 clears the failures and changes the card to Healing Pending. The authorized owner or GM rolls 1d4; a 3 restores three Toughness (unless capped). Each roll is resolved once. A failed death test that merely leaves the character dying without adding a failure is silent.

**Start of a day:** if one or more roster actors are dying, the Start of Travel/Search/Downtime Day GM card names each one and includes their Death Test action. The GM-only Death Tests Required cue plays once for the expedition day. A death test requested during combat uses the optional Death Test Requested cue for its player. These reminders are independent of when the GM adjudicates the death test. End-of-day warnings do not initiate death rolls.

**Live verification:** use separate GM/owner/non-owner clients to try stale cards, double-clicks, dismissed popups, healing, deleted prior messages, reset, native sheet sync and actual audio.

To initiate a death test for a character who is not already at zero Toughness, add the character and select GM Roll or PC Roll. Confirm the compact GM prompt before Toughness is changed. See [Death Tests](Death-Tests.md).

Sound Settings: only a committed day plays its Travel Day Advanced, Search Day Advanced or Downtime Day Advanced cue. Actual daily condition progression plays Condition Progressed once per affected recipient, with hidden effects GM-only; a duration countdown is silent and actual removal/recovery uses its own cue. See [GM Tools](GM-Tools.md#sound-settings).
