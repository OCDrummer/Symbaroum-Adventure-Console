# GM Tools — Party Roster, Treasure, Direct Tables and Options

[Home](Home.md) / Direct Tables and Options


[GM Tools overview](GM-Tools)

## What these sections do

Manage the party and preferences before play, and use treasure or table draws for one-off GM needs. Roster/option changes affect what is available elsewhere; the two generation sections produce chat results without consuming a full day.
## 1. Party Roster
![Central party roster](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_GM_Roster.png)

![Search available world Actors by name or UUID](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_GM_Roster_Search.png)

1. Open **GM Tools → Party Roster**. Search by name or Actor UUID, then select Add for the correct Actor; alternatively use the automatic party or drag a world Actor into the roster.
2. Click portraits to open sheets. Set statuses to exclude absent or transformed members. Removing a PC suspends their daily effects rather than deleting their records. Roster edits affect selectors and health bars; they do not generate adventure chat cards.
3. Adventure guides, Exploration searches and all Conditions editors draw from this same roster. Avoid maintaining independent party lists.

## 2. Treasure Generation
![Treasure generation options](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_GM_Treasure.png)

Choose Random Finds or a category, then enter a fixed quantity or dice (e.g. 1d6). Quantity rolls once and results are numbered. Click the result's journal artwork/link for reference; click Reveal Item and assign from the recovery card. See [Treasure Generation and Items](Treasure-Generation-and-Items).

### Worked example: generate two books

Choose Books, enter 2 for quantity, then click Generate Treasure. Read the batch banner followed by the two numbered item cards. An input of 1d6 would roll the quantity once; result rolls are separate. Drag the native Item link to award the treasure. 

![Current v43 treasure batch: separate item results under a single Generating Books banner.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Treasure_Chat.png)

*Current v43 treasure batch: separate item results under a single Generating Books banner.*


## 3. Direct Tables
![Direct table search and draw](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_GM_Direct.png)

Search the table name, choose fixed or dice quantity (0–100), then draw. Ruin draws establish a site; most other direct draws do not advance time. History labels these as **Manual Draw**, distinguishing them from travel and exploration. Use the single **[Expedition History](Expedition)** section instead.

### Worked example: roll directly on Books

Choose Books from the table selector (type the first letters to jump to it), type 2, then click **Draw Selected Table**. The batch identifies this as a Direct Table Draw rather than the Treasure procedure. Each numbered result is independent; it does not consume site cap or advance time.

![Current v43 direct table draw: Books quantity 2 and two results.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Direct_Draw_Chat.png)

*Current v43 direct table draw: Books quantity 2 and two results.*


## 4. Options before play
![Options including tracking, stigma and chat preferences](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_GM_Options.png)

- **Confirmations:** clearing/replacing tracked ruins, clearing temporary corruption (default on), optional downtime confirmation (default off).
- **Day completion:** automatically complete generated travel/search days by default; manual completion requires a final explicit completion.
- **Character management:** default mode for new PCs, Sheet Linked or Console Only. Edit existing PCs under Conditions → Party Health.
- **Corruption and stigmas:** default collection All/Published/Original, assign automatically, GM approval (default) or choose manually; transformation suggestion or GM choice.
- **Daily condition chat:** compact changes and failed tests only (default), or all resolutions. History retains all eligible resolutions independently.
- **Encounter options:** optional scaling and disposition; see [Travel Day](Travel-Day). Compact Mode is no longer an option; the concise interface is standard.
- **Reset Expedition:** select the categories to reset, review and confirm. This does not undo sheet changes, delete awarded Items or remove installed module journals.

See [Expedition counters and history](Expedition).

### Recommended first-session configuration

Keep automatic day completion unless you want to resolve the encounter manually before ending a day. Use default Sheet Linked only when the supported sheet should be authoritative; otherwise use Console Only. Choose stigma suggestion with GM approval for narrative control, and Daily Condition Chat = changes/failed tests if you want a compact report. Enable history for an audit trail (see Expedition). These settings themselves do not roll dice or produce cards. Their effects are visible in the corresponding travel, condition or corruption cards.

For example, review the [corruption threshold card](Corruption-and-Stigmas#3-understand-thresholds) after choosing the preferred stigma handling; review [daily condition output](Diseases-and-Infestations#worked-examples) after changing the chat preference.

### Optional encounter suggestions

Disposition and party-size/custom scaling are optional GM house-rule aids. They do not replace the encounter's source composition or choose tactics automatically. A suggested scenario is an aid, not a mandate; all scenarios remain available. See [Standalone Actions](Standalone-Actions) for the example composition and regional recommendation cards.


## Optional Encounter Console

See [Encounter Console Integration](Encounter-Console-Integration) for how saved expedition day, region, habitat and party propagate to the extended encounter manager. Day-counter corrections do not rewind elapsed time. Neither window has to remain open.



**Discovery sounds:** One cue per generation action, even if you generate several items at once. If a batch includes a rare treasure, the rare cue replaces the ordinary cue; separate actions can each play a sound.
