import test from "node:test";
import assert from "node:assert/strict";
import {migrateItemHierarchy} from "../scripts/item-hierarchy.mjs";
const AC="symbaroum-adventure-console",EC="symbaroum-encounter-console";
test("managed folders are moved in place and migration is idempotent",async()=>{
 const list=[];let count=0,writes=0;
 function make(id,name,type,flags={},folder=null){
  const f={id,name,type,flags,folder,getFlag(ns,k){return this.flags[ns]?.[k]},async update(p){
    writes++;if("folder" in p)this.folder=p.folder?list.find(x=>x.id===p.folder):null;
    for(const [k,v] of Object.entries(p))if(k.startsWith("flags.")){const [,ns,key]=k.split(".");(this.flags[ns]??={})[key]=v;}
  }};list.push(f);return f;
 }
 globalThis.game={user:{isGM:true},folders:list};
 globalThis.Folder={create:async d=>make("new-"+(++count),d.name,d.type,d.flags,d.folder?list.find(x=>x.id===d.folder):null)};
 const finds=make("finds","Symbaroum Adventure Finds","Item",{[AC]:{kind:"findItemFolder",category:"root"}});
 const cats=make("cats","Curiosities","Item",{[AC]:{kind:"findItemFolder",category:"Curiosities"}},finds);
 const ordinary=make("ordinary","Ordinary Curiosities","Item",{[AC]:{identityRole:"ordinary"}});
 const stig=make("stig","Stigmas","Item",{[AC]:{stigmaFolder:true}});
 const cond=make("cond","Conditions","Item",{[AC]:{conditionFolder:true}});
 const ec=make("ec","Symbaroum Encounter Console","Item",{[EC]:{root:true}});
 const enc=make("enc","Encounter A","Item",{[EC]:{encounterId:"a"}});
 const concealed=make("concealed","Unidentified Encounter Artifacts","Item",{[EC]:{identityRole:"concealed"}});
 const personal=make("personal","Personal Items","Item");
 const journal=make("journal","Ordinary Curiosities","JournalEntry",{[AC]:{identityRole:"ordinary"}});
 const ac=await migrateItemHierarchy(AC);assert.equal(finds.folder,ac);assert.equal(cats.folder,finds);
 for(const f of [ordinary,stig,cond])assert.equal(f.folder,ac);
 assert.equal(await migrateItemHierarchy(EC),ec);assert.equal(enc.folder,ec);assert.equal(concealed.folder,ec);
 assert.equal(personal.folder,null);assert.equal(journal.folder,null);
 assert.equal(finds.id,"finds");assert.equal(enc.id,"enc");const before=writes;
 await migrateItemHierarchy(AC);await migrateItemHierarchy(EC);assert.equal(writes,before);assert.equal(count,1);
});
