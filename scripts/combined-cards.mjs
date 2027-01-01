import {compactCard,escapeHTML as esc,cardSection} from "./cards.mjs";

/** Presentation only: the input consists exclusively of already resolved, GM-only cards. */
export function closedSection(type,id,title,html){
 return cardSection(type,id,esc(title),html).replace(' open style=', ' data-sym-default="closed" style=');
}
export const isDailyPool=pool=>/^(Master Daily Events|Orientation Success(?: 5\+)?) \/ /i.test(pool??"");
export function dailyFlags(name){
 const all=/all four/i.test(name??"");
 return {encounter:all||/encounter/i.test(name??""),enemies:all||/enemies/i.test(name??""),ruins:all||/ruins/i.test(name??""),terrain:all||/terrain/i.test(name??"")};
}
export function resolvedDailyHeader(flags,events){
 const labels=[];
 if(flags.encounter)labels.push("Encounter");
 if(flags.enemies)labels.push("Enemies");
 if(flags.ruins&&events.some(e=>e.pool==="Ruins"))labels.push("Ruins");
 if(flags.terrain)labels.push(events.some(e=>e.pool==="Vengeful Terrain")?"Vengeful Terrain":"Terrain");
 return labels;
}
export function combinedDailyCard(group,{region,day,flags}){
 const labels=resolvedDailyHeader(flags,group.events);
 const type=labels.length>1?"Combined Expedition Encounter":labels[0]==="Enemies"?"Enemy Encounter":labels[0]==="Ruins"?"Ruin Discovered":labels[0]==="Vengeful Terrain"?"Vengeful Terrain Encounter":labels[0]==="Terrain"?"Special Terrain Encounter":labels[0]==="Encounter"?"Encounter Discovered":"Daily Events";
 const detail=group.parts.map((html,i)=>isDailyPool(group.partMeta[i]?.pool)?closedSection(type,"trigger","Encounter Trigger — "+group.partMeta[i].title,html):html).join("");
 const subtitle='<div style="font-size:11px;font-weight:500;padding:3px 2px 0;overflow-wrap:anywhere">'+esc(labels.join(" · ")||"No resolved events")+'</div><div style="font-size:11px;font-weight:400;padding:2px">'+esc(region+" Davokar · Travel Day "+day)+'</div>';
 return compactCard(type,type,detail+group.rejected.join(""),{color:labels.length>1?"#393730":labels[0]==="Enemies"?"#713c32":labels[0]==="Ruins"?"#80633d":"#526342",headerHTML:subtitle});
}
export function orientationMisfortuneCard(group,region,day){
 return compactCard("Orientation & Misfortune","Orientation & Misfortune",group.parts.join("")+group.rejected.join(""),{color:"#594631",headerHTML:'<div style="font-size:11px;font-weight:400;padding:3px 2px">'+esc(region+" Davokar · Travel Day "+day)+'</div>'});
}
export function dailyConditionCard(results,day,nameFor){
 const groups=new Map();
 for(const [i,r] of results.entries()){
  const key=r.actorUuid??"unlinked-"+i;
  if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r);
 }
 return compactCard("Daily Condition Resolution","Daily Condition Resolution",[...groups].map(([key,rows])=>closedSection("Daily Condition Resolution","character-"+key,(rows[0].actorUuid?nameFor(key):"Unlinked Condition")+" · "+rows.length,rows.map(r=>r.html).join(""))).join(""),{color:"#48513d",headerHTML:'<div style="font-size:11px;font-weight:400">Expedition Day '+esc(day)+' · '+results.length+' conditions</div>'});
}
