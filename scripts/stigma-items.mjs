const ID="symbaroum-adventure-console";
const collection=c=>Array.from(c?.contents??c??[]);
const flag=(d,k)=>d?.getFlag?.(ID,k);
export function stigmaMaster(id){return collection(globalThis.game?.items).find(x=>flag(x,"stigmaTemplate")===id);}
export async function installStigmaItems(catalog){
 if(!game.user.isGM||game.system?.id!=="symbaroum")return;
 let folder=collection(game.folders).find(f=>f.type==="Item"&&flag(f,"stigmaFolder"));
 if(!folder)folder=await Folder.create({name:"Stigmas",type:"Item",flags:{[ID]:{stigmaFolder:true}}});
 const updates=collection(game.items).filter(i=>flag(i,"stigmaTemplate")&&!i.name.startsWith("Stigma: ")).map(i=>({_id:i.id,name:"Stigma: "+i.name}));if(updates.length&&Item.updateDocuments)await Item.updateDocuments(updates);
 const data=catalog.filter(e=>e.kind==="stigma").filter(e=>!stigmaMaster(e.id)).map(e=>({name:"Stigma: "+e.title,img:e.img,type:"trait",folder:folder.id,ownership:{default:0},system:{marker:true,description:e.description,reference:"Stigma"},flags:{[ID]:{stigmaTemplate:e.id}}}));
 for(let i=0;i<data.length;i+=20)await Item.createDocuments(data.slice(i,i+20));
 const types=["Weak Disease","Moderate Disease","Strong Disease","Spite Sickness","Glint Infestation","Spite Infestation","Other"];
 let cf=collection(game.folders).find(f=>f.type==="Item"&&flag(f,"conditionFolder"));
 if(!cf)cf=await Folder.create({name:"Conditions",type:"Item",flags:{[ID]:{conditionFolder:true}}});
 const existing=new Set(collection(game.items).map(i=>flag(i,"conditionTemplate")));
 const missing=types.filter(type=>!existing.has(type)).map(type=>({name:"Condition: "+(type==="Other"?"GM Tracked":type),type:"trait",img:"icons/svg/poison.svg",folder:cf.id,ownership:{default:0},system:{marker:true,description:"Drag this GM reference onto a party member's sheet to open the Diseases and Infestations editor. Choose the infection, daily resolution and reveal settings before assigning.",reference:"Condition"},flags:{[ID]:{conditionTemplate:type}}}));
 if(missing.length)await Item.createDocuments(missing);
}
export async function embedStigma(actor,e,assignment,metadata={}){
 if(!actor?.createEmbeddedDocuments||game.system?.id!=="symbaroum")return;
 const existing=collection(actor.items).find(i=>flag(i,"stigmaAssignment")===assignment);const state={permanent:!!metadata.permanent,expires:metadata.expires??null,override:!!metadata.override};if(existing){if(existing.update)await existing.update({name:"Stigma: "+e.title,["flags."+ID+".stigmaState"]:state});return;}
 await actor.createEmbeddedDocuments("Item",[{name:"Stigma: "+e.title,type:"trait",img:e.img,system:{marker:true,description:e.description,reference:"Stigma"},flags:{[ID]:{stigmaAssignment:assignment,stigmaCatalog:e.id,stigmaState:state}}}]);
}
export async function deleteStigma(actor,assignment){
 const ids=collection(actor?.items).filter(i=>flag(i,"stigmaAssignment")===assignment).map(i=>i.id);
 if(ids.length&&actor?.deleteEmbeddedDocuments)await actor.deleteEmbeddedDocuments("Item",ids);
}
export function stigmaLink(e,image=false){
 const m=stigmaMaster(e.id);if(!m)return image?'':e.title;
 const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 return '<a data-stigma-item="'+esc(m.uuid)+'" draggable="true" title="Click to open Stigma; drag to character sheet" style="text-decoration:underline">'+(image?'<img src="'+esc(e.img)+'" alt="" style="width:26px;height:26px;object-fit:cover">':esc(e.title))+'</a>';
}
export function bindStigmaLinks(root){
 if(!game.user.isGM)return;
 for(const el of root?.querySelectorAll?.("[data-stigma-item],[data-stigma-handle]")??[]){
  if(el.dataset.stigmaBound)continue;el.dataset.stigmaBound="true";
  const uuid=el.dataset.stigmaItem??el.dataset.stigmaHandle;
  el.draggable=true;el.addEventListener("dragstart",e=>{e.stopPropagation();e.dataTransfer?.setData("text/plain",JSON.stringify({type:"Item",uuid,symbaroumStigma:true}));});
  el.addEventListener("click",async e=>{e.stopPropagation();e.preventDefault();if(el.dataset.stigmaItem)(await fromUuid(uuid))?.sheet?.render(true);});
 }
}
export function registerStigmaItems(handle){
 Hooks.on("renderChatMessageHTML",(_m,html)=>{const root=html?.[0]??html;bindStigmaLinks(root);if(!game.user.isGM){for(const el of root?.querySelectorAll?.("[data-ac-stigma-status],[data-ac-stigma-reveal],[data-ac-stigma-assign]")??[])el.remove();return;}if(!_m.author?.isGM)return;for(const el of root?.querySelectorAll?.('[data-ac-stigma-reveal],[data-ac-stigma-assign]')??[]){el.onclick=e=>{e.preventDefault();e.stopPropagation();Promise.resolve(handle(el.dataset.acStigmaReveal?{stigmaReveal:el.dataset.acStigmaReveal}:{stigmaAssign:el.dataset.acStigmaAssign})).catch(err=>ui.notifications.warn(err.message));};}for(const el of root.querySelectorAll?.("[data-ac-condition-type]")??[]){el.addEventListener("dragstart",e=>{e.stopPropagation();e.dataTransfer?.setData("text/plain",JSON.stringify({type:"Item",symbaroumCondition:el.dataset.acConditionType}));});}});
 Hooks.on("dropActorSheetData",(actor,_sheet,data)=>{
  if(!game.user.isGM||data?.type!=="Item")return;
  const master=collection(game.items).find(x=>x.uuid===data.uuid),id=flag(master,"stigmaTemplate"),condition=flag(master,"conditionTemplate")??data.symbaroumCondition;
  if(condition){Promise.resolve(handle({conditionDrop:{actorUuid:actor.uuid,type:condition}})).catch(e=>ui.notifications.warn(e.message));return false;}
  if(!id)return;
  Promise.resolve(handle({stigmaDrop:{actorUuid:actor.uuid,catalogId:id}})).catch(e=>ui.notifications.warn(e.message));
  return false;
 });
}

