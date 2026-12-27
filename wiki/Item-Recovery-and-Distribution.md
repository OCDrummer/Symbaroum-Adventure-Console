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

![Recovery card before assignment](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.30/assets/guide/recovery/available.png)

1. Click the person-plus icon (**Add to Character**) on the recovery card. It works without expanding any other card. Select an eligible PC.
2. If more than one copy remains, enter the quantity. Confirm. In this example Elindra receives two of three Herbal Cures.
3. The GM client creates an embedded copy of the Item on Elindra's character sheet. The same recovery card shows the recipient and one remaining; it does not post a second reward card. The hidden source is unchanged.
4. Repeat for another recipient, or leave the remainder for later.

![The same card after a partial assignment](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.30/assets/guide/recovery/assigned.png)

For drag-and-drop, drag the item name on the **revealed recovery card** to the intended character sheet. Do not drag the GM's source Item or journal link. This uses the same quantity checks and distribution rules as the buttons. Normal Foundry dragging for unrelated documents is unchanged.

## Walkthrough — let a player request the last item

1. Change Item Distribution to **Players claim with GM approval**.
2. The player clicks Claim Item or drags the available recovery card onto a character sheet they own. An active primary GM is required.
3. The GM receives a private Item Claim Request. Click the check mark to approve or X to deny.

![GM approval request](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.30/assets/guide/recovery/approval.png)

Approval rechecks ownership, the party roster and remaining quantity. Denial does not consume inventory. In the free-claim mode the same checks occur without the extra approval. If two players try to claim the last copy at once, the first valid transfer wins. If the card already has no remaining quantity, the second request is rejected.

## Review, correction and spoilers

- Open **GM Tools → Options → Item Recovery History** to review revealed items and assign remaining quantities. This separate, persistent ledger is not cleared when you complete an encounter or clear expedition history.
- Use the gear icon (**Manage / Undo Assignment**) to undo an intact embedded copy, then distribute it again. If its quantity has changed, it has been consumed or it is missing, the module refuses the undo; adjudicate manually. Reopening a recovery never creates a new allocation.
- If a transfer has a saved intent but was interrupted, the GM can click Manage to retry. The saved receipt prevents retrying an already created embedded copy.
- GM-only: review source ownership if reveal fails. The module cannot make already-shared source Items private automatically; explicitly set default and non-GM user ownership to None. Do not share the state/recovery journals. No permission changes are made by revealing or assigning.
- The embedded inventory copy includes the item's native system description and powers. If you want unidentified magic, prepare a player-safe source or withhold the reward until identification; automatic secret-power masking is not implemented.
- Current implementation uses world Actors, not unlinked synthetic token actors. The primary active GM must remain connected. Ordinary copies manually created outside the recovery workflow are not controlled by its ledger.

## Test in a backup world


## Discovering an unidentified artifact

A Curiosity can be an ordinary item, a mystical treasure, or an artifact whose nature is unknown. The GM sees the true identity privately. **Reveal Item** means make the physical object available to the party; it does not mean disclose its identity, value, properties or activation costs. The player receives a neutral equipment Item, with the worn artwork and an ordinary physical description. The source Item and GM journal remain private. A Curiosity may remain mundane.

### Walkthrough — The Forgotten Relics

Open **GM Tools → Item Identification / The Forgotten Relics**. Choose the Tarnished Ring and select Discover. Read the public description without mentioning the private identity or estimated value.

![Tarnished ring](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.31/assets/symbaroum/hidden-identity/ring-unidentified.webp)
![The same ring after identification](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.31/assets/symbaroum/hidden-identity/ring-identified.webp)

1. The GM's private discovery card shows the ordinary name, the true name, the type and estimated value. Click the journal icon for the reference and guidance. Open Artwork to inspect the object.
2. Click **Reveal Item**. The party sees only the ordinary ring, its appearance and the available quantity.
![Unidentified recovery card](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.31/assets/guide/identity/recovered.png)

3. Assign it to a PC using Add to Character, or allow a player to drag from the public Recovery card in accordance with Item Distribution. The world master remains unchanged.
4. Later, when a character consults an expert, open that PC's character sheet. Use **Manage Item Identification** beside the inventory entry, or go to **GM Tools → Item Identification** and select that character's copy.
5. Check **True name** and **Classification** to disclose those two facts. Keep **Powers**, **Activation**, **Corruption costs**, **Appraised value** and **Identified artwork** unchecked until the party learns them. Click **Reveal Selected**. The embedded Item changes in place. Its owner receives a private notification.
6. After further study, disclose more properties, or use **Reveal All**. The image of the identified ring is the same physical object, with its detail restored; it does not change shape.
![Recovery card after all relevant fields are disclosed](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.31/assets/guide/identity/identified.png)

7. An appraisal is independent of identification. Disclose the appraised value at any point without revealing powers or identity. Nothing requires the original chat message to remain present.

### Walkthrough — multiple copies

In The Forgotten Relics choose the pendant and set quantity to 3. Reveal and distribute one each to three PCs. Each copy has its own identification record. In Manage Item Identification, leave the scope at **This item only** to identify just the selected copy. Choose **All matching recovered Items** to disclose selected information for all already distributed copies, or **All matching recovered and future Items** if every subsequent discovery of that type should inherit the selected facts. Unassigned quantities inherit only the future policy or a disclosure explicitly made to the unassigned find. The original master remains protected.

Choose the tome or vial for different kinds of discoveries, or the skillet for an ordinary item without a magical identity. The item is usable as a physical object while unidentified; do not add secret mechanical effects until the relevant information is disclosed. When a player trades a recovered copy, keep that actual embedded Item (including its module flags); use the identification ledger to locate it by its receipt. If a copy has been duplicated or its receipt lost, resolve its location with the GM before revealing new details.

### Finding the identification record

The GM's **Item Identification** list shows recovered hidden-identity Items and their recipients, together with the number of disclosed fields. Search by item or PC; select a record and click Manage. An item can also be managed prior to assignment. Clearing chat or expedition history does not remove the private recovery record. Do not delete or share the private recovery journal.
