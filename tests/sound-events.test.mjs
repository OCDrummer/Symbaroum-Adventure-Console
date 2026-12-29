import test from "node:test";
import assert from "node:assert/strict";
import {EVENTS,AUDIENCES,SOUND_GAP_MS,recipients,soundOption,createPlaybackQueue,playEvent,soundSettingsHTML} from "../scripts/sound-events.mjs";
const users=[{id:"gm",isGM:true,active:true},{id:"p1",active:true},{id:"p2",active:true},{id:"offline",active:false}];
const actor={testUserPermission:u=>u.id==="p1"};
test("all twelve events, four audiences, silent defaults and clamped volume",()=>{
 assert.equal(Object.keys(EVENTS).length,12);
 assert.deepEqual(AUDIENCES,["Player","GM","All Players","None"]);
 for(const key of Object.keys(EVENTS))assert.equal(soundOption(key).path,"");
 assert.equal(soundOption("itemReceived",{itemReceived:{volume:500}}).volume,100);
});
test("recipient privacy and no implicit GM inclusion",()=>{
 assert.deepEqual(recipients("Player",users,actor),["p1"]);
 assert.deepEqual(recipients("Player",users,actor,"p2"),[]);
 assert.deepEqual(recipients("Player",users),[]);
 assert.deepEqual(recipients("GM",users,actor),["gm"]);
 assert.deepEqual(recipients("All Players",users,actor),["p1","p2"]);
 assert.deepEqual(recipients("None",users,actor),[]);assert.deepEqual(recipients("Everyone",users,actor),["gm","p1","p2"]);assert.equal(soundOption("deathFatal").audience,"Everyone");
});
test("queue waits for actual ending then 350 ms; failure does not stall",async()=>{
 const order=[];let finish;
 const enqueue=createPlaybackQueue(async ({path})=>{order.push(path);if(path==="a")await new Promise(r=>finish=r);if(path==="bad")throw Error("bad");},async ms=>{assert.equal(ms,SOUND_GAP_MS);order.push("gap");});
 const a=enqueue({path:"a"}),b=enqueue({path:"b"});await Promise.resolve();assert.deepEqual(order,["a"]);finish();await Promise.all([a,b]);assert.deepEqual(order,["a","gap","b","gap"]);
 await assert.rejects(enqueue({path:"bad"}));await enqueue({path:"c"});assert.deepEqual(order.slice(-4),["bad","gap","c","gap"]);
});
test("only configured successful GM event sends targeted world update; no empty audio",async()=>{
 let config={},writes=[];globalThis.game={user:users[0],users,modules:new Map([["symbaroum-adventure-console",{active:true}]]),settings:{get:()=>config,set:async(...args)=>writes.push(args)}};globalThis.foundry={utils:{randomID:()=>"event"}};
 await playEvent("itemReceived",{actor});assert.equal(writes.length,0);
 config={itemReceived:{path:"sounds/received.ogg",audience:"None",volume:50}};
 await playEvent("itemReceived",{actor});assert.equal(writes.length,0);
 config.itemReceived.audience="Player";config.itemReceived.volume=0;
 await playEvent("itemReceived",{actor});assert.equal(writes.length,0);
 config.itemReceived.volume=50;await playEvent("itemReceived",{actor});
 assert.equal(writes.length,1);assert.equal(writes[0][0],"symbaroum-adventure-console");assert.deepEqual(writes[0][2].recipients,["p1"]);
 game.user=users[1];await playEvent("itemReceived",{actor});assert.equal(writes.length,1);
 const html=soundSettingsHTML();assert.equal((html.match(/data-sym-sound="/g)||[]).length,12);assert.match(html,/data-sound-test/);assert.match(html,/data-sound-clear/);
});
