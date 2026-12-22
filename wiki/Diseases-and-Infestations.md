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

## Disease Exposure and Course

```mermaid
flowchart TD
 A["Encounter or disease-related misfortune card in GM chat"] --> B{"An actual qualifying exposure?"}
 B -->|No| C["No disease test or attribute loss"]
 B -->|Yes| D{"Creature-specific rule?"}
 D -->|Yes| E["Apply its own attack, exposure or parasite trigger"]
 D -->|No| F["Determine disease vigor if not established"]
 F --> G{"Exposed PC tests Strong"}
 G -->|Pass| C
 G -->|Fail| H["Record infection and affected attribute"]
 H --> I["Apply daily disease course and relevant treatment"]
 I --> J{"Recovery condition reached?"}
 J -->|No| I
 J -->|Yes| K["Restore one lost attribute point per day"]
 E --> L["Track sickness and infestation separately if both apply"]
```

The Mosquito Swarm and The Unknown Illness cards provide a clickable 1d6 severity roll: 1–3 Weak, 4–5 Moderate, 6 Strong. The GM uses the roll only when the situation warrants it; the actual infection test is separate. The latter is a GM adaptation, not an official named disease.

| Disease vigor | Daily tests and loss | Recovery condition |
| --- | --- | --- |
| Weak | One Strong test; lose one Strong on failure. | One loss-free day. |
| Moderate | Two Strong tests; lose one Strong per failed test. | Two loss-free days, not necessarily consecutive. |
| Strong | Lose one Strong each day; one Strong test prevents one additional loss. | Two consecutive days with only the unavoidable loss. |

Track attribute loss separately from Toughness. Once recovered, restore one lost attribute point daily. The reference describes death at Strong 0 (or the affected attribute for a creature-specific variant).

## Treatment

The treatment reference lists medicine (Alchemy), Medicus care, and mystical healing. Use the patient's diagnosed vigor and the corresponding ability level. Medicine can provide a daily Strong-test reroll; a successful Medicus Cunning test can provide an additional reroll as applicable to the care rules. The Medicus reference lists one, three and ten patients at Novice, Adept and Master respectively. Mystical healing can improve a daily disease test by the healing points it would have provided, once per day; it does not directly restore disease-lost attribute points before recovery. Keep a written record of treatment and progress.

## Creature-Specific Infestations

- **Spite:** A damaging attack can require a Strong test for Moderate sickness targeting Cunning instead. It has a separate Infestation I trigger, a delayed entry window, removal options, venom, and time to emergence. Track the sickness and parasite as separate conditions; use the embedded card for the details.
- **Glint:** A damaging Glint attack causes immediate Infestation II. A trained Medicus may attempt Cunning to remove it; the card provides the damage and host consequences. Do not automatically assume other Bestiaals are infected or generate an additional Glint for every carrier.
- **Crystal Flies:** Their eggs in warm hosts are ecology guidance. The card does not give them an automatic Infestation trait.
- **Managaal:** Follow the individual corruption and conditional spawning rules, not a generic parasite or disease roll.

Always distinguish appearance of the encounter card from occurrence of its listed attack or exposure. Resolve only the applicable condition and avoid duplicate infection tests for a single exposure.

## What Is Automated

The console generates and displays the relevant GM chat card, including clickable journal links and conditional dice where provided. It does not automatically roll exposure, attack or treatment tests. After confirming an infection or infestation, add it to **Expedition → Diseases and Infestations**. Enter the character, type, affected attribute and current score, plus treatment or deadline notes. Spite Sickness uses Cunning. Resolve Day rolls the appropriate daily disease tests against the tracked score, computes loss and counts recovery days. Use Enter Loss instead when a player has rolled or treatment/rerolls apply. Moderate and Spite sickness accumulate two loss-free days; Strong requires two consecutive days with only unavoidable loss. Recovery days restore one tracked point per day until the initial score returns. Attribute zero is flagged for GM adjudication, not an automatic death. Infestations and other conditions advance a manual timer; track parasite entry, removal, onset and deadline in notes. **No Actor sheet is altered.** Attribute changes and recovery are tracked in the console only; manually update the character sheet if needed. The disease card’s controls wrap on narrower windows to keep daily resolution, manual loss, recovery and removal accessible. Mark Recovered or Remove are GM decisions. Clear Recovered removes recovered records only; Clear All Conditions removes all tracked conditions. Both require confirmation and leave Actor sheets unchanged. Running another full Travel Day does not automatically advance a disease or infestation.

The rule references above reproduce the procedures documented in the module’s own GM cards (Monster Codex, pp. 169–170 for the disease and parasite references, with individual creature pages cited on the cards). Consult the published rulebook for full rules and circumstances not covered by the condensed reference.
