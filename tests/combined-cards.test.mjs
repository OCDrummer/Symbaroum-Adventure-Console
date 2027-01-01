import test from "node:test";
import assert from "node:assert/strict";
import {combinedDailyCard,dailyFlags,resolvedDailyHeader,dailyConditionCard} from "../scripts/combined-cards.mjs";
import {partyDeathCardHTML} from "../scripts/death-cards.mjs";
test("actual triggered categories in persistent header, both flags for shared scene",()=>{
 const flags=dailyFlags("All four events"),events=[{pool:"Ruins"},{pool:"Vengeful Terrain"},{pool:"Wild forest"}];
 assert.deepEqual(resolvedDailyHeader(flags,events),["Encounter","Enemies","Ruins","Vengeful Terrain"]);
 const html=combinedDailyCard({events,parts:["trigger","ruin","vengeful","enemy"],partMeta:[{pool:"Master Daily Events / Wild",title:"All four events"}],rejected:[]},{region:"Wild",day:7,flags});
 assert.match(html,/Combined Expedition Encounter/);assert.match(html,/Encounter · Enemies · Ruins · Vengeful Terrain/);assert.match(html,/data-sym-default="closed"/);assert.match(html,/Encounter Trigger — All four events/);
 assert.deepEqual(resolvedDailyHeader(flags,events.slice(1)),["Encounter","Enemies","Vengeful Terrain"]);
});
test("conditions group by character without conflating unlinked conditions",()=>{const html=dailyConditionCard([{actorUuid:"a",html:"poison"},{actorUuid:"a",html:"disease"},{html:"unlinked"}],12,()=>"Ari");assert.match(html,/Ari · 2/);assert.match(html,/Unlinked Condition · 1/);assert.match(html,/poison.*disease/);});
test("party death results keep review action, actor identifier and skull count",()=>{const html=partyDeathCardHTML([{uuid:"Actor.A",name:"Ari",failures:2,status:"Dying",rolls:[{n:19,mod:0,outcome:"Failure"}]},{uuid:"Actor.B",name:"Boru"}],14);assert.match(html,/Party Death Tests/);assert.match(html,/data-ac-death-open="Actor.A"/);assert.equal((html.match(/fa-skull/g)||[]).length,6);assert.match(html,/Roll 19/);});
