import {ensureItemRoot} from "./item-hierarchy.mjs";
const AC="symbaroum-adventure-console";
const EC="symbaroum-encounter-console";
export const DENOMS=["Orteg","Shilling","Thaler"];
export const denomination=name=>DENOMS.find(d=>name==="Currency - "+d);
const list=c=>Array.from(c?.contents??c??[]);
export const isPC=a=>!a?.isToken&&["player","character","pc"].includes(String(a?.type).toLowerCase());
const shared=globalThis[Symbol.for("symbaroum.currency.queue.v2")]??={queue:Promise.resolve()};
globalThis[Symbol.for("symbaroum.currency.queue.v2")]=shared;
export function currencySerial(fn){const task=shared.queue.then(fn);shared.queue=task.catch(()=>{});return task;}
const owner=()=>game.modules?.get(AC)?.active?AC:EC;
async function currencyFolder(id){const root=await ensureItemRoot(id);return list(game.folders).find(f=>f.type==="Item"&&f.getFlag(id,"currencyFolder")===true)??Folder.create({type:"Item",name:"Currency",folder:root.id,flags:{[id]:{currencyFolder:true}}});}
export async function currencyMaster(d,source=owner()){
 if(!DENOMS.includes(d))throw Error("Unknown currency.");
 const name="Currency - "+d;
 let item=list(game.items).find(i=>i.name===name&&i.type==="equipment");
 if(!item){const folder=globalThis.Folder&&game.folders?await currencyFolder(source):null;item=await Item.create({name,...(folder?{folder:folder.id,flags:{[source]:{currencyTemplate:d}}}:{}),type:"equipment",img:d==="Thaler"?"icons/commodities/currency/coin-embossed-crown-gold.webp":"icons/svg/coins.svg",ownership:{default:0},system:{number:0,cost:"0",description:"<p>"+d+" currency.</p>",state:"other",isArtifact:false}});}
 return item;
}
export async function currencyEntry(actor,d){
 if(!actor||actor.isToken||!/^Actor\.[^.]+$/.test(actor.uuid??"")||typeof actor.createEmbeddedDocuments!=="function")throw Error("Currency requires a persistent world Actor with an inventory.");
 const name="Currency - "+d;
 const entries=list(actor.items).filter(i=>i.name===name&&i.type==="equipment");
 if(entries.length>1)return reconcileCurrencyEntries(actor,entries);
 if(entries.length)return entries[0];
 const master=await currencyMaster(d),data=master.toObject();
 for(const k of ["_id","folder","ownership","_stats","sort","pack","flags"])delete data[k];
 data.system={...data.system,number:0};return (await actor.createEmbeddedDocuments("Item",[data],{renderSheet:false}))[0];
}
// Keep the first physical entry and all transaction receipts. A merge marker makes a
// retry after a failed deletion idempotent. Conflicting receipts or invalid values
// are not guessed at, and are surfaced for review.
export async function reconcileCurrencyEntries(actor,entries){
 const [primary,...extras]=entries;
 const receipts={...(primary.getFlag?.(AC,"currencyReceipts")??{})};
 const merged={...(primary.getFlag?.(AC,"currencyMerged")??{})};
 let total=Number(primary.system.number);
 if(!Number.isSafeInteger(total)||total<0)throw Error("Invalid currency balance");
 for(const item of extras){
  const n=Number(item.system.number);
  if(!Number.isSafeInteger(n)||n<0)throw Error("Invalid duplicate currency balance");
  if(Object.hasOwn(merged,item.id)){if(merged[item.id]!==n)throw Error("Previously merged entry changed; review manually");continue;}
  for(const [key,value] of Object.entries(item.getFlag?.(AC,"currencyReceipts")??{})){
   if(Object.hasOwn(receipts,key))throw Error("Duplicate currency receipt; review balances manually");
   receipts[key]=value;
  }
  total+=n;if(!Number.isSafeInteger(total))throw Error("Currency balance too large");
  merged[item.id]=n;
 }
 await primary.update({"system.number":total,["flags."+AC+".currencyReceipts"]:receipts,["flags."+AC+".currencyMerged"]:merged});
 await actor.deleteEmbeddedDocuments("Item",extras.map(i=>i.id),{renderSheet:false});
 return primary;
}
export async function initializeCurrency(actor=null){
 if(!game.user?.isGM||game.system?.id!=="symbaroum"||!globalThis.Item?.create)return;
 const gms=list(game.users).filter(u=>u.active&&u.isGM).sort((a,b)=>a.id.localeCompare(b.id));
 if(gms.length&&gms[0].id!==game.user.id)return;
 return currencySerial(async()=>{if(!actor)for(const d of DENOMS)await currencyMaster(d);for(const a of actor?[actor]:list(game.actors))if(isPC(a))for(const d of DENOMS)try{await currencyEntry(a,d);}catch(e){console.warn("Symbaroum currency setup",e);globalThis.ui?.notifications?.warn?.(a.name+" — "+e.message);}});
}
export async function changeCurrency(actor,d,delta,receipt){
 return currencySerial(async()=>{
  const i=await currencyEntry(actor,d),old=Number(i.system.number),receipts=i.getFlag?.(AC,"currencyReceipts")??{};
  if(Object.hasOwn(receipts,receipt))return i;
  if(!Number.isSafeInteger(delta)||!Number.isSafeInteger(old)||!Number.isSafeInteger(old+delta)||old+delta<0)throw Error("Insufficient or invalid "+d+" balance; correct manually.");
  await i.update({"system.number":old+delta,["flags."+AC+".currencyReceipts."+receipt]:delta});
  return i;
 });
}
