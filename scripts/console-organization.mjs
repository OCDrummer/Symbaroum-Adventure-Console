const names={"symbaroum-adventure-console":"Symbaroum Adventure Console","symbaroum-encounter-console":"Symbaroum Encounter Console"};
const all=c=>Array.from(c?.contents??c??[]);
export async function ensureConsoleFolder(id,type){
 const name=names[id];let folder=all(game.folders).find(f=>f.type===type&&(f.getFlag(id,"kind")==="folder"||f.getFlag(id,"root")===true||f.getFlag(id,"consoleRoot")===true)&&!f.folder)
 ??all(game.folders).find(f=>f.type===type&&f.name===name&&!f.folder);
 if(!folder)folder=await Folder.create({type,name,flags:{[id]:{consoleRoot:true}}});return folder;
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
 for(const f of all(game.folders).filter(f=>f.type==="JournalEntry"&&f.id!==root.id&&f.getFlag(id,"identityFolder")))if((f.folder?.id??f.folder)!==root.id)await f.update({folder:root.id});
 for(const d of all(game.journal).filter(d=>d.getFlag(id,"manual")===true))if((d.folder?.id??d.folder)!==root.id)await d.update({folder:root.id});
 return root;
}
