# Worked Example: Ruin Discovery and Day 1

[Exploration overview](Exploration) · [Home](Home) · [Getting Started](Getting-Started) · [Probability Reference](Probability-Orientation-and-Daily-Events)

These worked sequences use earlier chat captures for the same underlying rolls; v39 adds expedition-day context, thumbnails and shared controls. See the [current v43 search-day example](Exploration#typical-gm-workflow).

## Logic Flow

```mermaid
flowchart LR
 A["Wild: Vigilant 13, Bushcraft II"] --> B["Orientation 8: pass by 5+"]
 B --> C["Daily events 175: Ruins"]
 C --> D["Ruins 6: Ancient watchtower"]
 D --> E["Capacity 4"]
 E --> F["Day 1: four PCs, two successes"]
 F --> G["Two finds recovered"]
 G --> H["2 of 4 finds remain"]
```

Follow the same site through two consecutive excavation days. Example party: Ari (Vigilant 13), Boru (13), Eira (11) and Ragna (11), with Soren marked Not searching. The region is Wild Davokar, habitat Wild forest. The Manual Guide has Vigilant 13 and Bushcraft II, meeting the Wild Davokar requirement.

## 1. Discover a ruin during travel

Select the guide, region and habitat, then press **Run Full Travel Day**. A roll of 8 against 13 passes by five. The daily events roll of 175 selects Ruins; the Ruins roll of 6 discovers an Ancient watchtower. Its capacity roll (1d6+2) gives four finds. The site cap initializes automatically, and the console tracks the site and its region/habitat.

![GM chat orientation success, Ruins event and ancient watchtower with four finds](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_01_Ruin_Discovery.png)

**Chat 1.** START OF TRAVEL DAY → Orientation success by 5+ → daily event → ruin discovery (Maximum Finds: 4 | Remaining: 4) → END OF TRAVEL DAY. The ruin is tracked, with one Daily Event Category Generated; searching has not begun.

## 2. Search the site on Day 1

In Exploration, leave the searching PCs on automatic resolution. For this worked example the GM enables Sparse with Treasure. Press **Resolve Expedition Day**. The Start of Search Day 1 card announces four searching PCs and four finds remaining before any rolls. Ari and Boru pass their Vigilant tests, and both obtain a find; Eira and Ragna fail. Soren is not tested. The stationary test is not required on the first search day.

![Day 1 chat with two successful PC rolls, skillet and debris, grouped failures, and two remaining finds](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_02_Search_Day_One.png)

**Chat 2.** The opening and closing cards mark the search day. Each success is followed immediately by the actual discovery card. Boru’s debris has an appraised value of 7 thaler; the two Vigilant failures appear together. The end card reports 2 Successful Vigilant Tests, 2 Finds Recovered, and 2 finds remaining.

## 3. Expand a discovery card

Click the colored card header to reveal the illustration, appearance, GM-only read-aloud text, value and guidance. Click its title to open the linked journal page. Click Reveal Item, then assign from the recovery card.

![Expanded Ancient Cook’s Skillet curiosity with artwork, appearance, narration, value and draggable Item](https://raw.githubusercontent.com/OCDrummer/Symbaroum-Adventure-Console/v1.1.22/assets/guide/Symbaroum_Chat_03_Expanded_Curiosity.png)

**Chat 3.** The player Item shares the card’s appearance and image, but omits the GM-only read-aloud, source section and source-journal link.

> **Package v46:** For the current reward-card workflow, see [Item Recovery and Distribution](Item-Recovery-and-Distribution). Older screenshot examples may show the legacy GM-only native Item link. Use Reveal Item on new console find cards instead.
