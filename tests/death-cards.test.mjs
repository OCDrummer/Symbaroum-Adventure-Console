import test from "node:test";
import assert from "node:assert/strict";
import {deathCardHTML,deathStatus,deathCue,newDeathEpisode,canRequestDeathRoll,upsertDeathCard} from "../scripts/death-cards.mjs";
const actor={uuid:"Actor.a",name:"Brackish",testUserPermission:u=>u.id==="p"};
test("one episode records modifier, stages and final status",()=>{
 const d=newDeathEpisode({failures:0},"episode",true,0);
 assert.equal(deathStatus(d),"Dying");assert.equal(d.modifier,0);
 d.modifier=-2;d.failures=1;d.rolls.push({n:14,mod:-2,outcome:"1/3 failures"});
 assert.equal(deathCue(d,"1/3 failures"),"deathFailure");assert.match(deathCardHTML(actor,d,0),/14.*-2.*12/);
 d.failures=2;assert.equal(deathCue(d,"2/3 failures"),"deathFailure2");assert.equal(deathCue(d,"Still dying"),null);
 d.pending=true;assert.equal(deathStatus(d),"Death Pending");assert.equal(deathCue(d,"Death"),null);
 d.pending=false;d.dead=true;assert.match(deathCardHTML(actor,d,0),/Death Confirmed by GM/);assert.match(deathCardHTML(actor,d,0),/Roll History/);
 d.dead=false;d.recovered=true;assert.equal(deathCue(d,"Revived"),"deathSuccess");
});
test("player can only roll their GM-issued current revision, no terminal rolls",()=>{
 const p={id:"p"},meta={actorUuid:actor.uuid,status:"Dying",playerRolls:true,revision:3},m={author:{isGM:true},whisper:["p","q"]};
 assert.equal(canRequestDeathRoll(meta,p,actor,m,3),true);
 assert.equal(canRequestDeathRoll(meta,{id:"q"},actor,m,3),false);
 assert.equal(canRequestDeathRoll(meta,p,actor,m,2),false);
 assert.equal(canRequestDeathRoll({...meta,status:"Death Pending"},p,actor,m,3),false);
 assert.equal(canRequestDeathRoll(meta,p,actor,{...m,author:{isGM:false}},3),false);
});
test("upsert updates the same card, keeps owners and GM only",async()=>{
 const messages=[],gm={id:"gm",isGM:true},p={id:"p"},q={id:"q"};
 globalThis.game={user:gm,users:[gm,p,q],messages};globalThis.ChatMessage={create:async data=>{const m={id:"m",author:gm,...data,getFlag(ns,k){return this.flags[ns]?.[k]},async update(patch){this.content=patch.content;this.whisper=patch.whisper;this.flags["symbaroum-adventure-console"].deathTestCard=patch["flags.symbaroum-adventure-console.deathTestCard"];return this;}};messages.push(m);return m;}};
 const d=newDeathEpisode({failures:0},"episode",true,0);const initial=await upsertDeathCard(actor,d,0);d.rolls.push({n:14,mod:-2,outcome:"Failure"});d.revision++;d.modifier=-2;d.failures=1;
 const updated=await upsertDeathCard(actor,d,0);assert.equal(initial,updated);assert.equal(messages.length,1);assert.deepEqual(updated.whisper,["gm","p"]);assert.match(updated.content,/14/);assert.equal(updated.getFlag("symbaroum-adventure-console","deathTestCard").modifier,-2);
});

test("natural recovery is separately pending, with healing cue",()=>{const d=newDeathEpisode({failures:0},"x",true,0);d.healingPending=true;assert.equal(deathStatus(d),"Healing Pending");assert.equal(deathCue(d,"Passed"),"deathSuccess");assert.match(deathCardHTML(actor,d,0),/Healing pending/i);});

test("fresh prompts replace earlier cards and missing cards do not block reset",async()=>{const {deleteDeathCards}=await import("../scripts/death-cards.mjs");const messages=[],gm={id:"gm",isGM:true},p={id:"p"};Object.defineProperty(messages,"get",{value:id=>messages.find(m=>m.id===id)});globalThis.game={user:gm,users:[gm,p],messages};let seq=0;globalThis.ChatMessage={create:async data=>{const m={...data,id:String(++seq),author:gm,getFlag(ns,k){return this.flags[ns]?.[k]},async delete(){messages.splice(messages.indexOf(this),1)}};messages.push(m);return m;}};const d=newDeathEpisode({failures:0},"episode",true,0);d.requestPending=true;d.freshCard=true;const a=await upsertDeathCard(actor,d,0);d.revision++;const b=await upsertDeathCard(actor,d,0);assert.notEqual(a.id,b.id);assert.deepEqual(messages,[b]);await b.delete();await deleteDeathCards(actor.uuid);assert.equal(messages.length,0);});
