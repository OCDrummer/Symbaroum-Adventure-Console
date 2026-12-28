import {pairedValueRolls,variableTemplate,diceValue} from "./value-rolls.mjs";
/* Player-facing Item schema 2. Only package-tagged world and Actor inventory
 * Items are migrated; journal pages, chat and tables are not edited here.
 * Fresh data, stable card IDs, and old power names are bundled together.
 */
const SCHEMA=2;
let dataPromise;
export async function loadFindItemCatalog(id){
  if(!dataPromise){
    dataPromise=fetch(new URL("../data/item-catalog.json",import.meta.url).href,{cache:"no-cache"}).then(async r=>{
      if(!r.ok)throw Error("Item catalog could not be loaded (HTTP "+r.status+").");
      const d=await r.json();
      if(d.version!==SCHEMA||!d.items||Object.keys(d.items).length!==608||!d.legacyPowerNames)throw Error("Invalid or incomplete find Item catalog.");
      return d;
    }).catch(e=>{dataPromise=undefined;throw e;});
  }
  return dataPromise;
}
const gmLabel=/^(?:read\s+aloud(?:\s*\(original\))?|gm\s+(?:guidance|rules\s+review)|game\s+master\s+guidance|source)\s*:/i;
const generatedLabel=/^(?:appearance|published item|power\s*&\s*use|activation\s*&\s*corruption|limitations\s*&\s*costs|binding\s*&\s*restrictions|estimated value\s*\(thaler\)|value\s*\(thaler\)|value|appraisal|author|excerpt from the text|(?:good|poor) condition\s*\(thaler\)|example trophy(?:\s*\(GM suggestion\))?)\s*:/i;
const paragraphs=/<p\b[^>]*>[\s\S]*?<\/p>/gi;
const sourceUuid=/@UUID\[[^\]]+\]\{\s*Source journal card\s*\}/gi;
const sourceAnchor=/<a\b[^>]*>(?:\s*<[^>]*>\s*)*\s*Source journal card\s*(?:\s*<[^>]*>\s*)*<\/a>/gi;
function plainText(block){
  return block.replace(/<[^>]*>/g," ").replace(/&nbsp;|&#160;|&#x[aA]0;/gi," ")
    .replace(/&amp;/gi,"&").replace(/&#58;|&#x3[aA];/gi,":")
    .replace(/\s+/g," ").trim();
}
function removeSourceLinks(s){
  return s.replace(sourceUuid,"").replace(sourceAnchor,"").replace(/<p\b[^>]*>\s*<\/p>/gi,"");
}
export function sanitizeFindDescription(content,cid){
  if(typeof content!=="string"||!content)return content;
  return removeSourceLinks(content.replace(paragraphs,block=>{
    const plain=plainText(block);
    if(gmLabel.test(plain))return "";
    if(cid?.startsWith("Monster Trophies:")&&plain.startsWith("Inventory: Rename the awarded copy"))return "";
    return block;
  }));
}
const legacySpecial=new Set([
 "Among the rubble, you uncover fragments of old pottery, weathered stone and corroded metal fittings. Little of it is remarkable, but a patient buyer may pay for the salvage.",
 "A handful of tarnished coins lies hidden beneath the debris. Though blackened with age, the silver is still good.",
 "Ordinary coinage; no mystical properties. Homebrew optional standalone find; not on the roll tables.",
 "Ordinary coinage; no mystical properties.",
 "Ordinary salvage; no mystical properties."
]);
function migrateDescription(content,cid,canonical,oldVersion){
  const sanitized=sanitizeFindDescription(content??"",cid);
  // Fresh schema-2 copies are already correct; do not reset later player edits.
  if(oldVersion>=SCHEMA)return sanitized;
  // Preserve freeform custom text, apart from explicitly replaced generated
  // fields and the old exact salvage/coin discovery narrative.
  const notes=sanitized.replace(paragraphs,block=>{
    const plain=plainText(block);
    return generatedLabel.test(plain)||legacySpecial.has(plain)? "" : block;
  }).trim();
  return canonical+(notes?notes:"");
}
function taggedCard(item,id,allowed){
  const flags=item.flags?.[id]??item._source?.flags?.[id];
  return flags?.kind==="findItem"&&allowed.has(flags.cardId)?flags:null;
}
function updatesFor(collection,id,allowed,data,world=false){
  const updates=[];
  for(const item of collection??[]){
    const flags=taggedCard(item,id,allowed);
    if(!flags)continue;
    const cid=flags.cardId,spec=data.items[cid].system,version=Number(flags.itemSchemaVersion??0);
    const update={_id:item.id};
    const before=item.system?.description,after=pairedValueRolls(migrateDescription(before,cid,spec.description,version));
    if(after!==before)update["system.description"]=after;
    if(world&&diceValue.test(String(spec.cost??"").trim())){
      const cost=String(item.system?.cost??"").trim();
      if(!cost||cost===String(spec.cost)||cid==="Curiosities:7"&&cost==="24"){
        const normalized=variableTemplate({...item.system,description:after},spec.cost);
        if(normalized.cost!==cost)update["system.cost"]=normalized.cost;
        if(normalized.description!==before)update["system.description"]=normalized.description;
      }
    }
    if(version<SCHEMA){
      const current=item.system?.power??{};
      const normalizedName=p=>String(p?.name??"").trim().toLowerCase();
      const canonical=Object.values(spec.power).map(p=>structuredClone(p));
      const knownNames=new Set([...(data.legacyPowerNames[cid]??[]).map(n=>n.toLowerCase()),...canonical.map(normalizedName)]);
      // Preserve independently added powers; replace the old generated rows
      // (including obsolete combined rows) and drop empty default power slots.
      for(const entry of Object.values(current)){
        const name=normalizedName(entry);
        if(name&&!knownNames.has(name)){canonical.push(structuredClone(entry));knownNames.add(name);}
      }
      const next=Object.fromEntries(canonical.map((p,i)=>[String(i),p]));
      if(item.system?.isArtifact!==Boolean(canonical.length))update["system.isArtifact"]=Boolean(canonical.length);
      for(const [key,p] of Object.entries(next)){
        if(JSON.stringify(p)!==JSON.stringify(current[key]))update["system.power."+key]=p;
      }
      for(const key of Object.keys(current))if(!(key in next))update["system.power.-="+key]=null;
      update[`flags.${id}.itemSchemaVersion`]=SCHEMA;
    }
    if(Object.keys(update).length>1)updates.push(update);
  }
  return updates;
}
export async function sanitizeExistingFindItems({id,d}){
  if(game.system?.id!=="symbaroum"||!game.user?.isGM)return {world:0,owned:0,errors:[]};
  const data=await loadFindItemCatalog(id);
  const allowed=new Set(["Curiosities","Mystical Treasures","Artifacts","Books","Monster Trophies","Debris"].flatMap(s=>d.sheets[s]??[]));
  const world=updatesFor(game.items,id,allowed,data,true);
  for(let i=0;i<world.length;i+=30)await Item.updateDocuments(world.slice(i,i+30));
  // Search only package-tagged Items. Keep quantity, cost, state, bonus,
  // artwork, name and other fields on both world and owned copies.
  const actors=new Map(),errors=[];
  for(const a of game.actors??[])if(a?.uuid)actors.set(a.uuid,a);
  for(const scene of game.scenes??[])for(const token of scene.tokens??[]){
    if(token.actorLink)continue;
    try{const a=token.actor;if(a?.uuid)actors.set(a.uuid,a);}
    catch(e){errors.push("Token "+(token.name??token.id)+": "+(e?.message??e));}
  }
  let owned=0;
  for(const a of actors.values()){
    const updates=updatesFor(a.items,id,allowed,data);
    for(let i=0;i<updates.length;i+=30){
      try{const batch=updates.slice(i,i+30);await a.updateEmbeddedDocuments("Item",batch);owned+=batch.length;}
      catch(e){errors.push("Actor "+(a.name??a.uuid)+": "+(e?.message??e));}
    }
  }
  if(world.length||owned)ui.notifications.info("Updated player-facing descriptions and powers on "+world.length+" world find Items and "+owned+" inventory copies.");
  if(errors.length){console.warn("Symbaroum: some inventory Items could not be migrated",errors);ui.notifications.warn("Some package inventory copies could not be updated. See the console; the migration retries on reload.");}
  return {world:world.length,owned,errors};
}

