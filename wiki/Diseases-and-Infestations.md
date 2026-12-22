# Diseases and Infestations

[Home](Home) · [Travel Day](Travel-Day) · [Standalone Actions](Standalone-Actions)

## When Rules Appear in GM Chat

Disease and parasite rules are conditional, not independent daily-event flags. The console displays the relevant misfortune or encounter card in GM-only chat when that table result is drawn. Expand the card using its header to see the resolution text and any **Conditional Rules · GM Only** panel. The card title opens its source journal.

| Draw or event | What appears in chat | What the GM resolves in play |
| --- | --- | --- |
| Mosquito Swarm | Misfortune card with a clickable severity die and exposure instructions | Determine actual exposure, then test Strong for each exposed PC. |
| The Unknown Illness | Misfortune card with a clickable severity die and exposure instructions | Establish who was exposed; a failed Strong test establishes infection. |
| The Dead Animals | Misfortune card suggesting possible causes | A disease is only one possible cause; simply observing the animals does not infect anyone. |
| Spite | Encounter card including sickness, infestation, venom and removal guidance | A qualifying damaging attack can trigger distinct sickness and parasite procedures. |
| Glint or Glint carrier | Encounter card with glint identification, infestation, removal and host guidance | Resolve infestation only on a qualifying damaging Glint attack. |
| Crystal Fly Swarms | Encounter card with conditional ecology guidance | Do not automatically apply a parasite or disease effect. |

A failed Orientation test, the Generate Misfortune button, or a From Bad to Worse follow-up can produce a disease-related misfortune. The misfortune tables may also be drawn directly. A creature-specific card may be produced by any encounter workflow, including a required daily encounter, ordinary encounter check, a stationary failure, a Lair of Evil follow-up, or a direct habitat-table draw. Generating a card is not proof that a PC has been attacked or exposed.

The **Disease & Infestation** reference journal is installed with the GM material. It contains the disease, treatment, and creature-specific reference pages. It is not one of the 44 random roll tables and is not separately drawn in the console. The GM may open its pages when relevant.

## Condition Workflow

```mermaid
flowchart TD
 A["Disease or parasite card"] --> B{"Actual exposure or qualifying attack?"}
 B -->|No| X["No condition added"]
 B -->|Yes| C["Resolve applicable exposure or entry rule"]
 C --> D{"Condition established?"}
 D -->|No| X
 D -->|Yes| E["Add separate tracker records"]
 E --> F{"Elapsed condition day?"}
 F -->|Yes| G{"Active disease?"}
 G -->|Yes| H{"Saved manual loss?"}
 H -->|Yes| I["Consume saved loss"]
 H -->|No| J["Roll daily tests"]
 I --> K["Update score and recovery count"]
 J --> K
 K --> L{"Zero or recovery threshold?"}
 L -->|Zero| M["GM Adjudication"]
 L -->|Threshold| N["Recovering or Recovered"]
 L -->|Neither| F
 G -->|No: recovering| R["Restore one point; stop at initial score"]
 G -->|No: parasite or other| S["Advance timer; GM resolves effects"]
 R --> F
 S --> F
 N --> F
```

## Exposure and Adding a Condition

Only resolve an exposure when it actually occurs in the fiction. A normal disease exposure requires a Strong test; failure establishes infection. Vigor determines the subsequent illness, not the chance of initial infection. For Mosquito Swarm and The Unknown Illness, the encounter card offers a conditional 1d6 vigor roll (a module adaptation): 1–3 Weak, 4–5 Moderate, 6 Strong. No further test or tracker record is needed if the exposed character passes. Use the creature's own rules for special infections and parasites.

| Vigor | Examples from the published disease reference |
| --- | --- |
| Weak | Pale Soot, Bowel Reef, Swamp Whirl |
| Moderate | Bloody Flux, Stain Fever, Gut Plug |
| Strong | Ink Soot, Lung Fall, Belly Rot |

In Expedition → Diseases and Infestations, enter Character, Condition, Affected Attribute, Current Attribute Score and Notes / Treatment / Deadline, then click Add Condition. Enter the actual starting score; it is the recovery ceiling for that record. A matching party character can supply the score from their Actor, but the GM should check it. Disease uses Strong; Spite Sickness uses Cunning. Record separate illnesses and infestations separately, even for the same character. Attribute loss is not Toughness damage.

## Optional Character Sheet Updates

