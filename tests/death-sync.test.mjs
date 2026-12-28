import {test} from "node:test";
import assert from "node:assert/strict";
import {reconcileDeathRecord,registerNativeDeathSync,flushDeathSync} from "../scripts/death-sync.mjs";
const actor={uuid:"Actor.A",id:"A",hasPlayerOwner:true,system:{health:{toughness:{value:0,max:14}},nbrOfFailedDeathRoll:2}};
test("sheet roll, sheet recovery, native reset, console-only and confirmed death",()=>{
 const state={roster:[actor.uuid],deathTests:{},partyStatus:{}};
 assert.deepEqual(reconcileDeathRecord(state,actor),{changed:true,clearNative:false});
 assert.equal(state.deathTests[actor.uuid].failures,2);
 actor.system.nbrOfFailedDeathRoll=3;reconcileDeathRecord(state,actor);assert.equal(state.deathTests[actor.uuid].pending,true);
 actor.system.nbrOfFailedDeathRoll=0;reconcileDeathRecord(state,actor);assert.equal(state.deathTests[actor.uuid].pending,false);
 actor.system.nbrOfFailedDeathRoll=2;actor.system.health.toughness.value=3;
 assert.deepEqual(reconcileDeathRecord(state,actor),{changed:true,clearNative:true});assert.equal(state.deathTests[actor.uuid],undefined);
 assert.deepEqual(reconcileDeathRecord(state,actor,"console"),{changed:false,clearNative:false});
 state.deathTests[actor.uuid]={dead:true,failures:3};assert.deepEqual(reconcileDeathRecord(state,actor),{changed:false,clearNative:false});
});
test("native updates reconcile while the console is closed, but not while it is open",async()=>{
 let state={roster:[actor.uuid],health:{[actor.uuid]:{mode:"sheet"}},deathTests:{},partyStatus:{}},handler,open=false,writing=0;
 globalThis.Hooks={on:(_name,fn)=>handler=fn};
 const gm={id:"GM",isGM:true,getFlag:(_ns,key)=>key==="symbaroumAdventureExpeditionV1"?JSON.stringify(state):null,setFlag:async(_ns,_key,v)=>{state=JSON.parse(v);writing++}};
 globalThis.game={user:gm,users:{activeGM:gm},system:{id:"symbaroum"}};
 actor.system.health.toughness.value=0;actor.system.nbrOfFailedDeathRoll=2;
 actor.update=async patch=>{actor.system.nbrOfFailedDeathRoll=patch["system.nbrOfFailedDeathRoll"];};
 registerNativeDeathSync(async()=>open);handler(actor,{"system.nbrOfFailedDeathRoll":2},{});await flushDeathSync();assert.equal(state.deathTests[actor.uuid].failures,2);
 open=true;actor.system.nbrOfFailedDeathRoll=3;handler(actor,{"system.nbrOfFailedDeathRoll":3},{});await flushDeathSync();assert.equal(state.deathTests[actor.uuid].failures,2);assert.equal(writing,1);
 open=false;actor.system.health.toughness.value=4;handler(actor,{"system.health.toughness.value":4},{});await flushDeathSync();assert.equal(actor.system.nbrOfFailedDeathRoll,0);assert.equal(state.deathTests[actor.uuid],undefined);
});
