# Death tests — GM and player walkthrough

[Home](Home.md) / Death Tests

Open **Conditions → Death Tests**. A character at zero Toughness is listed. The GM chooses when to roll (including during combat rounds); day-start reminders do not roll automatically. The compact table has aligned Character, Failures (three skulls), Modifier, Roll and reset columns. Red skulls indicate recorded failures.

| Character | Failures | Modifier | Roll |
|---|---|---:|---|
| Brackish | ☠︎ ○ ○ | +2 | GM Roll / PC Roll |
| Test | ○ ○ ○ | 0 | GM Roll / PC Roll |

- **GM Roll:** resolve the d20 now using the shown signed modifier. If Toughness is positive, the GM must first confirm setting it to zero. Cancel leaves the character unchanged.
- **PC Roll:** if Toughness is positive, the same compact GM confirmation precedes the request. The player does not receive an error or a request while Toughness is positive. Send the authorized character's active player owner a fresh private status card and popup with skulls, current Toughness, the GM-selected modifier and Roll 1d20. If dismissed, the current card can still be used. Only the GM or an eligible matching owner can resolve it. The roll is processed by the authoritative GM.
- Each newly prompted roll replaces prior tracked death cards for that actor. Missing/deleted old messages are harmless. The current result card updates and keeps roll history.
- **Recovery Rolls** in GM Tools → Death Test Settings determines whether a successful death test automatically prompts the player for the separate recovery roll or leaves it for the GM. The current card has one **Roll 1d4** button. The GM or the eligible character owner can resolve it; only the current pending revision is accepted.
- **Reset** (curved-arrow icon) clears failure count and tracked cards, not Toughness. The actor still has zero Toughness until healed. A confirmed death has a separate Reverse Death correction; inventory and history are not erased.

| Natural d20 / effective result | Outcome | Cue |
|---|---|---|
| Natural 1 | Success; clear failures; recovery 1d4 pending | Death Test — Recovery |
| 2–10 | Still dying; no new failure | None |
| 11–19 (first failure) | One red skull | Death Test — First Failure |
| 11–19 (second failure) | Two red skulls | Death Test — Second Failure |
| Natural 20 or third failure | Death pending; only GM can confirm | Character Death on GM confirmation |
| Roll 1d4 after recovery | Restore up to maximum Toughness; clear failures | Death Test — Recovery again |

Natural 1 and 20 override the modifier. Other modified results are clamped between 2 and 19. For sheet-linked tracking the native sheet failure counter is synchronized.

**Illustrative progression:** Brackish has zero Toughness. The GM prompts a PC Roll at +2; a natural 9 becomes 11 and adds a skull. On the next combat round the GM prompts another roll; previously tracked card is removed and the new card shows one skull. A natural 1 clears the failures and changes the card to Healing Pending. The authorized owner or GM rolls 1d4; a 3 restores three Toughness (unless capped). Each roll is resolved once. A failed death test that merely leaves the character dying without adding a failure is silent.

**Start of a day:** if one or more roster actors are dying, the Start of Travel/Search/Downtime Day GM card names each one and includes their Death Test action. The GM-only Death Tests Required cue plays once for the expedition day. A death test requested during combat uses the optional Death Test Requested cue for its player. These reminders are independent of when the GM adjudicates the death test. End-of-day warnings do not initiate death rolls.

**Example — initiate from positive Toughness:** select Test and click +. Click PC Roll. If Test has an active player owner and 5 Toughness, the GM sees “Current Toughness: 5. Set to 0 and request a player death test?” Confirm to set Toughness to zero and send the normal private roll prompt. Cancel to leave Toughness at 5. GM Roll uses the same confirmation and then resolves the roll directly. If no eligible owner is active, PC Roll is unavailable.


See [Pending Actions](Pending-Actions.md) for outstanding requests, contextual controls, private reminders and day-advance protection.

### Consolidated chat workflow

When more than one character requires a death test, use the party death-test review card to revisit their individual tests. Player-specific roll messages and private notifications continue to exist. [Illustrated walkthrough](Consolidated-Chat-Cards.md).