In GM Tools → Options → Diseases and Infestations, **Apply Conditions to Character Sheets by Default** is off on installation. It is saved per GM and only preselects the option for new eligible conditions. Existing conditions are never retroactively enabled by changing this default.

| Control | Behavior |
| --- | --- |
| Apply to Character Sheet (new condition) | Select the exact world Actor from Linked World Actor; the console reads its effective starting attribute. Uncheck for tracking only. |
| Apply to Character Sheet (existing condition) | Choose the exact world Actor in the confirmation dialog. If earlier loss was applied manually, restore that condition's original uninjured score first, then link so the penalty is not doubled. |
| Disable Apply to Character Sheet | Confirm removal of this condition’s module-managed effect. The tracker continues; reapply any desired penalty manually if necessary. |
| Natural recovery | The condition’s modifier shrinks by one point each recovery day and is removed when its tracked deficit is zero. |
| Mark Recovered / Remove | For linked conditions, confirm removal of only that condition’s effect immediately. Tracking-only records do not change the sheet. |

The Actor selector displays the full UUID, for example **Test (UUID: Actor.JSjMNDg3AfGCGdPL)**. To verify it, open the world Actor from the Actors directory and hover over the ID icon in the sheet header for the Copy UUID action. Compare the full `Actor.` UUID when names are identical.

Weak, Moderate and Strong Disease use Strong; Spite Sickness uses Cunning. The console creates a separate additive Active Effect named Adventure Console — [condition] on the selected world Actor using the Symbaroum system's temporary attribute modifier. The base attribute, unrelated effects and other conditions are preserved. The Actor’s own system recalculates derived values as usual. Multiple linked diseases may stack; each record owns its own modifier and recovery ceiling. Do not alter that managed modifier manually or apply the same disease loss a second time. Infestations and Other / GM Tracked do not use automatic attribute modifiers; optional Toughness damage is configured separately.

Linked rolls use the current effective sheet score at the start of each condition resolution; the tracker shows the loss attributable to that individual record. Actual sheet totals can differ when multiple conditions or other modifiers apply. A missing Actor is reported in GM chat; the record can still progress as tracking only. The system schema and permission are checked before any write. Resume Operation reuses the recorded target, dice and absolute effect value, rather than subtracting loss again. Discard reconciles managed effects with the last saved condition records.

| Example: linked Weak Disease | Tracker | Character sheet (base, modifier, total) |
| --- | --- | --- |
| Condition added, no loss | Day 0 · 10/10 Active | 10, 0, 10 |
| Day 1: failure | 9/10 Active | 10, −1, 9 |
| Day 2: successful test | 9/10 Recovering | 10, −1, 9 |
| Day 3: restore one point | 10/10 Recovered | 10, 0, 10; effect removed |

With a separate +2 modifier on the same attribute, a new disease's −1 shifts an effective 12 to 11 while preserving the +2. When recovered, the effect is removed and the total returns to 12. No base score is rewritten. If two linked conditions each apply −1, their combined modifier is −2; recovery of either restores only its own point. Every linked progression card reports the effective sheet result in addition to the tracked condition result, e.g. Character sheet updated · Strong 10 → 9 · Condition modifier −1.

## Optional Daily Toughness Damage

Select **Configure** beside Daily Toughness Damage on an Active condition. This is a GM-configured option independent of automatic attribute loss, available for any condition including parasites and Other / GM Tracked. None is the default.

| Damage Mode | Example | Result |
| --- | --- | --- |
| None | — | No additional damage |
| Fixed Damage | 2 | 2 damage each active day |
| Roll Damage | 1d4 | Fresh roll each active day |
| Roll Damage | 2d6+1 | Dice expression with optional modifier |

Fixed damage accepts 1–1000. Rolled expressions accept up to 100 dice, 2–1000 sides and a maximum possible total of 1000; negative totals count as zero. This is direct Toughness damage, with no automatic armor roll. Check **Apply Toughness Damage to Character Sheet** and choose the world Actor by UUID to apply current Toughness damage directly; otherwise chat reports the result only. Attribute and Toughness effects must target the same Actor when both are linked. Only current Toughness is directly changed, not its maximum; Strong modifiers may cause the system to recalculate maximum Toughness. Damage occurs only while the condition remains Active, not on the day it enters recovery. Zero Toughness pauses the record for GM adjudication. Mark Recovered, clear, remove, reset, unlink and discard do not heal previous damage. Resume reuses the recorded roll and Actor receipt; avoid manually applying already-applied wounds.

