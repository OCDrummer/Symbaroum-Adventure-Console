# Recover, distribute and identify Items

[Home](Home.md) / Item Recovery and Distribution


A concealed magical find enters play as an ordinary object. Its real powers, value and identity are not part of the player's Item until the GM confirms identification.

## Discover and distribute

1. Generate an artifact, mystical treasure or curiosity in **Treasure Generation**, **Direct Tables**, or an excavation search.
2. Read the GM's discovery card. An unidentified artifact shows its mundane name and illustration, with the true identity visible only to the GM.
3. Use the share control to make a safe recovery card available to the players. Click the title or artwork to view the Item. Drag the title or artwork onto a character sheet when distribution is enabled. Players see only the safe object details; the original source Item and its journal remain GM-only.
4. In **GM Tools → Item Recovery & Distribution**, choose the distribution setting.

| Distribution Mode | What happens |
|---|---|
| GM assigns | The GM distributes the available Items. |
| GM approval | The player drags a recovery card onto an owned character sheet and requests the Item. |
| Players claim | An eligible player can claim an unassigned Item without waiting for approval. |

The remaining quantity is updated when the Item is assigned. If another player claims the last available copy, competing claims cannot award it again. Each concealed object is tracked individually.

## Identify an Item from a character sheet

Open the Item on the character sheet. Click the eye icon, **Attempt Identification**, near the close button. Only the highest possessed level of each relevant ability is offered. Choose the attribute and adjust the signed modifier with **−** and **+**, or enter it directly. Select **Ask GM** if the GM should resolve it without a test.

**Controls:** method and corruption cost on the top line; attribute and signed modifier below.

![Attempt Identification](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.32/assets/guide/identity/attempt.png)

### Identification methods

| Method | Highest level | Default attribute | Temporary corruption per attempt |
|---|---|---|---|
| Witchsight | Novice | Vigilant | 1 |
| Witchsight | Adept | Vigilant | 1d4 |
| Witchsight | Master | Vigilant | 1d6 |
| Loremaster | Novice | Cunning | None |
| Loremaster | Adept | Cunning | None |
| Loremaster | Master | Cunning | None |
| Ask GM | Any | No automatic test | None |

Witchsight cost follows the corrected Symbaroum Core Rulebook errata (Free League, 2018 Offset Print Edition, Errata v1.1.1, Witchsight correction). The identification workflow uses an attribute test at every level, with GM discretion over suitability, modifiers and outcome. Corruption is incurred on the attempt, including a failed roll or declined request. Loremaster does not itself incur corruption. A GM can authorize another attribute if appropriate to the character's abilities or the object. See the Core Rulebook's *To Analyze Artifacts* and the publisher's [errata](https://freeleaguepublishing.com/wp-content/uploads/2023/08/Symbaroum_Errata_v1.14-1.pdf).

**Identification rolls** in GM Tools chooses whether the player initiates the roll or the console rolls when the request is submitted. The result is shared privately between the attempting player and the GM. The GM may still decline a successful attempt.

## GM approval

The private request identifies the real object if it has a concealed counterpart, otherwise it reports that the Item is mundane. Approve or decline. Closing the prompt leaves a private pending request that can be reopened. Approval replaces only this physical Item; declining leaves it unchanged. The player receives a neutral result when no extraordinary properties are confirmed.

The confirmation displays the mundane object on the left and its revealed counterpart on the right. Click an Item title to view its native sheet, or the journal icon for the private reference.

![GM approval](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.32/assets/guide/identity/transform.png)

For direct GM identification, open the Item on the PC sheet and click the eye icon. Confirm the preview to replace the Item; Cancel leaves the current Item intact. An already identified associated Item offers Conceal Identity in the same layout.

![Conceal Identity](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.32/assets/guide/identity/conceal.png)

## Walkthrough: Boru and Squire’s Ring

1. The GM locates **Worn Steel Ring** in **Items → Unidentified Mystical Treasures** and drops it onto Boru's character sheet. A second ordinary Worn Steel Ring in **Ordinary Curiosities** looks the same.
2. Boru opens the ring, which is ordinary equipment with an apparent value and no artifact Power tab. He clicks Attempt Identification.
3. With Witchsight (Novice), Vigilant 12 and a −2 modifier, he needs 10 or less on 1d20. For example, a roll of 8 succeeds. One temporary corruption is incurred.
4. The GM approves the transformation. Squire’s Ring replaces his Worn Steel Ring, including the revealed identity, native Item type and power; the independently realized acquisition cost is retained.
5. Idogai's separate ring, if any, is unaffected. The GM may conceal Boru's ring again from its Item sheet, but cannot erase information the player already saw.

