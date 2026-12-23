# Conditions — Party Health and Downtime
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
