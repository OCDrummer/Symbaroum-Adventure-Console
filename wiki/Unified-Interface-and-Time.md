# Unified Console Interface and Time

[Home](Home.md) / Unified Console Interface and Time

Both consoles use the same compact section style, bold tabs, standard help controls and right-aligned section counts or status. Ordinary counts are neutral; synchronized/validated states are green; outstanding work is amber. Unavailable operations are visibly disabled; hover for an explanation. Each console remembers its own last tab, collapsible sections and window geometry per user on the current client. Move or resize the window to save its position; on a smaller screen the saved size and position are clamped to the usable viewport.

![Current compact header and GM Tools — browser-rendered example](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Unified_Header.png)

## The three day counters

| Current expedition header | Meaning |
|---|---|
| Expedition Day 13 | Current day, one more than completed days |
| Travel Days: 5 | All completed travel days |
| Search Days: 5 | All completed ruin search days across the expedition |
| Downtime Days: 2 | All completed downtime days |

At The Amber Hive, three of the five accumulated search days were spent at that site. **Resolve Site Search Day 4** resolves its next local search; when complete the header becomes Expedition Day 14 with Search Days: 6 and the site has four local search days. Start/end search cards show the local Site Search Day in the heading and the overall Expedition Day and cumulative Search Day in the body. The Exploration tab name is unchanged. A stationary party may search or spend downtime; Stationary Discreet is a test, not a day type.

Both linked consoles display the same counts. Either **Advance to Downtime Day N** button requests the Adventure Console's existing downtime procedure, including its configured confirmations, daily effects, pending-action guard, recovery and history. During resolution day controls are disabled in both windows; the shared lock and expected clock reject a stale or duplicate request. If the Adventure Console was closed, the operation opens its normal controls to run the same procedure. Travel and site search are still resolved in Adventure Console's Adventure and Exploration tabs. Standalone Encounter Console advances its own downtime clock and encounter timers, not Adventure Console's character-condition subsystem; old standalone generic elapsed days are shown as downtime because standalone has no travel/search procedure. On disconnect it retains the last context and proceeds independently. Display-only corrections never replay elapsed effects.

## Active encounter

When linked and an encounter is Active, the Adventure Console displays a single clickable title directly below Pending Actions. The right side shows Phase N of M; hover to read the current phase name. Select the title to open the Encounter Console's Active Encounter tab. It disappears when suspended, completed, abandoned or disconnected.

![Active encounter and identical cumulative counts — sample data](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.47/assets/guide/Compact_Active_Encounter.png)

See [Pending Actions](Pending-Actions.md), [Session Notes](Session-Notes.md) and [GM Tools](GM-Tools.md).

Both consoles use the compact **Expedition Context** section: Region and Habitat selectors are editable in Adventure Console and locked to the synchronized values in linked Encounter Console. The collapsed header shows the context and party count; the expanded section contains the selectors. Session Notes show expedition day, real-world date and local creation time.

## Display preferences and artwork

See [Display Settings](GM-Tools.md#display-settings) for theme labels, artwork defaults, targeted sharing, per-console reset and click-to-fit window resizing. These controls do not alter expedition or encounter progress.

With Auto-resize to Content enabled in Display Settings, switching tabs or expanding/collapsing sections fits the current content (width and top-left anchor unchanged); long content scrolls. Opening Sound Settings brings the section into view when needed, while its event list scrolls independently. A completed Travel, Search or Downtime Day plays only its corresponding configured cue. No cue plays for cancelled/blocked advancement, counter corrections or pending uncompleted days. Integrated time is owned by Adventure Console; sounds dispatch only once.
