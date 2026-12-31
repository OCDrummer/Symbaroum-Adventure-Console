import test from "node:test";
import assert from "node:assert/strict";
import {UI_AC,UI_EC,countsFor,dayText,dayBusy,withDayLock,dayTicketValid,clampWindow,activeEncounterHTML} from "../scripts/unified-ui.mjs";
import {notesScope,saveSessionNote,sessionJournal,noteRows,archiveSessionNotes,sessionNotesHTML} from "../scripts/session-notes.mjs";
test("same cumulative day counters and safe legacy standalone fallback",()=>{
 const context={day:13,dayCounts:{travel:5,exploration:5,downtime:2,consecutive:2}};
 assert.equal(dayText(context),"Travel Days: 5 · Search Days: 5 · Downtime Days: 2");
 assert.deepEqual(countsFor({day:4}),{travel:0,exploration:0,downtime:3});
});
test("day lock excludes both consoles through authorization and operation, releases on error",async()=>{
 let release;const wait=new Promise(r=>release=r);
 const one=withDayLock(UI_AC,{day:13},async ticket=>{assert.equal(dayTicketValid(ticket),true);await wait;return 13;});
 assert.equal(dayBusy(),true);
 assert.equal(await withDayLock(UI_EC,{day:13},()=>{throw Error("must not run");}),false);
 release();assert.equal(await one,13);assert.equal(dayBusy(),false);
 await assert.rejects(withDayLock(UI_EC,{day:14},()=>{throw Error("failed");}),/failed/);assert.equal(dayBusy(),false);
});
test("window geometry clamps within smaller displays; active encounter is escaped and phase-specific",()=>{
 const g=clampWindow({width:900,height:800,left:1600,top:900},{width:520,height:360});
 assert.ok(g.left>=0&&g.top>=0&&g.left+g.width<=520&&g.top+g.height<=360);
 assert.equal(activeEncounterHTML(null),"");const h=activeEncounterHTML({title:"<Bells>",phase:2,total:5,phaseName:"Breath"});
 assert.match(h,/&lt;Bells&gt;/);assert.match(h,/Phase 2 of 5/);assert.match(h,/title="Breath"/);assert.doesNotMatch(h,/fa-/);
});
test("private persistent journal shares integrated scope, preserves timestamp on edit and archives without deletion",async()=>{
 const gm={id:"gm",isGM:true},player={id:"p",isGM:false},users=new Map([["gm",gm],["p",player]]);users.activeGM=gm;
 globalThis.game={user:gm,users,journal:[],world:{id:"test"}};let next=0;
 globalThis.JournalEntry={create:async data=>{const pages=new Map(),j={...data,id:"j"+(++next),pages,getFlag(ns,k){return this.flags?.[ns]?.[k];},async createEmbeddedDocuments(_t,arr){return arr.map(x=>{const p={...x,id:"p"+(++next),getFlag(ns,k){return this.flags?.[ns]?.[k];},async update(ch){this.text.content=ch["text.content"];for(const [k,v] of Object.entries(ch))if(k.startsWith("flags.")){const [_,ns,key]=k.split(".");this.flags[ns][key]=v;}}};pages.set(p.id,p);return p;});},async update(ch){this.name=ch.name??this.name;for(const [k,v] of Object.entries(ch))if(k.startsWith("flags.")){const [_,ns,key,field]=k.split(".");this.flags[ns][key][field]=v;}}};game.journal.push(j);return j;}};
 assert.equal(notesScope(UI_EC,true),UI_AC);assert.equal(notesScope(UI_EC,false),UI_EC);
 await Promise.all([saveSessionNote(UI_AC,13,"First\nSecond"),saveSessionNote(UI_AC,13,"Other")]);assert.equal(game.journal.length,1);
 const j=sessionJournal(UI_AC),row=noteRows(j,UI_AC).find(r=>r.text==="First\nSecond");assert.ok(row);
 await saveSessionNote(UI_AC,14,"Edited\nline",row.id);const edited=noteRows(j,UI_AC).find(r=>r.id===row.id);assert.equal(edited.day,13);assert.equal(edited.created,row.created);assert.equal(edited.text,"Edited\nline");
 assert.match(sessionNotesHTML([edited],UI_AC,true),/Expedition Day 13/);assert.match(sessionNotesHTML([edited],UI_AC,true),/Last edited/);
 game.user=player;await assert.rejects(saveSessionNote(UI_AC,14,"not allowed"),/active GM/);game.user=gm;
 await archiveSessionNotes(UI_AC);assert.equal(sessionJournal(UI_AC),undefined);assert.equal(j.pages.size,2);await saveSessionNote(UI_AC,1,"Fresh");assert.equal(game.journal.length,2);assert.equal(noteRows(sessionJournal(UI_AC),UI_AC).length,1);
});

import {fitWindowGeometry,displayPreferences,displaySettingsHTML} from "../scripts/unified-ui.mjs";
test("fit preserves position and width, is idempotent, and auto-resize defaults on",()=>{
 const view={width:1100,height:800},original={width:680,left:123,top:90,height:650};
 const short=fitWindowGeometry(original,280,view);
 assert.deepEqual(short,{width:680,left:123,top:90,height:280});
 assert.deepEqual(fitWindowGeometry(short,280,view),short);
 assert.deepEqual(fitWindowGeometry(short,1200,view),{width:680,left:123,top:90,height:686});
 assert.equal(displayPreferences(UI_AC).autoResize,true);
 assert.match(displaySettingsHTML(UI_AC),/data-display-auto checked/);
});
