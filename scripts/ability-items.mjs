// Actor-only ability templates. Never copy licensed compendium content into release files.
import {ensureItemRoot} from './item-hierarchy.mjs';
const TYPES=new Set(['ability','trait','mysticalPower','ritual','boon','burden']);
const levels=['novice','adept','master'];
const norm=s=>String(s??'').trim().toLocaleLowerCase('en');
const suffix=/\s*\((?:AC|EC)\)$/i;
const asArray=x=>Array.from(x?.contents??x??[]);
const clone=x=>structuredClone(x);
export const isAbilityTemplate=(item,id)=>TYPES.has(item.type)&&!!item.flags?.[id]?.abilityTemplate;
export function matchesAbility(source,expected,id){
 const meta=expected.flags?.[id]?.abilityTemplate;
 if(!meta||meta.homebrew||source.type!==expected.type||suffix.test(source.name))return false;
 if(source.flags?.['symbaroum-adventure-console']?.abilityTemplate||source.flags?.['symbaroum-encounter-console']?.abilityTemplate)return false;
 if(norm(source.name)!==norm(meta.name))return false;
 // For native rules that have reference keys, do not borrow a conflicting variant.
 if(meta.reference&&norm(source.system?.reference)!==norm(meta.reference))return false;
 if(levels.some(k=>expected.system?.[k]?.isActive&&!source.system?.[k]))return false;
 return true;
}
export function nativeCopy(source,expected){
 const data=source.toObject?source.toObject():clone(source);
 for(const k of ['_id','folder','ownership','pack','_stats','sort'])delete data[k];
 // Preserve the user's flags, effect data, mechanics and original descriptions.
 if(levels.some(k=>expected.system?.[k]?.isActive)){
  for(const k of levels)if(data.system?.[k])data.system[k].isActive=!!expected.system?.[k]?.isActive;
 }else if(expected.system?.level!=null)data.system.level=expected.system.level;
 return data;
}
export async function findNativeAbility(expected,id){
 for(const item of asArray(game.items??game.collections?.get("Item")))if(matchesAbility(item,expected,id))return item;
 for(const pack of asArray(game.packs)){
  if(pack.documentName!=='Item')continue;
  try{
   const index=await pack.getIndex({fields:['name','type','system.reference']});
   for(const row of asArray(index)){
    if(norm(row.name)!==norm(expected.flags[id].abilityTemplate.name)||row.type!==expected.type)continue;
    const doc=await pack.getDocument(row._id);
    if(doc&&matchesAbility(doc,expected,id))return doc;
   }
  }catch(e){console.warn('Console: could not inspect Item pack',pack.collection,e.message);}
 }
 return null;
}
async function masterFolder(id,homebrew){
 const root=await ensureItemRoot(id),folders=()=>asArray(game.folders);
 const ensure=async(parent,key,name)=>{
  let f=folders().find(f=>f.type==='Item'&&f.getFlag(id,'abilityFolder')===key&&(f.folder?.id??f.folder)===parent.id);
  return f??Folder.create({name,type:'Item',folder:parent.id,flags:{[id]:{abilityFolder:key}}});
 };
 const base=await ensure(root,'root',(id.includes('encounter')?'Encounter':'Adventure')+' Console Abilities & Traits');
 return homebrew?ensure(base,'homebrew','Homebrew'):base;
}
export async function resolveActorAbility(expected,id){
 if(!isAbilityTemplate(expected,id))return expected;
 const meta=expected.flags[id].abilityTemplate;
 const existing=await findNativeAbility(expected,id);
 if(existing)return nativeCopy(existing,expected);
 const folder=await masterFolder(id,meta.homebrew);
 // A master is unique to its canonical rule and variant; selected levels remain on actor copies.
 const key=[expected.type,meta.name,meta.reference??'',meta.variant??'',meta.homebrew?'homebrew':'canonical'].join('|');
 let master=asArray(game.items??game.collections?.get("Item")).find(i=>i.getFlag?.(id,'abilityMaster')===key);
 if(!master){
  const data=clone(expected);delete data._id;
  data.folder=folder.id;data.ownership={default:0};
  data.flags={...data.flags,[id]:{...data.flags[id],abilityMaster:key}};
  master=await CONFIG.Item.documentClass.create(data);
 }
 const copy=nativeCopy(master,expected);
 // A fallback master retains its provenance. Prevent a master marker on an embedded item.
 delete copy.flags[id].abilityMaster;
 copy.flags[id].abilityTemplate=clone(meta);
 return copy;
}
export async function resolveActorItems(items,id){
 const result=[];
 for(const i of items??[])result.push(await resolveActorAbility(i,id));
 return result;
}
