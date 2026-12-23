# Conditions — Diseases and Infestations
## 1. Create a condition
![New condition configuration with independent attribute and Toughness controls](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/V39_Expedition_Conditions.png)

1. Go to **Conditions → Diseases and Infestations**. If the character is missing, add them in **[GM Tools → Party Roster](Direct-Tables-and-Options)**.
2. Choose **New Condition**, the character, and infection type. The portrait opens the Actor sheet. The tracking indicator follows **Party Health → Edit / Link Health** rather than a separate checkbox.
3. Choose the test attribute/modifier. An established infection is already contracted; an exposure test determines whether a new infection occurs. Ordinary disease exposure uses Strong; Spite Sickness uses Cunning. Adjudicate other exposure rules from the relevant encounter, then establish the condition.
4. Configure **Affects Attribute** and/or **Affects Toughness**. The latter expands its independent settings. Built-in infections preserve their progression and recovery rules; Other permits custom amounts and triggers. A number such as 2 is fixed; 1d4 or 1d4+1 is rolled. Failed Test is the default for attribute loss; Every Active Day is an explicitly chosen custom effect, not the normal disease rule.
5. Choose **Track — Resolve Each Day**, **Apply Immediately (one time)**, or **Apply Now and Track Daily**. Add notes and click **Add Condition**.
   
**Example:** a custom fever tests Strong with −2, loses 1 Strong on failure and 1d4 Toughness on failure. A failed test and Toughness roll of 3 changes Strong 12 → 11 and Toughness 14 → 11. Both are stored in the PC's selected tracking source. The daily settings apply only once per completed day.

## 2. Select and edit an existing record
![Selected condition and shared edit/action controls](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/V39_Expedition_Tracked.png)

1. Select the specific condition row above the editor (a PC can have multiple conditions). The form fills with that record; edit and save or cancel.
2. Use shared controls to queue the next valid manual loss, restore automatic rolling, pause/resume, apply now, mark recovered, or remove. Applying now resolves an individual condition without advancing the global clock.
3. Mark recovered when treatment/recovery succeeds. A console-owned attribute penalty is restored without removing unrelated effects; prior Toughness damage is **not** automatically healed. Delete only when you intend to remove the record.
4. Review daily chat and [Expedition History](Expedition). Every completed resolution is recorded when history is enabled, even if no value changed; the default chat preference shows changes and failed tests.

The daily resolution switch controls automatic progression; with it off, select a record and apply now. Off-roster, absent and transformed party members are skipped in automatic resolution. See the installed Journal's condition reference for built-in progression, recovery and treatment examples.