![Player-visible Item before and after identification](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.32/assets/guide/identity/recovery-states.png)

## Corruption and failed attempts

Witchsight applies its temporary corruption even when the attribute test fails or the GM declines. If the combined corruption reaches or exceeds the character’s corruption threshold, the normal additional permanent corruption consequence is applied. An abomination threshold warning requires immediate GM adjudication. With the Adventure Console open and the character sheet-linked, the existing stigma and transformation workflow reviews the change. If closed, the GM receives a private **Review Corruption** card. A console-only character retains their own tracking mode; link the sheet before synchronizing.

## Direct distribution, transfers and older Items

Use **Items → Ordinary Curiosities** for a genuinely mundane copy, **Unidentified Artifacts** or **Unidentified Mystical Treasures** for a concealed copy, and the revealed source in the appropriate treasure folder for an identified copy. Do not change the source folders' Item ownership to make player access possible.

Transfer an existing tracked Item between character sheets with the GM or an owner of both characters. Transfers preserve the physical identity rather than generating a new copy. A world actor named Party has the same roster and reward behavior as other actors when manually included.

For older campaign Items, inspect the Item on the character sheet. If its previous identity record cannot be resolved uniquely, review it manually rather than guessing a hidden identity. Artifact binding is separate and remains unchanged.

## Updating the collection

The association worksheet records the stable source card ID, mundane name, apparent value, description, artwork and revealed identity. Keep each Item's stable key when updating the association source. Editing an association changes the mundane presentation of an existing treasure, not its chance of discovery. For new source Items, first update the source collection and its category pool, then update the association worksheet and reimport. Recompute the category’s result ranges when membership or weights change; the regional find-type probabilities remain unchanged. The concealed replica is not an extra entry in a curiosity roll table. Existing find types and their regional probabilities are retained. See [Treasure Generation and Items](Treasure-Generation-and-Items) for the find tables.

## Walkthrough — one recovery card from discovery to distribution

The GM’s recovery card uses the same compact category header as the player’s card. The upper right shows Available, Requested, Assigned or Claimed, or a remaining/total count for multiple copies. A single item never needs “1 of 1.” The title and artwork both open the Item and are draggable while the recovery is available. The separate journal icon opens the GM reference. Estimated Value is concise and describes only the presented identity.

For example, a worn steel ring is found during a ruin search. The GM may see its hidden identity and the search result, while the player has no indication that a different identity exists. Click **Reveal Item** to share the ordinary appearance without disclosing any secret powers. When the true identity has been determined, **Reveal True Identity** is a separate GM action. The inventory identification workflow allows an individual physical item to be identified without revealing another copy.

In free-claim mode, the first valid request to reach the GM receives the available copy. In GM-approval mode the request awaits approval; in GM-assignment mode the GM selects the recipient. Once assigned, the card updates and no further distribution drag is allowed. Its title remains clickable. The gear opens Manage Distribution, where the GM can view the recipient, reassign or undo an eligible grant. Undo removes the original unmodified inventory copy and restores availability. If an item was modified, consumed or moved, automatic reversal is refused so the GM can reconcile the inventory deliberately.

## Compare the GM and player cards

All find categories use the same layout. The GM has the private journal and distribution controls; players have only the safe appearance, current estimated value and permitted claim controls. Expand the artwork or powers when needed. For a hidden identity, the player sees an ordinary curiosity until identification is approved. The status at the top right changes for everyone when a copy is claimed, reassigned or returned.

![GM and player recovery card examples for all find categories](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Recovery_Cards.png)


## Variable value — source versus acquired copy

A variable-value source Item in the Items directory has an empty Cost field. Its description contains a clickable roll followed by an automatic inline roll, for example `[[/roll 1d20]] [[1d20]]`. The first roll is a reference/manual roll; the second is evaluated once on acquisition. The exact same result is copied to the owned Item's Cost field with the suffix “each.” It is not rolled a second time to calculate the cost.

![Source and acquired item, illustrative browser-rendered example](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Variable_Value.png)

| Field | Items directory source | Brackish's acquired Item |
|---|---|---|
| Cost | Empty | 17 each |
| Number | 1 | 1 |
| Estimated Value (thaler) | `[[/roll 1d20]] [[1d20]]` | `[[/roll 1d20]] 17` |

