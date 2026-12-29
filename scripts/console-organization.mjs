const names={"symbaroum-adventure-console":"Symbaroum Adventure Console","symbaroum-encounter-console":"Symbaroum Encounter Console"};
const all=c=>Array.from(c?.contents??c??[]);
const parentId=d=>d.folder?.id??d.folder??null;
const ownedRoot=(f,id)=>f.getFlag(id,"kind")==="folder"||f.getFlag(id,"root")===true||f.getFlag(id,"consoleRoot")===true;
const roots=(type)=>all(game.folders).filter(f=>f.type===type&&!parentId(f));
// Both modules can create records for either console. Share the in-flight
// lookup across their copies of this module on the same GM client.
const pending=globalThis[Symbol.for("symbaroum.consoleFolderRequests")]??=new Map();
export async function ensureConsoleFolder(id,type){
 const key=id+":"+type;
 if(pending.has(key))return pending.get(key);
 const task=(async()=>{
  const name=names[id], candidates=roots(type);
  // Keep the original installer root (and its ID) when upgrading old worlds.
  let folder=candidates.find(f=>f.getFlag(id,"kind")==="folder")
    ??candidates.find(f=>ownedRoot(f,id))
    ??candidates.find(f=>f.name===name);
  if(!folder)folder=await Folder.create({type,name,flags:{[id]:{consoleRoot:true}}});
  return folder;
 })();
 pending.set(key,task);
 try{return await task;}finally{if(pending.get(key)===task)pending.delete(key);}
}
export async function ensureLauncher(id){
 const name=names[id],ac=id==="symbaroum-adventure-console",folder=await ensureConsoleFolder(id,"Macro"),img="modules/"+id+"/assets/"+(ac?"adventure-console.webp":"encounter-console.webp");
 const method=ac?"launch":"toggle",legacy=ac?["Symbaroum — Adventure Console",name]:["Toggle Encounter Console",name];
 const old=all(game.macros).find(m=>m.getFlag(id,"kind")==="consoleMacro")??all(game.macros).find(m=>legacy.includes(m.name)&&String(m.command).includes(id)&&String(m.command).includes(".api."+method+"("));
 if(!old)return Macro.create({name,type:"script",command:'await game.modules.get("'+id+'").api.'+method+'();',folder:folder.id,img,ownership:{default:0},flags:{[id]:{kind:"consoleMacro"}}});
 const patch={};if(legacy.includes(old.name)&&old.name!==name)patch.name=name;if((old.folder?.id??old.folder)!==folder.id)patch.folder=folder.id;
 if(!old.img||["icons/svg/book.svg","icons/svg/dice-target.svg"].includes(old.img))patch.img=img;
 if(old.getFlag(id,"kind")!=="consoleMacro")patch["flags."+id+".kind"]="consoleMacro";if(Object.keys(patch).length)await old.update(patch);return old;
}
export async function organizeJournals(id){
 const root=await ensureConsoleFolder(id,"JournalEntry");
 // Only consolidate positively identified module-owned duplicate roots.
 // Move existing documents in place; their UUIDs, pages, and ownership
 // must not change. Never delete an unflagged lookalike or a nonempty folder.
 for(const duplicate of roots("JournalEntry").filter(f=>f.id!==root.id&&f.name===names[id]&&ownedRoot(f,id))){
  for(const d of all(game.journal).filter(d=>parentId(d)===duplicate.id))await d.update({folder:root.id});
  for(const f of all(game.folders).filter(f=>f.type==="JournalEntry"&&parentId(f)===duplicate.id))await f.update({folder:root.id});
  if(!all(game.journal).some(d=>parentId(d)===duplicate.id)&&!all(game.folders).some(f=>parentId(f)===duplicate.id))
   await duplicate.delete({deleteContents:false,deleteSubfolders:false});
 }
 for(const f of all(game.folders).filter(f=>f.type==="JournalEntry"&&f.id!==root.id&&(f.getFlag(id,"identityFolder")||f.getFlag(id,"privateRecordsFolder"))))if(parentId(f)!==root.id)await f.update({folder:root.id});
 for(const d of all(game.journal).filter(d=>d.getFlag(id,"manual")===true))if(parentId(d)!==root.id)await d.update({folder:root.id});
 return root;
}