**Example:** Glint Infestation, current Toughness 12/15, roll damage 1d4. On the next active day a roll of 3 reduces current Toughness to 9/15 if sheet updates are enabled. Fixed 2 would reduce it to 10/15 instead. Chat-only mode reports the same roll but leaves the sheet untouched.

![Daily Toughness damage with Actor identity and current score](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.19/assets/guide/Symbaroum_Chat_19_Toughness_Damage.png)

## Daily Disease Progression

A daily test passes when a d20 is equal to or below the current tracked attribute (tracking only) or the linked Actor's actual effective attribute at the start of that condition's resolution. Both tests of a Moderate illness use the same starting target. A prior condition resolved on the same day may already have reduced the linked score. This is the console's resolution convention. No separate initial exposure test is rolled by Add Condition.

| Condition | Daily tests | Daily attribute loss | End of active illness |
| --- | --- | --- | --- |
| Weak Disease | One Strong test | 0 if passed; 1 if failed | First loss-free day |
| Moderate Disease | Two Strong tests | 0, 1 or 2; one per failure | Two loss-free days in total, even if separated by loss days |
| Strong Disease | One Strong test, plus one unavoidable loss | 1 if passed; 2 if failed | Two consecutive days losing exactly 1; losing 2 resets the streak |
| Spite Sickness | Two Cunning tests | 0, 1 or 2; one per failure | Two loss-free days in total, as Moderate Disease |

| Tracker status | Meaning and next step |
| --- | --- |
| Active | Apply daily tests (or a saved manual loss) and count qualifying recovery days. |
| Recovering | The illness has ended; starting on the following condition day, regain one lost point per day until the original score is reached. No further disease test. |
| Recovered | No further automatic progression. Reaching the recovery threshold without any attribute deficit moves directly to Recovered. |
| GM Adjudication | A tracked disease attribute reached 0. Daily automated progression stops; the GM handles the published fatal consequence or any exceptional ruling. |

For normal disease, Strong 0 is fatal in the published rules; Spite Sickness is fatal at Cunning 0. The console flags the situation instead of killing an Actor. With sheet updates enabled, the condition's temporary modifier is applied and an effective score of zero is flagged for GM adjudication. Mystical restoration after recovery and other exceptions remain GM-managed.

## When a Day Advances

| Action | Automatic condition advancement (default: on) |
| --- | --- |
| Run Full Travel Day / Continue Travel Day | Once, after the completed day's events, before the closing banner. |
| Daily Events Only | Once, even if the daily roll generates no events. |
| Resolve Search Day | Once, after the day's searches, before the closing banner. This is separate from the travel counter. |
| Expedition → Advance Day Manually | Once for every active or recovering record, plus one completed travel day in the counter. Use for rest or other elapsed days not already resolved by the console. |
| Orientation Only, Standalone Actions, Direct Tables, manual stationary test | None; these actions do not represent a full elapsed day. |
| Set Day Count or Reset Day Count | None; these only edit the expedition counter. |

These condition advances do not depend on whether automatic travel-day counting is enabled. Uncheck Automatically Resolve Conditions Each Day to stop all automatic condition progression; an individual Advance Day button then appears on each active or recovering record. It advances only that condition, not the expedition day. Use it once per actual elapsed day for that condition. Avoid advancing the same in-game day twice. Active infestations and Other / GM Tracked advance their own day counters without automatically applying disease tests or other effects.

Condition outcomes appear in GM-only chat. Resolve or resume an interrupted operation before starting another day. Mark Recovered is a GM override that ends further progression; for a linked condition it also removes that condition’s managed modifier after confirmation. For a tracking-only condition it does not restore points. Remove deletes one record; for a linked condition it removes its own effect after confirmation. Clear Recovered removes recovered records. Clear All Conditions and Reset Expedition remain record-only: first uncheck Apply to Character Sheet on any still-linked records to avoid leaving orphaned penalties.

## Manual Rolls and Treatment

When players roll themselves, or the GM applies treatment or situational modifiers, choose the final loss in the Next Day Outcome dropdown and click Queue Loss. This saves the outcome for the next condition day without changing the score, recovery status or day counter. The record displays Next Day: Loss N. Replace the saved result by choosing a different value and pressing Queue Loss, or use Restore Automatic Roll to return to normal automatic dice. The default is Automatic Roll. A queued manual result persists across relaunches but is consumed once at the next advancement, then the selector returns to Automatic Roll if the disease is still active; it replaces the entire normal day's loss and is counted for recovery. Weak allows 0–1; Moderate and Spite Sickness allow 0–2; Strong allows 1–2 (the unavoidable point is included). A saved zero is not in itself a loss-free day until the day advances.

