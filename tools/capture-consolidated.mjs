import {compactCard,cardSection} from "../scripts/cards.mjs";
import {combinedDailyCard,dailyFlags,orientationMisfortuneCard,dailyConditionCard} from "../scripts/combined-cards.mjs";
import {partyDeathCardHTML} from "../scripts/death-cards.mjs";
import {recoveryHTML} from "../scripts/recovery.mjs";
const panel=(type,title,body,color)=>compactCard(type,title,body,{color});
const ruin=panel("Ruin","Forgotten Watchtower","<div>Maximum Finds: 11 · Remaining: 11</div>","#80633d");
const terrain=panel("Terrain","Vengeful Terrain Encountered",cardSection("Terrain","Guidance","GM Guidance","Resolve the elemental manifestation according to its result."),"#526342");
const enemy=panel("Encounter","Dangers in the Ruin",cardSection("Encounter","Actors","Enemy Composition","<div>2 creatures · Experienced</div>"),"#713c32");
const trigger=panel("Daily Events","All four events","Encounter, Enemies, Ruins and Terrain","#393730");
const fixtures={
 "Compact_Combined_Expedition":combinedDailyCard({parts:[trigger,ruin,terrain,enemy],partMeta:[{pool:"Master Daily Events / Wild",title:"All four events"},{pool:"Ruins"},{pool:"Vengeful Terrain"},{pool:"Wild forest"}],events:[{pool:"Ruins"},{pool:"Vengeful Terrain"},{pool:"Wild forest"}],rejected:[]},{region:"Wild",day:7,flags:dailyFlags("All four events")}),
 "Compact_Orientation_Misfortune":orientationMisfortuneCard({parts:[panel("Orientation","Orientation — Failure","16 vs 11 · Failed","#842e2e"),panel("Misfortune","From Bad to Worse","Two further results required","#805439"),panel("Misfortune","Misfortune 1","Resolve this result once.","#805439"),panel("Misfortune","Misfortune 2","Resolve this result once.","#805439")],rejected:[]},"Wild",7),
 "Compact_Search_Results":panel("Search Day Results","Search Day Results","<div>Forgotten Watchtower · Search Day 2</div><div>Maximum: 11 · Found: 3 · Left: 6</div>"+cardSection("Search Day Results","Search Rolls","Search Rolls · 3 passed","Ari · 11 vs 13 — Passed<br>Boru · 7 vs 13 — Passed")+cardSection("Search Day Results","Recovered Items","Recovered Items · 3",["Engraved Silver Cup","Carved Bone Figurine","Ancient Amber Pendant"].map((title,i)=>recoveryHTML({title,context:"Curiosities",quantity:1,remaining:1,assignments:[],value:"GM adjudicates",concealed:i===2})).join("")),"#594631"),
 "Compact_Party_Conditions":dailyConditionCard([{actorUuid:"Actor.A",html:"<b>Poison</b> — −2 Toughness"},{actorUuid:"Actor.A",html:"<b>Disease</b> — Resisted"},{actorUuid:"Actor.B",html:"<b>Infection</b> — Recovered"}],14,id=>id==="Actor.A"?"Ari":"Boru"),
 "Compact_Party_Deaths":partyDeathCardHTML([{uuid:"Actor.A",name:"Ari",failures:1,status:"Dying",rolls:[{n:18,mod:0,outcome:"Failure"}]},{uuid:"Actor.B",name:"Boru",status:"Recovered"},{uuid:"Actor.C",name:"Ranfalt"}],14)
};
console.log(JSON.stringify(fixtures));
