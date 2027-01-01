# Award and Remove Currency

[Home](Home.md) / [GM Tools](GM-Tools.md) / Currency

In **GM Tools → Item Recovery & Distribution**, expand **Award / Remove Currency**. The shared inline planner is identical in both modules; there is no recipient dropdown or opening dialog.

1. Choose Award or Remove. Enter whole amounts in Thaler, Shilling and Orteg using the compact editable fields and −/+ buttons.
2. Select one character, individual characters, or the whole party using the header checkbox. The character row shows their current coin balances beside their name. **Party Distribution — N Selected** updates as you select members.
3. Select **Equal Split** or edit individual allocations or percentages. A single selected recipient has 100%. Unselected rows are disabled. The allocated and remaining totals line up beneath the denomination columns.
4. Reconcile the highlighted remaining amount with the −/+ controls. It disappears when the amounts are fully allocated. **Review Distribution** opens the final confirmation only. No inventory changes occur until confirmation.

| Award | Recipients | Equal split | Remainder | GM option |
|---|---:|---:|---:|---|
| 9 Thaler | 10 | 0 each | 9 Thaler | Allocate individual coins to selected PCs. |
| 10 Thaler | 9 | 1 each | 1 Thaler | Click + beside any checked PC's Thaler field. |
| 11 Thaler | 3 | 3 each | 2 Thaler | Add 1 to two PCs, or retain the remainder. |
| 20 Thaler | 1 | 20 | 0 | Single recipient, 100%. |

For Awards, unallocated money can remain in the recovery ledger. For Removals, allocate the full amount; insufficient balances are rejected and checked again before applying changes. No automatic denomination conversion; appraisals do not create cash. Existing currency entries are reused; missing entries are created when needed. Inspect the GM summary and recipient sheets before repeating any operation.

![Inline currency distribution example](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Inline_Currency.png)

[← Previous: GM Tools](GM-Tools.md) · [Next: Content Maintenance →](Content-Maintenance.md)

**Allocation alignment:** the Character / Balance heading and check box share a vertically centered row. Thaler, Shilling, Orteg and % align centrally with their allocation controls. Review Distribution is centered below the totals.

After a successful award or deduction, Currency Received or Currency Removed plays once per affected player by default, not once per denomination. Cancelled or failed transactions are silent. For partial success, only owners of actual changed balances receive the cue.

### Consolidated chat workflow

One bulk currency operation has a compact GM summary with the existing per-recipient records. Receipts still identify the actual character and amount. [Illustrated walkthrough](Consolidated-Chat-Cards.md).
