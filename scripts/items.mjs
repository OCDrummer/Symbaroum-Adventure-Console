import {variableTemplate} from "./value-rolls.mjs";
import {ensureItemRoot,ensureItemParent} from "./item-hierarchy.mjs";
import {sanitizeExistingFindItems,loadFindItemCatalog} from "./player-item-text.mjs";
/* World Items from the existing journal catalog. No separate artifact Item type:
 * Symbaroum 6.1.x uses armor, weapon and equipment with the native isArtifact flag.
 * Import is additive, keyed by immutable card ID, and safe to rerun. */
const categories=["Curiosities","Mystical Treasures","Artifacts","Books","Monster Trophies","Debris"];
function decodeAttr(s){
  return s.replaceAll("&amp;","&").replaceAll("&quot;",'"').replaceAll("&#39;","'").replaceAll("&#x27;","'").replaceAll("&lt;","<").replaceAll("&gt;",">");
}
function journalImage(page,card){
  const match=page.text?.content?.match(/<img\b[^>]*?\s+src\s*=\s*(["'])(.*?)\1/i);
  return match?.[2] ? decodeAttr(match[2]) : card.img;
}
function findFlags(id,item){return item.flags?.[id] ?? {};}
async function itemFolder(id,name,parent,category){
  let f=game.folders.find(f=>f.type==="Item"&&f.getFlag(id,"kind")==="findItemFolder"&&f.getFlag(id,"category")===category);
  if(!f)f=await Folder.create({name,type:"Item",...(parent?{folder:parent.id}:{}),flags:{[id]:{kind:"findItemFolder",category}}});
  return f;
}
function ownedImage(item,card,flag){
  return item.img===flag.importedImage || [card.img,card.bundledImage,card.preferredImage].filter(Boolean).includes(item.img);
}
async function refreshFindImages(id,d,pageFor,existing){
  const updates=[];
  for(const item of existing){
    const f=findFlags(id,item), card=d.cards[f.cardId];
    if(!card?.img || !ownedImage(item,card,f)) continue;
    const page=await pageFor(f.cardId), img=journalImage(page,card);
    if(img && img!==item.img)updates.push({_id:item.id,img,[`flags.${id}.importedImage`]:img});
  }
  for(let i=0;i<updates.length;i+=30)await Item.updateDocuments(updates.slice(i,i+30));
}
export async function syncFindItemImages({id,d,pageFor}){
  if(game.system?.id!=="symbaroum")return;
  const existing=Array.from(game.items).filter(i=>i.getFlag(id,"kind")==="findItem");
  if(existing.length)await refreshFindImages(id,d,pageFor,existing);
}
export async function installFindItems({id,d,pageFor}){
  if(game.system?.id!=="symbaroum")throw Error("Find Items require the Symbaroum game system.");
  const data=(await loadFindItemCatalog(id)).items;
  // Verify complete catalog and journal references before creating world Items.
  const expected=categories.flatMap(c=>d.sheets[c]);
  if(expected.length!==608 || expected.some(cid=>!data[cid]))throw Error("The find Item catalog does not match the journal catalog.");
  const byId=new Map();
  for(const cid of expected){
    const card=d.cards[cid],page=await pageFor(cid);
    const img=journalImage(page,card);
    if(!img)throw Error("Find card has no illustration: "+card.title);
    byId.set(cid,{card,page,img});
  }
  const root=await itemFolder(id,"Symbaroum Adventure Finds",null,"root");
  const folders={};
  for(const category of categories)folders[category]=await itemFolder(id,category,root,category);
  const existing=Array.from(game.items).filter(i=>i.getFlag(id,"kind")==="findItem");
  const known=new Set(existing.map(i=>i.getFlag(id,"cardId")));
  const missing=[];
  for(const cid of expected){
    if(known.has(cid))continue;
    const {card,page,img}=byId.get(cid), spec=data[cid];
    const system=variableTemplate(structuredClone(spec.system));
    missing.push({name:spec.name??card.title,type:spec.type,img,folder:folders[card.sheet].id,system,ownership:{default:0},
      flags:{[id]:{kind:"findItem",cardId:cid,category:card.sheet,itemSchemaVersion:2,importedImage:img}}});
  }
  for(let i=0;i<missing.length;i+=30){
    await Item.createDocuments(missing.slice(i,i+30),{renderSheet:false});
  }
  await refreshFindImages(id,d,pageFor,existing);
  await sanitizeExistingFindItems({id,d});
  const after=new Set(Array.from(game.items).filter(i=>i.getFlag(id,"kind")==="findItem").map(i=>i.getFlag(id,"cardId")));
  if(expected.some(cid=>!after.has(cid)))throw Error("Some find Items were not created. Run the Item import again.");
  ui.notifications.info(`Symbaroum Adventure Finds: ${missing.length} new Items created; ${expected.length} available in the Items directory.`);
  return {created:missing.length,total:expected.length};
}