| Treatment | Rule / GM action |
| --- | --- |
| Alchemical medicine | A dose allows a patient to reroll one daily disease test; use the vigor and alchemist level below. |
| Medicus | A successful Cunning care test permits an additional daily test reroll. Novice: 1 patient; Adept: 3; Master: 10. |
| Mystical healing | Once daily, use the amount that would have been healed as a bonus to a disease test. Do not restore disease-lost attribute points while illness is still active. |
| Combining treatment | Apply the relevant care, medicine and healing rules in play, then save the final day's actual loss. Note doses, rolls and treatment in the condition record. |

Alchemical medicine doses by alchemist ability level (Monster Codex, p. 169, table 7):

| Alchemy | Weak | Moderate | Strong |
| --- | --- | --- | --- |
| Novice | 1d4 | 1 | 0 |
| Adept | 2d4 | 1d4 | 1 |
| Master | 3d4 | 2d4 | 1d4 |

These are doses produced for the indicated vigor, not bonuses to the test or automatic cure days. The console does not spend medicine, apply treatment or roll exposure. Apply any remaining damage, traits and effects manually. Optional sheet synchronization is restricted to disease attribute loss and recovery; do not manually apply the same loss again.

## Infestations and Other Tracked Conditions

| Condition | Exposure / entry | Subsequent course |
| --- | --- | --- |
| Spite Sickness | Qualifying damaging Spite attack; failed Strong test | Moderate disease targeting Cunning; separate from the parasite itself. |
| Spite Infestation | Qualifying damaging Spite attack; Infestation I takes the following turn to enter | Once embedded, track the 10 + 1d6 day emergence deadline; follow the creature card's venom/paranoia and Berserker (Adept) rules. |
| Glint Infestation | Qualifying damaging Glint attack; Infestation II enters immediately | The host cannot eat or drink; the creature reference gives a fatal course of one to two weeks. Establish a deadline in play and track it in Notes. |
| Other / GM Tracked | Any actual GM-confirmed condition not represented by the built-in types | Track elapsed days and notes; resolve its particular tests, damage, treatment, deadline and recovery manually. |

| Parasite | Removal procedure |
| --- | --- |
| Spite (before entry) | Victim or ally spends a combat action; removal deals 1d8 damage, reduced to 1d4 with a successful Cunning test. |
| Spite (embedded) | Medicus attempts Cunning; each surgical attempt deals 1d10 damage ignoring armor. A strong antidote kills the parasite. Resolve removal, venom and emergence consequences from the creature card; mark recovered only when appropriate. |
| Glint (embedded) | Medicus attempts Cunning; each surgical attempt deals 1d12 damage ignoring armor. Apply the creature card's host and offspring rules if removal fails or the host dies. |
| Other parasites | Use the actual Infestation level and specific creature rule; the generic Infestation III surgical damage is 1d20 ignoring armor. Track unlisted types as Other / GM Tracked. |

A Spite attack may cause both sickness and infestation, but resolving one does not cure the other. Glint host recognition uses the creature's opposed Vigilant/Discreet procedure; not all Bestiaals are carriers. A host's altered abilities and other combat consequences are adjudicated from the creature reference, not changed by the tracker. Crystal Fly eggs are ecology guidance rather than an automatic infestation effect; Managaal uses its own corruption and spawning rules.

## Worked Examples

The following examples assume actual exposure has already been confirmed, no treatment unless specified, and one advancement per elapsed day. The dice and scores are illustrative; use the actual results at your table.

