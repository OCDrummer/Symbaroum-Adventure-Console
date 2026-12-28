// Shared module-owned Item folder hierarchy. Reparent folders in place, never
// copy or rewrite Items. Folder IDs, permissions, contents and UUID links survive.
const AC="symbaroum-adventure-console", EC="symbaroum-encounter-console";
const names={[AC]:"Symbaroum Adventure Console",[EC]:"Symbaroum Encounter Console"};
const folders=()=>Array.from(game.folders?.contents??game.folders??[]);
const parentId=f=>f.folder?.id??f.folder??null;
const flag=(f,id,k)=>f.getFlag(id,k);
export async function ensureItemRoot(id){
 if(!names[id])throw Error("Unknown console");
 if(!game.user?.isGM)throw Error("GM only");
 const all=folders().filter(f=>f.type==="Item");
 let root=all.find(f=>flag(f,id,"itemHierarchyRoot")===true)
   ??all.find(f=>id===EC&&flag(f,id,"root")===true)
   ??all.find(f=>id===EC&&f.name===names[id]&&!parentId(f));
 if(!root)root=await Folder.create({name:names[id],type:"Item",flags:{[id]:{itemHierarchyRoot:true,...(id===EC?{root:true}:{})}}});
 else {
  const patch={};
  if(parentId(root))patch.folder=null;
  if(!flag(root,id,"itemHierarchyRoot"))patch["flags."+id+".itemHierarchyRoot"]=true;
  if(Object.keys(patch).length)await root.update(patch);
 }
 return root;
}
export async function ensureItemParent(folder,parent){
 if(folder.id===parent.id)throw Error("Folder cannot parent itself");
 if(parentId(folder)!==parent.id)await folder.update({folder:parent.id});
 return folder;
}
export async function migrateItemHierarchy(id){
 const root=await ensureItemRoot(id);
 const owned=folders().filter(f=>f.type==="Item"&&f.id!==root.id);
 if(id===AC){
  const direct=owned.filter(f=>flag(f,id,"kind")==="findItemFolder"&&flag(f,id,"category")==="root"||["ordinary","treasure","artifact","revealed"].includes(flag(f,id,"identityRole"))||flag(f,id,"stigmaFolder")||flag(f,id,"conditionFolder"));
  for(const f of direct)await ensureItemParent(f,root);
  // Existing find categories remain below their original managed Finds root.
  const finds=direct.find(f=>flag(f,id,"kind")==="findItemFolder"&&flag(f,id,"category")==="root");
  if(finds)for(const f of owned.filter(f=>flag(f,id,"kind")==="findItemFolder"&&flag(f,id,"category")!=="root"))await ensureItemParent(f,finds);
 }else{
  for(const f of owned.filter(f=>["ordinary","concealed"].includes(flag(f,id,"identityRole"))||!!flag(f,id,"encounterId")))await ensureItemParent(f,root);
 }
 return root;
}
