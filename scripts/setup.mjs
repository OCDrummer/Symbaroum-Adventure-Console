import {patchFindAppearance} from "./find-appearance.mjs";
import {sanitizeExistingFindItems} from "./player-item-text.mjs";
import {itemIndex, itemLinkMarkup, placeItemLinkInHeader, syncFindItemLinks, activateChatItemDrag} from "./item-links.mjs";
import {installFindItems, syncFindItemImages} from "./items.mjs";
const ID = "symbaroum-adventure-console";
const LABEL = "Symbaroum — Adventure Console";
const tableLabel = s => s.split(/(\s+|\/|&)/).map((w,i,a)=>/^\s+$|^[\/&]$/.test(w)?w:((i>0&&i<a.length-1&&/^(a|an|and|as|at|by|for|in|of|on|or|the|to|with)$/i.test(w))?w.toLowerCase():w.replace(/(^|[-–—])([a-z])/g,(_,p,c)=>p+c.toUpperCase()))).join("");
const PREFIX = "Symbaroum Adventure • ";
const VERSION = "1.1.7";
let catalogPromise, installing, importingItems, pages, tables, artworkAudit, automaticPromise, artworkSynced=false;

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
function upgradeGuideText(html) {
  const startNote="The Start of Search Day 1 card announces four searching PCs and four finds remaining before any rolls. The earlier capture below omits this new opening card. ";
  // Avoid duplicating this insertion on upgrades from versions that already contain it.
  html=html.replaceAll(startNote+startNote,startNote);
  return html.replace(/v1\.1\.[12345] \/ PACKAGE v(?:18|19|20|21|22)/g,"v1.1.6 / PACKAGE v23").replace("and accept the GM installation prompt.","and open the world as GM. Content installs automatically; wait for the completion notification.")
    .replace("Day 2 and later automatically run the test, regardless of search resolution mode. A failure triggers a raw habitat check. The manual button runs an additional stationary test without advancing the day.","Day 2 and later automatically run the test, regardless of search resolution mode, unless Skip Automatic Stationary Discreet Tests is enabled. This per-GM preference is saved; manual stationary tests remain available. A failure triggers a raw habitat check. The manual button runs an additional stationary test without advancing the day.")
    .replace("Click Resolve Search Day. Each recovered find immediately","Click Resolve Search Day. A Start of Search Day card shows the ruin, starting finds remaining, participating PC count (or the entered successful Vigilant test count), and whether the Day 2+ automatic stationary test is required or skipped. It appears before the rolls. Each recovered find immediately")
    .replace("Ari and Boru pass their Vigilant tests,",(phrase,offset,whole)=>whole.includes(startNote)?phrase:startNote+phrase)
    .replace("On Day 2 and later, the console automatically runs the stationary Discreet test before the search rolls.","The Start of Search Day 2 card announces two finds remaining, four searching PCs and the required stationary test. The earlier capture below omits the opening card. On Day 2 and later, the console automatically runs the stationary Discreet test before the search rolls unless the GM disables automatic tests. This example uses the default enabled setting.")
    .replace("Selected PC and Discreet score · Automatic from Day 2<br/>Manual Stationary Discreet Test</div></div>","Selected PC and Discreet score<br/>Manual Stationary Discreet Test</div></div><div style=\"font-size:12px;margin:4px 0;\">☑ Automatically Roll Stationary Discreet Tests</div>")
    .replace("Day 2 and later automatically run the test, regardless of search resolution mode, unless Skip Automatic Stationary Discreet Tests is enabled. This per-GM preference is saved; manual stationary tests remain available.","Day 2 and later automatically run the test, regardless of search resolution mode, when Automatically Roll Stationary Discreet Tests is checked immediately above Resolve Search Day (default). Uncheck it to skip automatic tests. This per-GM preference is saved; manual stationary tests remain available independently.");
}
function refreshGuideHTML(before,c) {
  if(typeof before!=="string" || before.includes("v1.1.7 / PACKAGE v24")) return before;
  const prior=c.previousGuideHTML;
  // Update unmodified prior pages; preserve appended notes and archive other edits.
  const normalized=upgradeGuideText(before);
  for(const candidate of [before,normalized]) {
    if(prior && candidate.startsWith(prior)) return c.html+candidate.slice(prior.length);
  }
  const suffix=before.trim() ? '<details><summary>Previous Guide Page (Preserved for GM Reference)</summary>'+before+'</details>' : '';
  return c.html+suffix;
}
async function refreshManagedPages(entry,cards) {
  const updates=[];
  for(const page of entry.pages) {
    const c=cards[flag(page,"cardId")];
    if(c?.guidePage) {
      const before=page.text?.content,after=refreshGuideHTML(before,c);
      if(typeof after==="string" && before!==after) updates.push({_id:page.id,"text.content":after});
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
async function ensureLaunchers() {
  const mf=await folder("Macro");
  await ensureMacro(mf,"consoleMacro","Symbaroum — Adventure Console",`await game.modules.get("${ID}").api.launch();`);
  await ensureMacro(mf,"installMacro","Symbaroum — Install Missing Content",`await game.modules.get("${ID}").api.install();`);
  return mf;
}
async function performInstall({automatic=false}={}) {
  gmOnly();
  if(artworkAudit)await artworkAudit;
  if(!automatic)catalogPromise=undefined;
  artworkSynced=false;
  const mf=await ensureLaunchers();
  const d=await catalog();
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
  await ensureMacro(mf,"consoleMacro","Symbaroum — Adventure Console",`await game.modules.get("${ID}").api.launch();`);
  if(game.system?.id==="symbaroum"){
    notify("Creating 608 Symbaroum find Items. Existing Items are preserved.");
    await installFindItems({id:ID,d,pageFor});
    const linked=await syncFindItemLinks({id:ID,d});
    notify("Item links added or refreshed on "+linked.pages+" journal cards and "+linked.results+" roll table results.");
    await ensureMacro(mf,"itemMacro","Symbaroum — Import Treasure Items",`await game.modules.get("${ID}").api.importItems();`);
  } else ui.notifications.warn("Find Items were not created because this world is not using the Symbaroum system.");
  await ensureMacro(mf,"installMacro","Symbaroum — Install Missing Content",`await game.modules.get("${ID}").api.install();`);
  if(missingContent(d))throw new Error("Some managed content is still missing; the installation can resume automatically on reload.");
  await game.settings.set(ID,"installedVersion",VERSION);
  artworkSynced=true;
  notify(`Symbaroum installed: ${pages.size} journal pages and ${tables.size} roll tables. Open the Symbaroum — Adventure Console macro.`);
  return true;
}
async function install({confirmed=false,automatic=false}={}) {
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
  importingItems=(async()=>{await syncArtwork();const d=await catalog();const result=await installFindItems({id:ID,d,pageFor});await syncFindItemLinks({id:ID,d});return result;})().catch(e=>{fail(e);throw e;}).finally(()=>{importingItems=undefined;});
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
        const d=await catalog();
        if(!old || missingContent(d)){
          notify(`${LABEL}: Installing or completing world content automatically…`);
          return await install({confirmed:true,automatic:true});
        }
        await syncArtwork();
        if(game.settings.get(ID,"installedVersion")!==VERSION){
          await game.settings.set(ID,"installedVersion",VERSION);
          notify(`${LABEL}: Updated to v${VERSION}. Your existing world content is ready.`);
        }
        return true;
      } catch(error) {
        console.error(LABEL,"Automatic installation attempt",attempt+1,error);
        if(attempt===1){fail(error);return false;}
        notify(`${LABEL}: Installation interrupted. Retrying automatically…`);
        catalogPromise=undefined;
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
  if(automaticPromise && !await automaticPromise)return;
  if(installing)await installing;
  if(primaryGM()) {
    if(!await automaticInstall())return;
  } else if(game.settings.get(ID,"installedVersion")!==VERSION) {
    ui.notifications.warn("Adventure Console is waiting for the active GM to finish automatic installation.");return;
  }
  const {launch:run}=await import("./console.mjs");
  return run();
}
Hooks.once("init",()=>{
  game.settings.register(ID,"installedVersion",{name:"Installed content version",scope:"world",config:false,type:String,default:""});
});
Hooks.on("renderChatMessageHTML",(_message,html)=>activateChatItemDrag(ID,html));
Hooks.once("ready",async()=>{
  game.modules.get(ID).api={install,importItems,launch,pageFor,tableFor,getPoolsForConsole,getCardForConsole,getItemLinkForCard,placeItemLinkInHeader};
  await automaticInstall();
});
