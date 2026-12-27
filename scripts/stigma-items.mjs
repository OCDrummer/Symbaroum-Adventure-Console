const ID="symbaroum-adventure-console";
const collection=c=>Array.from(c?.contents??c??[]);
const flag=(d,k)=>d?.getFlag?.(ID,k);
export function stigmaMaster(id){return collection(globalThis.game?.items).find(x=>flag(x,"stigmaTemplate")===id);}
export async function installStigmaItems(catalog){
 if(!game.user.isGM||game.system?.id!=="symbaroum")return;
 let folder=collection(game.folders).find(f=>f.type==="Item"&&flag(f,"stigmaFolder"));
 if(!folder)folder=await Folder.create({name:"Stigmas",type:"Item",flags:{[ID]:{stigmaFolder:true}}});
 const data=catalog.filter(e=>e.kind==="stigma").filter(e=>!stigmaMaster(e.id)).map(e=>({name:e.title,img:e.img,type:"trait",folder:folder.id,ownership:{default:0},system:{marker:true,description:e.description,reference:"Stigma"},flags:{[ID]:{stigmaTemplate:e.id}}}));
 for(let i=0;i<data.length;i+=20)await Item.createDocuments(data.slice(i,i+20));
}
export async function embedStigma(actor,e,assignment){
 if(!actor?.createEmbeddedDocuments||game.system?.id!=="symbaroum")return;
 if(collection(actor.items).some(i=>flag(i,"stigmaAssignment")===assignment))return;
 await actor.createEmbeddedDocuments("Item",[{name:e.title,type:"trait",img:e.img,system:{marker:true,description:e.description,reference:"Stigma"},flags:{[ID]:{stigmaAssignment:assignment,stigmaCatalog:e.id}}}]);
}
export async function deleteStigma(actor,assignment){
 const ids=collection(actor?.items).filter(i=>flag(i,"stigmaAssignment")===assignment).map(i=>i.id);
 if(ids.length&&actor?.deleteEmbeddedDocuments)await actor.deleteEmbeddedDocuments("Item",ids);
}
export function stigmaLink(e){
 const m=stigmaMaster(e.id);if(!m)return e.title;
 const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 return '<a data-stigma-item="'+esc(m.uuid)+'" draggable="true" title="Click to View Stigma">'+esc(e.title)+'</a> <span draggable="true" data-stigma-handle="'+esc(m.uuid)+'" title="Drag Stigma to Character Sheet"><i class="fa-solid fa-grip-vertical"></i></span>';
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
 Hooks.on("renderChatMessageHTML",(_m,html)=>bindStigmaLinks(html?.[0]??html));
 Hooks.on("dropActorSheetData",(actor,_sheet,data)=>{
  if(!game.user.isGM||!data.symbaroumStigma)return;
  const master=collection(game.items).find(x=>x.uuid===data.uuid),id=flag(master,"stigmaTemplate");
  if(id)Promise.resolve(handle({stigmaDrop:{actorUuid:actor.uuid,catalogId:id}})).catch(e=>ui.notifications.warn(e.message));
  return false;
 });
}
