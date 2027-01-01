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

import {rememberWindow} from "../scripts/unified-ui.mjs";
test("visible section toggles refit both consoles and closing removes unused height; manual preference remains",()=>{
 const oldRAF=globalThis.requestAnimationFrame,oldCancel=globalThis.cancelAnimationFrame,oldStorage=globalThis.localStorage,oldGame=globalThis.game;
 const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
 globalThis.game={world:{id:"resize"},user:{id:"gm"}};
 let next=0;const frames=new Map();globalThis.requestAnimationFrame=f=>{frames.set(++next,f);return next;};globalThis.cancelAnimationFrame=id=>frames.delete(id);
 const flush=()=>{for(const [id,f] of [...frames]){frames.delete(id);f();}};
 try{
  for(const source of [UI_AC,UI_EC]){
   let position={width:680,height:660,left:100,top:100};const listeners={};
   const section={tagName:"DETAILS",open:false,isConnected:true,getClientRects:()=>[{}],matches:()=>true,getBoundingClientRect:()=>({top:550-content.scrollTop,bottom:910-content.scrollTop,height:360})};
   const content={scrollTop:0,clientTop:0,get clientHeight(){return position.height-24;},contains:d=>d===section,querySelectorAll:q=>q==="details"?[section]:[],getBoundingClientRect:()=>({top:124,bottom:100+position.height})};
   const win={dataset:{},style:{height:"660px",maxHeight:""},isConnected:true,querySelector:()=>content,getBoundingClientRect:()=>({...position,height:win.style.height==="auto"?(section.open?920:620):position.height}),addEventListener:(k,f)=>listeners[k]=f,removeEventListener:k=>delete listeners[k]};
   const memory=rememberWindow({closest:()=>win},source,{setPosition:p=>{position={...position,...p};}});memory.onTab("GM Tools");flush();assert.equal(position.height,620);
   const initial={...position};const summary={parentElement:section,closest:s=>s==="summary"?summary:null};listeners.click({target:summary});section.open=true;listeners.toggle({target:section});flush();assert.ok(position.height>initial.height);assert.ok(content.scrollTop>0,"opening clipped Sound Settings scrolls it into view");assert.equal(position.left,initial.left);assert.equal(position.top,initial.top);assert.equal(position.width,initial.width);
   section.open=false;listeners.toggle({target:section});flush();assert.deepEqual(position,initial);
   storage.set("symbaroum.console.resize.gm."+source+".display",JSON.stringify({autoResize:false}));
   section.open=true;listeners.toggle({target:section});flush();assert.deepEqual(position,initial);
   memory.dispose();assert.equal(listeners.toggle,undefined);
  }
 }finally{globalThis.requestAnimationFrame=oldRAF;globalThis.cancelAnimationFrame=oldCancel;globalThis.localStorage=oldStorage;globalThis.game=oldGame;}
});

import {dragWindowGeometry} from "../scripts/unified-ui.mjs";
test("drag geometry caps height at natural content and screen space while preserving horizontal resize",()=>{
 const viewport={width:1200,height:900},start={width:620,height:420,left:100,top:100};
 assert.deepEqual(dragWindowGeometry(start,0,400,420,viewport),start);
 assert.deepEqual(dragWindowGeometry(start,120,400,380,viewport),{width:740,height:380,left:100,top:100});
 assert.deepEqual(dragWindowGeometry(start,0,-150,420,viewport),{...start,height:270});
 assert.deepEqual(dragWindowGeometry(start,2000,2000,2000,viewport),{width:1084,height:776,left:100,top:100});
});
test("shared handle owns actual pointer drag and never applies excess vertical height, even with auto-resize disabled",()=>{
 const originals=Object.fromEntries(["addEventListener","removeEventListener","requestAnimationFrame","cancelAnimationFrame","localStorage","game","innerWidth","innerHeight"].map(k=>[k,globalThis[k]]));
 const storage=new Map(),globalListeners={};globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
 globalThis.game={world:{id:"drag"},user:{id:"gm"}};
 globalThis.innerWidth=1200;globalThis.innerHeight=900;
 globalThis.addEventListener=(k,f)=>globalListeners[k]=f;globalThis.removeEventListener=(k,f)=>{if(globalListeners[k]===f)delete globalListeners[k];};
 globalThis.requestAnimationFrame=()=>1;globalThis.cancelAnimationFrame=()=>{};
 try{
  for(const source of [UI_AC,UI_EC]){
   const listeners={};let pos={width:620,height:420,left:100,top:100},capture=null,calls=[];
   const natural=()=>pos.width>=720?380:420;
   const handle={closest:q=>q.includes("handle")?handle:null,setPointerCapture:id=>capture=id,hasPointerCapture:id=>capture===id,releasePointerCapture:()=>capture=null};
   const content={scrollTop:0,querySelectorAll:()=>[]},win={dataset:{},style:{height:"420px",maxHeight:""},isConnected:true,querySelector:()=>content,getBoundingClientRect:()=>({...pos,height:win.style.height==="auto"?natural():pos.height}),addEventListener:(k,f)=>listeners[k]=f,removeEventListener:k=>delete listeners[k]};
   const memory=rememberWindow({closest:()=>win},source,{setPosition:p=>{pos={...pos,...p};calls.push({...pos});}});
   storage.set("symbaroum.console.drag.gm."+source+".display",JSON.stringify({autoResize:false}));
   let prevented=0,stopped=0;const event=(x,y)=>({target:handle,button:0,pointerId:7,clientX:x,clientY:y,preventDefault:()=>prevented++,stopImmediatePropagation:()=>stopped++});
   listeners.pointerdown(event(719,519));assert.equal(capture,7);
   globalListeners.pointermove(event(719,800));assert.equal(pos.height,420,"no blank space even before pointerup");
   globalListeners.pointermove(event(839,800));assert.equal(pos.width,740);assert.equal(pos.height,380);
   globalListeners.pointerup(event(839,800));assert.equal(capture,null);assert.equal(pos.height,380);
   assert.equal(pos.left,100);assert.equal(pos.top,100);assert.ok(prevented>=3&&stopped>=3);
   listeners.pointerdown(event(839,479));globalListeners.pointermove(event(839,349));globalListeners.pointerup(event(839,349));assert.equal(pos.height,250);
   listeners.pointerdown(event(839,349));globalListeners.pointerup(event(839,349));assert.equal(pos.height,380,"click still refits");
   memory.dispose();assert.equal(globalListeners.pointermove,undefined);
  }
 }finally{for(const [k,v] of Object.entries(originals))globalThis[k]=v;}
});
