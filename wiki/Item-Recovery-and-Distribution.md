# Recover, distribute and identify Items

A concealed magical find enters play as an ordinary object. Its real powers, value and identity are not part of the player's Item until the GM confirms identification.

## Discover and distribute

1. Generate an artifact, mystical treasure or curiosity in **Treasure Generation**, **Direct Tables**, or an excavation search.
2. Read the GM's discovery card. An unidentified artifact shows its mundane name and illustration, with the true identity visible only to the GM.
3. Use the share control to make a safe recovery card available to the players. The GM clicks the title to preview the protected Item and the adjacent book icon to open its journal. Player artwork and title do not open a redundant popup. Drag the title or artwork onto a character sheet when distribution is enabled. Players see only the safe object details; the original source Item and its journal remain GM-only.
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
4. The GM approves the transformation. Squire’s Ring replaces his Worn Steel Ring, including the revealed value, native Item type and power.
5. Idogai's separate ring, if any, is unaffected. The GM may conceal Boru's ring again from its Item sheet, but cannot erase information the player already saw.

![Player-visible Item before and after identification](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.32/assets/guide/identity/recovery-states.png)

## Corruption and failed attempts

Witchsight applies its temporary corruption even when the attribute test fails or the GM declines. If the combined corruption reaches or exceeds the character’s corruption threshold, the normal additional permanent corruption consequence is applied. An abomination threshold warning requires immediate GM adjudication. With the Adventure Console open and the character sheet-linked, the existing stigma and transformation workflow reviews the change. If closed, the GM receives a private **Review Corruption** card. A console-only character retains their own tracking mode; link the sheet before synchronizing.

## Direct distribution, transfers and older Items

Use **Items → Ordinary Curiosities** for a genuinely mundane copy, **Unidentified Artifacts** or **Unidentified Mystical Treasures** for a concealed copy, and the revealed source in the appropriate treasure folder for an identified copy. Do not change the source folders' Item ownership to make player access possible.

Transfer an existing tracked Item between character sheets with the GM or an owner of both characters. Transfers preserve the physical identity rather than generating a new copy. Give Items stored on the Party Actor to a PC before attempting identification.

For older campaign Items, inspect the Item on the character sheet. If its previous identity record cannot be resolved uniquely, review it manually rather than guessing a hidden identity. Artifact binding is separate and remains unchanged.

## Updating the collection

The association worksheet records the stable source card ID, mundane name, apparent value, description, artwork and revealed identity. Keep each Item's stable key when updating the association source. Editing an association changes the mundane presentation of an existing treasure, not its chance of discovery. For new source Items, first update the source collection and its category pool, then update the association worksheet and reimport. Recompute the category’s result ranges when membership or weights change; the regional find-type probabilities remain unchanged. The concealed replica is not an extra entry in a curiosity roll table. Existing find types and their regional probabilities are retained. See [Treasure Generation and Items](Treasure-Generation-and-Items) for the find tables.

## Walkthrough — one recovery card from discovery to distribution

The GM’s recovery card uses the same compact category header as the player’s card. The upper right shows Available, Requested, Assigned or Claimed, or a remaining/total count for multiple copies. A single item never needs “1 of 1.” The title and artwork both open the Item and are draggable while the recovery is available. The separate journal icon opens the GM reference. Estimated Value is concise and describes only the presented identity.

For example, a worn steel ring is found during a ruin search. The GM may see its hidden identity and the search result, while the player has no indication that a different identity exists. Click **Reveal Item** to share the ordinary appearance without disclosing any secret powers. When the true identity has been determined, **Reveal True Identity** is a separate GM action. The inventory identification workflow allows an individual physical item to be identified without revealing another copy.

In free-claim mode, the first valid request to reach the GM receives the available copy. In GM-approval mode the request awaits approval; in GM-assignment mode the GM selects the recipient. Once assigned, the card updates and no further distribution drag is allowed. Its title remains clickable. The gear opens Manage Distribution, where the GM can view the recipient, reassign or undo an eligible grant. Undo removes the original unmodified inventory copy and restores availability. If an item was modified, consumed or moved, automatic reversal is refused so the GM can reconcile the inventory deliberately.

## Compare the GM and player cards

All find categories use the same layout. The GM has the private journal and distribution controls; players have only the safe appearance, current estimated value and permitted claim controls. Expand the artwork or powers when needed. For a hidden identity, the player sees an ordinary curiosity until identification is approved. The status at the top right changes for everyone when a copy is claimed, reassigned or returned.

![GM and player recovery card examples for all find categories](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.32/assets/guide/Compact_Recovery_Cards.png)


## Manage claims and transfers

Choose **GM approval**, reveal a Copper Hand Brooch, and have Brackish drag the card to their sheet or choose Claim Item. The request begins with a single amber Pending card. The GM uses the check or cross; the same card becomes Approved or Denied. The original recovery card separately updates the available quantity. A fully claimed card still has the GM gear; player cards never expose the gear or hidden identity preview.

![Claim and identification progression](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.34/assets/guide/Compact_Claim_Identification.png)

### Example: five copies, three recipients

For a five-copy recovery, assign Brackish 2, Boru 1 and Arastor 2. The card shows 0/5 available. Open Manage Distribution, select the recorded recipient/stack and Retrieve Item, enter 1 for Brackish, then 1 for Boru. The same card shows 2/5 available. Retrieve Arastor's 2 and Brackish's remaining 1 to reach 5/5. Reassignment moves a complete physical copy, or retrieves and reassigns part of an ordinary stack; a modified, consumed, missing, duplicated, or otherwise unsafe copy requires manual GM correction. A revealed copy remains revealed on retrieval; if the public identities differ, the GM sees a separate recovery record for that copy. Inventory transfers do not undo binding, corruption, or other gameplay effects.

![Distribution progression](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.34/assets/guide/Compact_Distribution_Progression.png)

### Currency and appraised values

Use GM Tools → Item Recovery & Distribution → **Award Currency**, select the denomination and amount, then reveal and assign or let the player claim the award according to the distribution mode. Every PC has native Equipment entries Currency - Orteg, Currency - Shilling, Currency - Thaler, with missing entries initialized at zero from the existing world Items. Existing balances and manually adjusted amounts are preserved. An award of 12 Shillings for a PC with 8 increases the Shillings entry to 20. Retrieving 5 reduces it to 15; if the funds are insufficient, the GM must resolve it manually. The console never automatically exchanges currencies.

Item appraisals are not money awards. For a find with value formula 1d10+10, an initial assignment rolling 7 records a cost of 17 thaler each. The description retains the original clickable and evaluated inline notation: `[[/roll 1d10+10]] [[1d10+10]]`. Existing fixed costs are not overwritten; identical copies from the same recovery use the stored value. Retrieval and reassignment do not reroll that value.

### Identification outcomes and privacy

The player's original identification request changes from **Attempting Identification — Pending** to **Item Identified — Success** or **Identification Attempt — Unsuccessful**. The success card compares the known name with the identified name and links the replacement inventory Item. On a failed, denied, or mundane attempt the same wording appears: **Identification revealed nothing further.** The GM can review the actual reason privately. A successful player attempt does not expose the true identity to the other players; a GM's deliberate revelation can update the shared recovery card. The GM-only true-identity link previews the protected Item without revealing it.

Private Records in the Adventure Console's Journal folder contains the authoritative recovery, identification and history records. Keep the permissions GM-only. Do not delete these journals to clear chat.
