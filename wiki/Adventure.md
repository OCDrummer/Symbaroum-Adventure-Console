# Adventure

[Home](Home.md) / Adventure


[Home](Home) · [Getting Started](Getting-Started)

## Overview

Use Adventure to run a day of overland or water travel, determine whether the party stays on course, and generate the events they encounter. You can resolve an entire day, handle Orientation separately if players roll it, or generate an isolated encounter, ruin, hazard or misfortune without advancing time. The console provides the GM with roll results, descriptions, enemy composition and follow-up cards; you decide how the scene plays out.


## What you can accomplish

| Section | What you do | Result |
|---|---|---|
| Region and Habitat | Choose the party's current environment | Correct regional tables and default Bushcraft requirement |
| Orientation Test | Choose guide, modifier and test method | Target and result determine daily-event probabilities; failure triggers misfortune |
| Travel-day controls | Complete an entire travel sequence, or use split controls | Numbered start/end chat banners, event cards, optional new ruin and daily condition effects |
| Standalone Actions | Generate a specific kind of event at any time | Isolated result card and required follow-ups; no full day |

![Adventure tab: controls for location, travel sequence and standalone events.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Travel_Day.png)

*Adventure tab: controls for location, travel sequence and standalone events.*


## Typical GM workflow

1. Before leaving town, verify [GM Tools → Party Roster](Direct-Tables-and-Options#1-party-roster). Set the characters' health and any recurring effects under [Conditions](Conditions).
2. In **Region and Habitat**, select **Wild Davokar → Forest** (for example). Expand **Orientation Test**; select Automatic — Best Guide or choose the named PC. Check the target and Bushcraft qualification. See [Orientation setup](Orientation-Test).
3. If you want the console to handle the entire journey, press **Run Full Travel Day**. If the players rolled Orientation, set the manual outcome and press **Orientation Only**, then **Continue Travel Day** or **Daily Events Only**. Do not roll both again for the same day.
4. Read the GM-only cards. Expand encounter narration and decide which scene applies. If you discover a ruin, click **Explore** to switch to Exploration; the site already has a maximum find count.
5. The completed day advances the expedition and eligible daily effects once. If manual completion is enabled, finish the pending day when play is complete. Review [History](Expedition).

![Current v43 travel-day chat example: numbered start/end and the generated event result.](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/wiki-v43/Travel_Day_Chat.png)

*Current v43 travel-day chat example: numbered start/end and the generated event result.*


## Use the detailed section guides

- [Region, Guide and Orientation](Orientation-Test) — selecting the guide and interpreting success or failure.
- [Resolve a Travel Day](Travel-Day) — complete vs. split sequence; examples of no events and a ruin.
- [Standalone Actions](Standalone-Actions) — exactly which button to use for an improvised incident, including their chat output.
- [Exploration](Exploration) — what to do with a newly discovered ruin.

## Travel action order

The global **Region and Habitat** selector is above the four tabs and applies across the console. Under Orientation, choose **Orientation Only** or **Daily Events Only** for individual workflow paths. When a recorded Orientation exists, **Clear Recorded Orientation** appears above the full-width primary button. **Run Full Travel Day** (or **Continue Travel Day** after recording) is always below the secondary actions. Clearing the recorded result does not undo a misfortune already generated.

![Travel action layout](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.26/assets/guide/V43_Travel_Day.png)

See [time terminology and examples](Understanding-Time-and-Day-Counters).

---

[← Previous: Getting Started](Getting-Started.md) · [Next: Orientation Test →](Orientation-Test.md)
