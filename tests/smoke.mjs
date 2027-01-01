import fs from "node:fs/promises";
import assert from "node:assert/strict";
const ID="symbaroum-adventure-console", base=new URL("../",import.meta.url);
const data=JSON.parse(await fs.readFile(new URL("data/catalog.json",base),"utf8"));
const associationData=JSON.parse(await fs.readFile(new URL("data/identity-associations.json",base),"utf8"));
const identityData=JSON.parse(await fs.readFile(new URL("data/hidden-identities.json",base),"utf8"));
const itemData=JSON.parse(await fs.readFile(new URL("data/item-catalog.json",base),"utf8"));
// Remove old reference archives, including nested details, without
// changing notes, unrelated details, or the live guide.
const setupSource=await fs.readFile(new URL("scripts/setup.mjs",base),"utf8");
const refreshGuide=Function(setupSource.slice(setupSource.indexOf("function matchedElementEnd("),setupSource.indexOf("async function refreshManagedPages("))+";return refreshGuideHTML;")();
const archive=(html)=>'<details open=""><summary>Previous Guide Page (Preserved for GM Reference)</summary>'+html+'</details>';
const shipped36=JSON.parse(await fs.readFile(new URL("tools/guide-v36.json",base),"utf8"));
const legacyCards=Object.fromEntries(Object.entries(shipped36).map(([id,html])=>[id,{...data.cards[id],html,guidePage:id.endsWith('05a')?5.25:id.endsWith('05b')?5.5:id.endsWith('06a')?6.5:Number(id.split(':').at(-1))}]));
const day1=legacyCards["GM User Guide:05a"];
const newConditions=legacyCards["GM User Guide:07"]; const shipped35=JSON.parse(await fs.readFile(new URL("tools/guide-v35.json",base),"utf8")); assert.equal(refreshGuide(shipped35["GM User Guide:07"]+"<p>GM custom note</p>",newConditions),newConditions.html+"<p>GM custom note</p>");
const priorGuide=day1.html.replace("v1.1.19 / PACKAGE v36","v1.1.7 / PACKAGE v24");
const fromV27=day1.html.replace("v1.1.19 / PACKAGE v36","v1.1.10 / PACKAGE v27");
assert.equal(refreshGuide(fromV27,day1),day1.html);
const muchOlder=priorGuide.replace("v1.1.7 / PACKAGE v24","v1.1.6 / PACKAGE v23").replace("Ari","Old example");
const note="<p>My GM notes</p>";
const unrelated="<details><summary>My clues</summary><p>Keep this.</p></details>";
assert.equal(refreshGuide(priorGuide,day1),day1.html);
assert.equal(refreshGuide(priorGuide+archive(muchOlder+archive("<p>Nested prior guide</p>"))+note+unrelated,day1),day1.html+note+unrelated);
assert.equal(refreshGuide(day1.html+archive(muchOlder)+note+archive("<p>Second archive</p>"),day1),day1.html+note);
assert.equal(refreshGuide(muchOlder+note,day1),day1.html+note);
assert.equal(refreshGuide(priorGuide.replace("Ari","Custom GM name")+archive(muchOlder),day1),day1.html.replace("Ari","Custom GM name"));
assert.equal(refreshGuide(day1.html+unrelated,day1),day1.html+unrelated);
assert.equal(refreshGuide(note,day1),day1.html+note);
for (const page of Object.values(legacyCards).filter(c=>c.guidePage)) {
  assert.equal(refreshGuide(page.html+archive(muchOlder),page),page.html);
  assert.ok(!("previousGuideHTML" in page),"no duplicate prior guide stored in catalog");
}
const orientationGuide=legacyCards["GM User Guide:02"];
const priorOrientation=orientationGuide.html.replace(" A PC can have one Bushcraft card with its level set to I, II or III, or multiple Bushcraft cards with individual levels. The console adds the levels of cards belonging to the same PC, up to an effective maximum of III. For example, one level II card and two level I cards both count as Bushcraft II; a level I card plus a level II card counts as Bushcraft III. Levels from different PCs are never combined. A recognized Bushcraft card without a valid level counts as level I.","").replace("v1.1.19 / PACKAGE v36","v1.1.8 / PACKAGE v25").replace("Select the region and habitat. Choose Automatic — Best Guide, a named PC, or Manual Guide. Automatic examines current PC Vigilant and Bushcraft values, excludes PCs without Bushcraft or valid Vigilant, and chooses the highest effective Orientation target after the selected regional or GM-required Bushcraft penalty. A tied target favors a fully qualified guide, then higher Bushcraft. The current PC, Vigilant, Bushcraft and target are shown; automatic scores are locked. The choice recalculates before a roll and when the requirement changes. Select a named PC for individual control or Manual Guide to restore your saved manual values. If no eligible PC exists, select a manual guide if appropriate.","Select the region and habitat. Select a PC guide or Manual Guide. When available, PC attributes and Bushcraft are loaded from the selected actor; review them.").replace("Guide (Automatic — Best Guide / named PC / Manual Guide) · Vigilant · Bushcraft · Required Bushcraft","Guide · Vigilant · Bushcraft · Required Bushcraft");
assert.equal(refreshGuide(priorOrientation+note,orientationGuide),orientationGuide.html+note);
const priorV28Orientation=orientationGuide.html.replace("A PC can have one Bushcraft card with its level set to I, II or III, or multiple Bushcraft cards with individual levels. The console adds the levels of cards belonging to the same PC, up to an effective maximum of III. For example, one level II card and two level I cards both count as Bushcraft II; a level I card plus a level II card counts as Bushcraft III. Levels from different PCs are never combined. A recognized Bushcraft card without a valid level counts as level I.","Levels from multiple Bushcraft cards belonging to the same PC are added together, up to an effective maximum of III.").replace("v1.1.19 / PACKAGE v36","v1.1.11 / PACKAGE v28");
assert.equal(refreshGuide(priorV28Orientation+note,orientationGuide),orientationGuide.html+note);
const priorStacking=orientationGuide.html.replace("v1.1.19 / PACKAGE v36","v1.1.9 / PACKAGE v26").replace(" A PC can have one Bushcraft card with its level set to I, II or III, or multiple Bushcraft cards with individual levels. The console adds the levels of cards belonging to the same PC, up to an effective maximum of III. For example, one level II card and two level I cards both count as Bushcraft II; a level I card plus a level II card counts as Bushcraft III. Levels from different PCs are never combined. A recognized Bushcraft card without a valid level counts as level I.","");
assert.equal(refreshGuide(priorStacking+note,orientationGuide),orientationGuide.html+note);
assert.equal(refreshGuide(orientationGuide.html.replace("Choose a modifier. Required Bushcraft defaults to the selected regional or habitat tier, displayed directly in the dropdown (for example, II (Wild Davokar) — Automatic). Automatic uses Bright I, Wild II, Dark III, or Underworld III. Select a GM Override to deliberately set a different requirement; this choice remains in effect until you select Automatic again.","Choose a modifier and required Bushcraft (Automatic uses Bright I, Wild II, Dark III, or Underworld III).")+note,orientationGuide),orientationGuide.html+note);
for(const [id,prior,revised] of [
  ["03","Resolve the flagged events; Encounter and Enemies share a required habitat draw when both are flagged. Special terrain and misfortune may trigger additional explicit follow-ups.","Resolve the flagged events; Encounter and Enemies share a required habitat draw when both are flagged. Each required scene has a Suggested Scenario (1d4) in its chat header, highlighted among the four available scenarios; the GM may choose another. Both dice are attached to the encounter message. Special terrain and misfortune may trigger additional explicit follow-ups."],
  ["04","Check Guarantee an Encounter to exclude the No Encounter interval. Results retain their relative weights.","Draw a guaranteed encounter, excluding the No Encounter interval. Results retain their relative weights. Each actual scene gets an optional Suggested Scenario (1d4) in its chat card; all four scenarios remain available. Roll-twice results suggest a scene on each resulting card."]
]){
  const page=legacyCards["GM User Guide:"+id];
  assert.equal(refreshGuide(page.html.replace(revised,prior).replace(" The End of Travel Day banner lists the generated daily-event categories and their count (even when Encounter and Enemies share one scene). Orientation misfortunes and follow-up cards are not counted again. A skipped ruin is identified separately; no daily events produces a short no-events banner.","")+note,page),page.html+note);
}
const dayGuide=legacyCards["GM User Guide:03"];
assert.equal(refreshGuide(dayGuide.html.replace(" The End of Travel Day banner lists the generated daily-event categories and their count (even when Encounter and Enemies share one scene). Orientation misfortunes and follow-up cards are not counted again. A skipped ruin is identified separately; no daily events produces a short no-events banner.","")+note,dayGuide),dayGuide.html+note);
assert.equal(refreshGuide(dayGuide.html.replace("Run Full Travel Day and Daily Events Only begin with a Start of Travel Day banner showing region, habitat, and applicable guide/Bushcraft or baseline details. It appears before the first roll of that action; recorded Orientation is identified, and Orientation Only and individual actions do not create day banners. Roll the appropriate regional day-event table. Events may include ruins, encounters, enemies, special terrain, or a combination.","Roll the appropriate regional day-event table. Events may include ruins, encounters, enemies, special terrain, or a combination.")+note,dayGuide),dayGuide.html+note);
assert.equal(refreshGuide(dayGuide.html.replace("See page 08 for regional Daily Event probabilities, and pages 09–10 for habitat, hazard, excavation and treasure probabilities.","Open the Daily Event Probabilities section for a compact comparison of the current region’s three event tables. The detailed tables are on pages 08–10.")+note,dayGuide),dayGuide.html+note);
const removedProbabilityPanel="<div style=\"border:1px solid #8b795f;border-radius:3px;margin:4px 0;padding:5px;\"><b>▸ Daily Event Probabilities</b><div style=\"font-size:12px;margin-top:4px;\"></div></div>";
const orientationWithPanel=orientationGuide.html.replace("</div></div><p style=\"margin:7px 0;line-height:1.5;\"><i>Layout schematic", "</div>"+removedProbabilityPanel+"</div><p style=\"margin:7px 0;line-height:1.5;\"><i>Layout schematic");
assert.ok(orientationWithPanel.includes("Daily Event Probabilities"));
assert.equal(refreshGuide(orientationWithPanel+note,orientationGuide),orientationGuide.html+note);
const actionsGuide=legacyCards["GM User Guide:04"];
assert.equal(refreshGuide(actionsGuide.html.replaceAll("Generate Ruin","Discover Ruin").replaceAll("Generate Special Terrain","Special Terrain").replaceAll("Generate Misfortune","Misfortune").replaceAll("Generate Vengeful Terrain","Vengeful Terrain")+note,actionsGuide),actionsGuide.html+note);
for(const priorText of ["Check Guarantee an Encounter to exclude the No Encounter interval. Results retain their relative weights.", "Check Guarantee an Encounter to exclude the No Encounter interval. Results retain their relative weights. Each actual scene gets an optional Suggested Scenario (1d4) in its chat card; all four scenarios remain available. Roll-twice results suggest a scene on each resulting card."]){
  const oldActions=actionsGuide.html.replace("Draw a guaranteed encounter, excluding the No Encounter interval. Results retain their relative weights. Each actual scene gets an optional Suggested Scenario (1d4) in its chat card; all four scenarios remain available. Roll-twice results suggest a scene on each resulting card.",priorText).replace("Check for Encounter &nbsp; | &nbsp; Generate Encounter","☐ Guarantee an Encounter &nbsp; | &nbsp; Check for Encounter");
  assert.equal(refreshGuide(oldActions+note,actionsGuide),actionsGuide.html+note);
}
const oldRuinGuide05=legacyCards["GM User Guide:05"];
assert.equal(refreshGuide(oldRuinGuide05.html.replace("The status turns red with Finds Exhausted when remaining finds reach zero. The ruin stays tracked, allowing the GM to increase Maximum Site Finds and resume searching. Use the trash icon (Clear Ruin) to stop tracking at any time; a compact neutral-gray RUIN CLEARED card identifies the site in chat.","The status turns red with Finds Exhausted when the cap reaches zero. Use the trash icon (Clear Ruin) to stop tracking at any time.")+note,oldRuinGuide05),oldRuinGuide05.html+note);
assert.equal(refreshGuide(oldRuinGuide05.html.replace("a compact neutral-gray RUIN CLEARED card identifies the site in chat.","a compact Ruin Cleared card identifies the site in chat.").replace("In Ruin Details, adjust the maximum when needed; recovered finds are retained and the cap cannot be set below the number recovered. A matching MAXIMUM FINDS UPDATED card shows the maximum, recovered and remaining finds.","In Ruin Details, adjust the maximum when needed; recovered finds are retained and the cap cannot be set below the number recovered.")+note,oldRuinGuide05),oldRuinGuide05.html+note);
const oldRuinGuide07=legacyCards["GM User Guide:07"];
assert.equal(refreshGuide(oldRuinGuide07.html.replace("☐ Automatically Switch to Excavation When a Ruin Is Discovered","☐ Automatically Clear Ruins When Finds Are Exhausted<br/>☐ Automatically Switch to Excavation When a Ruin Is Discovered").replace("Automatically switching to Excavation after discovery is optional and off by default. Exhausted ruins remain tracked so the GM can increase Maximum Site Finds. The trash icon always permits clearing a tracked site subject to the confirmation preferences.","Automatically clearing exhausted ruins and automatically switching to Excavation after discovery are optional and off by default. The trash icon always permits clearing a tracked site subject to these preferences.")+note,oldRuinGuide07),oldRuinGuide07.html+note);
const oldRuinGuide05b=legacyCards["GM User Guide:05b"];
assert.equal(refreshGuide(oldRuinGuide05b.html.replace("The exhausted ruin remains tracked until the GM clears it with the trash icon or discovers a replacement. Increase Maximum Site Finds to resume searching if the GM decides more finds are available.","By default, the exhausted ruin remains tracked until the GM clears it with the trash icon or discovers a replacement. Automatic clearing is an optional preference in GM Tools → Options.")+note,oldRuinGuide05b),oldRuinGuide05b.html+note);
const treasureGuide=legacyCards["GM User Guide:06"];
assert.equal(refreshGuide(treasureGuide.html.replace("Click the Generate button for the selected find type. A muted slate-blue Generating banner appears for two or more finds, showing the resolved quantity and dice formula if used. A quantity of zero shows only a no-results banner; a single find appears without a separate banner. The quantity die is evaluated once and attached to the banner when present, or to the single result otherwise. Result cards keep their 1 of n numbering and collapsible contents.","Click Generate Treasure. The quantity die is evaluated once; results are numbered 1 of n and have collapsible cards.").replace("Quantity or Dice Formula: 1d6<br/>Generate Random Finds","Quantity or Dice Formula: 1d6<br/>Generate Treasure")+note,treasureGuide),treasureGuide.html+note);
assert.equal(refreshGuide(actionsGuide.html.replace("These actions are useful when improvising or resolving only one part of the day. They do not roll a full day of travel. Exact raw and required habitat probabilities are listed on page 09. In generated encounter chat cards, enemy composition names become clickable Actor links when the matching Actor already exists in your world. Click the name to open its sheet, or drag the link to the canvas to place its prototype token. Exact names are preferred; recognized plural variants and separately listed enemies are supported. If there is no unique match, the name stays plain text. Actors added or renamed are recognized in subsequent draws; no Actors are installed by the console.","These actions are useful when improvising or resolving only one part of the day. They do not roll a full day of travel. Exact raw and required habitat probabilities are listed on page 09.")+note,actionsGuide),actionsGuide.html+note);
assert.equal(refreshGuide(dayGuide.html.replace("Both dice are attached to the encounter message. Enemy composition names link to matching world Actors when available; see page 04.","Both dice are attached to the encounter message.")+note,dayGuide),dayGuide.html+note);
assert.equal(refreshGuide(legacyCards["GM User Guide:06"].html.replace("A muted slate-blue Generating banner appears for two or more finds, showing the resolved quantity and dice formula if used. A quantity of zero shows only a no-results banner; a single find appears without a separate banner. The quantity die is evaluated once and attached to the banner when present, or to the single result otherwise. Result cards keep their 1 of n numbering and collapsible contents.","A Generating banner shows the resolved quantity (including its dice formula, if used) before item cards appear. The quantity die is evaluated once and attached to that banner; results are numbered 1 of n and have collapsible cards. A quantity of zero shows only the banner.")+note,legacyCards["GM User Guide:06"]),legacyCards["GM User Guide:06"].html+note);
assert.equal(refreshGuide(legacyCards["GM User Guide:07"].html.replace("Use a quantity or dice formula resolving to 0\u2013100. Draw Selected Table produces independent raw results, with no procedural follow-ups except that the Ruins table initializes the tracked site. A slate-blue Direct Table Draw banner names the selected table and resolved quantity for two or more results, or reports no results for zero. A single result appears without a separate banner. The quantity die is attached once, to the banner when present or the single result otherwise. No closing banner is needed.","Use a quantity or dice formula resolving to 1\u2013100. Draw Selected Table produces independent raw results, with no procedural follow-ups except that the Ruins table initializes the tracked site.")+note,legacyCards["GM User Guide:07"]),legacyCards["GM User Guide:07"].html+note);
assert.equal(refreshGuide(legacyCards["GM User Guide:06a"].html.replace("The quantity die is rolled once, yielding two. A Direct Table Draw banner names Books and displays Quantity: 2 (1d6), with the quantity die attached. Each result card is numbered 1 of 2 or 2 of 2 and identifies the quantity result. Individual table rolls remain attached to their respective messages.","The quantity die is rolled once, yielding two. Each card is numbered 1 of 2 or 2 of 2 and identifies the quantity result. The per-card table rolls are attached to their respective messages.")+note,legacyCards["GM User Guide:06a"]),legacyCards["GM User Guide:06a"].html+note);
const publishedV29=JSON.parse(await fs.readFile(new URL("tools/guide-v29.json",base),"utf8"));
for(const [id,old] of Object.entries(publishedV29)){
  const c=legacyCards[id];
  assert.equal(refreshGuide(old+note,c),c.html+note,id+" upgrade from published v29");
  assert.equal(refreshGuide(refreshGuide(old+note,c),c),c.html+note,id+" idempotent v30 refresh");
}
const publishedV30=JSON.parse(await fs.readFile(new URL("tools/guide-v30.json",base),"utf8"));
for(const [id,old] of Object.entries(publishedV30)){
  const c=legacyCards[id];
  assert.equal(refreshGuide(old+note,c),c.html+note,id+" upgrade from published v30");
  assert.equal(refreshGuide(refreshGuide(old+note,c),c),c.html+note,id+" idempotent v31 refresh");
}
const publishedV32=JSON.parse(await fs.readFile(new URL("tools/guide-v32.json",base),"utf8"));
for(const [id,old] of Object.entries(publishedV32)){const c=legacyCards[id];assert.equal(refreshGuide(old+note,c),c.html+note,id+" upgrade from published v32");}
const publishedV31=JSON.parse(await fs.readFile(new URL("tools/guide-v31.json",base),"utf8"));
for(const [id,old] of Object.entries(publishedV31)){const c=legacyCards[id];assert.equal(refreshGuide(old+note,c),c.html+note,id+" upgrade from published v31");}
const publishedV33=JSON.parse(await fs.readFile(new URL("tools/guide-v33.json",base),"utf8"));
for(const [id,old] of Object.entries(publishedV33)){const c=legacyCards[id];assert.equal(refreshGuide(old+note,c),c.html+note,id+" upgrade from published v33");}
const publishedV34=JSON.parse(await fs.readFile(new URL("tools/guide-v34.json",base),"utf8"));
for(const [id,old] of Object.entries(publishedV34)){const c=legacyCards[id];assert.equal(refreshGuide(old+note,c),c.html+note,id+" upgrade from published v34");}
console.log("PASS: all 13 guides remove reference archives; nested archives, GM notes and unrelated details handled.");
for(const [id,old] of Object.entries(shipped36)){
 const c=data.cards[id];assert.equal(refreshGuide(old+note,c),c.html+note,id+' v36 to v40');assert.equal(refreshGuide(c.html+note,c),c.html+note,id+' idempotent v40');
}
const shipped38=JSON.parse(await fs.readFile(new URL("tools/guide-v38.json",base),"utf8"));
for(const [id,old] of Object.entries(shipped38)){const c=data.cards[id];assert.equal(refreshGuide(old.html+note,c),c.html+note,id+' v38 to v40 retains GM notes');}
const shipped39=JSON.parse(await fs.readFile(new URL("tools/guide-v39.json",base),"utf8"));
for(const [id,old] of Object.entries(shipped39)){const c=data.cards[id];assert.equal(refreshGuide(old.html+note,c),c.html+note,id+" v39 to v40 retains GM notes");}
const shipped40=JSON.parse(await fs.readFile(new URL("tools/guide-v40.json",base),"utf8"));
for(const [id,old] of Object.entries(shipped40)){const c=data.cards[id];assert.equal(refreshGuide(old.html+note,c).replace(/>\s+<p>My GM notes/,'><p>My GM notes'),(c.html+note).replace(/>\s+<p>My GM notes/,'><p>My GM notes'),id+" v40 to v41 retains GM notes");}
let seq=0;
function doc(type,x,parent) {
  const d={...x,id:String(++seq),async update(changes){for(const [k,v] of Object.entries(changes)){if(k.includes(".")){let a=d;const path=k.split(".");const end=path.pop();for(const q of path)a=a[q]??={};if(end.startsWith("-="))delete a[end.slice(2)];else a[end]=structuredClone(v);}else d[k]=structuredClone(v);} },getFlag:(ns,k)=>d.flags?.[ns]?.[k]};
  d.uuid=parent?parent.uuid+"."+type+"."+d.id:type+"."+d.id;
  if(type==="JournalEntry") d.pages=[];
  if(type==="RollTable") d.results=[];
  d.createEmbeddedDocuments=async(t,items)=>{
    const out=items.map(e=>doc(t,e,d));
    const dest=t==="JournalEntryPage"?d.pages:d.results;
    dest.push(...out); return out;
  };
  d.updateEmbeddedDocuments=async(t,items)=>{
    const dest=t==="JournalEntryPage"?d.pages:d.results;
    for(const item of items){
      const target=dest.find(x=>x.id===item._id);
      assert.ok(target,"existing embedded document");
      for(const [key,val] of Object.entries(item)){
        if(key==="_id") continue;
        if(key==="text.content")target.text.content=val;
        else target[key]=val;
      }
    }
  };
  return d;
}
const callbacks={};
globalThis.Hooks={once:(k,fn)=>callbacks[k]=fn,on:(k,fn)=>callbacks[k]=fn};
globalThis.game={user:{isGM:true,id:"GM"},users:Object.assign([{id:"GM",isGM:true,active:true}],{activeGM:{id:"GM"},get(id){return this.find(u=>u.id===id)}}),release:{generation:Number(process.env.FOUNDRY_GENERATION??13)},system:{id:"symbaroum",version:"6.1.6"},items:[],modules:new Map([[ID,{}]]),journal:[],actors:[],tables:[],folders:[],macros:[],settings:{v:"",register(){},get(){return this.v},async set(a,b,v){this.v=v;}}};
globalThis.CONST={TABLE_RESULT_TYPES:{TEXT:"text"},JOURNAL_ENTRY_PAGE_FORMATS:{HTML:1}};
for(const [name,collection] of [["Folder","folders"],["JournalEntry","journal"],["RollTable","tables"],["Macro","macros"]]) globalThis[name]={async create(x){const v=doc(name,x);game[collection].push(v);return v;}};
function applyItemUpdate(it,u){
  for(const [key,v] of Object.entries(u)){
    if(key==="_id")continue;
    const path=key.split(".");
    const leaf=path.pop();
    let parent=it;
    for(const part of path){if(!parent[part])parent[part]={};parent=parent[part];}
    if(leaf.startsWith("-="))delete parent[leaf.slice(2)];else parent[leaf]=structuredClone(v);
  }
}
globalThis.Item={async create(item){return (await this.createDocuments([item]))[0];},async createDocuments(items){const created=items.map(x=>doc("Item",x));game.items.push(...created);return created;},async updateDocuments(items){for(const u of items)applyItemUpdate(game.items.find(i=>i.id===u._id),u);return items;}};
globalThis.ui={notifications:{info:console.log,error:console.error,warn:console.warn}};
globalThis.foundry={applications:{api:{DialogV2:{confirm:async()=>{throw Error("Automatic startup must not require a confirmation dialog");}}}}};
const goodStock=new Set([data.artwork.preferredCorePaths[0]]);
const probes=new Set();
const brokenBundled=new Set([Object.values(data.cards).find(c=>c.img && !c.preferredImage).img]);
globalThis.Image=class {
  set src(path){probes.add(path);queueMicrotask(()=>{
    const good=(path.startsWith("modules/")&&!brokenBundled.has(path)) || goodStock.has(path);
    if(good){this.naturalWidth=249;this.naturalHeight=249;this.onload?.();}
    else this.onerror?.();
  });}
};
let failFirstFetch=true;
globalThis.fetch=async(url)=>{
 if(failFirstFetch && url.endsWith("/catalog.json")){failFirstFetch=false;assert.equal(game.macros.length,2,"recovery launchers created before catalog fetch");return {ok:false,status:503};}
 return {ok:true,json:async()=>structuredClone(url.endsWith("identity-associations.json")?associationData:url.endsWith("hidden-identities.json")?identityData:url.endsWith("item-catalog.json")?itemData:data)};
};
const OLD="symbaroum-travel-console";
const oldJ=await JournalEntry.create({name:"Books",flags:{[OLD]:{kind:"journal",sheet:"Books"},world:{old:true}}});
const oldT=await RollTable.create({name:"Travel Console • Books",flags:{[OLD]:{kind:"table",pool:"Books"}}});
await import(new URL("scripts/setup.mjs",base));
callbacks.init();
game.user.isGM=false;
await callbacks.ready();
assert.equal(game.macros.length,0,"players never install");
game.user.isGM=true;game.users.activeGM={id:"OtherGM"};
await callbacks.ready();
assert.equal(game.macros.length,0,"secondary GMs never race the active GM");
game.users.activeGM={id:"GM"};
await callbacks.ready();
assert.equal(game.settings.v,"1.1.51","first-run retry after catalog interruption completes automatically");
assert.equal(failFirstFetch,false);
console.log("PASS: player and secondary GM skip startup writes; active GM installs without dialog, retries HTTP failure, and tolerates a missing image.");
const api=game.modules.get(ID).api;
const {patchFindItemLink}=await import(new URL("scripts/item-links.mjs",base));
assert.equal(game.journal.filter(j=>!j.getFlag(ID,"identityTemplate")).length,35);assert.equal(game.journal.filter(j=>j.getFlag(ID,"identityTemplate")).length,31); assert.equal(game.tables.length,45);
assert.equal(game.macros.length,3); assert.equal(game.folders.length,20);assert.equal(game.folders.filter(f=>f.type==="JournalEntry"&&f.name==="Symbaroum Adventure Console"&&!f.folder).length,1);assert.ok(game.folders.some(f=>f.type==="Macro"&&f.name==="Symbaroum Adventure Console"));assert.ok(game.folders.some(f=>f.type==="JournalEntry"&&f.name==="Hidden-Identity Curiosities"));
const conditionTemplates=game.items.filter(i=>i.getFlag(ID,"conditionTemplate"));assert.equal(conditionTemplates.length,7);assert.ok(conditionTemplates.every(i=>i.name.startsWith("Condition: ")&&i.ownership.default===0),"condition references are private and distinctly named");
assert.equal(game.journal.slice(1).filter(j=>!j.getFlag(ID,"identityTemplate")).flatMap(j=>j.pages).length,1943+data.sheets["Symbaroum — Adventure Console: GM User Guide"].length-13);
assert.equal(game.tables.slice(1).flatMap(t=>t.results).length,2220);
assert.equal(oldJ.pages.length,0); assert.equal(oldT.results.length,0);
const guide=game.journal.find(j=>j.name==="Symbaroum — Adventure Console: GM User Guide");
assert.ok(guide);assert.equal(guide.pages.length,data.sheets["Symbaroum — Adventure Console: GM User Guide"].length);assert.deepEqual(guide.pages.map(p=>p.sort),data.sheets[guide.getFlag(ID,"sheet")].map(id=>data.cards[id].guidePage*100000));
assert.equal(guide.ownership.default,0);
const guideImgs=guide.pages.flatMap(p=>Array.from(p.text.content.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g),m=>m[1]));
assert.ok(guideImgs.length>=20);for(const img of guideImgs)assert.ok(probes.has(img));
console.log("PASS: 13 ordered GM-only guide pages, all current local guide captures probed.");

