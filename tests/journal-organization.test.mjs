import test from "node:test";
import assert from "node:assert/strict";
import {ensureConsoleFolder,organizeJournals} from "../scripts/console-organization.mjs";

const ID="symbaroum-adventure-console", NAME="Symbaroum Adventure Console";
function world(){
 const folders=[], journal=[], deletes=[];
 let seq=0;
 const doc=(collection,data)=>{
  const d={id:data.id??"new"+(++seq),...data,getFlag(ns,k){return this.flags?.[ns]?.[k];},
   async update(p){Object.assign(this,p);return this;},
   async delete(opts){assert.equal(opts.deleteContents,false);assert.equal(opts.deleteSubfolders,false);
    assert.ok(!folders.some(f=>(f.folder?.id??f.folder)===this.id));
    assert.ok(!journal.some(j=>(j.folder?.id??j.folder)===this.id));
    collection.splice(collection.indexOf(this),1);deletes.push(this.id);}};
  collection.push(d);return d;
 };
 globalThis.game={folders,journal};
 globalThis.Folder={async create(data){await Promise.resolve();return doc(folders,data);}};
 return {folders,journal,deletes,folder:(id,flags={},parent=null,name=NAME)=>doc(folders,{id,name,type:"JournalEntry",flags:{[ID]:flags},folder:parent}),entry:(id,folder,flags={})=>doc(journal,{id,folder,uuid:"JournalEntry."+id,ownership:{default:0},pages:[{id:"page",text:"GM notes"}],flags:{[ID]:flags}})};
}
test("merges legacy and new module roots, keeping document IDs, data and privacy",async()=>{
 const w=world(), original=w.folder("original",{kind:"folder"}), duplicate=w.folder("duplicate",{consoleRoot:true});
 const hidden=w.folder("hidden",{identityFolder:true},duplicate,"Hidden-Identity Curiosities");
 const privateFolder=w.folder("private",{privateRecordsFolder:true},duplicate,"Private Records");
 const legacy=w.entry("artifacts",original,{kind:"journal"}),gmNote=w.entry("gm-note",duplicate),privateDoc=w.entry("requests",privateFolder);
 const unrelated=w.folder("unrelated",{},null,NAME);
 assert.equal(await organizeJournals(ID),original);
 assert.deepEqual(w.deletes,["duplicate"]);
 assert.equal(hidden.folder,original.id);assert.equal(privateFolder.folder,original.id);
 assert.equal(gmNote.folder,original.id);assert.equal(gmNote.uuid,"JournalEntry.gm-note");assert.equal(gmNote.pages[0].text,"GM notes");
 assert.equal(legacy.folder,original);assert.equal(privateDoc.ownership.default,0);assert.equal(privateDoc.folder,privateFolder);
 assert.ok(w.folders.includes(unrelated));
 await organizeJournals(ID);assert.deepEqual(w.deletes,["duplicate"]);
});
test("fresh world concurrent calls reuse one root, including the other module's copy",async()=>{
 const w=world(); const copy=await import("../scripts/console-organization.mjs?cross-console");
 const [a,b]=await Promise.all([ensureConsoleFolder(ID,"JournalEntry"),copy.ensureConsoleFolder(ID,"JournalEntry")]);
 assert.equal(a,b);assert.equal(w.folders.length,1);
 await organizeJournals(ID);assert.equal(w.folders.length,1);
});
test("failed move leaves duplicate and its content intact",async()=>{
 const w=world();w.folder("original",{kind:"folder"});
 const duplicate=w.folder("duplicate",{consoleRoot:true}),entry=w.entry("gm-note",duplicate);
 entry.update=async()=>{throw Error("move failed");};
 await assert.rejects(organizeJournals(ID),/move failed/);
 assert.ok(w.folders.includes(duplicate));assert.ok(w.journal.includes(entry));assert.equal(w.deletes.length,0);
});