| Condition | Example 1 — progression | Example 2 — resolution or override |
| --- | --- | --- |
| Weak Disease | Strong 10, Day 1 roll 14: lose 1 → 9/10, Active. Day 2 roll 7: no loss; Recovering. | Day 3 restores 1 → 10/10, Recovered. If Day 1 instead passes at full score, it becomes Recovered immediately. |
| Moderate Disease | Strong 12, Day 1 rolls 6/16: lose 1 → 11. Day 2 rolls 3/8: loss 0, first good day. Day 3 rolls 9/17: lose 1 → 10; the first good day is retained. | Day 4 rolls 4/10: loss 0, second good day; now Recovering. Days 5–6 restore to 12/12. |
| Strong Disease | Strong 13, Day 1 roll 7: lose 1 → 12, streak 1. Day 2 roll 15: lose 2 → 10, streak resets. | Day 3 roll 5: lose 1 → 9. Day 4 roll 4: lose 1 → 8, second consecutive qualifying day; Recovering. Restore 1 per day through Day 9 to reach 13/13. |
| Spite Sickness | Cunning 11, failed exposure Strong test after damage; Day 1 Cunning rolls 4/15: lose 1 → 10. | Days 2 and 3 both have two successful Cunning tests: loss 0 each; Recovering. Day 4 restores Cunning to 11/11. Any Spite parasite remains tracked separately. |
| Spite Infestation | After the damaging attack, an ally attempts removal during the entry window. Successful Cunning reduces removal damage to 1d4; if removed, no ongoing parasite timer is needed. | An embedded parasite has a rolled 10 + 1d6 deadline of 14 days. On Day 5 a Medicus succeeds at removal; apply the rolled 1d10 surgical damage and parasite-specific rules, then Mark Recovered when resolved. |
| Glint Infestation | Damage establishes immediate infestation. GM notes a Day 12 starvation deadline within the published one-to-two-week course; the console increments the record once per elapsed day. | On Day 3 a Medicus succeeds at removal; roll 1d12 armor-ignoring damage, resolve the host's effects and mark the record recovered when appropriate. |
| Other / GM Tracked | Track a custom three-day fever; record its house-rule tests and deadline in Notes. Day advancement increments the timer, not the attribute loss. | On Day 3 the GM applies the custom outcome, updates the Actor if necessary and marks recovered (or continues tracking). No built-in disease checks are rolled. |

### Example: Queue Loss after treatment

A weak disease is Active, Day 2, Strong 9/10. The next day's manual test succeeds after a Medicus reroll. Select Manual Loss: 0 and click Queue Loss; the record still reads Day 2, Strong 9/10, Active, with Next Day: Loss 0. At the next elapsed day, the console records Day 3, Strong 9 → 9 / 10, Loss 0, Recovering, Manual Outcome. On Day 4 it restores one tracked point, becoming Recovered at 10/10. No redundant dice are rolled. In tracking-only mode the Actor sheet remains unchanged; when linked, recovery updates only the condition’s managed modifier.

### Example: Attribute reaches zero

A Strong Disease record starts the day at Strong 2 and fails the test, causing 2 loss. The condition reaches Strong 0 and the chat result is flagged GM Adjudication. The tracker stops automatic advancement; do not assume an automatic Actor death or recovery.

### Example: GM Chat Progression

Each elapsed condition day generates a compact GM-only card, not a new encounter or separate travel day. A weak disease may produce the following sequence:

| Chat heading | Result |
| --- | --- |
| Brackish — Weak Disease · Day 2 | Strong Test · Target 10; Roll 1: 14 — Failure; Strong 10 → 9 / 10 · Loss 1 · Active |
| Brackish — Weak Disease · Day 3 | Strong Test · Target 9; Roll 1: 6 — Success; Strong 9 → 9 / 10 · Loss 0 · Recovering |
| Brackish — Weak Disease · Day 4 | Recovery · Strong 9 → 10 / 10 · Recovered |

Automatic progression shows every actual test and its effective target, with green successes and red failures; Strong Disease lists the unavoidable point separately. Manual Outcome shows the queued loss and confirms no tests rolled. Recovery states the restored points. If loss exceeds the remaining attribute, the card distinguishes the calculated loss and actual decrease. A parasite card instead reports: **GM-tracked day advanced; apply the condition effects manually.** Tracking-only cards note that no Actor attributes changed. Linked cards show whether the sheet was updated or synchronized, effective attribute before and after, and the condition modifier; unavailable Actors produce a warning. Saved manual outcomes are identified as Manual Outcome when applied. Recovered and GM Adjudication records stop daily chat messages. During a travel or search day, these cards precede the closing summary.

## References and GM Responsibilities

Published rules: Symbaroum Monster Codex, pp. 169–170 (disease, treatment and infestation); pp. 102–105 (Spite); pp. 46–49 (Glint); p. 151 (Crystal Flies). See the installed Disease & Infestation reference journal and the individual creature cards for the full applicable context. The examples are original walkthroughs of those rules and the console's tracking implementation. The severity roll for generic misfortune, day synchronization, saved manual outcomes, and status labels are module conveniences, not extra official game rules. The GM may opt into automatic disease-attribute effects; treatment costs, venom, special parasite effects and death remain GM-managed; configured daily Toughness damage is optional.