1. Open the protected source Item. Verify its description contains both inline expressions.
2. As GM, drag the source title onto Brackish's character sheet; confirm recovery and assignment if prompted. When the item is assigned through a recovery card, the same rule applies.
3. If the roll returns 17, open the owned item and verify its Cost is 17 each and the description shows the same 17. The source remains unchanged.
4. Assign a second copy to another character. It receives a separate roll (for example 9 each); moving, retrying or identifying an existing acquired copy does not reroll its realized cost.

The `1d20` example demonstrates the format. The Adventure Console's actual Ancient Cook's Skillet uses its catalog formula `1d10+10`; upgrade repair targets the affected installed source, not unrelated fixed-price world items. Fixed-price items retain their stated cost. Quantity does not multiply the unit cost written into the Cost field.

## Currency and managing assigned finds

The GM can award a quantity of Currency – Orteg, Currency – Shilling or Currency – Thaler. Each denomination is tracked separately in the native Equipment entries named `Currency - Orteg`, `Currency - Shilling` and `Currency - Thaler`. Existing balances are preserved; an absent entry starts at zero. An item’s appraised price is never a currency award. In GM Approval mode the player requests a quantity, and the shared claim card updates when the GM approves or denies. Use the GM **Manage Distribution** gear after assignment to review, retrieve or reassign an intact item. No gameplay effects are reversed automatically; inspect warnings and the actual inventory before confirming.


## Automatically Reveal Finds and Reveal All Items

In **GM Tools → Item Recovery & Distribution**, enable **Automatically Reveal Finds** to share future discoveries as soon as they are recovered. It is off by default and does not retroactively reveal previous discoveries.

Otherwise, reveal each individual card using its share icon or use **Reveal All Items** on the GM-only end-of-day (travel, search or downtime; Day Complete if using manual completion) or resolved encounter (Completed or Abandoned) summary. The button only appears while unrevealed recovery records remain from that specific day or encounter run. Confirm the action to share those discoveries; already-shared items are skipped. On older Adventure cards without a recorded day reference, use the individual share icon instead.

Both methods preserve concealed identities, GM-only roll/guidance, inventory, and distribution/identification rules. The shared setting is used by both consoles when Adventure Console is active.


![The GM-only summary shows Reveal All Items only while discoveries remain.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Bulk_Reveal.png)

**Example:** three finds are recovered, and one has already been shared. At the end of the search day, click Reveal All Items and confirm to share the other two. It does not identify or distribute them.

---

[← Previous: Content Maintenance](Content-Maintenance.md) · [Next: Treasure Generation and Items →](Treasure-Generation-and-Items.md)

See [Party, discoveries and item ownership](Party-Discovery-and-Ownership.md) for current receipt sounds, reassignment, identification, and reversal.

### Valuation conventions

Variable-price source Items show paired inline rolls in the description and retain blank Cost; the awarded copy writes the result to Cost, with each where applicable. A unique unappraised artifact is explicitly labeled rather than assigned a misleading mundane price. Conditional trophy prices remain separate (good/poor). Original appraisals are GM estimates, not official prices.


## Claim and receipt examples

**Reveal Item** shares the discovery, without identifying it. **Reveal True Identity** makes the identified name, artwork, powers and appraisal visible before claiming. For example:

| State | Pending / approved claim | Physical item received |
|---|---|---|
| Concealed | Weathered Decorative Object | Weathered Decorative Object |
| Revealed before claim | Minor Hymnal to Prios | Minor Hymnal to Prios |
| Concealed after a pending claim | Weathered Decorative Object | Weathered Decorative Object if approved now |

The GM and requesting player see the same claim. Approval/denial removes the decision controls. One item valued at 181 is shown as **× 1 · 181 Thaler**; multiple copies with the same unit value use **181 Thaler each**. Variable-price source templates stay unchanged, and each independent acquisition receives its own valuation. Assignment and receipt sounds never disclose hidden rarity.


See [Pending Actions](Pending-Actions.md) for outstanding requests, contextual controls, private reminders and day-advance protection.

When the GM explicitly denies a pending claim, Item Claim Denied plays for the requesting owner by default. Automatic closures, withdrawals, cancellations and approvals are silent for this category. Successful assignments retain their ordinary/rare receipt cue.

On an item receipt, select the item name to open its actual owned Gear item; select the thumbnail to view its artwork at full size. The links respect current ownership and never open the hidden source item.

Successful approved claims produce a single GM-authored Item Claim — Approved receipt after delivery, replacing the pending player card. An assignment initiated by the GM retains Item Received.

### Consolidated chat workflow

From a grouped Search Day Results or bulk-find card, expand Recovered Items and the required item to use its usual controls. Separate player requests and receipts preserve item ownership and visibility. [Illustrated walkthrough](Consolidated-Chat-Cards.md).
