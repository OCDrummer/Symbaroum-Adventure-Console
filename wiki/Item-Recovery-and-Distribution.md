# Item Recovery and Distribution

The consoles keep separate item pools. Adventure Console finds come from its travel, ruin and treasure tables. Encounter Console rewards belong to the particular extended encounter and run. Both use the same transfer controls; revealing a source never grants players access to its Items directory entry.

## Before play

1. Back up the world; update and enable the modules in a Foundry v13 Symbaroum world.
2. Open **GM Tools** and verify the party roster. If Encounter Console integration is enabled, it follows Adventure Console's roster. Only world Actors on the applicable roster can receive an item through recovery.
3. The primary active GM should open **GM Tools → Options → Item Distribution**. Choose a mode; **GM assigns** is the default. If Adventure Console is installed and active, its setting is shared even if expedition synchronization is off.
4. In Foundry's Items directory, leave managed source Item ownership at **None** for all players (default and individual overrides). Do not make the private recovery journals visible to players. A shared or missing source is rejected rather than silently changed.

| Mode | GM | Player |
|---|---|---|
| GM assigns | Click Add to Character or drag the revealed item to a party sheet | Cannot claim; dragging gives a warning |
| Players claim with GM approval | Approve or deny private requests | Claim with button or drag onto an owned character |
| Players claim freely | May assign directly | Claim or drag onto an owned character; primary GM validates and transfers |

## Walkthrough — reveal, then distribute

1. Generate treasure, roll a find table or resolve a successful ruin search. The GM-only find card remains compact.
2. Confirm the item has actually been recovered, and click **Reveal Item** in its header. A successful individual search can show the discoverer. Manual draws do not assume a discoverer.
3. Repeating Reveal on that result reopens the same recovery; it does not roll or create another item.

The reveal creates a **player-facing Item Recovery card**. It contains the revealed name, artwork when available, context and count, but never the hidden source Item link or its GM notes. The GM's original narration and guide remain private.

![Recovery card before assignment](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.29/assets/guide/recovery/available.png)

*Browser capture of actual card code with example data; not a screenshot from a licensed live Foundry world.*

1. Click the person-plus icon (**Add to Character**) on the recovery card. It works without expanding any other card. Select an eligible PC.
2. If more than one copy remains, enter the quantity. Confirm. In this example Elindra receives two of three Herbal Cures.
3. The GM client creates an embedded copy of the Item on Elindra's character sheet. The same recovery card shows the recipient and one remaining; it does not post a second reward card. The hidden source is unchanged.
4. Repeat for another recipient, or leave the remainder for later.

![The same card after a partial assignment](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.29/assets/guide/recovery/assigned.png)

For drag-and-drop, drag the item name on the **revealed recovery card** to the intended character sheet. Do not drag the GM's source Item or journal link. This uses the same quantity checks and distribution rules as the buttons. Normal Foundry dragging for unrelated documents is unchanged.

## Walkthrough — let a player request the last item

1. Change Item Distribution to **Players claim with GM approval**.
2. The player clicks Claim Item or drags the available recovery card onto a character sheet they own. An active primary GM is required.
3. The GM receives a private Item Claim Request. Click the check mark to approve or X to deny.

![GM approval request](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.29/assets/guide/recovery/approval.png)

Approval rechecks ownership, the party roster and remaining quantity. Denial does not consume inventory. In the free-claim mode the same checks occur without the extra approval. If two players try to claim the last copy at once, the first valid transfer wins. If the card already has no remaining quantity, the second request is rejected.

## Review, correction and spoilers

- Open **GM Tools → Options → Item Recovery History** to review revealed items and assign remaining quantities. This separate, persistent ledger is not cleared when you complete an encounter or clear expedition history.
- Use the gear icon (**Manage / Undo Assignment**) to undo an intact embedded copy, then distribute it again. If its quantity has changed, it has been consumed or it is missing, the module refuses the undo; adjudicate manually. Reopening a recovery never creates a new allocation.
- If a transfer has a saved intent but was interrupted, the GM can click Manage to retry. The saved receipt prevents retrying an already created embedded copy.
- GM-only: review source ownership if reveal fails. The module cannot make already-shared source Items private automatically; explicitly set default and non-GM user ownership to None. Do not share the state/recovery journals. No permission changes are made by revealing or assigning.
- The embedded inventory copy includes the item's native system description and powers. If you want unidentified magic, prepare a player-safe source or withhold the reward until identification; automatic secret-power masking is not implemented.
- Current implementation uses world Actors, not unlinked synthetic token actors. The primary active GM must remain connected. Ordinary copies manually created outside the recovery workflow are not controlled by its ledger.

## Test in a backup world

Sign in with a real non-GM account before campaign use. Verify that the Items directory hides the unrevealed sources, reveal one item, try GM-only rejection, approve one claim, deny another, test free claims and attempt two claims for the final copy. Refresh both browser clients, inspect actor inventory and the original card, and check the recovery history. The local automated tests use mock Foundry documents; the live player-account/sheet-drop test remains a GM acceptance step.
