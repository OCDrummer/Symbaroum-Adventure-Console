# Conditions — Daily Resolution and Party Health

[Conditions overview](Conditions)

## What these sections do
Use Daily Condition Resolution when a whole day elapses outside travel or exploration. Use Party Health Overview whenever you need to review or change one character's current values. The top button advances time; the shared health buttons do not. Start here before configuring diseases or corruption.
## 1. Complete a day of downtime
![Daily Condition Resolution at the top of Conditions](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/V39_Daily_Conditions.png)

1. Open **Conditions**. Check the current expedition day and consecutive downtime.
2. Click **Advance Day & Resolve Conditions** when the party has spent a day resting, recovering or remaining in town. The internal elapsed-day counter advances once, and eligible daily conditions, corruption and stigma expiry resolve.
3. Review the compact GM chat and **[GM Tools → Expedition History](Expedition)**. If you generated a travel/search day but did not complete it, complete it on its original tab first. Do not resolve a second day for the same events.

Travel and exploration days use their respective tabs. Neither advancing a day nor recovering from disease automatically clears temporary corruption.

## 2. Select and manage a PC
![Select a PC in Party Health Overview; shared actions below the roster](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/V39_Party_Health.png)

1. Click the PC's row to select it. The shared action row at the bottom applies to that character only. Click the portrait instead to open the Actor sheet.
2. Read Toughness (green, current/maximum) and combined Corruption (gold temporary, purple permanent). Threshold is half Resolute rounded up; the right-hand value turns bright red at the abomination limit. A stigma marker indicates an active mark and navigates to its management section.
3. Click **Adjust Toughness** to heal or damage by a number or dice formula. The value stays between zero and maximum. For example, change 9/14 by healing 1d4; a roll of 3 results in 12/14.
4. Click **Edit / Link Health** to review all eight attributes, current/maximum Toughness and both corruption values.
   - **Sheet Linked — Adopt Sheet:** read actual sheet health and effective attributes; subsequent console-managed damage/corruption updates the sheet, and disease penalties use module-owned effects.
   - **Sheet Linked — Write Entered Health:** explicitly synchronize the entered Toughness and corruption; derived maximum Toughness and attributes remain on the sheet.
   - **Console Only:** maintain independent effective attributes and health locally. Neither daily nor one-off effects modify the Actor.
   ![Edit and link health dialog with all eight attributes](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/V39_Health_Editor.png)
5. Select **Clear Temp. Corruption** for the selected PC; use **End Scene** for eligible party-wide clearing. This is not a day advancement.

Changing tracking mode with active attribute penalties is deliberately blocked until the GM recovers/removes those penalties, to prevent double application. Review legacy conditions where tracking was configured individually. No unrelated Actor effects are removed.

See [Diseases and Infestations](Diseases-and-Infestations), [Corruption and Stigmas](Corruption-and-Stigmas), and [GM Tools](Direct-Tables-and-Options) for roster and default tracking options.


## Worked example: recover from a day of travel in town

Assume the party is resting for two days. On day 1, click **Advance Day & Resolve Conditions** once. Active conditions, recurring corruption and stigma expiry run automatically as applicable; on the second day, click once again. Do not separately advance the same time using GM Tools.

![Current v39: an elapsed day produces compact disease/attribute and Toughness resolution chat for eligible tracked records.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/main/assets/guide/wiki-v39/Downtime_Chat.png)

*Current v39: an elapsed day produces compact disease/attribute and Toughness resolution chat for eligible tracked records.*

If no tracked effect produces a message, a separate downtime banner is not guaranteed: the expedition counters and history still show completion. View consecutive and cumulative downtime in [GM Tools → Expedition Day](Expedition).

## Worked example: take damage or heal now

Select Boru in Party Health. Choose **Adjust Toughness**, Damage, fixed amount 2, Apply. Starting 14/15 becomes 12/15. Use Heal or a dice formula when appropriate. The result card reports actual Toughness before/after; compare the health bar.

![Health Updated: Boru takes 2 Toughness damage; current value changes from 14 to 12 of 15.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/main/assets/guide/wiki-v39/Health_Adjust_Chat.png)

*Health Updated: Boru takes 2 Toughness damage; current value changes from 14 to 12 of 15.*


## Edit / Link Health: choose the correct source

This form is for deliberate setup or synchronization, not for scheduling damage. With linked mode, derived sheet values are read-only; adopt reads sheet values, write-entered-health explicitly writes editable health/corruption values, and Console Only maintains its own values. Existing Actor effects are preserved; switching with active disease penalties requires recovery/review. A saved health change is confirmed by a Health Updated card (or corruption threshold card if applicable) and logged. View this card using **Chat** in History.

## End a scene

Select **Clear Temp. Corruption** for one PC or **End Scene — Clear Party Temporary Corruption** for the party. Confirm if enabled. This does not advance time or remove permanent corruption. It is independent of scheduled temporary stigma recovery.

![Current v39 end-of-scene note: selected temporary corruption cleared; no expedition time advanced.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/main/assets/guide/wiki-v39/Scene_End_Chat.png)

*Current v39 end-of-scene note: selected temporary corruption cleared; no expedition time advanced.*


