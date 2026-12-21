import {patchFindAppearance} from "./find-appearance.mjs";
import {sanitizeExistingFindItems} from "./player-item-text.mjs";
import {itemIndex, itemLinkMarkup, placeItemLinkInHeader, syncFindItemLinks, activateChatItemDrag} from "./item-links.mjs";
import {installFindItems, syncFindItemImages} from "./items.mjs";
const ID = "symbaroum-adventure-console";
const LABEL = "Symbaroum — Adventure Console";
const tableLabel = s => s.split(/(\s+|\/|&)/).map((w,i,a)=>/^\s+$|^[\/&]$/.test(w)?w:((i>0&&i<a.length-1&&/^(a|an|and|as|at|by|for|in|of|on|or|the|to|with)$/i.test(w))?w.toLowerCase():w.replace(/(^|[-–—])([a-z])/g,(_,p,c)=>p+c.toUpperCase()))).join("");
const PREFIX = "Symbaroum Adventure • ";
const VERSION = "1.1.1";
let catalogPromise, installing, importingItems, pages, tables, artworkAudit, artworkSynced=false;

function flags(values) { return {[ID]: values}; }
function flag(doc, key) { return doc.getFlag(ID, key); }
function notify(text) { ui.notifications.info(text); }
function fail(error) { console.error(LABEL, error); ui.notifications.error(`${LABEL}: ${error.message ?? error}`); }
function gmOnly() {
  if (!game.user.isGM) throw new Error("This tool is GM-only.");
  if (game.release.generation !== 13) throw new Error("This package is intended for Foundry VTT version 13.");
}
// Test actual image decoding in the running Foundry client. A server response
// alone is not enough: a missing asset can return an HTML login/error page.
function probeImage(path) {
  return new Promise(resolve=>{
    const img=new Image();
    let done=false;
    const finish=ok=>{if(done)return;done=true;clearTimeout(timer);img.onload=img.onerror=null;resolve(ok);};
    const timer=setTimeout(()=>finish(false),7000);
    img.onload=()=>finish(img.naturalWidth>0 && img.naturalHeight>0);
    img.onerror=()=>finish(false);
    img.src=path;
  });
}
async function resolveArtwork(d) {
  const illustrated=Object.values(d.cards).filter(c=>c.img);
  const guidePaths=(d.artwork?.guideFiles??[]).map(path=>`modules/${ID}/${path}`);
  const paths=[...new Set([...illustrated.flatMap(c=>[c.img,c.preferredImage].filter(Boolean)),...guidePaths])];
  notify(`Checking ${paths.length} image files on this Foundry installation…`);
  const available=new Map();
  let next=0;
  const worker=async()=>{while(next<paths.length){const path=paths[next++];available.set(path,await probeImage(path));}};
  await Promise.all(Array.from({length:Math.min(24,paths.length)},worker));
  // Retry bundled files once if a slow host or transient connection caused a timeout.
  const retry=[...new Set([...illustrated.map(c=>c.img),...guidePaths])].filter(path=>!available.get(path));
  await Promise.all(retry.map(async path=>available.set(path,await probeImage(path))));
  let fallbackCount=0,originalCount=0;
  const unavailable=guidePaths.filter(path=>!available.get(path)).map(path=>`GM User Guide screenshot (${path})`);
  for(const c of illustrated) {
    const local=c.img;
    if(c.preferredImage && available.get(c.preferredImage)){
      c.img=c.preferredImage;
      c.html=c.html.replaceAll(local,c.img);
      originalCount++;
    } else if(available.get(local)) {
      if(c.preferredImage) fallbackCount++;
    } else unavailable.push(c.title+" ("+local+")");
  }
  if(unavailable.length) {
    console.error(LABEL,"Unavailable bundled artwork:",unavailable);
    throw new Error(`${unavailable.length} card image(s) could not load, including ${unavailable[0]}. Re-extract the complete module assets and try again.`);
  }
  notify(`Artwork checked: ${illustrated.length} illustrated cards; ${originalCount} working stock illustrations retained, ${fallbackCount} local fallbacks selected.`);
  return d;
}
async function catalog() {
  if (!catalogPromise) {
    catalogPromise = fetch(`modules/${ID}/data/catalog.json`, {cache:"no-cache"}).then(async r => {
      if(!r.ok) throw new Error(`Catalog could not be loaded (HTTP ${r.status}). Check the module folder.`);
      const d=await r.json();
      if(d.version!==1 || !d.cards || !d.sheets || !d.pools) throw new Error("Invalid travel catalog.");
      return resolveArtwork(d);
    }).catch(e => {catalogPromise=undefined; throw e;});
  }
  return catalogPromise;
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
  return itemLinkMarkup(itemIndex(ID).get(cardId));
}
async function getPoolsForConsole() {
  const d=await catalog();
  return Object.fromEntries(Object.entries(d.pools).map(([key,rows])=>[key,rows.map(row=>({...row,html:d.cards[row.cardId].html}))]));
}
async function getCardForConsole(id) {
  const d=await catalog(), card=d.cards[id];
  if(!card) throw new Error(`Unknown reference card: ${id}`);
  return {cardId:id,n:card.title,html:card.html};
}
async function folder(type) {
  const existing=game.folders.find(f=>f.type===type && flag(f,"kind")==="folder");
  if(existing) return existing;
  return Folder.create({name:LABEL,type,flags:flags({kind:"folder"})});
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
async function refreshManagedPages(entry,cards) {
  const updates=[];
  for(const page of entry.pages) {
    const c=cards[flag(page,"cardId")];
    if(c?.guidePage) {
      const before=page.text?.content;
      if(typeof before==="string" && !before.includes("v1.1.1 / PACKAGE v18")) {
        // Refresh shipped instructions once on upgrade. Preserve appended notes
        // and archive noncanonical older/edited versions instead of discarding edits.
        const suffix=before.trim() ? '<details><summary>Previous Guide Page (Preserved for GM Reference)</summary>'+before+'</details>' : '';
        updates.push({_id:page.id,"text.content":c.html+suffix});
      }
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
    const d=await catalog();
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
  const existing=game.macros.find(m=>flag(m,"kind")===kind);
  if(existing) return existing;
  return Macro.create({name,type:"script",command,folder:f.id,ownership:{default:0},
    img:"icons/svg/dice-target.svg",flags:flags({kind})});
}
// Remove only the obsolete table created by this module, never a similarly named user table.
function obsoleteThalerTables() {
  return Array.from(game.tables).filter(t=>flag(t,"kind")==="table" && flag(t,"pool")==="Forgotten Thaler");
}
async function performInstall() {
  gmOnly();
  if(artworkAudit)await artworkAudit;
  catalogPromise=undefined; artworkSynced=false;
  const d=await catalog();
  notify("Creating fresh Symbaroum journals. Please leave Foundry open until installation completes.");
  const jf=await folder("JournalEntry"), tf=await folder("RollTable"), mf=await folder("Macro");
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
  if(pages.size!==Object.keys(d.cards).length) throw new Error("Journal installation is incomplete. Run the installer again.");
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
    await refreshManagedResults(table,d.cards);
  }
  for(const table of obsoleteThalerTables()) await table.delete();
  indexDocuments();
  if(tables.size!==Object.keys(d.pools).length) throw new Error("Roll table installation is incomplete. Run the installer again.");
  await ensureMacro(mf,"consoleMacro","Symbaroum — Adventure Console",`await game.modules.get("${ID}").api.launch();`);
  if(game.system?.id==="symbaroum"){
    notify("Creating 608 Symbaroum find Items. Existing Items are preserved.");
    await installFindItems({id:ID,d,pageFor});
    const linked=await syncFindItemLinks({id:ID,d});
    notify("Item links added or refreshed on "+linked.pages+" journal cards and "+linked.results+" roll table results.");
    await ensureMacro(mf,"itemMacro","Symbaroum — Import Treasure Items",`await game.modules.get("${ID}").api.importItems();`);
  } else ui.notifications.warn("Find Items were not created because this world is not using the Symbaroum system.");
  await ensureMacro(mf,"installMacro","Symbaroum — Install Missing Content",`await game.modules.get("${ID}").api.install();`);
  await game.settings.set(ID,"installedVersion",VERSION);
  artworkSynced=true;
  notify(`Symbaroum installed: ${pages.size} journal pages and ${tables.size} roll tables. Open the Symbaroum — Adventure Console macro.`);
  return true;
}
async function install({confirmed=false}={}) {
  gmOnly();
  if(installing) return installing;
  if(!confirmed) {
    const agreed=await foundry.applications.api.DialogV2.confirm({
      window:{title:"Install Symbaroum — Adventure Console"},
      content:"<p>Install the complete journal collection (including the illustrated GM User Guide), roll tables, Adventure Console, and 608 physical find Items (Curiosities, Mystical Treasures, Artifacts, Books, Monster Trophies, Debris). Existing Adventure Console imports retain their IDs when rerunning this installer. The previous Travel Console namespace is not modified. Managed roll table dice bounds, weights, and replacement settings are restored to their audited defaults; unknown extra results require GM review. The installer refreshes the managed cards and Item descriptions, and removes only the obsolete module-created Forgotten Thaler roll table if present.</p><p>Installation can take a few minutes. Run this again to resume an interrupted installation; existing managed pages, Items and GM notes are preserved. All illustrated cards are checked; missing stock icons are replaced by bundled artwork. Draggable Item links are added to the find cards and table results. GM narration and guidance are removed only from package Item descriptions, including tagged inventory copies; original journals and GM chat cards retain that text. All find journal and chat cards receive the same Appearance as the Item sheet. Existing custom appearance notes are retained separately.</p>",
      rejectClose:false
    });
    if(!agreed) return false;
  }
  if(installing) return installing;
  installing=performInstall().catch(e=>{fail(e);throw e;}).finally(()=>{installing=undefined;});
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
  importingItems=(async()=>{await syncArtwork();const d=await catalog();const result=await installFindItems({id:ID,d,pageFor});await syncFindItemLinks({id:ID,d});return result;})().catch(e=>{fail(e);throw e;}).finally(()=>{importingItems=undefined;});
  return importingItems;
}
async function launch() {
  gmOnly();
  if(installing) await installing;
  if(game.settings.get(ID,"installedVersion")!==VERSION) {
    const ok=await install(); if(!ok) return;
  }
  await syncArtwork();
  const {launch:run}=await import("./console.mjs");
  return run();
}
Hooks.once("init",()=>{
  game.settings.register(ID,"installedVersion",{name:"Installed content version",scope:"world",config:false,type:String,default:""});
});
Hooks.on("renderChatMessageHTML",(_message,html)=>activateChatItemDrag(ID,html));
Hooks.once("ready",async()=>{
  game.modules.get(ID).api={install,importItems,launch,pageFor,tableFor,getPoolsForConsole,getCardForConsole,getItemLinkForCard,placeItemLinkInHeader};
  if(!game.user.isGM || (game.users.activeGM && game.users.activeGM.id!==game.user.id)) return;
  if(game.settings.get(ID,"installedVersion")!==VERSION) {
    try { await install(); } catch(e) { console.error(LABEL,e); }
  } else {
    try { await syncArtwork(); } catch(e) { fail(e); }
  }
});
