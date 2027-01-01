import {supportsCore} from "./foundry-compat.mjs";
import {registerArtworkSharing} from "./artwork-share.mjs";
import {expeditionTimeStatus,advanceIntegratedDay} from "./console.mjs";
import {registerAdventurePending} from "./adventure-pending.mjs";
import {registerPendingSource} from "./pending-actions.mjs";
import {automaticActors,worldActors} from "./roster.mjs";
import {contentField,reviewContentFields,recordCurrentFields} from "./content-updates.mjs";
import {registerDeathCards} from "./death-cards.mjs";
import {ensureConsoleFolder,ensureLauncher,organizeJournals} from "./console-organization.mjs";
import {registerValuation,variableTemplate} from "./value-rolls.mjs";
import {migrateItemHierarchy} from "./item-hierarchy.mjs";
import {initializeCurrency} from "./currency.mjs";
import {migratePrivateRecords} from "./private-records.mjs";
import {registerNativeDeathSync} from "./death-sync.mjs";
import {installStigmaItems,registerStigmaItems} from "./stigma-items.mjs";
import {registerIdentityContent,installIdentityContent} from "./identity-content.mjs";
import {registerCards} from "./cards.mjs";
import {registerRecovery,recovery} from "./recovery.mjs";
import {openActorAudit,actorAuditStatus} from "./actor-audit.mjs";
import {decorateEncounterScaling,scalingConfig,activateScaledQuantityRolls} from "./encounter-scaling.mjs";
import {linkEncounterActors, countEncounterActorMatches, activateChatActorDrag, invalidateEncounterActors, getEncounterActorRevision} from "./actor-links.mjs";
import {patchFindAppearance} from "./find-appearance.mjs";
import {sanitizeExistingFindItems,loadFindItemCatalog,sanitizeFindDescription} from "./player-item-text.mjs";
import {itemIndex, itemLinkMarkup, placeItemLinkInHeader, syncFindItemLinks, patchFindItemLink, activateChatItemDrag} from "./item-links.mjs";
import {installFindItems, syncFindItemImages} from "./items.mjs";
const ID = "symbaroum-adventure-console";
registerArtworkSharing(ID);
const LABEL = "Symbaroum Adventure Console";
const tableLabel = s => s.split(/(\s+|\/|&)/).map((w,i,a)=>/^\s+$|^[\/&]$/.test(w)?w:((i>0&&i<a.length-1&&/^(a|an|and|as|at|by|for|in|of|on|or|the|to|with)$/i.test(w))?w.toLowerCase():w.replace(/(^|[-–—])([a-z])/g,(_,p,c)=>p+c.toUpperCase()))).join("");
const PREFIX = "Symbaroum Adventure • ";
const VERSION = globalThis.game?.modules?.get(ID)?.version || "1.1.51";
let catalogPromise, artworkCatalogPromise, consolePoolCatalog, consolePools, installing, importingItems, pages, tables, artworkAudit, automaticPromise, artworkSynced=false,sessionReady=false,findIndex;

