import test from "node:test";
import assert from "node:assert/strict";
import {EVENTS,discoveryCue,receiptCue,supportedSoundEvents,AUDIENCES,SOUND_GAP_MS,recipients,soundOption,createPlaybackQueue,playEvent,soundSettingsHTML,localPlay} from "../scripts/sound-events.mjs";
const users=[{id:"gm",isGM:true,active:true},{id:"p1",active:true},{id:"p2",active:true},{id:"offline",active:false}];
const actor={testUserPermission:u=>u.id==="p1"};
test("all forty-seven events, five audiences, silent defaults and clamped volume",()=>{
 assert.equal(Object.keys(EVENTS).length,48);
 assert.deepEqual(AUDIENCES,["Player","GM","All Players","Everyone","None"]);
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
 const html=soundSettingsHTML();assert.equal((html.match(/data-sym-sound="/g)||[]).length,48);assert.match(html,/data-sound-test/);assert.match(html,/data-sound-clear/);
});

test("V13 preview creates and loads a real Sound without the void-returning static helper",async()=>{
 const channel={name:"interface"},calls=[];let finish;
 const sound={loaded:true,failed:false,duration:1,load:async opts=>calls.push(["load",opts]),play:async opts=>{calls.push(["play",opts.volume,opts.loop]);finish=opts.onended;},stop:async()=>calls.push(["stop"])};
 const audio={interface:channel,create:opts=>{calls.push(["create",opts]);return sound;}};
 globalThis.foundry={audio:{AudioHelper:{play:()=>{throw Error("Static AudioHelper.play must not be used to create a Sound");}}}};
 let completed=false;const playback=localPlay({path:"Shared-Items/Sounds/reveal.ogg",volume:40},audio).then(()=>completed=true);
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(calls,[["create",{src:"Shared-Items/Sounds/reveal.ogg",context:channel,singleton:false,preload:false,autoplay:false}],["load",{autoplay:false}],["play",0.4,false]]);
 assert.equal(completed,false);finish();await playback;assert.equal(completed,true);
});
test("native preview waits for the streamed audio ending and honors silence",async()=>{
 let ended,creates=0;const audio={interface:{},create:()=>{creates++;return {loaded:true,duration:1,element:{addEventListener(type,fn){assert.equal(type,"ended");ended=fn;},removeEventListener(type,fn){assert.equal(type,"ended");assert.equal(fn,ended);}},load:async()=>{},play:async()=>{},stop:async()=>{}};}};
 await localPlay({path:"",volume:40},audio);await localPlay({path:"cue.ogg",volume:0},audio);assert.equal(creates,0);
 const p=localPlay({path:"cue.ogg",volume:50},audio);await new Promise(resolve=>setImmediate(resolve));ended();await p;assert.equal(creates,1);
});
test("native load and playback failures return a useful path-specific error",async()=>{
 const opts={path:"missing.ogg",volume:40};
 await assert.rejects(localPlay(opts,{interface:{},create:()=>({load:async()=>{throw Error("not found");},play(){}})}),/Unable to load missing.ogg: not found/);
 await assert.rejects(localPlay(opts,{interface:{},create:()=>({loaded:false,failed:true,load:async()=>{},play(){}})}),/Unable to load missing.ogg/);
 let stopped=false;await assert.rejects(localPlay(opts,{interface:{},create:()=>({loaded:true,duration:1,playing:true,load:async()=>{},play:async()=>{throw Error("decoder");},stop:async()=>{stopped=true;}})}),/Unable to play missing.ogg: decoder/);assert.equal(stopped,true);
});

test("ordinary and rare discovery cues are exclusive, receipt cues do not leak hidden identities",()=>{assert.equal(discoveryCue(0,true),null);assert.equal(discoveryCue(3,false),'findDiscovered');assert.equal(discoveryCue(3,true),'rareTreasure');assert.equal(receiptCue(true,false),'itemReceived');assert.equal(receiptCue(true,true),'rareTreasureReceived');assert.equal(receiptCue(false,true),'itemReceived');assert.ok(supportedSoundEvents('symbaroum-adventure-console').includes('deathRequired'));assert.ok(!supportedSoundEvents('symbaroum-encounter-console').includes('deathRequired'));});

test("concealed discovery cannot be sent to players even when configured for them",async()=>{let writes=[];globalThis.foundry={utils:{randomID:()=>"rare"}};const config={rareTreasure:{path:"rare.ogg",audience:"All Players",volume:50}};globalThis.game={user:users[0],users,modules:new Map([["symbaroum-adventure-console",{active:true}]]),settings:{get:()=>config,set:async(...args)=>writes.push(args)}};await playEvent("rareTreasure",{gmOnly:true});assert.equal(writes.length,0);config.rareTreasure.audience="GM";await playEvent("rareTreasure",{gmOnly:true});assert.equal(writes.length,1);assert.deepEqual(writes[0][2].recipients,["gm"]);});
test("linked and standalone sound sources use correct settings namespace",async()=>{
 const AC="symbaroum-adventure-console",EC="symbaroum-encounter-console";
 let integrated=false,writes=[];
 const ac={itemReceived:{path:"ac.ogg",volume:40,audience:"GM"}},ec={itemReceived:{path:"ec.ogg",volume:50,audience:"GM"}};
 globalThis.game={user:users[0],users,modules:new Map([[AC,{active:true}],[EC,{active:true,api:{integrationStatus:()=>integrated?"Integrated":"Standalone"}}]]),settings:{get:(ns)=>ns===AC?ac:ec,set:async(...args)=>writes.push(args)}};
 globalThis.foundry={utils:{randomID:()=>String(writes.length+1)}};
 await playEvent("itemReceived",{source:AC});await playEvent("itemReceived",{source:EC});
 assert.deepEqual(writes.map(x=>[x[0],x[2].path]),[[AC,"ac.ogg"],[EC,"ec.ogg"]]);
 integrated=true;await playEvent("itemReceived",{source:EC});assert.deepEqual([writes[2][0],writes[2][2].path],[AC,"ac.ogg"]);
});

test("new sound counts and enable flags",()=>{assert.equal(supportedSoundEvents("symbaroum-adventure-console").length,40);assert.equal(supportedSoundEvents("symbaroum-encounter-console").length,25);assert.equal(soundOption("orientationSuccess").enabled,true);assert.equal(soundOption("orientationSuccess",{orientationSuccess:{enabled:false}}).enabled,false);});

test("master and independent switches preserve config while suppressing automatic cues",async()=>{
 let writes=[],config={masterEnabled:false,itemReceived:{enabled:true,path:"cue.ogg",audience:"Everyone",volume:55}};
 globalThis.game={user:users[0],users,modules:new Map([["symbaroum-adventure-console",{active:true}]]),settings:{get:()=>config,set:async(...args)=>writes.push(args)}};
 globalThis.foundry={utils:{randomID:()=>String(writes.length+1)}};
 await playEvent("itemReceived",{actor});assert.equal(writes.length,0);
 config.masterEnabled=true;config.itemReceived.enabled=false;
 await playEvent("itemReceived",{actor});assert.equal(writes.length,0);
 assert.equal(soundOption("itemReceived",config).path,"cue.ogg");
 config.itemReceived.enabled=true;await playEvent("itemReceived",{actor});assert.deepEqual(writes[0][2].recipients,["gm","p1","p2"]);
 const html=soundSettingsHTML("symbaroum-adventure-console");
 assert.match(html,/data-sound-master/);assert.equal((html.match(/data-sound-enabled/g)||[]).length,40);assert.match(html,/overflow-y:auto/);
});
test("hidden stigma and mixed condition recovery recipients stay private and deduplicated",async()=>{
 let writes=[],config={stigmaAcquired:{path:"secret.ogg",audience:"Player",volume:40},conditionRecovered:{path:"recovery.ogg",audience:"Everyone",volume:40}};
 globalThis.game={user:users[0],users,modules:new Map([["symbaroum-adventure-console",{active:true}]]),settings:{get:()=>config,set:async(...args)=>writes.push(args)}};
 globalThis.foundry={utils:{randomID:()=>String(writes.length+1)}};
 await playEvent("stigmaAcquired",{actor,forceGM:true});assert.deepEqual(writes[0][2].recipients,["gm"]);
 await playEvent("stigmaAcquired",{actor,excludeGM:true});assert.deepEqual(writes[1][2].recipients,["p1"]);
 await playEvent("conditionRecovered",{actors:[actor,actor],includeGM:true});assert.deepEqual(writes[2][2].recipients,["gm","p1","p2"]);
});
import {encounterSoundTransitions} from "../scripts/sound-events.mjs";
test("committed lifecycle transitions are exclusive and actual objective/event triggers play once",()=>{
 const run={status:"Active",phase:"a",events:{e:"Pending"},objectives:{o:false}},state=r=>({runs:{r}}),next=changes=>state({...run,...changes});
 assert.deepEqual(encounterSoundTransitions({runs:{}},state(run)),["encounterStarted"]);
 assert.deepEqual(encounterSoundTransitions(state(run),next({phase:"b",events:{e:"Triggered"},objectives:{o:true}})),["encounterPhaseChanged","encounterEventTriggered","encounterObjectiveCompleted"]);
 assert.deepEqual(encounterSoundTransitions(next({phase:"b"}),state(run)),["encounterPhaseChanged"]);
 assert.deepEqual(encounterSoundTransitions(state(run),state(run)),[]);
 assert.deepEqual(encounterSoundTransitions(state(run),next({status:"Suspended"})),["encounterSuspended"]);
 assert.deepEqual(encounterSoundTransitions(next({status:"Suspended"}),state(run)),["encounterResumed"]);
 assert.deepEqual(encounterSoundTransitions(state(run),next({status:"Completed"})),["encounterCompleted"]);
 assert.deepEqual(encounterSoundTransitions(state(run),next({status:"Abandoned"})),["encounterAbandoned"]);
});

import {dayAdvanceCue,conditionProgressed} from "../scripts/sound-events.mjs";
test("day cues, ordered shared rows and meaningful progression",()=>{
 const ac=supportedSoundEvents("symbaroum-adventure-console"),ec=supportedSoundEvents("symbaroum-encounter-console");
 for(const keys of [ac,ec]){
  assert.deepEqual(keys.slice(0,3),["travelDayAdvanced","searchDayAdvanced","downtimeDayAdvanced"]);
  assert.equal(keys[keys.indexOf("currencyReceived")+1],"currencyRemoved");
  assert.equal(keys[keys.indexOf("itemClaimRequested")+1],"itemClaimDenied");
  assert.equal(new Set(keys).size,keys.length);
 }
 assert.equal(dayAdvanceCue("travel"),"travelDayAdvanced");assert.equal(dayAdvanceCue("exploration"),"searchDayAdvanced");assert.equal(dayAdvanceCue("downtime"),"downtimeDayAdvanced");assert.equal(dayAdvanceCue("correction"),null);
 assert.equal(ac[ac.indexOf("conditionAcquired")+1],"conditionProgressed");
 assert.ok(!ec.includes("conditionProgressed"));
 assert.equal(conditionProgressed({before:12,after:11,status:"Active",priorStatus:"Active"}),true);
 assert.equal(conditionProgressed({before:12,after:12,status:"Active",priorStatus:"Active",damage:0}),false);
 assert.equal(conditionProgressed({before:10,after:10,status:"Recovering",priorStatus:"Active"}),true);
 assert.equal(conditionProgressed({before:10,after:12,status:"Recovered",priorStatus:"Recovering"}),false);
 assert.equal(conditionProgressed({damage:2,status:"Active"}),true);
});
test("denial targets requester only, group currency recipients deduplicate, hidden progression GM-only",async()=>{
 const writes=[],config=Object.fromEntries(["itemClaimDenied","currencyRemoved","conditionProgressed"].map(k=>[k,{path:k+".ogg",audience:"Player",volume:40}]));
 globalThis.game={user:users[0],users,modules:new Map([["symbaroum-adventure-console",{active:true}]]),settings:{get:()=>config,set:async(...args)=>writes.push(args)}};
 globalThis.foundry={utils:{randomID:()=>String(writes.length+1)}};
 const both={testUserPermission:u=>!u.isGM};
 await playEvent("itemClaimDenied",{actor:both,userId:"p2"});assert.deepEqual(writes[0][2].recipients,["p2"]);
 await playEvent("currencyRemoved",{actors:[actor,actor,both]});assert.deepEqual(new Set(writes[1][2].recipients),new Set(["p1","p2"]));
 config.conditionProgressed.audience="Everyone";
 await playEvent("conditionProgressed",{actors:[],forceGM:true,includeGM:true});assert.deepEqual(writes[2][2].recipients,["gm"]);
});

import {receiveSignal} from "../scripts/sound-events.mjs";
test("only the intended active recipient client queues a new receipt signal once",async()=>{
 const shared=globalThis[Symbol.for("symbaroum.soundEvents.v1")],original=shared.enqueue,played=[];
 const signal={id:"receipt:one",path:"received.ogg",volume:40,recipients:["p1"]};
 shared.enqueue=async payload=>played.push(payload.path);
 try{
  globalThis.game={ready:true,user:users[1],users};
  shared.seen.clear();
  receiveSignal(signal);receiveSignal(signal);assert.deepEqual(played,["received.ogg"]);
  for(const user of [users[0],users[2]]){shared.seen.clear();played.length=0;game.user=user;receiveSignal(signal);assert.equal(played.length,0);}
  shared.seen.clear();game.user=users[1];game.ready=false;receiveSignal(signal);assert.equal(played.length,0);
 }finally{shared.enqueue=original;shared.seen.clear();}
});

import {restoreSoundDefaults} from "../scripts/sound-events.mjs";
test("restore displayed sound defaults without changing master or unrelated settings, sync shared when linked",async()=>{
 const AC="symbaroum-adventure-console",EC="symbaroum-encounter-console";
 let integrated=false;
 const config={[AC]:{masterEnabled:false,itemReceived:{path:"custom.mp3",enabled:false,volume:88,audience:"Everyone"},orientationFailure:{path:"custom-failure.mp3"},encounterStarted:{path:"other.mp3"}},[EC]:{masterEnabled:false,itemReceived:{path:"ec.mp3"},encounterStarted:{path:"ec-start.mp3"}}};
 globalThis.game={user:users[0],modules:new Map([[AC,{active:true}],[EC,{active:true,api:{integrationStatus:()=>integrated?"Integrated":"Standalone"}}]]),settings:{get:ns=>config[ns],set:async(ns,key,value)=>{config[ns]=value;}}};
 assert.match(soundSettingsHTML(AC),/Restore Default Sounds/);
 await restoreSoundDefaults(AC);
 assert.equal(config[AC].masterEnabled,false);assert.deepEqual(config[AC].itemReceived,soundOption("itemReceived",{},AC));assert.equal(config[AC].encounterStarted.path,"other.mp3");assert.equal(config[EC].itemReceived.path,"ec.mp3");
 integrated=true;await restoreSoundDefaults(EC);
 assert.deepEqual(config[AC].encounterStarted,soundOption("encounterStarted",{},EC));assert.deepEqual(config[EC].encounterStarted,soundOption("encounterStarted",{},EC));assert.deepEqual(config[EC].itemReceived,soundOption("itemReceived",{},AC));assert.equal(config[EC].masterEnabled,false);
 game.user=users[1];config[AC].itemReceived.path="preserve.mp3";assert.equal(await restoreSoundDefaults(AC),false);assert.equal(config[AC].itemReceived.path,"preserve.mp3");
});

import {DEFAULT_SOUND_FILES,beginDaySoundBatch,endDaySoundBatch} from "../scripts/sound-events.mjs";
test("spreadsheet default files exist and explicit blank stays silent; new day cue goes first",async()=>{
 const AC="symbaroum-adventure-console",EC="symbaroum-encounter-console",writes=[];
 assert.equal(Object.keys(DEFAULT_SOUND_FILES[AC]).length,40);assert.equal(Object.keys(DEFAULT_SOUND_FILES[EC]).length,25);
 assert.match(soundOption("findDiscovered",{},AC).path,/find-discovered-5.mp3$/);
 assert.match(soundOption("findDiscovered",{},EC).path,/find-discovered-2.mp3$/);
 assert.equal(soundOption("findDiscovered",{findDiscovered:{path:""}},AC).path,"");
 globalThis.game={user:users[0],users,modules:new Map([[AC,{active:true}]]),settings:{get:()=>({}),set:async(...args)=>writes.push(args)}};
 globalThis.foundry={utils:{randomID:()=>String(writes.length+1)}};
 beginDaySoundBatch();await playEvent("orientationFailure",{source:AC});await playEvent("misfortune",{source:AC});assert.equal(writes.length,0);
 await endDaySoundBatch("travelDayAdvanced",{source:AC});
 assert.deepEqual(writes.map(x=>x[2].path.split("/").at(-1)),["travel-day-advanced-3.mp3","orientation-test-failed-1.mp3","misfortune-2.mp3"]);
});

test("new Vengeful Terrain setting is AC-only and uses the supplied default",()=>{
 const AC="symbaroum-adventure-console",EC="symbaroum-encounter-console";
 const keys=supportedSoundEvents(AC);assert.equal(keys[keys.indexOf("specialTerrain")+1],"vengefulTerrain");
 assert.ok(!supportedSoundEvents(EC).includes("vengefulTerrain"));
 assert.match(soundOption("vengefulTerrain",{},AC).path,/vengeful-terrain-encountered-3\.mp3$/);
 assert.equal(soundOption("vengefulTerrain",{vengefulTerrain:{path:"",enabled:false}},AC).path,"");
});