for(const [key,rows] of Object.entries(data.pools)){
  const t=await api.tableFor(key);
  assert.equal(t.results.length,rows.length,key);
  for(let i=0;i<rows.length;i++){
    const r=rows[i], v=t.results[i], p=await api.pageFor(r.cardId);
    assert.equal(v.type,"text");
    assert.equal(v.name,r.n);
    assert.deepEqual(v.range,[r.l,r.u]);
    assert.ok(v.description.includes("@UUID["+p.uuid+"]{"),key);
    const c=data.cards[r.cardId];
    const chosen=c.preferredImage&&goodStock.has(c.preferredImage)?c.preferredImage:c.img;
    assert.equal(v.img,chosen);
    if(c.img){assert.ok(v.description.includes(chosen));assert.ok(p.text.content.includes(chosen));}
  }
}
assert.equal(game.items.filter(i=>i.getFlag(ID,"kind")==="findItem").length,608);assert.equal(game.items.filter(i=>i.getFlag(ID,"identityTemplate")).length,associationData.entries.length*3+1);assert.equal(game.items.filter(i=>i.getFlag(ID,"stigmaTemplate")).length,data.corruption.filter(e=>e.kind==="stigma").length);
let linkedPages=0,linkedResults=0;
for(const j of game.journal.filter(j=>!j.getFlag(ID,"identityTemplate")))for(const p of j.pages){
 const cid=p.getFlag(ID,"cardId"),item=game.items.find(x=>x.getFlag(ID,"cardId")===cid);
 const link=api.getItemLinkForCard(cid);
 if(item){assert.ok(link.includes("@UUID["+item.uuid+"]"));assert.ok(p.text.content.includes(link));assert.equal(p.text.content.split(link).length,2);linkedPages++;}
 else assert.ok(!link);
}
for(const table of game.tables)for(const result of table.results){
 const cid=result.getFlag(ID,"cardId"),link=api.getItemLinkForCard(cid);
 if(link){assert.ok(result.description.includes(link));linkedResults++;}
 else assert.ok(!result.description.includes("Drag Item to Character Sheet"));
}
assert.equal(linkedPages,608);
console.log("PASS: "+linkedPages+" unique native Item links on journal pages, "+linkedResults+" linked roll results; no links on non-item cards.");
const typeCounts={};
for(const item of game.items.filter(i=>i.getFlag(ID,"kind")==="findItem")){
 const cid=item.getFlag(ID,"cardId"), spec=itemData.items[cid], page=await api.pageFor(cid);
 assert.ok(spec,cid);assert.equal(item.type,spec.type);
 assert.equal(item.system.isArtifact,Object.keys(spec.system.power).length>0);
 assert.deepEqual(item.system.power,spec.system.power);
 assert.ok(item.system.description.startsWith("<p><strong>Appearance:</strong> "));
 assert.ok(!/Source journal card|<strong>Source:|@UUID\[JournalEntry/i.test(item.system.description),cid);
 assert.equal(item.img,page.text.content.match(/<img\b[^>]*?\s+src="([^"]+)"/)[1]);
 assert.ok(item.system.description.length>100);
 assert.ok(!/<strong>(?:Read aloud|GM rules review|GM guidance)/i.test(item.system.description),cid);
 if(item.system.isArtifact){assert.ok(Object.keys(item.system.power).length>0);}
 typeCounts[item.type]=(typeCounts[item.type]??0)+1;
}
assert.deepEqual(typeCounts,{equipment:568,weapon:33,armor:7});
const ashiki=game.items.find(i=>i.name==="Ashiki's Twin Blades");
assert.equal(ashiki.system.power["0"].name,"Backstab");
assert.equal(ashiki.system.power["1"].name,"Twin Attack");
assert.equal(ashiki.system.power["1"].corruption,"1d4");
ashiki.system.description+="<p>GM-edited Item note</p>";
const another=game.items.find(i=>i.name==="Iloona's Mirror Shield");
another.img="worlds/campaign/handpicked-shield.webp";
const origAshikiId=ashiki.id;
const consoleData=await api.getPoolsForConsole();
assert.equal(consoleData.Books.length,100);
assert.equal(consoleData.Ruins.length,100);
assert.ok(!("Forgotten Thaler" in consoleData));
assert.equal((await api.pageFor("Curiosities:forgotten-thaler")).name,"Forgotten Thaler");
assert.equal(Object.keys(consoleData).length,44);
assert.ok(!("Debris" in consoleData));
const debris=await api.getCardForConsole("Debris:salvage");
assert.equal(debris.n,"Debris");
assert.ok(debris.html.includes("[[/roll 1d10]]"));
assert.ok(debris.html.includes("debris.png"));
assert.equal((await api.pageFor(debris.cardId)).name,"Debris");

// Exercise the actual automatic upgrade in a fully installed mock world.
const archivePage=guide.pages.find(p=>p.getFlag(ID,"cardId")==="GM User Guide:05a");
assert.ok(archivePage);
archivePage.text.content=priorGuide+archive(muchOlder)+note+unrelated;
const olderPage=guide.pages.find(p=>p.getFlag(ID,"cardId")==="GM User Guide:02");
assert.ok(olderPage);
olderPage.text.content=priorStacking+note;
const currentPage=guide.pages.find(p=>p.getFlag(ID,"cardId")==="GM User Guide:05b");
assert.ok(currentPage);
currentPage.text.content+=archive(muchOlder);
const renamedActions=guide.pages.find(p=>p.getFlag(ID,"cardId")==="GM User Guide:04");
renamedActions.name="04 — Individual Travel Actions";
renamedActions.text.content=publishedV30["GM User Guide:04"]+note;
game.settings.v="1.1.7";
await import(new URL("scripts/setup.mjs?guideUpgradeRegression",base));
await callbacks.ready();
assert.equal(archivePage.text.content,data.cards["GM User Guide:05a"].html+note+unrelated);
assert.equal(renamedActions.name,data.cards["GM User Guide:04"].title);assert.equal(renamedActions.text.content,data.cards["GM User Guide:04"].html+note);
assert.equal(olderPage.text.content,data.cards["GM User Guide:02"].html+note);
assert.equal(currentPage.text.content,data.cards["GM User Guide:05b"].html);
assert.equal(game.settings.v,"1.1.51");
assert.equal(guide.pages.length,data.sheets["Symbaroum — Adventure Console: GM User Guide"].length);
console.log("PASS: automatic v1.1.7→v1.1.31 startup removes previously archived guide pages without removing GM notes or adding documents.");

// Rerun the new installer with legacy tagged and untagged world content.
const oldItem=(await Item.createDocuments([{name:"Old book",type:"equipment",img:"modules/"+OLD+"/assets/test.webp",system:{description:"Old untouched"},flags:{[OLD]:{kind:"findItem",cardId:data.pools.Books[0].cardId}}}]))[0];
const oldMacro=await Macro.create({name:"Old Travel Console",command:"old",flags:{[OLD]:{kind:"consoleMacro"}}});
const oldFolder=await Folder.create({name:"Old Travel Console",type:"JournalEntry",flags:{[OLD]:{kind:"folder"}}});
const snapshot=()=>JSON.stringify([oldJ,oldT,oldItem,oldMacro,oldFolder]);
const legacyLauncher=game.macros.find(m=>m.getFlag(ID,"kind")==="consoleMacro"); legacyLauncher.name="Symbaroum "+String.fromCharCode(8212)+" Adventure Console"; const prior=snapshot(), newIDs=[...game.journal,...game.tables,...game.items,...game.macros,...game.folders].filter(d=>d.getFlag(ID,"kind")).map(d=>d.id).sort();
await api.install({confirmed:true});
assert.equal(snapshot(),prior);
assert.deepEqual([...game.journal,...game.tables,...game.items,...game.macros,...game.folders].filter(d=>d.getFlag(ID,"kind")).map(d=>d.id).sort(),newIDs);
assert.equal(game.settings.v,"1.1.51");
assert.equal(game.items.filter(i=>i.getFlag(ID,"kind")==="findItem").length,608);
assert.equal(game.tables.filter(t=>t.getFlag(ID,"kind")==="table").length,44);
assert.equal(game.journal.filter(j=>j.getFlag(ID,"kind")==="journal").length,34);
assert.equal(legacyLauncher.name,"Symbaroum Adventure Console");
assert.equal(game.macros.filter(m=>m.getFlag(ID,"kind")==="consoleMacro")[0].command,`await game.modules.get("${ID}").api.launch();`);
assert.ok(game.tables.filter(t=>t.getFlag(ID,"kind")==="table").every(t=>t.name.startsWith("Symbaroum Adventure • ")));
assert.equal((await api.tableFor("Bright forest")).name,"Symbaroum Adventure • Bright Forest");
assert.equal((await api.tableFor("Artifacts expanded")).name,"Symbaroum Adventure • Artifacts Expanded");
assert.ok(Array.from(probes).every(p=>!p.includes(OLD)));
console.log("PASS: separate new namespace, legacy documents untouched, 608 Items / 44 tables / 34 journals, idempotent reinstall and no old artwork paths.");
// Simulate next GM load with a partial world despite a current version marker.
// Preserve a custom table formula and existing document IDs while repairing it.
const managed=game.tables.find(t=>t.getFlag(ID,"kind")==="table");
const previousFormula=managed.formula;managed.formula="1d100000";
const removedResult=managed.results.pop();
const removedItem=game.items.find(i=>i.getFlag(ID,"kind")==="findItem"&&i!==ashiki&&i!==another);
game.items.splice(game.items.indexOf(removedItem),1);
const removedMacro=game.macros.find(i=>i.getFlag(ID,"kind")==="consoleMacro");
game.macros.splice(game.macros.indexOf(removedMacro),1);
await callbacks.ready();
assert.ok(managed.results.some(r=>r.getFlag(ID,"row")===removedResult.getFlag(ID,"row")));
assert.equal(managed.formula,"1d100000","automatic repair preserves custom table mechanics");
assert.equal(game.items.filter(i=>i.getFlag(ID,"kind")==="findItem").length,608);
assert.equal(game.macros.filter(i=>i.getFlag(ID,"kind")==="consoleMacro").length,1);
assert.equal(ashiki.id,origAshikiId);
const count=seq; probes.clear(); await import(new URL("scripts/setup.mjs?currentVersionFastPath",base)); await callbacks.ready(); assert.equal(probes.size,0,"current complete startup does not probe artwork"); assert.equal(seq,count,"complete world reload creates no duplicates");
managed.formula=previousFormula;
console.log("PASS: automatic recovery restores missing result, Item and launcher; preserves table formula, existing IDs and avoids duplicate documents.");
const liveAPI=game.modules.get(ID).api;
game.world={id:"mock-world"}; game.user.getFlag=()=>undefined; game.user.setFlag=async()=>{}; game.actors=[];
globalThis.canvas={tokens:{controlled:[]}};
globalThis.localStorage={getItem:()=>null,setItem:()=>{}};
let dialogRendered=false,dialogOpenCount=0,dialogCloseCount=0,lastConsoleDialog=null,holdClose=null;
globalThis.Dialog=class {constructor(data){this.data=data;lastConsoleDialog=this;assert.ok(!data.content.includes("Forgotten Thaler"));assert.ok(data.content.includes("Orientation"));assert.ok(data.content.includes("Direct Tables"));assert.equal(data.title,"Symbaroum Adventure Console");const rawOptions=data.content.match(/<select id="pool">([\s\S]*?)<\/select>/)[1];const labels=Array.from(rawOptions.matchAll(/<option value="([^"]+)"[^>]*>([^<]+)<\/option>/g),m=>[m[1],m[2]]);assert.equal(labels.length,44);assert.deepEqual(labels.find(([key])=>key==="Bright forest"),["Bright forest","Bright Forest"]);assert.deepEqual(labels.find(([key])=>key==="Curiosities knick-knacks"),["Curiosities knick-knacks","Curiosities Knick-Knacks"]);assert.ok(labels.some(([key,label])=>key==="Corrupted Nature dangers"&&label==="Corrupted Nature Dangers"));console.log("PASS: all 44 direct table options; immutable keys, correctly capitalized labels.");} render(){dialogRendered=true;dialogOpenCount++;return this;} async close(){dialogCloseCount++;if(holdClose)await holdClose;await this.data.close?.(null);dialogRendered=false;return this;}};
await liveAPI.launch();
assert.equal(dialogRendered,true,"console startup");
console.log("PASS: console startup reaches Dialog.render with the new catalog.");
const originalConsole=lastConsoleDialog;
let journalAuditIterations=0;const journalIterator=game.journal[Symbol.iterator];
game.journal[Symbol.iterator]=function(){journalAuditIterations++;return journalIterator.call(this);};
await liveAPI.launch();assert.equal(dialogRendered,false);assert.equal(dialogCloseCount,1);assert.equal(dialogOpenCount,1);
await liveAPI.launch();assert.equal(dialogRendered,true);assert.equal(dialogOpenCount,2);assert.notEqual(lastConsoleDialog,originalConsole);
let finishClose;holdClose=new Promise(resolve=>{finishClose=resolve;});
const slowClose=liveAPI.launch();await new Promise(resolve=>setTimeout(resolve,0));
await liveAPI.launch();assert.equal(dialogOpenCount,2);assert.equal(dialogCloseCount,2);
finishClose();await slowClose;holdClose=null;
assert.equal(dialogRendered,false);
await liveAPI.launch();assert.equal(dialogOpenCount,3);assert.equal(dialogRendered,true);
// Window X/Close uses the same callback, and a later click opens a new window.
await lastConsoleDialog.close();assert.equal(dialogRendered,false);
await liveAPI.launch();assert.equal(dialogOpenCount,4);assert.equal(dialogRendered,true);
await liveAPI.launch();assert.equal(dialogRendered,false);
assert.equal(journalAuditIterations,0,"ordinary hotbar reopen must not rescan world journals");
const deleted=game.items.find(i=>i.getFlag(ID,"kind")==="findItem");
game.items.splice(game.items.indexOf(deleted),1);callbacks.deleteItem(deleted);
await liveAPI.launch();assert.equal(game.items.filter(i=>i.getFlag(ID,"kind")==="findItem").length,608);
assert.ok(journalAuditIterations>0,"managed content deletion must invalidate audit");
await liveAPI.launch();delete game.journal[Symbol.iterator];
console.log("PASS: existing hotbar macro alternates open/close, avoids repeated world audits, and repairs actually deleted managed content.");


