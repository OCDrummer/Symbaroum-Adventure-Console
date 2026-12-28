const AC="symbaroum-adventure-console";
export const DENOMS=["Orteg","Shilling","Thaler"];
export const denomination=name=>DENOMS.find(d=>name==="Currency - "+d);
const list=c=>Array.from(c?.contents??c??[]);
export const isPC=a=>!a?.isToken&&["player","character","pc"].includes(String(a?.type).toLowerCase())&&a.name!=="Party";
let queue=Promise.resolve();
export function currencySerial(fn){const task=queue.then(fn);queue=task.catch(()=>{});return task;}
export async function currencyMaster(d){
 if(!DENOMS.includes(d))throw Error("Unknown currency.");
 const name="Currency - "+d;
 let item=list(game.items).find(i=>i.name===name&&i.type==="equipment");
 if(!item)item=await Item.create({name,type:"equipment",img:d==="Thaler"?"icons/commodities/currency/coin-embossed-crown-gold.webp":"icons/svg/coins.svg",ownership:{default:0},system:{number:0,cost:"0",description:"<p>"+d+" currency.</p>",state:"other",isArtifact:false}});
 return item;
}
export async function currencyEntry(actor,d){
 if(!isPC(actor))throw Error("Currency is awarded to player characters.");
 const name="Currency - "+d;
 const entries=list(actor.items).filter(i=>i.name===name&&i.type==="equipment");
 if(entries.length>1)throw Error("Multiple "+name+" entries; merge manually before awarding currency.");
 if(entries.length)return entries[0];
 const master=await currencyMaster(d),data=master.toObject();
 for(const k of ["_id","folder","ownership","_stats","sort","pack","flags"])delete data[k];
 data.system={...data.system,number:0};return (await actor.createEmbeddedDocuments("Item",[data],{renderSheet:false}))[0];
}
export async function initializeCurrency(actor=null){
 if(!game.user?.isGM||game.system?.id!=="symbaroum"||!globalThis.Item?.create)return;
 const gms=list(game.users).filter(u=>u.active&&u.isGM).sort((a,b)=>a.id.localeCompare(b.id));
 if(gms.length&&gms[0].id!==game.user.id)return;
 return currencySerial(async()=>{for(const a of actor?[actor]:list(game.actors))if(isPC(a))for(const d of DENOMS)try{await currencyEntry(a,d);}catch(e){console.warn("Adventure currency setup",e);}});
}
export async function changeCurrency(actor,d,delta,receipt){
 return currencySerial(async()=>{
  const i=await currencyEntry(actor,d),old=Number(i.system.number),receipts=i.getFlag?.(AC,"currencyReceipts")??{};
  if(Object.hasOwn(receipts,receipt))return i;
  if(!Number.isSafeInteger(delta)||!Number.isSafeInteger(old)||old+delta<0)throw Error("Insufficient or invalid "+d+" balance; correct manually.");
  await i.update({"system.number":old+delta,["flags."+AC+".currencyReceipts."+receipt]:delta});
  return i;
 });
}
