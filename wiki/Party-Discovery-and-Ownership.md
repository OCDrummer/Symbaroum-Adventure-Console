# Party, discoveries and item ownership — walkthrough

[Home](Home.md) / Party Discovery and Ownership

## 1. Build the roster

Both consoles accept persistent world Actors, regardless of player ownership or character type. Open **GM Tools → Party Roster**, search for a world Actor or a current-scene token name, or drag an Actor or scene Token into the drop area. A synthetic/unlinked scene token resolves to its underlying world Actor. Duplicate adds are prevented. A token need not be on the map.

| Control | Result |
|---|---|
| Add an Actor | Saves explicit membership; Active by default. |
| Participation status | Controls eligibility for the relevant activities; Not Searching is a separate excavation-only choice. |
| Remove | Removes membership, not the world Actor, its inventory or past records. |
| Automatic Party Exclusions | Enter each exact **world Actor name**, including e.g. Party or Expedition Marker. Matching is case-insensitive; no partial-name match. Remove an exclusion with its × button. |
| Use Automatic Party | Preview the included actors, actors excluded by GM name, and other removals (manually added actors without player ownership/assignment). Cancel keeps the existing roster. Confirm returns to automatic selection. |

Automatic selection uses actors owned by players or assigned as their character, minus named exclusions. There is no built-in exception for Party. An excluded actor can still be added manually and treated normally.

**Example:** Arastor and Boru are player-owned, Party is player-owned, and Guide is a GM-owned NPC. With Party on the exclusion list, Automatic Party includes Arastor and Boru, excludes Party, and removes Guide if previously added. Add Party or Guide manually when you intend them to take part. An Active NPC with usable attributes can participate in searches, tests and rewards, subject to the same eligibility rules. A reward assigned to an NPC without a token goes to its world Actor sheet, not a scene-token copy.

When Encounter integration is enabled, Adventure's roster and statuses are authoritative. Encounter's standalone roster is saved separately and restored when integration is disabled. Existing active encounter participants remain a snapshot until the GM explicitly changes that encounter.

## 2. Discovery sounds and player receipt sounds are different

Configure **GM Tools → Sound Settings** using the master and individual enable controls, files, five audiences, volume and local previews. See [Sound Settings and trigger rules](GM-Tools.md#sound-settings) for the complete event list, including currency awards, repeated identification attempts and privacy rules.

| Situation | Cue |
|---|---|
| No finds in a completed ruin search day | None |
| One or more ordinary finds only | Find Discovered, once |
| Any rare mystical treasure or artifact in that day's finds | Rare Treasure Discovered, once **instead of** Find Discovered |
| Concealed rare find | Rare discovery cue restricted to GM; players cannot infer rarity from receipt audio |
| Ordinary item assigned or transferred | Item Received |
| Rare item assigned, identity still concealed | Item Received — identical to ordinary item |
| Already revealed mystical treasure or artifact assigned | Rare Treasure Received |
| Hidden identity successfully revealed | Identity Reveal |

The Adventure search-day cue is emitted on day completion, including manual completion mode. It is not replayed for each individual find. Encounter rewards use discovery cues when revealed through recovery; they do not advance an Adventure search day. Use a private GM audience for discovery cues. When both modules are linked, common sound preferences are shared; module-specific event lists remain separate.

## 3. Receipt and identification

The receiving actor's owners and GM receive a compact Item Received card with the acquired item's link, recipient, quantity and known value where applicable. A GM-only NPC has no player recipient. Click the name or thumbnail on the receipt to open the actual embedded item in the recipient's gear. The link also follows a unique same-recipient replacement after identification; if the item has since been removed or transferred, it reports that the item is unavailable rather than opening the world template. The recipient's ownership is checked when opening. A concealed item uses its ordinary name, artwork and receipt sound; it never gains an identifying player-facing badge or special cue merely because it has a hidden association.

| Sequence | What happens |
|---|---|
| PC 1 receives a mundane item, attempts identification; GM resolves it | Normal identification workflow; no hidden identity is revealed. |
| GM transfers that mundane item to PC 2 | PC 2 gets a new receipt and can attempt identification normally; PC 1's prior attempt does not block the new owner. |
| PC 2 receives an already revealed rare item | Known rare receipt; new identification attempt reports that the item is already identified. |
| GM reverses a tracked identity transformation | Restore ordinary item; remove associated identifiable transformation cards and update tracked receipts without playing a new reveal cue. |

Reversal targets recorded physical grants, not items with matching names. If cards were already deleted, cleanup skips them. Older untracked or manually made chat messages may remain; reversal cannot undo information players already read.

## 4. Practical verification

Try a disposable world first. With GM plus two player clients, use a world NPC without a token, add and remove the excluded actor, toggle integration, assign and transfer ordinary and disguised rare finds, then reveal and reverse one. Check the inventory on the persistent Actor and compare the two player chat feeds. Verify actual audio with the intended clients unmuted and file permissions available.

## Compact party selection example

Type an Actor name or drag & drop token in **Find and Add Character**, then choose Add (or press Enter for a unique match). Alternatively drag the Actor or a scene Token directly onto the textbox. The token resolves to its persistent Actor; duplicates are not added. The GM can still manually include an excluded Actor.

Open the separate **Automatic Party Exclusions** section. Enter an exact Actor name or drop the Actor/token directly in the smaller textbox. Press + to add a typed name, or × on its own row to remove it. Example names: Party, Pack Mule, and Camp Guard. Exclusions apply only to automatic party selection. Saved party rosters are unaffected. In linked mode either console edits the same list; manual roster membership is managed in Adventure Console. On disconnect Encounter Console retains its last roster and can manage it independently.

![Automatic Party Exclusions example](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Automatic_Party_Exclusions.png)


### Compact actor entry

Both Party Roster and Automatic Party Exclusions use **Actor name or drag & drop token**. A directory Actor can also be dropped directly. Scene tokens resolve to their persistent Actor; exclusions use exact Actor names. For example, a header of **2 Excluded** with Party and Test listed underneath means only automatic selection ignores those names. An explicitly saved member remains in the roster. When integrated, either module can edit the same exclusion list.

When the GM conceals an identified copy, the console restores the ordinary receipt and all matching discovery cards, removes associated identification-result and deferred-test cards, and invalidates outstanding identity requests for that exact physical grant. Other copies are unaffected. Unlinked legacy cards cannot be identified safely by name alone and may need manual deletion. Receipt sounds are not repeated.
