import {ensureConsoleFolder} from "./console-organization.mjs";
const AC="symbaroum-adventure-console";
export async function privateRecordsFolder(ns=AC){
 if(!globalThis.Folder?.create||!game.folders||!game.user?.isGM)return null;
 const parent=await ensureConsoleFolder(ns,"JournalEntry");
 let folder=Array.from(game.folders).find(f=>f.type==="JournalEntry"&&f.getFlag?.(ns,"privateRecordsFolder"));
 if(!folder)folder=await Folder.create({name:"Private Records",type:"JournalEntry",folder:parent.id,flags:{[ns]:{privateRecordsFolder:true}}});
 if((folder.folder?.id??folder.folder)!==parent.id)await folder.update({folder:parent.id});
 return folder;
}
export async function migratePrivateRecords(ns=AC){
 const docs=Array.from(game.journal??[]).filter(j=>["symbaroumRecoveryV1","identificationRequestsV2","historyArchive","encounterHistoryArchive","store"].some(k=>j.getFlag?.(ns,k)));
 if(!docs.length)return;
 const folder=await privateRecordsFolder(ns);if(!folder)return;
 for(const j of docs)if((j.folder?.id??j.folder)!==folder.id&&Object.entries(j.ownership??{}).every(([k,v])=>!v||k!=="default"&&game.users.get(k)?.isGM))await j.update({folder:folder.id});
}