function flags(values) { return {[ID]: values}; }
function flag(doc, key) { return doc.getFlag(ID, key); }
function notify(text) { ui.notifications.info(text); }
function fail(error) { console.error(LABEL, error); ui.notifications.error(`${LABEL}: ${error.message ?? error}`); }
function gmOnly() {
  if (!game.user.isGM) throw new Error("This tool is GM-only.");
  if (!supportsCore()) throw new Error("This package supports Foundry VTT versions 13 and 14.");
}
// Test actual image decoding in the running Foundry client. A server response
// alone is not enough: a missing asset can return an HTML login/error page.
function probeImage(path, timeout) {
  return new Promise(resolve=>{
    let img, timer, done=false;
    const finish=ok=>{if(done)return;done=true;clearTimeout(timer);if(img)img.onload=img.onerror=null;resolve(ok);};
    try {
      img=new Image();
      timer=setTimeout(()=>finish(false),timeout);
      img.onload=()=>finish(img.naturalWidth>0 && img.naturalHeight>0);
      img.onerror=()=>finish(false);
      img.src=path;
    } catch { finish(false); }
  });
}
// Bundled artwork was validated at build time. Prefer stock art when it decodes
// successfully in this world, but never gate document installation on image I/O.
async function resolveArtwork(d) {
  const illustrated=Object.values(d.cards).filter(c=>c.img);
  const guidePaths=(d.artwork?.guideFiles??[]).map(path=>`modules/${ID}/${path}`);
  const paths=[...new Set([...illustrated.map(c=>c.img),...guidePaths,...illustrated.map(c=>c.preferredImage).filter(Boolean)])];
  const available=new Map();
  let next=0;
  const deadline=Date.now()+8000;
  const worker=async()=>{
    while(next<paths.length && Date.now()<deadline){
      const path=paths[next++];
      available.set(path,await probeImage(path,Math.min(1500,Math.max(1,deadline-Date.now()))));
    }
  };
  await Promise.all(Array.from({length:Math.min(40,paths.length)},worker));
  for(const c of illustrated) {
    if(c.preferredImage && available.get(c.preferredImage)){
      const local=c.img;
      c.img=c.preferredImage;
      c.html=c.html.replaceAll(local,c.img);
    }
  }
  const unavailable=[...new Set([...illustrated.map(c=>c.img),...guidePaths])].filter(path=>available.get(path)===false);
  if(unavailable.length) {
    console.warn(LABEL,"Artwork could not be verified; retained bundled paths:",unavailable);
    ui.notifications.warn(`${LABEL}: ${unavailable.length} artwork file(s) could not be verified. Installation will continue with bundled paths.`);
  }
  return d;
}
async function catalog() {
  if (!catalogPromise) {
    catalogPromise = fetch(new URL("../data/catalog.json",import.meta.url).href, {cache:"no-cache"}).then(async r => {
      if(!r.ok) throw new Error(`Catalog could not be loaded (HTTP ${r.status}). Check the module folder.`);
      const d=await r.json();
      if(d.version!==1 || !d.cards || !d.sheets || !d.pools) throw new Error("Invalid travel catalog.");
      return d;
    }).catch(e => {catalogPromise=undefined; throw e;});
  }
  return catalogPromise;
}
// Normal sessions use packaged, build-validated artwork without probing hundreds
// of files. A full install, upgrade or explicitly requested repair still
// verifies artwork and refreshes managed documents.
async function catalogWithArtwork(){
  const d=await catalog();
  if(!artworkCatalogPromise)artworkCatalogPromise=resolveArtwork(d).then(result=>{consolePoolCatalog=undefined;return result;}).catch(error=>{artworkCatalogPromise=undefined;throw error;});
  return artworkCatalogPromise;
}
function indexDocuments() {
  pages = new Map();
  tables = new Map();
  for (const entry of game.journal) {
    if (flag(entry,"kind") !== "journal") continue;
    for (const page of entry.pages) {
      const id=flag(page,"cardId");
      if(id) pages.set(id,page);
    }
  }
  for (const table of game.tables) {
    const key=flag(table,"pool");
    if(flag(table,"kind")==="table" && key) tables.set(key,table);
  }
}
async function pageFor(id) {
  if(!pages?.has(id)) indexDocuments();
  const doc=pages.get(id);
  if(!doc) throw new Error(`Missing installed journal page: ${id}. Run the installer again.`);
  return doc;
}
async function tableFor(k) {
  if(!tables?.has(k)) indexDocuments();
  const doc=tables.get(k);
  if(!doc) throw new Error(`Missing installed table: ${k}. Run the installer again.`);
  return doc;
}
function getItemLinkForCard(cardId) {
  if(!/^(Curiosities|Mystical Treasures|Artifacts|Books|Debris|Monster Trophies):/.test(cardId))return "";
  findIndex??=itemIndex(ID);
  return itemLinkMarkup(findIndex.get(cardId));
}
async function getPoolsForConsole() {
  const d=await catalog();
  if(consolePoolCatalog!==d){consolePools=Object.fromEntries(Object.entries(d.pools).map(([key,rows])=>[key,rows.map(row=>({...row,html:d.cards[row.cardId].html,img:d.cards[row.cardId].img}))]));consolePoolCatalog=d;}
  return consolePools;
}
async function getCorruptionCatalog(){const d=await catalog();return d.corruption??[];}
async function getCardForConsole(id) {
  const d=await catalog(), card=d.cards[id];
  if(!card) throw new Error(`Unknown reference card: ${id}`);
  return {cardId:id,n:card.title,html:card.html,img:card.img};
}
async function folder(type) {
  return ensureConsoleFolder(ID,type);
}
function formula(rows) {
  const lo=rows[0].l, hi=rows.at(-1).u;
  return hi===lo ? String(lo) : `1d${hi-lo+1}${lo!==1?(lo>1?"+":"-")+Math.abs(lo-1):""}`;
}
function escape(s) { return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
// Title is the native Foundry UUID text link inside the card's colored/neutral header.
// Keep content as a text result so the entire card is rendered directly in ordinary chat.
function linkedCard(card, rowName, page) {
  const title=escape(String(rowName).replace(/[{}]/g,""));
  const link=`@UUID[${page.uuid}]{${title}}`;
  const headerTitle=/(<div\b[^>]*>\s*<div\b[^>]*>\s*<div\b[^>]*>[\s\S]*?<\/div>\s*<div\b[^>]*>)[\s\S]*?(<\/div>)/i;
  if(!headerTitle.test(card.html)) return `<div><p><b>${link}</b></p>${card.html}</div>`;
  return card.html.replace(headerTitle,(_,head,tail)=>head+link+tail);
}
async function contentPlan(){
 const d=await catalogWithArtwork(),fields=[],missing=[];indexDocuments();
 const baseline=game.settings.get(ID,"contentBaseline")??{};
 const add=(doc,category,name,values)=>{if(!doc){missing.push(name);return;}for(const [path,next] of Object.entries(values))fields.push(contentField(doc,path,next,category,name,baseline));};
 const items=itemIndex(ID);
 for(const [id,c] of Object.entries(d.cards)){
  const page=pages.get(id);
  if(c.guidePage)continue; // managed manual has its own update mechanism
  const html=patchFindItemLink(patchFindAppearance(c.html,c),items.get(id));
  add(page,"Journals",c.title,{name:c.title,"text.content":html});
 }
 for(const [key,rows] of Object.entries(d.pools)){
  const table=tables.get(key);add(table,"Roll Tables",key,{formula:formula(rows),replacement:true});if(!table)continue;
  for(const row of rows){const page=pages.get(row.cardId),result=Array.from(table.results).find(r=>flag(r,"row")===String(row.l)&&flag(r,"cardId")===row.cardId);if(!page||!result){missing.push(key+" · "+row.n);continue;}
   const c=d.cards[row.cardId],description=patchFindItemLink(patchFindAppearance(linkedCard(c,row.n,page),c),items.get(row.cardId));add(result,"Roll Tables",key+" · "+row.n,{name:row.n,range:[row.l,row.u],weight:row.u-row.l+1,description});
  }
 }
 if(game.system?.id==="symbaroum"){
  const catalogItems=(await loadFindItemCatalog(ID)).items;
  for(const [id,spec] of Object.entries(catalogItems)){
   const item=items.get(id);if(!item||item.type!==spec.type){missing.push(spec.name??id);continue;}
   const sys=variableTemplate(structuredClone(spec.system));sys.description=sanitizeFindDescription(sys.description,id);
   const values={name:spec.name??d.cards[id].title};for(const [k,v] of Object.entries(sys))if(!["number","state"].includes(k))values["system."+k]=v;
   add(item,"Items & Powers",item.name,values);
  }
  for(const e of d.corruption??[]){if(e.kind!=="stigma")continue;const item=Array.from(game.items).find(i=>flag(i,"stigmaTemplate")===e.id);add(item,"Stigmas & Conditions",e.title,{name:"Stigma: "+e.title,"system.description":e.description});}
 }
 return {fields,missing};
}
async function reviewContent(validateOnly=false){gmOnly();const p=await contentPlan();return reviewContentFields(p.fields,{validateOnly,missing:p.missing});}
async function createBatches(parent, type, values) {
  // Limit individual writes to avoid large websocket messages.
  for(let i=0;i<values.length;i+=30) await parent.createEmbeddedDocuments(type,values.slice(i,i+30));
}
async function updateBatches(parent, type, values) {
  for(let i=0;i<values.length;i+=30) await parent.updateEmbeddedDocuments(type,values.slice(i,i+30));
}
// Update only recognized module-owned image paths, not custom GM artwork.
function managedImagePaths(card) {
  return [...new Set([card.img,card.preferredImage,card.bundledImage,card.legacyBookImage].filter(Boolean))];
}
function matchesManagedImage(value,card) {
  if(typeof value!=="string") return false;
  return managedImagePaths(card).some(path=>value===path||value.endsWith("/"+path));
}
function patchManagedImage(content,card) {
  if(typeof content!=="string" || !content.trim()) return content;
  let updated=content.replace(/(<img\b[^>]*?\s+src\s*=\s*)(["'])([^"']+)\2/gi,(match,head,quote,src)=>
    matchesManagedImage(src,card)?head+quote+card.img+quote:match);
  if(!/<img\b/i.test(updated)) {
    const fragment=card.html.match(/<div\b[^>]*>\s*<img\b[^>]*>\s*<\/div>/i)?.[0];
    if(fragment) {
      const afterHeader=updated.indexOf("</div></div>");
      if(afterHeader>=0) {
        const at=afterHeader+"</div></div>".length;
        updated=updated.slice(0,at)+fragment+updated.slice(at);
      } else updated=fragment+updated;
    }
  }
  return updated;
}
// Locate the end of a balanced HTML element, including any nested elements
// with the same tag. This keeps separate GM notes and collapsible sections intact.
function matchedElementEnd(html,tag,afterOpening) {
  const tokens=new RegExp("<\\/?"+tag+"\\b[^>]*>","gi");
  tokens.lastIndex=afterOpening;
  let depth=1;
  for(let m;(m=tokens.exec(html));){
    if(m[0].startsWith("</")){if(--depth===0)return tokens.lastIndex;}
    else if(!m[0].endsWith("/>"))depth++;
  }
  return -1;
}
function stripGuideArchives(html) {
  const starts=/<details\b[^>]*>\s*<summary\b[^>]*>([\s\S]*?)<\/summary\s*>/gi;
  for(let m;(m=starts.exec(html));){
    const label=m[1].replace(/<[^>]*>/g,"").replace(/\s+/g," ").trim();
    if(label!=="Previous Guide Page (Preserved for GM Reference)")continue;
    const end=matchedElementEnd(html,"details",starts.lastIndex);
    if(end<0)continue;
    html=html.slice(0,m.index)+html.slice(end);
    starts.lastIndex=m.index;
  }
  return html;
}
function refreshGuideHTML(before,c) {
  if(typeof before!=="string")return before;
  let clean=stripGuideArchives(before);
  // v37 reorganizes the managed guide blocks by tab. Preserve sibling GM notes.
  if(/v1\.1\.(?:2[0-9]|[3-9][0-9]) (?:\/ PACKAGE v\d+|· GM USER GUIDE)/.test(c.html)){
    if(clean.startsWith(c.html))return clean;
    const first=/^\s*<div\b[^>]*>/i.exec(clean);
    if(first && /v1\.1\.\d+ (?:\/ PACKAGE v\d+|· GM USER GUIDE)/.test(clean)){
      const end=matchedElementEnd(clean,"div",first[0].length);
      if(end>=0){let suffix=clean.slice(end);if(c.html.endsWith("\n")&&suffix.startsWith("\n"))suffix=suffix.slice(1);return c.html+suffix;}
    }
    return c.html+clean;
  }
  if(c.html.includes("v1.1.19 / PACKAGE v36")&&clean.includes("v1.1.18 / PACKAGE v35")){
    if([1,7].includes(c.guidePage)){
      const first=/^\s*<div\b[^>]*>/i.exec(clean),end=first?matchedElementEnd(clean,"div",first[0].length):-1;
      if(end>=0)return c.html+clean.slice(end);
    }
    return clean.replace("v1.1.18 / PACKAGE v35","v1.1.19 / PACKAGE v36").replaceAll("v1.1.18 expedition","v1.1.19 expedition");
  }
  // Replace the managed shipped guide block on a version upgrade; preserve
  // sibling GM notes and never archive a previous managed page.
  if([1,2,3,5,7].includes(c.guidePage)&&c.html.includes("v1.1.19 / PACKAGE v36") && /v1\.1\.(?:[7-9]|1[0-7]) \/ PACKAGE v\d+/.test(clean)){
    const first=/^\s*<div\b[^>]*>/i.exec(clean),end=first?matchedElementEnd(clean,"div",first[0].length):-1;
    if(end>=0)return c.html+clean.slice(end);
  }
  if(c.guidePage===2)clean=clean.replace("Choose a modifier and required Bushcraft (Automatic uses Bright I, Wild II, Dark III, or Underworld III).","Choose a modifier. Required Bushcraft defaults to the selected regional or habitat tier, displayed directly in the dropdown (for example, II (Wild Davokar) — Automatic). Automatic uses Bright I, Wild II, Dark III, or Underworld III. Select a GM Override to deliberately set a different requirement; this choice remains in effect until you select Automatic again.");
  // Keep the GM's other edits and notes. Refresh only this known shipped text.
  if(c.guidePage===3)clean=clean.replace("Resolve the flagged events; Encounter and Enemies share a required habitat draw when both are flagged. Special terrain and misfortune may trigger additional explicit follow-ups.","Resolve the flagged events; Encounter and Enemies share a required habitat draw when both are flagged. Each required scene has a Suggested Scenario (1d4) in its chat header, highlighted among the four available scenarios; the GM may choose another. Both dice are attached to the encounter message. Special terrain and misfortune may trigger additional explicit follow-ups.");
  if(c.guidePage===3&&!clean.includes("The End of Travel Day banner lists"))clean=clean.replace("Special terrain and misfortune may trigger additional explicit follow-ups.","Special terrain and misfortune may trigger additional explicit follow-ups. The End of Travel Day banner lists the generated daily-event categories and their count (even when Encounter and Enemies share one scene). Orientation misfortunes and follow-up cards are not counted again. A skipped ruin is identified separately; no daily events produces a short no-events banner.");
  if(c.guidePage===3&&!clean.includes("begin with a Start of Travel Day banner"))clean=clean.replace("Roll the appropriate regional day-event table. Events may include ruins, encounters, enemies, special terrain, or a combination.","Run Full Travel Day and Daily Events Only begin with a Start of Travel Day banner showing region, habitat, and applicable guide/Bushcraft or baseline details. It appears before the first roll of that action; recorded Orientation is identified, and Orientation Only and individual actions do not create day banners. Roll the appropriate regional day-event table. Events may include ruins, encounters, enemies, special terrain, or a combination.");
  if(c.guidePage===2)clean=clean.replace("<div style=\"border:1px solid #8b795f;border-radius:3px;margin:4px 0;padding:5px;\"><b>▸ Daily Event Probabilities</b><div style=\"font-size:12px;margin-top:4px;\"></div></div>","");
  if(c.guidePage===3)clean=clean.replace("Open the Daily Event Probabilities section for a compact comparison of the current region’s three event tables. The detailed tables are on pages 08–10.","See page 08 for regional Daily Event probabilities, and pages 09–10 for habitat, hazard, excavation and treasure probabilities.");
  if(c.guidePage===4){
    clean=clean.replace("Discover Ruin &nbsp; | &nbsp; Special Terrain","Generate Ruin &nbsp; | &nbsp; Special Terrain").replace(">Discover Ruin</td>",">Generate Ruin</td>");
    clean=clean.replace("Generate Ruin &nbsp; | &nbsp; Special Terrain<br/>Misfortune &nbsp; | &nbsp; Vengeful Terrain","Generate Ruin &nbsp; | &nbsp; Generate Special Terrain<br/>Generate Misfortune &nbsp; | &nbsp; Generate Vengeful Terrain").replace(">Special Terrain</td>",">Generate Special Terrain</td>").replace(">Misfortune</td>",">Generate Misfortune</td>").replace(">Vengeful Terrain</td>",">Generate Vengeful Terrain</td>");
    const previous="Check Guarantee an Encounter to exclude the No Encounter interval. Results retain their relative weights.";
    const revised="Draw a guaranteed encounter, excluding the No Encounter interval. Results retain their relative weights.";
    const suggestion=" Each actual scene gets an optional Suggested Scenario (1d4) in its chat card; all four scenarios remain available. Roll-twice results suggest a scene on each resulting card.";
    clean=clean.replace("☐ Guarantee an Encounter &nbsp; | &nbsp; Check for Encounter","Check for Encounter &nbsp; | &nbsp; Generate Encounter").replace(previous,revised);
    if(!clean.includes("optional Suggested Scenario (1d4)"))clean=clean.replace(revised,revised+suggestion);
  }
  if(c.guidePage===5)clean=clean.replace("The status turns red with Finds Exhausted when the cap reaches zero. Use the trash icon (Clear Ruin) to stop tracking at any time.","The status turns red with Finds Exhausted when remaining finds reach zero. The ruin stays tracked, allowing the GM to increase Maximum Site Finds and resume searching. Use the trash icon (Clear Ruin) to stop tracking at any time; a compact Ruin Cleared card identifies the site in chat.");
  if(c.guidePage===7)clean=clean.replace("☐ Automatically Clear Ruins When Finds Are Exhausted<br/>","").replace("Automatically clearing exhausted ruins and automatically switching to Excavation after discovery are optional and off by default. The trash icon always permits clearing a tracked site subject to these preferences.","Automatically switching to Excavation after discovery is optional and off by default. Exhausted ruins remain tracked so the GM can increase Maximum Site Finds. The trash icon always permits clearing a tracked site subject to the confirmation preferences.");
  if(c.guidePage===5.5)clean=clean.replace("By default, the exhausted ruin remains tracked until the GM clears it with the trash icon or discovers a replacement. Automatic clearing is an optional preference in GM Tools → Options.","The exhausted ruin remains tracked until the GM clears it with the trash icon or discovers a replacement. Increase Maximum Site Finds to resume searching if the GM decides more finds are available.");
  if(c.guidePage===6)clean=clean.replace("Click Generate Treasure. The quantity die is evaluated once; results are numbered 1 of n and have collapsible cards.","Click the Generate button for the selected find type. A Generating banner shows the resolved quantity (including its dice formula, if used) before item cards appear. The quantity die is evaluated once and attached to that banner; results are numbered 1 of n and have collapsible cards. A quantity of zero shows only the banner.").replace("Quantity or Dice Formula: 1d6<br/>Generate Treasure","Quantity or Dice Formula: 1d6<br/>Generate Random Finds");
  if(c.guidePage===2)clean=clean.replace("Levels from multiple Bushcraft cards belonging to the same PC are added together, up to an effective maximum of III.","A PC can have one Bushcraft card with its level set to I, II or III, or multiple Bushcraft cards with individual levels. The console adds the levels of cards belonging to the same PC, up to an effective maximum of III. For example, one level II card and two level I cards both count as Bushcraft II; a level I card plus a level II card counts as Bushcraft III. Levels from different PCs are never combined. A recognized Bushcraft card without a valid level counts as level I.");
  if(c.guidePage===4&&!clean.includes("enemy composition names become clickable Actor links"))clean=clean.replace("These actions are useful when improvising or resolving only one part of the day. They do not roll a full day of travel. Exact raw and required habitat probabilities are listed on page 09.","These actions are useful when improvising or resolving only one part of the day. They do not roll a full day of travel. Exact raw and required habitat probabilities are listed on page 09. In generated encounter chat cards, enemy composition names become clickable Actor links when the matching Actor already exists in your world. Click the name to open its sheet, or drag the link to the canvas to place its prototype token. Exact names are preferred; recognized plural variants and separately listed enemies are supported. If there is no unique match, the name stays plain text. Actors added or renamed are recognized in subsequent draws; no Actors are installed by the console.");
  if(c.guidePage===3&&!clean.includes("Enemy composition names link to matching world Actors"))clean=clean.replace("Both dice are attached to the encounter message.","Both dice are attached to the encounter message. Enemy composition names link to matching world Actors when available; see page 04.");
  if(c.guidePage===6)clean=clean.replace("A Generating banner shows the resolved quantity (including its dice formula, if used) before item cards appear. The quantity die is evaluated once and attached to that banner; results are numbered 1 of n and have collapsible cards. A quantity of zero shows only the banner.","A muted slate-blue Generating banner appears for two or more finds, showing the resolved quantity and dice formula if used. A quantity of zero shows only a no-results banner; a single find appears without a separate banner. The quantity die is evaluated once and attached to the banner when present, or to the single result otherwise. Result cards keep their 1 of n numbering and collapsible contents.");
  if(c.guidePage===7)clean=clean.replace("Use a quantity or dice formula resolving to 1\u2013100. Draw Selected Table produces independent raw results, with no procedural follow-ups except that the Ruins table initializes the tracked site.","Use a quantity or dice formula resolving to 0\u2013100. Draw Selected Table produces independent raw results, with no procedural follow-ups except that the Ruins table initializes the tracked site. A slate-blue Direct Table Draw banner names the selected table and resolved quantity for two or more results, or reports no results for zero. A single result appears without a separate banner. The quantity die is attached once, to the banner when present or the single result otherwise. No closing banner is needed.");
  if(c.guidePage===6.5)clean=clean.replace("The quantity die is rolled once, yielding two. Each card is numbered 1 of 2 or 2 of 2 and identifies the quantity result. The per-card table rolls are attached to their respective messages.","The quantity die is rolled once, yielding two. A Direct Table Draw banner names Books and displays Quantity: 2 (1d6), with the quantity die attached. Each result card is numbered 1 of 2 or 2 of 2 and identifies the quantity result. Individual table rolls remain attached to their respective messages.");
  if(c.guidePage===5)clean=clean.replace("a compact Ruin Cleared card identifies the site in chat.","a compact neutral-gray RUIN CLEARED card identifies the site in chat.").replace("In Ruin Details, adjust the maximum when needed; recovered finds are retained and the cap cannot be set below the number recovered.</li>","In Ruin Details, adjust the maximum when needed; recovered finds are retained and the cap cannot be set below the number recovered. A matching MAXIMUM FINDS UPDATED card shows the maximum, recovered and remaining finds.</li>");
  if(c.guidePage===5.25)clean=clean.replace("The guide has Vigilant 13 and meets the selected Bushcraft requirement.","The Manual Guide has Vigilant 13 and Bushcraft II, meeting the Wild Davokar requirement.");
  if(c.guidePage===5.25)clean=clean.replace("Chat 1.</b> Orientation → daily event → ruin discovery → Maximum Finds: 4 | Remaining: 4. No extra roll on an unrelated event table is necessary.","Chat 1.</b> START OF TRAVEL DAY → Orientation success by 5+ → daily event → ruin discovery (Maximum Finds: 4 | Remaining: 4) → END OF TRAVEL DAY. The ruin is tracked, with one event generated; searching has not begun.");
  if(c.guidePage===5.5)clean=clean.replace("The Rope in the Broken Well; The console","The Rope in the Broken Well. The console");
  if(c.guidePage===5.5)clean=clean.replace("Chat 5.</b> Two physical finds consume the last two capacity slots.","Chat 5.</b> START OF SEARCH DAY 2 → stationary failure and habitat card → PC search results → END OF SEARCH DAY 2. Two physical finds consume the last two capacity slots.");
  if(c.guidePage===5.5)clean=clean.replace("Chat 10.</b> The manual test passes on a roll of 7 against Discreet 12.","Chat 10.</b> STATIONARY DISCREET — SUCCESS appears on the green header; Boru passes with a roll of 7 against Discreet 12.");
  if(c.guidePage===6.5)clean=clean.replace("Chat 8.</b> Each result has a separate clickable title and draggable Item link.","Chat 8.</b> One slate-blue DIRECT TABLE DRAW banner precedes both numbered cards. Each result has a separate clickable title and draggable Item link.");
  // Insert new worked examples in old managed guide pages; leave GM notes intact.
  const addedExamples={3:"daily-events",4:"actor-link",5.5:"ruin-management",6.5:"treasure-batch"};
  const example=addedExamples[c.guidePage];
  if(example && !clean.includes('data-ac-guide-v30="'+example+'"') && /GM USER GUIDE\s*•\s*v1\.\d+\.\d+\s*\/\s*PACKAGE v\d+/.test(clean)){
    const marker='<div data-ac-guide-v30="'+example+'">', start=c.html.indexOf(marker);
    if(start>=0){
      const end=matchedElementEnd(c.html,"div",start+marker.length);
      const first=/^\s*<div\b[^>]*>/i.exec(clean);
      if(end>=0&&first){
        let at=-1;
        if(example==="ruin-management"){
          const heading=clean.indexOf("Optional: Disable Automatic Stationary Tests");
          if(heading>=0)at=clean.lastIndexOf("<h2",heading);
        }
        if(at<0){const boundary=matchedElementEnd(clean,"div",first[0].length);if(boundary>=0)at=boundary-6;}
        if(at>=0)clean=clean.slice(0,at)+c.html.slice(start,end)+clean.slice(at);
      }
    }
  }
  // Preserve GM notes while updating managed headings and current workflow wording.
  if(c.guidePage===1)clean=clean.replace("The ten chat examples use the shipped console’s output with fixed example rolls.","The fourteen chat examples use the console’s output with fixed example rolls.").replace("13 / 10</td></tr></table><h2","13 / 14</td></tr></table><h2");
  if(c.guidePage===2 && !clean.includes("Standalone Actions"))clean=clean.replaceAll("Individual Travel Actions","Standalone Actions");
  if(c.guidePage===3 && !clean.includes("Orientation Only and Standalone Actions do not create day banners."))clean=clean.replaceAll("Orientation Only and individual actions do not create day banners.","Orientation Only and Standalone Actions do not create day banners.");
  if(c.guidePage===3 && !clean.includes("A skipped ruin is identified separately; no daily events produces a short no-events banner. The heading counts Daily Event Categories Generated, not individual scenes. No follow-up message appears for a no-events result."))clean=clean.replaceAll("A skipped ruin is identified separately; no daily events produces a short no-events banner.","A skipped ruin is identified separately; no daily events produces a short no-events banner. The heading counts Daily Event Categories Generated, not individual scenes. No follow-up message appears for a no-events result.");
  if(c.guidePage===3 && !clean.includes("Use Excavate to switch to excavation, including when the ruin has Finds Exhausted."))clean=clean.replaceAll("Use Excavate to switch to excavation.","Use Excavate to switch to excavation, including when the ruin has Finds Exhausted.");
  if(c.guidePage===4 && !clean.includes("Standalone Actions"))clean=clean.replaceAll("Individual Travel Actions","Standalone Actions");
  if(c.guidePage===4 && !clean.includes("A generated encounter draw of 8396 produces Wraith Owl Over the Silent Camp;"))clean=clean.replaceAll("A required draw of 8396 produces Wraith Owl Over the Silent Camp;","A generated encounter draw of 8396 produces Wraith Owl Over the Silent Camp;");
  if(c.guidePage===4 && !clean.includes("The chat context reads Generated Encounter; no travel-day bookends appear for this action."))clean=clean.replaceAll("No travel-day bookends appear for this action.","The chat context reads Generated Encounter; no travel-day bookends appear for this action.");
  if(c.guidePage===5 && !clean.includes("Use Generate Ruin (or discover one during a travel day); its maximum find formula is rolled once."))clean=clean.replaceAll("Discover a ruin; its maximum find formula is rolled once.","Use Generate Ruin (or discover one during a travel day); its maximum find formula is rolled once.");
  if(c.guidePage===5 && !clean.includes("The ruin stays tracked, allowing the GM to increase Maximum Site Finds and resume searching. Excavate remains available even when Finds Exhausted."))clean=clean.replaceAll("The ruin stays tracked, allowing the GM to increase Maximum Site Finds and resume searching.","The ruin stays tracked, allowing the GM to increase Maximum Site Finds and resume searching. Excavate remains available even when Finds Exhausted.");
  if(c.guidePage===5 && !clean.includes("A failure triggers an Encounter Check (which can return No Encounter). The manual button runs an additional stationary test without advancing the day; its success or failure banner identifies it as manual."))clean=clean.replaceAll("A failure triggers a raw habitat check. The manual button runs an additional stationary test without advancing the day; a manual pass is shown in chat.","A failure triggers an Encounter Check (which can return No Encounter). The manual button runs an additional stationary test without advancing the day; its success or failure banner identifies it as manual.");
  if(c.guidePage===5 && !clean.includes("The day summary separately reports Successful Vigilant Tests, Finds Recovered, and remaining finds; a stationary failure is reported only when applicable."))clean=clean.replaceAll("The day summary reports remaining finds; failure summaries appear only when applicable.","The day summary separately reports Successful Vigilant Tests, Finds Recovered, and remaining finds; a stationary failure is reported only when applicable.");
  if(c.guidePage===5 && !clean.includes("A depleted site remains tracked until explicitly cleared or replaced by a new ruin. No automatic clearing occurs."))clean=clean.replaceAll("A depleted site remains tracked unless cleared manually or automatically under GM Tools → Options.","A depleted site remains tracked until explicitly cleared or replaced by a new ruin. No automatic clearing occurs.");
  if(c.guidePage===5.25 && !clean.includes("The ruin is tracked, with one Daily Event Category Generated; searching has not begun."))clean=clean.replaceAll("The ruin is tracked, with one event generated; searching has not begun.","The ruin is tracked, with one Daily Event Category Generated; searching has not begun.");
  if(c.guidePage===5.25 && !clean.includes("The end card reports 2 Successful Vigilant Tests, 2 Finds Recovered, and 2 finds remaining."))clean=clean.replaceAll("Two of the four available finds remain.","The end card reports 2 Successful Vigilant Tests, 2 Finds Recovered, and 2 finds remaining.");
  if(c.guidePage===5.5 && !clean.includes("A roll of 17 fails, triggering an Encounter Check."))clean=clean.replaceAll("A roll of 17 fails, triggering a raw habitat check.","A roll of 17 fails, triggering an Encounter Check.");
  if(c.guidePage===5.5 && !clean.includes("The end-of-day summary shows 3 Successful Vigilant Tests and 2 Finds Recovered, the failed stationary check and no finds remaining."))clean=clean.replaceAll("The end-of-day summary shows three successful tests, the failed stationary check and no finds remaining.","The end-of-day summary shows 3 Successful Vigilant Tests and 2 Finds Recovered, the failed stationary check and no finds remaining.");
  if(c.guidePage===5.5 && !clean.includes("The watchtower now has zero finds remaining. Resolve Search Day is disabled; Excavate remains available."))clean=clean.replaceAll("The watchtower now has zero finds remaining. Stop searching this site.","The watchtower now has zero finds remaining. Resolve Search Day is disabled; Excavate remains available.");
  if(c.guidePage===5.5 && !clean.includes("Chat 10.</b> MANUAL STATIONARY DISCREET — SUCCESS appears on the green header;"))clean=clean.replaceAll("Chat 10.</b> STATIONARY DISCREET — SUCCESS appears on the green header;","Chat 10.</b> MANUAL STATIONARY DISCREET — SUCCESS appears on the green header;");
  if(c.guidePage===5.5 && !clean.includes("A failed manual test triggers an Encounter Check with the Manual Stationary Discreet Test context, regardless of the current search day."))clean=clean.replaceAll("A failed test would trigger a raw habitat check.","A failed manual test triggers an Encounter Check with the Manual Stationary Discreet Test context, regardless of the current search day.");
  if(c.guidePage===9 && !clean.includes("Conditional Generate Encounter odds are obtained"))clean=clean.replaceAll("Required scene odds are obtained","Conditional Generate Encounter odds are obtained");
  // Upgrade the managed overview, options and probability note; leave sibling notes intact.
  const upgrade34=html=>{
    if(!html.includes("v1.1.16 / PACKAGE v33"))return html;
    if([1,7,9].includes(c.guidePage)){
      const first=/^\s*<div\b[^>]*>/i.exec(html),end=first?matchedElementEnd(html,"div",first[0].length):-1;
      if(end>=0)return c.html+html.slice(end);
    }
    return html.replace("v1.1.16 / PACKAGE v33","v1.1.19 / PACKAGE v36");
  };
  if(clean.includes("v1.1.19 / PACKAGE v36"))return clean;
  if(clean.includes("v1.1.17 / PACKAGE v34"))return clean.replace("v1.1.17 / PACKAGE v34","v1.1.19 / PACKAGE v36");
  const current="v1.1.16 / PACKAGE v33",priorVersions=["v1.1.15 / PACKAGE v32","v1.1.14 / PACKAGE v31","v1.1.13 / PACKAGE v30","v1.1.12 / PACKAGE v29","v1.1.11 / PACKAGE v28","v1.1.10 / PACKAGE v27","v1.1.9 / PACKAGE v26","v1.1.8 / PACKAGE v25","v1.1.7 / PACKAGE v24"];
  if(clean.includes(current))return upgrade34(clean);
  // Refresh the version and new guide-selection instructions in existing live guides.
  // Preserve unrelated GM edits, but do not restore any reference archive.
  if(priorVersions.some(version=>clean.includes(version))){
    let updated=clean;for(const version of priorVersions)updated=updated.replace(version,current);
    if(clean.includes("v1.1.15 / PACKAGE v32")&&c.guidePage===7){
      for(const [oldText,newText] of [["Recent results and export</div>", "Recent results, export and clear<div style=\"display:flex;flex-wrap:wrap;gap:5px;margin-top:4px\"><span style=\"border:1px solid #8b795f;border-radius:3px;padding:4px 6px\">Export Expedition Record</span><span style=\"border:1px solid #a56b6b;color:#842e2e;border-radius:3px;padding:4px 6px\">Clear History</span></div></div>"], ["No Actor attributes change;", "Disease controls wrap at narrow window sizes. No Actor attributes or effects change automatically; the GM must adjust character sheets when necessary;"], ["saved sites, roster, conditions and favorites", "saved sites, roster and conditions"], ["The history is not an import or undo system.", "Use <b>Export Expedition Record</b> in Expedition History to archive the retained record. <b>Clear History</b> is next to Export; confirmation is required. It clears both Expedition History and Recent Results, without changing day count, roster, saved/active ruins, site progress, conditions, existing chat messages or awarded Items. Clear is disabled when history is empty or recovery is pending. The history is not an import or undo system."], ["Table Favorites, Help and Compact Mode", "Help and Compact Mode"], ["Favorite Table pins the selected table to a Favorites group at the top of the searchable dropdown. Remove Favorite unpins it. ", ""], ["The status line reports progress.", "The status line reports progress. Closed expedition sections are loaded on demand; encounter-link availability is cached until the world Actor list changes. These optimizations do not alter rolls or probabilities."], ["Travel, Orientation and search procedures save original inputs, dice, confirmation decisions and delivery markers.", "Travel, Orientation and search procedures save original inputs once, then record dice, confirmation decisions and delivery markers in a compact recovery log."]])updated=updated.replace(oldText,newText);
    }
    if(c.guidePage===2){
      const old="Select the region and habitat. Select a PC guide or Manual Guide. When available, PC attributes and Bushcraft are loaded from the selected actor; review them.";
      const revised="Select the region and habitat. Choose Automatic — Best Guide, a named PC, or Manual Guide. Automatic examines current PC Vigilant and Bushcraft values, excludes PCs without Bushcraft or valid Vigilant, and chooses the highest effective Orientation target after the selected regional or GM-required Bushcraft penalty. A tied target favors a fully qualified guide, then higher Bushcraft. The current PC, Vigilant, Bushcraft and target are shown; automatic scores are locked. The choice recalculates before a roll and when the requirement changes. Select a named PC for individual control or Manual Guide to restore your saved manual values. If no eligible PC exists, select a manual guide if appropriate.";
      updated=updated.replace("Guide · Vigilant · Bushcraft · Required Bushcraft","Guide (Automatic — Best Guide / named PC / Manual Guide) · Vigilant · Bushcraft · Required Bushcraft");
      const stacking="A PC can have one Bushcraft card with its level set to I, II or III, or multiple Bushcraft cards with individual levels. The console adds the levels of cards belonging to the same PC, up to an effective maximum of III. For example, one level II card and two level I cards both count as Bushcraft II; a level I card plus a level II card counts as Bushcraft III. Levels from different PCs are never combined. A recognized Bushcraft card without a valid level counts as level I.";
      if(updated.includes(old))updated=updated.replace(old,revised+" "+stacking);
      else if(updated.includes(revised)&&!updated.includes(stacking))updated=updated.replace(revised,revised+" "+stacking);
      else if(!updated.includes("Automatic — Best Guide"))updated+=`<p>${revised} ${stacking}</p>`;
      else if(!updated.includes(stacking))updated+=`<p>${stacking}</p>`;
    }

    // v32: apply exact managed-text changes to the already-upgraded page,
    // then attach the current section inside the original outer guide div.
    const key={1:"01",2:"02",3:"03",4:"04",5:"05",5.25:"05a",5.5:"05b",6:"06",6.5:"06a",7:"07",8:"08",9:"09",10:"10"}[c.guidePage];
    const patches={"01": [], "02": [], "03": [], "04": [["<td style=\"border:1px solid #c0b39c;background:#eae2d3;padding:5px 6px;vertical-align:top;\">Raw habitat roll. No Encounter is a possible result.</td>", "<td style=\"border:1px solid #c0b39c;background:#eae2d3;padding:5px 6px;vertical-align:top;\">Raw habitat roll. No Encounter is a possible result. Each actual encounter gets a Suggested Scenario (1d4); Roll Twice suggests one for each resulting scene.</td>"], ["<td style=\"border:1px solid #c0b39c;background:#faf6ed;padding:5px 6px;vertical-align:top;\">Draw from the shared Vengeful Terrain table; the chance of reaching it through special terrain varies by region.</td>", "<td style=\"border:1px solid #c0b39c;background:#faf6ed;padding:5px 6px;vertical-align:top;\">Draw from the shared Vengeful Terrain table; the chance of reaching it through special terrain varies by region. The card recommends and highlights the selected Davokar region (including Water for Choking Undine). All three regional profiles remain available. No extra die is rolled for the recommendation.</td>"], ["<p style=\"margin:7px 0;line-height:1.5;\">These actions are useful when improvising or resolving only one part of the day. They do not roll a full day of travel. Exact raw and required habitat probabilities are listed on page 09. In generated encounter chat cards, enemy composition names become clickable Actor links when the matching Actor already exists in your world. Click the name to open its sheet, or drag the link to the canvas to place its prototype token. Exact names are preferred; recognized plural variants and separately listed enemies are supported. If there is no unique match, the name stays plain text. Actors added or renamed are recognized in subsequent draws; no Actors are installed by the console.</p>", "<p style=\"margin:7px 0;line-height:1.5;\">These actions are useful when improvising or resolving only one part of the day. Water encounters with region-specific enemy composition tables highlight the selected region’s Experienced and Veteran quantities, alongside the optional scenario; no quantity is automatically rolled. All three regional tables remain visible. They do not roll a full day of travel. Exact raw and required habitat probabilities are listed on page 09. In all encounter chat cards generated by the Travel and Excavation procedures, enemy composition names become clickable Actor links when the matching Actor already exists in your world. Click the name to open its sheet, or drag the link to the canvas to place its prototype token. Exact names are preferred; recognized plural variants and separately listed enemies are supported. If there is no unique match, the name stays plain text. Actors added or renamed are recognized in subsequent draws; no Actors are installed by the console.</p><p style=\"margin:7px 0;line-height:1.5;\"><b>Diseases and infestations:</b> relevant misfortune and creature cards display conditional guidance in GM chat. Expand the card after a qualifying exposure or attack, and consult the installed Disease &amp; Infestation journal for disease course, treatment and removal. The console does not roll infection tests, apply attribute loss, or track ongoing conditions automatically.</p><p style=\"margin:7px 0;line-height:1.5;\">When Special Terrain produces Vengeful Terrain, the original terrain result appears as a compact linked trigger strip above the elemental encounter, not as a separate card. The same chat message holds the original terrain and elemental dice; expand Read Aloud for the trigger narration. Lair of Evil similarly combines its linked misfortune trigger with its extra raw habitat card (including No Encounter). If Orientation failed, the failure banner and original die remain attached. Multi-result Corrupted Nature, Roll Twice and From Bad to Worse retain their separate cards and procedural guidance. Direct Table Draws continue to produce raw wrappers without automatically resolving their follow-ups.</p>"]], "05": [["<li style=\"margin:5px 0;\">Choose the stationary Discreet tester: Automatic (highest participating PC), a named participating PC, or a GM target override. The selected name and score appear in the section. Day 2 and later automatically run the test, regardless of search resolution mode, when Automatically Roll Stationary Discreet Tests is checked immediately above Resolve Search Day (default). Uncheck it to skip automatic tests. This per-GM preference is saved; manual stationary tests remain available independently. A failure triggers an Encounter Check (which can return No Encounter). The manual button runs an additional stationary test without advancing the day; its success or failure banner identifies it as manual. With automatic tests enabled, a manual test does not replace the next day’s automatic test.</li>", "<li style=\"margin:5px 0;\">Choose the stationary Discreet tester: Automatic (highest participating PC), a named participating PC, or a GM target override. The selected name and score appear in the section. Day 2 and later automatically run the test, regardless of search resolution mode, when Automatically Roll Stationary Discreet Tests is checked immediately above Resolve Search Day (default). Uncheck it to skip automatic tests. This per-GM preference is saved; manual stationary tests remain available independently. A failure triggers an Encounter Check (which can return No Encounter). If a scene occurs, a 1d4 suggests one of its four scenarios, without restricting the GM’s choice. The manual button runs an additional stationary test without advancing the day; its success or failure banner identifies it as manual. With automatic tests enabled, a manual test does not replace the next day’s automatic test.</li>"]], "06": [], "07": [["<p style=\"margin:7px 0;line-height:1.5;\">Select any of the 44 native tables (the searchable dropdown sorts them alphabetically in Title Case). Use a quantity or dice formula resolving to 0–100. Draw Selected Table produces independent raw results, with no procedural follow-ups except that the Ruins table initializes the tracked site. A slate-blue Direct Table Draw banner names the selected table and resolved quantity for two or more results, or reports no results for zero. A single result appears without a separate banner. The quantity die is attached once, to the banner when present or the single result otherwise. No closing banner is needed. For automatic terrain, encounter or daily-event follow-ups, use Travel instead.</p>", "<p style=\"margin:7px 0;line-height:1.5;\">Select any of the 44 native tables (the searchable dropdown sorts them alphabetically in Title Case). Use a quantity or dice formula resolving to 0–100. Draw Selected Table produces independent raw results, with no procedural follow-ups except that the Ruins table initializes the tracked site. Actual habitat encounters and the nine Settlements & Outposts results receive a 1d4 Suggested Scenario on the same chat card. Water encounters with regional composition tables highlight the region of the selected table, regardless of the Travel tab setting. Vengeful Terrain highlights the Travel region without another die roll. No Encounter and Roll Twice wrappers receive no recommendation; a direct Roll Twice result is not automatically resolved. A slate-blue Direct Table Draw banner names the selected table and resolved quantity for two or more results, or reports no results for zero. A single result appears without a separate banner. The quantity die is attached once, to the banner when present or the single result otherwise. No closing banner is needed. For automatic terrain, encounter or daily-event follow-ups, use Travel instead.</p>"]], "08": [], "09": [], "10": [], "05a": [], "05b": [["<p style=\"margin:7px 0;line-height:1.5;\">Press <b>Resolve Search Day</b> again. The Start of Search Day 2 card announces two finds remaining, four searching PCs and the required stationary test. On Day 2 and later, the console automatically runs the stationary Discreet test before the search rolls unless the GM disables automatic tests. This example uses the default enabled setting. It uses the highest Discreet among participating searchers: Boru (12), not Soren (14). A roll of 17 fails, triggering an Encounter Check. The example result is The Rope in the Broken Well. The console then proceeds with the configured searches; adjudicate the encounter in play.</p>", "<p style=\"margin:7px 0;line-height:1.5;\">Press <b>Resolve Search Day</b> again. The Start of Search Day 2 card announces two finds remaining, four searching PCs and the required stationary test. On Day 2 and later, the console automatically runs the stationary Discreet test before the search rolls unless the GM disables automatic tests. This example uses the default enabled setting. It uses the highest Discreet among participating searchers: Boru (12), not Soren (14). A roll of 17 fails, triggering an Encounter Check. The example result is The Rope in the Broken Well. An additional 1d4 suggests a scenario on the encounter card; the GM can choose any of the four. The console then proceeds with the configured searches; adjudicate the encounter in play.</p>"], ["<b>Chat 4.</b> The amber/brown stationary failure banner distinguishes it from red Vigilant search failures. The same message includes the resulting encounter card.</div>", "<b>Chat 4.</b> The amber/brown stationary failure banner distinguishes it from red Vigilant search failures. The same message includes the resulting encounter card and its Suggested Scenario.</div>"], ["<b>Chat 10.</b> MANUAL STATIONARY DISCREET — SUCCESS appears on the green header; Boru passes with a roll of 7 against Discreet 12. A failed manual test triggers an Encounter Check with the Manual Stationary Discreet Test context, regardless of the current search day.</div>", "<b>Chat 10.</b> MANUAL STATIONARY DISCREET — SUCCESS appears on the green header; Boru passes with a roll of 7 against Discreet 12. A failed manual test triggers an Encounter Check with the Manual Stationary Discreet Test context, regardless of the current search day. If an encounter occurs, its card includes an optional Suggested Scenario.</div>"]], "06a": []};
    for(const [before,after] of patches[key]??[]) updated=updated.replace(before.replaceAll("v1.1.14 / PACKAGE v31",current),after.replaceAll("v1.1.14 / PACKAGE v31",current));
    for(const [before,after] of [["Choose Travel, Excavation, or GM Tools.", "Choose Travel, Excavation, Expedition, or GM Tools."], ["when Orientation is recorded or set to a manual result", "only when a compatible Orientation result is recorded"], ["The console does not roll infection tests, apply attribute loss, or track ongoing conditions automatically.", "After confirmed exposure or attack, Expedition can track disease course and infestation days. Infection, treatment and Actor sheet changes remain GM decisions."], ["A depleted site remains tracked until explicitly cleared or replaced by a new ruin. No automatic clearing occurs.", "A depleted site remains active until explicitly cleared or switched. All discovered sites and progress are retained in Expedition. No automatic clearing occurs."], ["The exhausted ruin remains tracked until the GM clears it with the trash icon or discovers a replacement.", "The exhausted ruin remains active until the GM clears it with the trash icon or switches sites. Its saved progress remains in Expedition."], ["The trash icon always permits clearing a tracked site subject to the confirmation preferences.", "The trash icon clears the active selection subject to the confirmation preferences; saved sites remain in Expedition."]])updated=updated.replaceAll(before,after);
    if(!updated.includes('>Expedition</span>'))updated=updated.replace(/(<span style="flex:1;text-align:center;padding:5px;border:1px solid #8b795f;border-radius:3px;[^"]*">GM Tools<\/span>)/g,"<span style=\"flex:1;text-align:center;padding:5px;border:1px solid #8b795f;border-radius:3px;\">Expedition</span>"+"$1");
    updated=updated.replaceAll("when a result is recorded or a manual resolution is selected","only when a compatible Orientation result is recorded");
    if(c.guidePage===1)updated=updated.replaceAll("13 / 14","13 / 18").replaceAll("fourteen chat examples","eighteen chat examples");
    if(!updated.includes('data-ac-v32="true"')){
      const block=/<div data-ac-v32="true"[\s\S]*?<\/div><\/div>\s*$/.exec(c.html)?.[0]?.slice(0,-6);
      const outer=/^\s*<div\b[^>]*>/i.exec(updated);
      const end=outer?matchedElementEnd(updated,"div",outer[0].length):-1;
      if(block&&end>=0)updated=updated.slice(0,end-6)+block+updated.slice(end-6);
    }
    return upgrade34(updated);
  }
  // Older shipped guides have a single outer div. Replace that guide, not
  // the sibling notes or unrelated details appended by the GM.
  const first=/^\s*<div\b[^>]*>/i.exec(clean);
  if(first && /GM USER GUIDE\s*•\s*v1\.\d+\.\d+\s*\/\s*PACKAGE v\d+/.test(clean)){
    const end=matchedElementEnd(clean,"div",first[0].length);
    if(end>=0)return c.html+clean.slice(end);
  }
  // Do not discard unmarked, standalone GM text. An empty page receives
  // the current guide; an unmarked note is appended without an archive.
  return c.html+clean;
}
async function refreshManagedPages(entry,cards) {
  const updates=[];
  for(const page of entry.pages) {
    const c=cards[flag(page,"cardId")];
    if(c?.guidePage) {
      const before=page.text?.content,after=refreshGuideHTML(before,c);
      const update={_id:page.id};
      if(typeof after==="string" && before!==after)update["text.content"]=after;
      if(/v1\.1\.(?:2[0-9]|[3-9][0-9]) (?:\/ PACKAGE v\d+|· GM USER GUIDE)/.test(c.html)){if(page.name!==c.title)update.name=c.title;if(page.sort!==c.guidePage*100000)update.sort=c.guidePage*100000;}else if(c.guidePage===4 && page.name==="04 — Individual Travel Actions")update.name=c.title;
      if(Object.keys(update).length>1)updates.push(update);
      continue;
    }
    if(!c?.img) continue;
    const before=page.text?.content,after=patchFindAppearance(patchManagedImage(before,c),c);
    if(typeof after==="string" && after!==before) updates.push({_id:page.id,"text.content":after});
  }
  await updateBatches(entry,"JournalEntryPage",updates);
}
async function refreshManagedResults(table,cards) {
  const updates=[];
  for(const result of table.results) {
    const c=cards[flag(result,"cardId")];
    if(!c?.img) continue;
    const update={_id:result.id};
    const before=result.description,after=patchFindAppearance(patchManagedImage(before,c),c);
    if(typeof after==="string" && after!==before) update.description=after;
    if(result.img!==c.img && (!result.img || matchesManagedImage(result.img,c) || result.img.startsWith("icons/svg/d20")))update.img=c.img;
    if(Object.keys(update).length>1)updates.push(update);
  }
  await updateBatches(table,"TableResult",updates);
}
async function syncArtwork() {
  if(artworkSynced)return;
  if(artworkAudit)return artworkAudit;
  artworkAudit=(async()=>{
    const d=await catalogWithArtwork();
    for(const entry of game.journal)if(flag(entry,"kind")==="journal")await refreshManagedPages(entry,d.cards);
    for(const table of game.tables)if(flag(table,"kind")==="table")await refreshManagedResults(table,d.cards);
    indexDocuments();
    await syncFindItemImages({id:ID,d,pageFor});
    await syncFindItemLinks({id:ID,d});
    await sanitizeExistingFindItems({id:ID,d});
    artworkSynced=true;
  })().finally(()=>{artworkAudit=undefined;});
  return artworkAudit;
}
async function ensureMacro(f,kind,name,command) {
  if(kind==="consoleMacro")return ensureLauncher(ID);
  const existing=game.macros.find(m=>flag(m,"kind")===kind);
  if(existing) {
    if(kind==="consoleMacro" && existing.name==="Symbaroum "+String.fromCharCode(8212)+" Adventure Console") await existing.update({name});
    return existing;
  }
  return Macro.create({name,type:"script",command,folder:f.id,ownership:{default:0},
    img:"icons/svg/dice-target.svg",flags:flags({kind})});
}
// Remove only the obsolete table created by this module, never a similarly named user table.
function obsoleteThalerTables() {
  return Array.from(game.tables).filter(t=>flag(t,"kind")==="table" && flag(t,"pool")==="Forgotten Thaler");
}
async function ensureLaunchers() {
  const mf=await folder("Macro");
  await ensureMacro(mf,"consoleMacro","Symbaroum Adventure Console",`await game.modules.get("${ID}").api.launch();`);
  await ensureMacro(mf,"installMacro","Symbaroum — Install Missing Content",`await game.modules.get("${ID}").api.install();`);
  return mf;
}

async function migrateHabitatTables(d){
 const retired=new Set(["Bright Davokar Encounters:2","Wild Davokar Encounters:2","Dark Davokar Encounters:2","Water Encounters:2","Mountain Encounters:2","Underworld Encounters:2"]);
 for(const t of game.tables){
   const key=flag(t,"pool"),g=d.encounterOccurrence?.[key];if(!g||flag(t,"kind")!=="table")continue;
   const obsolete=Array.from(t.results).filter(r=>flag(r,"kind")==="result"&&retired.has(flag(r,"cardId")));
   if(obsolete.length)await t.deleteEmbeddedDocuments("TableResult",obsolete.map(r=>r.id));
   if(obsolete.length||t.formula==="1d"+g.sides)await t.update({formula:formula(d.pools[key])});
 }
 for(const j of game.journal){
   if(flag(j,"kind")!=="journal")continue;
   const obsolete=Array.from(j.pages).filter(p=>flag(p,"kind")==="page"&&retired.has(flag(p,"cardId")));
   if(obsolete.length)await j.deleteEmbeddedDocuments("JournalEntryPage",obsolete.map(p=>p.id));
 }
}

async function performInstall({automatic=false}={}) {
  gmOnly();
  if(artworkAudit)await artworkAudit;
  if(!automatic){catalogPromise=undefined;artworkCatalogPromise=undefined;}
  sessionReady=false;findIndex=undefined;
  artworkSynced=false;
  const mf=await ensureLaunchers();
  const d=await catalogWithArtwork();
  await migrateHabitatTables(d);await organizeJournals(ID);await migratePrivateRecords();
  notify("Creating fresh Symbaroum journals. Please leave Foundry open until installation completes.");
  const jf=await folder("JournalEntry"), tf=await folder("RollTable");
  for(const [sheet,ids] of Object.entries(d.sheets)) {
    let entry=game.journal.find(j=>flag(j,"kind")==="journal" && flag(j,"sheet")===sheet);
    if(!entry) entry=await JournalEntry.create({name:sheet,folder:jf.id,ownership:{default:0},flags:flags({kind:"journal",sheet})});
    const existing=new Set(Array.from(entry.pages,p=>flag(p,"cardId")));
    const missing=ids.filter(id=>!existing.has(id)).map(id=>{
      const c=d.cards[id];
      return {name:c.title,type:"text",text:{content:c.html,format:CONST.JOURNAL_ENTRY_PAGE_FORMATS?.HTML ?? 1},
        ...(c.guidePage?{sort:c.guidePage*100000}:{}),flags:flags({kind:"page",cardId:id})};
    });
    await createBatches(entry,"JournalEntryPage",missing);
    await refreshManagedPages(entry,d.cards);
  }
  indexDocuments();
  if(Object.keys(d.cards).some(id=>!pages.has(id))) throw new Error("Journal installation is incomplete. Run the installer again.");
  notify("Journals installed. Creating the roll tables and journal links.");
  for(const [key,rows] of Object.entries(d.pools)) {
    let table=game.tables.find(t=>flag(t,"kind")==="table" && flag(t,"pool")===key);
    if(!table) table=await RollTable.create({name:PREFIX+tableLabel(key),folder:tf.id,formula:formula(rows),replacement:true,displayRoll:true,ownership:{default:0},flags:flags({kind:"table",pool:key})});
    const existing=new Set(Array.from(table.results,r=>flag(r,"row")));
    const missing=[];
    for(const row of rows) {
      const id=String(row.l);
      if(existing.has(id)) continue;
      const c=d.cards[row.cardId], p=await pageFor(row.cardId);
      missing.push({type:CONST.TABLE_RESULT_TYPES.TEXT,name:row.n,description:linkedCard(c,row.n,p),
        range:[row.l,row.u],weight:row.u-row.l+1,drawn:false,
        ...(c.img ? {img:c.img}:{}),flags:flags({kind:"result",row:id,cardId:row.cardId})});
    }
    await createBatches(table,"TableResult",missing);
    // Restore package-owned mechanics to the audited catalog on a confirmed install.
    // Never delete unfamiliar results or overwrite a GM's result description.
    if(!automatic) {
    const byRow=new Map(rows.map(row=>[String(row.l),row])),seen=new Set(),fixes=[];
    for(const result of table.results){
      const id=flag(result,"row"),row=byRow.get(id);
      if(flag(result,"kind")!=="result" || !row || seen.has(id) || flag(result,"cardId")!==row.cardId)
        throw new Error(`Table ${table.name} contains an extra, duplicate or unrecognized result. Copy custom results to a separate roll table and remove the extras before reinstalling.`);
      seen.add(id);
      const update={_id:result.id};
      if(Number(result.range?.[0])!==row.l||Number(result.range?.[1])!==row.u)update.range=[row.l,row.u];
      const weight=row.u-row.l+1;
      if(result.weight!==weight)update.weight=weight;
      if(result.drawn)update.drawn=false;
      if(Object.keys(update).length>1)fixes.push(update);
    }
    if(seen.size!==rows.length)throw new Error(`Table ${table.name} has missing managed results.`);
    await updateBatches(table,"TableResult",fixes);
    const config={};
    if(table.formula!==formula(rows))config.formula=formula(rows);
    if(table.replacement!==true)config.replacement=true;
    if(Object.keys(config).length)await table.update(config);
    if(fixes.length||Object.keys(config).length)notify(`Restored audited dice bounds in ${table.name}.`);
    }
    await refreshManagedResults(table,d.cards);
  }
  for(const table of obsoleteThalerTables()) await table.delete();
  indexDocuments();
  if(Object.keys(d.pools).some(key=>!tables.has(key))) throw new Error("Roll table installation is incomplete. Run the installer again.");
  await ensureMacro(mf,"consoleMacro","Symbaroum Adventure Console",`await game.modules.get("${ID}").api.launch();`);
  if(game.system?.id==="symbaroum"){
    notify("Creating 608 Symbaroum find Items. Existing Items are preserved.");
    await installFindItems({id:ID,d,pageFor});
    await installIdentityContent();await recovery.migrateIdentities();await recovery.repairInheritedIdentityValuations(ID);await installStigmaItems((await catalog()).corruption??[]);
    const linked=await syncFindItemLinks({id:ID,d});
    notify("Item links added or refreshed on "+linked.pages+" journal cards and "+linked.results+" roll table results.");
    await ensureMacro(mf,"itemMacro","Symbaroum — Import Treasure Items",`await game.modules.get("${ID}").api.importItems();`);
  } else ui.notifications.warn("Find Items were not created because this world is not using the Symbaroum system.");
  await ensureMacro(mf,"installMacro","Symbaroum — Install Missing Content",`await game.modules.get("${ID}").api.install();`);
  if(missingContent(d))throw new Error("Some managed content is still missing; the installation can resume automatically on reload.");
  await initializeCurrency();
  const managed=await contentPlan();await recordCurrentFields(managed.fields);
  await game.settings.set(ID,"installedVersion",VERSION);
  artworkSynced=true;
  notify(`Symbaroum installed: ${pages.size} journal pages and ${tables.size} roll tables. Open the Symbaroum Adventure Console macro.`);
  return true;
}
async function install({confirmed=false,automatic=false}={}) {
  gmOnly();
  if(installing) return installing;
  if(!confirmed) {
    const agreed=await foundry.applications.api.DialogV2.confirm({
      window:{title:"Install Symbaroum Adventure Console"},
      content:"<p>Install the complete journal collection (including the illustrated GM User Guide), roll tables, Adventure Console, and 608 physical find Items (Curiosities, Mystical Treasures, Artifacts, Books, Monster Trophies, Debris). Existing Adventure Console imports retain their IDs when rerunning this installer. The previous Travel Console namespace is not modified. Managed roll table dice bounds, weights, and replacement settings are restored to their audited defaults; unknown extra results require GM review. The installer refreshes the managed cards and Item descriptions, and removes only the obsolete module-created Forgotten Thaler roll table if present.</p><p>Installation can take a few minutes. Run this again to resume an interrupted installation; existing managed pages, Items and GM notes are preserved. All illustrated cards are checked; missing stock icons are replaced by bundled artwork. Draggable Item links are added to the find cards and table results. GM narration and guidance are removed only from package Item descriptions, including tagged inventory copies; original journals and GM chat cards retain that text. All find journal and chat cards receive the same Appearance as the Item sheet. Existing custom appearance notes are retained separately.</p>",
      rejectClose:false
    });
    if(!agreed) return false;
  }
  if(installing) return installing;
  installing=performInstall({automatic}).catch(e=>{if(!automatic)fail(e);throw e;}).finally(()=>{installing=undefined;});
  return installing;
}
async function importItems({confirmed=false}={}) {
  gmOnly();
  if(game.system?.id!=="symbaroum")throw Error("Find Items require the Symbaroum game system.");
  if(installing)await installing;
  if(importingItems)return importingItems;
  if(!confirmed){
    const ok=await foundry.applications.api.DialogV2.confirm({window:{title:"Import Symbaroum Adventure Finds"},content:"<p>Create the 608 physical Items from the existing find journal cards in Items → Symbaroum Adventure Finds. Previously imported Items are preserved. Only recognized managed image paths and the package Item links may be refreshed; package Item descriptions have GM-only narration and guidance removed.</p>",rejectClose:false});
    if(!ok)return false;
  }
  if(importingItems)return importingItems;
  importingItems=(async()=>{await syncArtwork();const d=await catalog();const result=await installFindItems({id:ID,d,pageFor});await installIdentityContent();await syncFindItemLinks({id:ID,d});return result;})().catch(e=>{fail(e);throw e;}).finally(()=>{importingItems=undefined;});
  return importingItems;
}
function primaryGM() {
  return game.user.isGM && (!game.users.activeGM || game.users.activeGM.id===game.user.id);
}
function missingContent(d) {
  // Check stable IDs instead of relying solely on a version setting or counts.
  const journals=new Map(Array.from(game.journal).filter(j=>flag(j,"kind")==="journal").map(j=>[flag(j,"sheet"),j]));
  for(const [sheet,ids] of Object.entries(d.sheets)){
    const entry=journals.get(sheet);
    if(!entry)return true;
    const known=new Set(Array.from(entry.pages,p=>flag(p,"cardId")));
    if(ids.some(id=>!known.has(id)))return true;
  }
  indexDocuments();
  for(const [key,rows] of Object.entries(d.pools)){
    const table=tables.get(key);
    if(!table)return true;
    const known=new Set(Array.from(table.results,r=>flag(r,"row")+"|"+flag(r,"cardId")));
    if(rows.some(r=>!known.has(String(r.l)+"|"+r.cardId)))return true;
  }
  const required=["consoleMacro","installMacro"];
  if(game.system?.id==="symbaroum"){
    required.push("itemMacro");
    const known=new Set(Array.from(game.items).filter(i=>flag(i,"kind")==="findItem").map(i=>flag(i,"cardId")));
    if(["Curiosities","Mystical Treasures","Artifacts","Books","Monster Trophies","Debris"].some(k=>d.sheets[k].some(id=>!known.has(id))))return true;
  }
  return required.some(k=>!Array.from(game.macros).some(m=>flag(m,"kind")===k));
}
function automaticInstall() {
  if(!primaryGM())return Promise.resolve(false);
  if(automaticPromise)return automaticPromise;
  automaticPromise=(async()=>{
    gmOnly();
    const old=game.settings.get(ID,"installedVersion");
    if(old!==VERSION)notify(`${LABEL}: Preparing automatic installation. Leave Foundry open until complete.`);
    for(let attempt=0;attempt<2;attempt++){
      try {
        if(!primaryGM())return false;
        if(installing)await installing;
        // Create the launchers even if catalog loading is interrupted.
        await ensureLaunchers();
        await organizeJournals(ID);
        await migrateItemHierarchy(ID);
        const d=await catalog();
        if(old!==VERSION){await migrateHabitatTables(d);await migratePrivateRecords();}
        if(!old || missingContent(d)){
          notify(`${LABEL}: Installing or completing world content automatically…`);
          const installed=await install({confirmed:true,automatic:true});sessionReady=!!installed;return installed;
        }
        if(old!==VERSION)await syncArtwork();
        if(game.system?.id==="symbaroum"&&old!==VERSION){await installFindItems({id:ID,d,pageFor});await installIdentityContent();await recovery.migrateIdentities();await recovery.repairInheritedIdentityValuations(ID);await installStigmaItems((await catalog()).corruption??[]);}
        if(game.settings.get(ID,"installedVersion")!==VERSION){
          await game.settings.set(ID,"installedVersion",VERSION);
          notify(`${LABEL}: Updated to v${VERSION}. Your existing world content is ready.`);
        }
        sessionReady=true;return true;
      } catch(error) {
        console.error(LABEL,"Automatic installation attempt",attempt+1,error);
        if(attempt===1){fail(error);return false;}
        notify(`${LABEL}: Installation interrupted. Retrying automatically…`);
        catalogPromise=artworkCatalogPromise=undefined;
        artworkSynced=false;
        await new Promise(resolve=>setTimeout(resolve,1000));
      }
    }
    return false;
  })().catch(e=>{fail(e);return false;}).finally(()=>{automaticPromise=undefined;});
  return automaticPromise;
}
async function launch() {
  gmOnly();
  const {launch:run,hasConsoleSession}=await import("./console.mjs");
  // Closing an existing window must not wait on the installation audit.
  if(hasConsoleSession())return run();
  if(automaticPromise && !await automaticPromise)return;
  if(installing)await installing;
  if(primaryGM()) {
    if(!sessionReady && !await automaticInstall())return;
  } else if(game.settings.get(ID,"installedVersion")!==VERSION) {
    ui.notifications.warn("Adventure Console is waiting for the active GM to finish automatic installation.");return;
  }
  return run();
}
registerPendingSource(ID);registerAdventurePending();
registerCards();
registerValuation();
registerIdentityContent();
registerDeathCards(async data=>(await import("./console.mjs")).handleV38ChatAction(data));
registerNativeDeathSync(async()=>(await import("./console.mjs")).hasConsoleSession());
registerStigmaItems(async data=>(await import("./console.mjs")).handleV38ChatAction(data));
registerRecovery(ID,{recoveryScope:()=>{let e=game.user.getFlag(ID,"symbaroumAdventureExpeditionV1")||{};if(typeof e==="string")try{e=JSON.parse(e)}catch{e={}};return game.user.id+":"+Math.max(0,Number(e.elapsedDays??e.day)||0);},roster:()=>{let e=game.user.getFlag(ID,"symbaroumAdventureExpeditionV1")||{};if(typeof e==="string")try{e=JSON.parse(e)}catch{e={}};return Array.isArray(e.roster)?worldActors(game.actors).filter(a=>e.roster.includes(a.uuid)):automaticActors(game.actors,Array.from(game.users).filter(u=>!u.isGM&&u.character).map(u=>u.character.id),e.autoExclusions??[]);}});
Hooks.once("init",()=>{
  game.settings.register(ID,"actorLinkMappings",{name:"Actor link mappings",scope:"world",config:false,type:Object,default:{},onChange:invalidateEncounterActors});
  game.settings.register(ID,"contentBaseline",{scope:"world",config:false,type:Object,default:{}});
  game.settings.register(ID,"installedVersion",{name:"Installed content version",scope:"world",config:false,type:String,default:""});
});
Hooks.on("renderChatMessageHTML",(_message,html)=>{if(game.user.isGM)activateChatItemDrag(ID,html);activateChatActorDrag(html);activateScaledQuantityRolls(ID,_message,html);
 const root=html?.[0]??html;
 for(const el of root?.querySelectorAll?.("[data-ac-actor]")??[]){el.addEventListener("click",async e=>{e.preventDefault();e.stopPropagation();const a=await fromUuid(el.dataset.acActor);if(a&&(game.user.isGM||a.testUserPermission(game.user,"OWNER")))a.sheet?.render(true);});}
 if(!game.user.isGM)return;
 if(_message.author?.isGM)for(const el of root?.querySelectorAll?.("[data-ac-reveal]")??[]){
   el.addEventListener("click",async e=>{e.preventDefault();e.stopPropagation();try{
     findIndex??=itemIndex(ID);const item=findIndex.get(el.dataset.acReveal);
     if(!item)throw Error("Install the corresponding find Item first.");
     const actor=el.dataset.discoverer?await fromUuid(el.dataset.discoverer):null;
     await recovery.reveal(ID,{key:_message.id+":"+el.dataset.acReveal+":"+Array.from(root.querySelectorAll("[data-ac-reveal]")).indexOf(el),uuid:item.uuid,quantity:1,context:el.dataset.context,discoverer:actor?.name||""});
   }catch(error){ui.notifications.warn(error.message);}});
 }

 for(const el of root?.querySelectorAll?.("[data-ac-card]")??[]){el.addEventListener("click",async e=>{e.preventDefault();try{const p=await pageFor(el.dataset.acCard);p?.parent?.sheet?.render(true,{pageId:p.id});}catch(error){ui.notifications.error(error.message);}});}
 for(const el of root?.querySelectorAll?.("[data-ac-stigma],[data-ac-stigma-choice],[data-ac-transform]")??[]){
   el.addEventListener("click",async e=>{e.preventDefault();try{const {handleV38ChatAction}=await import("./console.mjs");await handleV38ChatAction({suggestion:el.dataset.acStigma??el.dataset.acStigmaChoice,choose:!!el.dataset.acStigmaChoice,card:el.dataset.acCard,transform:el.dataset.acTransform});}catch(error){ui.notifications.error(error.message);}});
 }
});
for(const kind of ["JournalEntry","JournalEntryPage","RollTable","TableResult","Macro","Item"]){
  Hooks.on("delete"+kind,doc=>{if(!(kind==="Item"&&doc?.parent)&&(doc?.getFlag?.(ID,"kind")||doc?.getFlag?.(ID,"cardId"))){sessionReady=false;pages=tables=findIndex=undefined;}});
}
for(const event of ["createItem","updateItem"])Hooks.on(event,doc=>{if(!doc?.parent&&doc?.getFlag?.(ID,"kind")==="findItem")findIndex=undefined;});
Hooks.on("createActor",a=>initializeCurrency(a));
for(const event of ["createActor","deleteActor"])Hooks.on(event,invalidateEncounterActors);
Hooks.on("updateActor",(_actor,changes)=>{if(changes&&"name" in changes)invalidateEncounterActors();});
Hooks.once("ready",async()=>{
  invalidateEncounterActors();
  sessionReady=false;findIndex=undefined;
  game.modules.get(ID).api={install,importItems,launch,reviewContent,expeditionTimeStatus:()=>expeditionTimeStatus(),advanceIntegratedDay:async expected=>{if(!sessionReady&&primaryGM())await automaticInstall();return advanceIntegratedDay(expected);},editAutomaticExclusion:async(name,remove)=>(await import("./console.mjs")).editAutomaticExclusion(name,remove),openPartyRoster:async()=>{if(!sessionReady&&primaryGM())await automaticInstall();return (await import("./console.mjs")).openPartyRoster();},pageFor,tableFor,getPoolsForConsole,getCorruptionCatalog,getCardForConsole,getItemLinkForCard,syncIdentificationCorruption:async(effect,open)=>(await import("./console.mjs")).syncIdentificationCorruption(effect,open),placeItemLinkInHeader,linkEncounterActors,countEncounterActorMatches,getEncounterActorRevision,decorateEncounterScaling,scalingConfig,openActorAudit,actorAuditStatus};
  await automaticInstall();
  await initializeCurrency();
});


Hooks.on("renderChatMessageHTML",(m,html)=>{if(!game.user?.isGM||!m.author?.isGM)return;const root=html?.querySelector?html:html?.[0];for(const el of root?.querySelectorAll("[data-ac-death-open]")??[])el.onclick=async()=>{try{await (await import("./console.mjs")).handleV38ChatAction({deathOpen:el.dataset.acDeathOpen});}catch(e){ui.notifications.warn(e.message);}};});
