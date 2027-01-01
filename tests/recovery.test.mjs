import test from "node:test";
import assert from "node:assert/strict";
import {recovery,registerRecovery,recoveryHTML} from "../scripts/recovery.mjs";
const AC="symbaroum-adventure-console",EC="symbaroum-encounter-console",K="symbaroumRecoveryV1";
const gm={id:"GM",isGM:true,active:true},p={id:"P",isGM:false,active:true},other={id:"O",isGM:false,active:true};
const collection=xs=>({contents:xs,get:id=>xs.find(x=>x.id===id),[Symbol.iterator]:function*(){yield* xs;}});
let count=0,mode="gm",autoReveal=false;const journals=[],messages=[],items=[],actors=[];
function doc(data){
 const value={id:"ID"+(++count),ownership:{default:0},flags:{},...structuredClone(data)};
 value.getFlag=(ns,k)=>value.flags?.[ns]?.[k];
 value.update=async patch=>{for(const [k,v] of Object.entries(patch)){const parts=k.split(".");let target=value;for(const q of parts.slice(0,-1))target=target[q]??={};const last=parts.at(-1);if(last.startsWith("-="))delete target[last.slice(2)];else target[last]=structuredClone(v);}return value;};
 value.toObject=()=>JSON.parse(JSON.stringify(value));return value;
}
const a={id:"A",uuid:"Actor.A",documentName:"Actor",name:"Elindra",isToken:false,img:"icons/a.webp",testUserPermission:u=>u.id==="P",items:collection(items),createEmbeddedDocuments:async(_type,ds)=>{const out=ds.map(doc);items.push(...out);return out;},deleteEmbeddedDocuments:async(_type,ids)=>{for(const id of ids)items.splice(items.findIndex(i=>i.id===id),1);}};
const nonparty={...a,id:"B",uuid:"Actor.B",name:"Other"};actors.push(a,nonparty);
const hidden=doc({id:"Hidden",uuid:"Item.Hidden",documentName:"Item",name:"Heart of Prios",img:"icons/gem.webp",system:{number:1,description:"Secret powers"},flags:{private:{text:"secret"}}});
const shared=doc({id:"Shared",uuid:"Item.Shared",documentName:"Item",ownership:{default:2},name:"Spoiler"});
globalThis.game={user:gm,users:collection([gm,p,other]),actors:collection(actors),journal:collection(journals),messages:collection(messages),modules:new Map([[AC,{active:true}],[EC,{active:true}]]),settings:{get:(_ns,key)=>key==="autoRevealFinds"?autoReveal:mode}};
globalThis.Hooks={on(){},once(){}};globalThis.foundry={utils:{randomID:()=>"R"+(++count)}};
globalThis.fromUuid=async uuid=>[a,nonparty,hidden,shared].find(x=>x.uuid===uuid);
const folders=[];game.folders=collection(folders);globalThis.Folder={create:async data=>{const f=doc(data);folders.push(f);return f;}};
globalThis.JournalEntry={create:async data=>{const d=doc(data);journals.push(d);return d;}};
globalThis.ChatMessage={create:async data=>{const d=doc(data);d.author=game.user;messages.push(d);return d;}};
globalThis.ui={notifications:{warn(){},info(){}}};
registerRecovery(AC,{roster:()=>[a]});registerRecovery(EC,{roster:()=>[a]});
const rec=(source,key)=>recovery.findRecord(source,key);
function request(source,id,uuid,quantity,user=p){const m=doc({flags:{[source]:{recoveryRequest:{id,uuid,quantity}}}});m.author=user;return m;}
test("shared recovery: hidden pools, idempotence, quantity, requests, concurrent claims, undo",async()=>{
 await assert.rejects(recovery.reveal(AC,{key:"bad",uuid:shared.uuid}),/no player ownership/);
 const msg=await recovery.reveal(AC,{key:"find1",uuid:hidden.uuid,quantity:3,discoverer:"Alaric",context:"Ruin search"});
 assert.match(msg.content,/Discovered by Alaric/);assert.doesNotMatch(msg.content,/Item.Hidden|Secret powers/);
 const id=rec(AC,"find1").id;assert.equal((await recovery.reveal(AC,{key:"find1",uuid:hidden.uuid,quantity:99})).id,msg.id);
 await recovery.reveal(EC,{key:"find1",uuid:hidden.uuid,quantity:1});assert.notEqual(rec(EC,"find1").id,id);assert.equal(journals.length,2);
 await assert.rejects(recovery.assign(AC,id,nonparty.uuid,1),/party roster/);
 await recovery.assign(AC,id,a.uuid,2);assert.equal(items.length,1);assert.equal(items[0].system.number,2);assert.equal(hidden.system.number,1);assert.deepEqual(hidden.ownership,{default:0});assert.match(msg.content,/1\/3 available/);
 assert.equal(items[0].getFlag("private","text"),undefined);
 await assert.rejects(recovery.assign(AC,id,a.uuid,2),/remaining/);
 const denied=request(AC,id,a.uuid,1);await recovery.process(denied,p.id);assert.equal(rec(AC,"find1").requests[denied.id].status,"denied");
 mode="approval";const waiting=request(AC,id,a.uuid,1);await recovery.process(waiting,p.id);assert.equal(rec(AC,"find1").requests[waiting.id].status,"pending");assert.equal(items.length,1);
 mode="free";const forged=request(AC,id,a.uuid,1,p);await recovery.process(forged,other.id);assert.equal(rec(AC,"find1").requests[forged.id],undefined);
 const invalid=request(AC,id,a.uuid,1,other);await recovery.process(invalid,other.id);assert.equal(rec(AC,"find1").requests[invalid.id].status,"denied");
 const q1=request(AC,id,a.uuid,1),q2=request(AC,id,a.uuid,1);
 await Promise.all([recovery.process(q1,p.id),recovery.process(q2,p.id)]);assert.equal(items.length,2);assert.match(msg.content,/0\/3 available/);
 await recovery.process(q1,p.id);assert.equal(items.length,2);
 const grant=rec(AC,"find1").grants[0];await recovery.undo(AC,id,grant.id);assert.equal(items.length,1);assert.match(msg.content,/2\/3 available/);
 const encounter=rec(EC,"find1");await recovery.assign(EC,encounter.id,a.uuid,1);assert.equal(items.length,2);assert.equal(rec(AC,"find1").quantity,3);
 assert.equal(recovery.drop(a,null,{type:"Item",uuid:"Item.Normal"}),undefined);
 game.user=p;await assert.rejects(recovery.assign(AC,id,a.uuid,1),/primary active GM/);game.user=gm;
 assert.doesNotMatch(recoveryHTML({title:"<secret>",context:"<x>",quantity:1,remaining:1}),/<secret>|<x>/);
});

test("hidden identities: per-copy grants, selective disclosure, persistence and future policy",async()=>{
 game.user=gm;mode="gm";
 nonparty.items=collection([]);
 const i={template:"hidden:ring",publicItem:{name:"Tarnished Ring",img:"icons/ring.webp",description:"Plain tarnished metal."},trueItem:{name:"Ring of Secret Light",img:"icons/bright-ring.webp",classification:"Greater Artifact",value:500,isArtifact:true,powers:"Hidden power",activation:"Secret activation",corruption:"1D4",nativePowers:{"0":{name:"Secret power",description:"Hidden power",corruption:"1D4"}}}};
 const master=doc({id:"Ring",uuid:"Item.Ring",documentName:"Item",name:i.trueItem.name,img:i.trueItem.img,ownership:{default:0},system:{number:1},flags:{[AC]:{hiddenIdentity:i}}});
 const original=fromUuid;globalThis.fromUuid=async uuid=>uuid===master.uuid?master:original(uuid);
 const m=await recovery.reveal(AC,{key:"ring-one",uuid:master.uuid,quantity:3,context:"Secret Artifact"});
 assert.match(m.content,/Tarnished Ring/);
 assert.doesNotMatch(JSON.stringify(m),/Ring of Secret Light|Greater Artifact|Secret Artifact|Hidden power|1D4|500|bright-ring|Item.Ring/);
 const record=rec(AC,"ring-one");
 await recovery.assign(AC,record.id,a.uuid,3);
 const grants=rec(AC,"ring-one").grants;assert.equal(grants.length,3);
 const copies=grants.map(g=>items.find(x=>x.id===g.itemId));assert.equal(copies.length,3);
 for(const c of copies){assert.equal(c.name,"Tarnished Ring");assert.equal(c.system.number,1);assert.doesNotMatch(JSON.stringify(c),/Ring of Secret Light|Greater Artifact|Hidden power|500|bright-ring|Item.Ring/);}
 // Chat history is not authoritative.
 messages.splice(0,messages.length);
 await recovery.disclose(AC,record.id,grants[0].id,["value"],"single");
 assert.equal(copies[0].system.cost,"500");assert.equal(copies[0].name,"Tarnished Ring");assert.equal(copies[1].system.cost,"");
 await recovery.disclose(AC,record.id,grants[0].id,["name","classification"],"single");
 assert.equal(copies[0].name,"Ring of Secret Light");assert.equal(copies[0].system.isArtifact,true);
 assert.equal(copies[1].name,"Tarnished Ring");assert.equal(copies[0].img,"icons/ring.webp");
 await recovery.disclose(AC,record.id,grants[0].id,["artwork"],"existing");
 assert.ok(copies.every(c=>c.img==="icons/bright-ring.webp"));
 assert.equal(copies[1].name,"Tarnished Ring");
 await recovery.disclose(AC,record.id,grants[0].id,["name"],"future");
 const next=await recovery.reveal(AC,{key:"ring-next",uuid:master.uuid,quantity:1});
 assert.match(next.content,/Ring of Secret Light/);assert.doesNotMatch(next.content,/Hidden power|500|bright-ring/);
 assert.equal(master.name,"Ring of Secret Light");
});

test("binary identification never reveals another physical copy and restores ordinary native data",async()=>{
 game.user=gm;mode="gm";
 const id={template:"binary:sword",type:"weapon",publicItem:{name:"Weathered Iron Sword",img:"icons/ordinary.webp",description:"An iron sword.",value:"5",system:{number:1,state:"other",isArtifact:false,cost:"5",description:"An iron sword.",power:{},reference:"1handed",baseDamage:"1d8",bonusDamage:"",qualities:{}}},trueItem:{name:"Secret King Sword",img:"icons/true.webp",classification:"Artifact",value:"400",isArtifact:true,system:{number:1,state:"other",isArtifact:true,cost:"400",description:"Secret sword.",power:{"0":{name:"True Power"}},reference:"1handed",baseDamage:"1d10",bonusDamage:"1d4",qualities:{precise:true}}}};
 const master=doc({id:"BinarySword",uuid:"Item.BinarySword",documentName:"Item",name:id.trueItem.name,img:id.trueItem.img,system:id.trueItem.system,flags:{[AC]:{hiddenIdentity:id}}});
 const original=fromUuid;globalThis.fromUuid=async uuid=>uuid===master.uuid?master:original(uuid);
 const m=await recovery.reveal(AC,{key:"binary-sword",uuid:master.uuid,quantity:2,privateFind:true});
 assert.doesNotMatch(JSON.stringify(m),/Secret King Sword|True Power|1d10|400|BinarySword/);
 const record=rec(AC,"binary-sword");
 await recovery.assign(AC,record.id,a.uuid,2);
 const [one,two]=rec(AC,"binary-sword").grants;
 const x={source:AC,id:record.id,grant:one.id},y={source:AC,id:record.id,grant:two.id};
 const before=(await recovery.findPhysical(x)).item;
 assert.equal(before.type,"weapon");assert.equal(before.system.isArtifact,false);assert.equal(before.system.baseDamage,"1d8");assert.deepEqual(before.system.power,{});assert.equal(before.system.cost,"5");
 before.system.state="active";
 const revealed=await recovery.transformPhysical(x,true);
 assert.equal(revealed.name,"Secret King Sword");assert.equal(revealed.system.cost,"400");assert.equal(revealed.system.power["0"].name,"True Power");assert.equal(revealed.system.state,"active");assert.equal(items.some(i=>i.id===before.id),false);
 assert.equal((await recovery.findPhysical(y)).item.name,"Weathered Iron Sword");
 const concealed=await recovery.transformPhysical(x,false);
 assert.equal(concealed.name,"Weathered Iron Sword");assert.equal(concealed.system.cost,"5");assert.deepEqual(concealed.system.power,{});assert.equal(concealed.system.isArtifact,false);assert.equal(concealed.system.baseDamage,"1d8");
});

test("highest possessed identification ability and default costs",async()=>{
 const {methods}=await import("../scripts/identification.mjs");
 const a={items:[{type:"ability",name:"Witchsight",system:{novice:{isActive:true},master:{isActive:true}}},{type:"ability",name:"Loremaster",system:{novice:{isActive:true},adept:{isActive:true}}}]};
 assert.deepEqual(methods(a),[{name:"Witchsight",level:"master",attribute:"vigilant",cost:"1d6"},{name:"Loremaster",level:"adept",attribute:"cunning",cost:"0"},{name:"Ask GM",level:"",attribute:"",cost:"0"}]);
 assert.deepEqual(methods({items:[]}).map(m=>m.name),["Ask GM"]);
});


test("Witchsight consumes temporary corruption and calculates the normal threshold consequence",async()=>{
 const {corruptionConsequences}=await import("../scripts/identification.mjs");
 assert.deepEqual(corruptionConsequences({temp:0,perm:0,res:10},1,4),{after:{temp:1,perm:0,res:10},consequence:0,threshold:5});
 assert.deepEqual(corruptionConsequences({temp:2,perm:1,res:9},2,3),{after:{temp:4,perm:4,res:9},consequence:3,threshold:5});
 assert.deepEqual(corruptionConsequences({temp:4,perm:2,res:10},1,2),{after:{temp:5,perm:4,res:10},consequence:2,threshold:5});
 assert.throws(()=>corruptionConsequences({temp:0,perm:0,res:0},1),/valid corruption/);
});


test("reassignment and undo recover after a lost actor deletion response",async()=>{
 const destItems=[];
 const dst={id:"C",uuid:"Actor.C",documentName:"Actor",name:"Second PC",isToken:false,items:collection(destItems),createEmbeddedDocuments:async(_t,ds)=>{const out=ds.map(doc);destItems.push(...out);return out;},deleteEmbeddedDocuments:async(_t,ids)=>{for(const id of ids){const at=destItems.findIndex(i=>i.id===id);if(at>=0)destItems.splice(at,1);}}};
 actors.push(dst);const oldFrom=fromUuid;globalThis.fromUuid=async u=>u===dst.uuid?dst:oldFrom(u);
 registerRecovery(AC,{roster:()=>[a,dst]});game.user=gm;mode="gm";
 await recovery.reveal(AC,{key:"durable-move",uuid:hidden.uuid,privateFind:true,category:"Book",description:"Safe book appearance"});
 const r=rec(AC,"durable-move");await recovery.assign(AC,r.id,a.uuid,1);
 const g=rec(AC,"durable-move").grants[0],deleteOriginal=a.deleteEmbeddedDocuments;
 a.deleteEmbeddedDocuments=async (t,ids)=>{await deleteOriginal(t,ids);throw Error("Lost deletion response");};
 await assert.rejects(recovery.reassign(AC,r.id,g.id,dst.uuid),/Lost deletion response/);
 a.deleteEmbeddedDocuments=deleteOriginal;assert.equal(destItems.length,1);assert.ok(rec(AC,"durable-move").grants[0].moveIntent);
 await recovery.retry(AC,r.id);assert.equal(destItems.length,1);assert.equal(rec(AC,"durable-move").grants[0].actorUuid,dst.uuid);
 const del=dst.deleteEmbeddedDocuments;dst.deleteEmbeddedDocuments=async(t,ids)=>{await del(t,ids);throw Error("Lost undo response");};
 await assert.rejects(recovery.undo(AC,r.id,g.id),/Lost undo response/);assert.equal(destItems.length,0);
 dst.deleteEmbeddedDocuments=del;await recovery.retry(AC,r.id);assert.equal(rec(AC,"durable-move").grants[0].status,"undone");
});

test("variable price is realized exactly once per acquisition and source remains unchanged",async()=>{
 game.user=gm;mode="gm";let count=0;globalThis.Roll=class{constructor(formula){assert.equal(formula,"1d20")}async evaluate(){this.total=++count===1?17:9;return this}};
 const item=doc({id:"Variable",uuid:"Item.Variable",documentName:"Item",name:"Skillet",system:{number:1,cost:"",description:"<p><b>Estimated Value (thaler):</b> [[/roll 1d20]] [[1d20]]</p>"}});const original=fromUuid;globalThis.fromUuid=async uuid=>uuid===item.uuid?item:original(uuid);
 const before=JSON.stringify(item.system);await recovery.reveal(AC,{key:"variable1",uuid:item.uuid,quantity:2});const record=rec(AC,"variable1");await recovery.assign(AC,record.id,a.uuid,1);await recovery.assign(AC,record.id,a.uuid,1);
 const copies=rec(AC,"variable1").grants.map(g=>items.find(i=>i.id===g.itemId));
 assert.deepEqual(copies.map(x=>x.system.cost),["17 each","9 each"]);assert.match(copies[0].system.description,/\[\[\/roll 1d20\]\] 17/);assert.equal(count,2);assert.equal(JSON.stringify(item.system),before);
 globalThis.fromUuid=original;
});

import {recoveryRevealControls} from "../scripts/recovery.mjs";
test("reveal controls clearly distinguish sharing and identity on private, public and assigned cards",()=>{
 const r={privateFind:true,shared:false,identity:{},disclosed:[],grants:[]};
 assert.deepEqual(recoveryRevealControls(r,{remaining:1,whispered:true,isGM:true}),{share:true,publicStatus:false,identityLabel:"Reveal True Identity"});
 // Native reveal may have made a card public without enabling claims in the ledger.
 assert.equal(recoveryRevealControls(r,{remaining:1,whispered:false,isGM:true}).share,true);
 assert.deepEqual(recoveryRevealControls({...r,shared:true},{remaining:1,isGM:true}),{share:false,publicStatus:true,identityLabel:"Reveal True Identity"});
 assert.equal(recoveryRevealControls({...r,shared:true,grants:[{status:"assigned"}]},{remaining:0,isGM:true}).identityLabel,"Reveal True Identity");
 assert.equal(recoveryRevealControls({...r,shared:true,grants:[]},{remaining:0,isGM:true}).identityLabel,null);
 assert.equal(recoveryRevealControls({...r,identity:null},{remaining:1,isGM:true}).identityLabel,null);
 assert.deepEqual(recoveryRevealControls(r,{remaining:1,isGM:false}),{share:false,publicStatus:false,identityLabel:null});
});
test("public reveal updates the private ledger and safely shares the ordinary item without identifying it",async()=>{
 game.user=gm;mode="gm";
 const identity={template:"share:test",publicItem:{name:"Tarnished Pin",img:"icons/pin.webp",description:"An ordinary pin.",value:"4"},trueItem:{name:"Secret Pin",img:"icons/secret.webp",classification:"Artifact",value:"999",powers:"Secret power"}};
 const master=doc({uuid:"Item.ShareTest",documentName:"Item",name:"Secret Pin",system:{number:1},flags:{[AC]:{hiddenIdentity:identity}}});
 const previous=fromUuid;globalThis.fromUuid=async uuid=>uuid===master.uuid?master:previous(uuid);
 const m=await recovery.reveal(AC,{key:"share-discovery",uuid:master.uuid,quantity:1,privateFind:true});
 const r=rec(AC,"share-discovery");assert.ok(m.whisper.length);assert.equal(r.shared,false);
 await recovery.share(AC,r.id);assert.deepEqual(m.whisper,[]);assert.equal(rec(AC,"share-discovery").shared,true);
 assert.match(m.content,/Tarnished Pin/);assert.doesNotMatch(JSON.stringify(m),/Secret Pin|Secret power|999|Item.ShareTest/);
 await recovery.share(AC,r.id);assert.equal(rec(AC,"share-discovery").shared,true);
});

import {variableTemplate,realizedSystem} from "../scripts/value-rolls.mjs";
import {DISCLOSURES} from "../scripts/identity-model.mjs";
test("identity valuations are independent, including unappraised artifact and reveal/conceal round trips",async()=>{
 game.user=gm;mode="gm";let rolls=0;globalThis.Roll=class{constructor(f){this.f=f;}async evaluate(){this.total=++rolls===1?14:rolls===2?18:27;return this;}};
 const mundane=variableTemplate({number:1,state:"other",cost:"1d10+10",description:"<p>Fine Sand Hourglass.</p>",isArtifact:false,power:{}});
 const artifact={number:1,state:"other",cost:"",description:"<p>True hourglass.</p><p><strong>Value (thaler):</strong> Unique item; unappraised</p>",isArtifact:true,power:{0:{name:"Stop time"}}};
 const identity={template:"Artifacts:13",type:"equipment",publicItem:{name:"Fine Sand Hourglass",system:mundane},trueItem:{name:"Xtala’s Hourglass",classification:"Artifact",system:artifact}};
 const master=doc({uuid:"Item.XtalaTest",documentName:"Item",name:identity.trueItem.name,system:artifact,flags:{[AC]:{hiddenIdentity:identity}}});
 const prev=fromUuid;globalThis.fromUuid=async uuid=>uuid===master.uuid?master:prev(uuid);
 const original=JSON.stringify(master.system);
 await recovery.reveal(AC,{key:"xtala-value",uuid:master.uuid,quantity:2});
 let r=rec(AC,"xtala-value");await recovery.assign(AC,r.id,a.uuid,2);r=rec(AC,"xtala-value");
 const [g,h]=r.grants,ref={source:AC,id:r.id,grant:g.id};
 assert.equal((await recovery.findPhysical(ref)).item.system.cost,"14 each");
 const trueCopy=await recovery.transformPhysical(ref,true);assert.equal(trueCopy.system.cost,"");assert.match(trueCopy.system.description,/Unique item; unappraised/);assert.doesNotMatch(trueCopy.system.description,/1d10\+10|14 each/);assert.equal(rolls,2);
 assert.equal((await recovery.findPhysical({source:AC,id:r.id,grant:h.id})).item.system.cost,"18 each");
 assert.equal((await recovery.transformPhysical(ref,false)).system.cost,"14 each");assert.equal(rolls,2);
 assert.equal((await recovery.transformPhysical(ref,true)).system.cost,"");assert.equal(rolls,2);assert.equal(JSON.stringify(master.system),original);
 // A second identity with the SAME price dice still gets an independent actual roll.
 const v={...identity,template:"variable-true",publicItem:{...identity.publicItem,system:mundane},trueItem:{...identity.trueItem,system:variableTemplate({...artifact,cost:"1d10+10"})}};
 const priced=doc({uuid:"Item.PricedTrue",documentName:"Item",name:v.trueItem.name,system:v.trueItem.system,flags:{[AC]:{hiddenIdentity:v}}});
 const old=fromUuid;globalThis.fromUuid=async uuid=>uuid===priced.uuid?priced:old(uuid);
 await recovery.reveal(AC,{key:"distinct-true-price",uuid:priced.uuid});let r2=rec(AC,"distinct-true-price");
 globalThis.Roll=class{async evaluate(){this.total=++rolls===3?11:19;return this;}};
 await recovery.assign(AC,r2.id,a.uuid,1);r2=rec(AC,"distinct-true-price");const ref2={source:AC,id:r2.id,grant:r2.grants[0].id};
 assert.equal((await recovery.findPhysical(ref2)).item.system.cost,"11 each");
 assert.equal((await recovery.transformPhysical(ref2,true)).system.cost,"19 each");
 assert.equal((await recovery.transformPhysical(ref2,false)).system.cost,"11 each");
 assert.equal((await recovery.transformPhysical(ref2,true)).system.cost,"19 each");assert.equal(rolls,4);
 globalThis.fromUuid=prev;
});
test("migration restores a proven inherited mundane price without replacing item or modifying other copies",async()=>{
 game.user=gm;mode="gm";
 const mundane=variableTemplate({number:1,cost:"1d10+10",description:"<p>Ordinary.</p>",isArtifact:false,power:{}});
 const truth={number:1,cost:"",description:"<p>True.</p><p><b>Value (thaler):</b> Unique item; unappraised</p>",isArtifact:true,power:{0:{name:"Stop time"}}};
 const identity={template:"legacy-price",type:"equipment",publicItem:{name:"Fine Sand Hourglass",system:mundane},trueItem:{name:"Xtala’s Hourglass",system:truth}};
 const master=doc({uuid:"Item.RepairHourglass",documentName:"Item",name:identity.trueItem.name,system:truth,flags:{[AC]:{hiddenIdentity:identity}}});
 const old=fromUuid;globalThis.fromUuid=async uuid=>uuid===master.uuid?master:old(uuid);
 globalThis.Roll=class{async evaluate(){this.total=14;return this;}};
 await recovery.reveal(AC,{key:"legacy-price-repair",uuid:master.uuid,quantity:2});let r=rec(AC,"legacy-price-repair");await recovery.assign(AC,r.id,a.uuid,2);r=rec(AC,"legacy-price-repair");
 const [g,h]=r.grants,receipt={source:AC,id:r.id,grant:g.id};
 const transformed=await recovery.transformPhysical(receipt,true),id=transformed.id;
 // Simulate the old release overwriting the true description and cost.
 transformed.system.cost="14 each";transformed.system.description='<p>True.</p><p><strong>Estimated Value (thaler):</strong> [[/roll 1d10+10]] 14</p>';
 const journal=journals.find(j=>j.getFlag(AC,K)===true),record=rec(AC,"legacy-price-repair"),grant=record.grants[0];
 grant.valuation={formula:"1d10+10",amount:14};delete grant.identityValuations;grant.fingerprint=JSON.stringify({name:transformed.name,img:transformed.img,type:transformed.type,system:transformed.toObject().system});
 await journal.update({["flags."+AC+".recoveries."+record.id]:record});
 const result=await recovery.repairInheritedIdentityValuations(AC);assert.equal(result.repaired,1);assert.equal(transformed.id,id);assert.equal(transformed.system.cost,"");assert.match(transformed.system.description,/Unique item; unappraised/);assert.equal(transformed.system.power[0].name,"Stop time");
 assert.equal((await recovery.findPhysical({source:AC,id:r.id,grant:h.id})).item.system.cost,"14 each");
 assert.equal((await recovery.repairInheritedIdentityValuations(AC)).repaired,0);globalThis.fromUuid=old;
});

test("bulk sharing is scoped, GM-only, idempotent; auto reveal applies to future finds only",async()=>{
 game.user=gm;mode="gm";autoReveal=false;
 const identity={template:"bulk:test",publicItem:{name:"Plain Ring",img:"icons/ring.webp",description:"Ordinary ring.",value:"3"},trueItem:{name:"Hidden Sovereign Ring",img:"icons/secret.webp",classification:"Artifact",value:"900",powers:"Private spell"}};
 const item=doc({uuid:"Item.BulkTest",documentName:"Item",name:"Hidden Sovereign Ring",system:{number:1},flags:{[AC]:{hiddenIdentity:identity}}});
 const prior=fromUuid;globalThis.fromUuid=async uuid=>uuid===item.uuid?item:prior(uuid);
 const one=await recovery.reveal(AC,{key:"bulk-1",uuid:item.uuid,quantity:1,privateFind:true,batchScope:"GM:1"});
 const two=await recovery.reveal(AC,{key:"bulk-2",uuid:item.uuid,quantity:1,privateFind:true,batchScope:"GM:1"});
 const later=await recovery.reveal(AC,{key:"bulk-3",uuid:item.uuid,quantity:1,privateFind:true,batchScope:"GM:2"});
 const encounter=await recovery.reveal(EC,{key:"runA:reward",uuid:item.uuid,quantity:1,privateFind:true,batchScope:"runA"});
 assert.equal(recovery.batchCandidates(AC,"GM:1").length,2);
 game.user=p;assert.deepEqual(recovery.batchCandidates(AC,"GM:1"),[]);await assert.rejects(recovery.shareBatch(AC,"GM:1"),/primary active GM/);
 game.user=gm;await recovery.share(AC,rec(AC,"bulk-1").id);assert.equal(recovery.batchCandidates(AC,"GM:1").length,1);
 assert.deepEqual(await recovery.shareBatch(AC,"GM:1"),{shared:1,failed:0});assert.deepEqual(one.whisper,[]);assert.deepEqual(two.whisper,[]);assert.ok(later.whisper.length);assert.ok(encounter.whisper.length);
 assert.match(two.content,/Plain Ring/);assert.doesNotMatch(JSON.stringify(two),/Hidden Sovereign Ring|Private spell|Item.BulkTest/);assert.deepEqual(rec(AC,"bulk-2").disclosed,[]);
 assert.deepEqual(await recovery.shareBatch(AC,"GM:1"),{shared:0,failed:0});
 autoReveal=true;const future=await recovery.reveal(AC,{key:"bulk-auto",uuid:item.uuid,privateFind:true,batchScope:"GM:2"});
 assert.ok(!future.whisper?.length);assert.ok(later.whisper.length);assert.equal(rec(AC,"bulk-auto").shared,true);assert.deepEqual(rec(AC,"bulk-auto").disclosed,[]);
 assert.doesNotMatch(JSON.stringify(future),/Hidden Sovereign Ring|Private spell|Item.BulkTest/);
 autoReveal=false;
});

import {pendingRows} from "../scripts/pending-actions.mjs";
test("explicit claim denial produces exactly one cue; auto-closed claims remain silent; currency removal deduplicates actual changes",async()=>{
 game.user=gm;mode="approval";const oldGet=game.settings.get,oldSet=game.settings.set,writes=[];
 game.settings.get=(ns,k)=>k==="soundEvents"?{itemClaimDenied:{path:"denied.ogg",audience:"Player",volume:40},currencyRemoved:{path:"removed.ogg",audience:"Player",volume:40}}:oldGet(ns,k);
 game.settings.set=async(...args)=>writes.push(args);
 try{
  await recovery.reveal(AC,{key:"denial-cue",uuid:hidden.uuid,quantity:1});const id=rec(AC,"denial-cue").id;
  const claim=request(AC,id,a.uuid,1);await recovery.process(claim,p.id);
  const row=pendingRows(AC).find(r=>r.id.endsWith(claim.id));assert.ok(row);
  await row.actions.deny();await new Promise(setImmediate);
  assert.equal(rec(AC,"denial-cue").requests[claim.id].status,"denied");
  assert.equal(writes.filter(w=>w[2]?.path==="denied.ogg").length,1);assert.deepEqual(writes.find(w=>w[2]?.path==="denied.ogg")[2].recipients,[p.id]);
  await assert.rejects(row.actions.deny(),/no longer pending/);
  const close=request(AC,id,a.uuid,1);await recovery.process(close,p.id);await recovery.assign(AC,id,a.uuid,1);await new Promise(setImmediate);
  assert.equal(rec(AC,"denial-cue").requests[close.id].status,"denied");assert.equal(writes.filter(w=>w[2]?.path==="denied.ogg").length,1);
  for(const d of ["Thaler","Shilling","Orteg"])items.push(doc({name:"Currency - "+d,type:"equipment",system:{number:10}}));
  const amounts={Thaler:3,Shilling:2,Orteg:0},plan={mode:"remove",totals:amounts,rows:[{uuid:a.uuid,name:a.name,selected:true,amounts}]};
  await recovery.awardCurrency(AC,"remove",plan);await new Promise(setImmediate);
  assert.equal(items.find(i=>i.name==="Currency - Thaler").system.number,7);assert.equal(items.find(i=>i.name==="Currency - Shilling").system.number,8);
  assert.equal(writes.filter(w=>w[2]?.path==="removed.ogg").length,1);assert.deepEqual(writes.find(w=>w[2]?.path==="removed.ogg")[2].recipients,[p.id]);
  const bad={Thaler:100,Shilling:0,Orteg:0};await assert.rejects(recovery.awardCurrency(AC,"remove",{...plan,totals:bad,rows:[{...plan.rows[0],amounts:bad}]}),/Insufficient/);
  assert.equal(writes.filter(w=>w[2]?.path==="removed.ogg").length,1);
 }finally{game.settings.get=oldGet;game.settings.set=oldSet;mode="gm";}
});

test("committed AC and EC assignments deliver a single targeted receipt cue, including rare receipts",async()=>{
 game.user=gm;mode="gm";
 const oldGet=game.settings.get,oldSet=game.settings.set,oldCreate=a.createEmbeddedDocuments,writes=[];
 const config={itemReceived:{path:"received.ogg",audience:"Player",volume:40},rareTreasureReceived:{path:"rare-received.ogg",audience:"Player",volume:55}};
 game.settings.get=(ns,k)=>k==="soundEvents"?config:oldGet(ns,k);
 game.settings.set=async(...args)=>writes.push(args);
 a.createEmbeddedDocuments=async(...args)=>{const copies=await oldCreate(...args);for(const i of copies)i.uuid=a.uuid+".Item."+i.id;return copies;};
 try{
  for(const [source,category,path] of [[AC,"Curiosity","received.ogg"],[EC,"Curiosity","received.ogg"],[AC,"Artifact","rare-received.ogg"],[EC,"Artifact","rare-received.ogg"]]){
   const key="receipt-cue:"+source+":"+category;
   await recovery.reveal(source,{key,uuid:hidden.uuid,quantity:1,category});
   const id=rec(source,key).id,before=writes.length;
   await recovery.assign(source,id,a.uuid,1);await new Promise(setImmediate);
   const grant=rec(source,key).grants[0],receipt=messages.find(m=>m.getFlag(source,"itemReceipt")?.grant===grant.id);
   assert.ok(receipt);assert.match(receipt.content,/data-sym-receipt-item/);assert.match(receipt.content,/Open Item in Gear:/);assert.ok(receipt.content.includes(a.uuid+".Item."+grant.itemId));assert.ok(receipt.whisper.includes(p.id));assert.ok(!receipt.whisper.includes(other.id));
   assert.equal(writes.length,before+1);const signal=writes.at(-1)[2];
   assert.equal(signal.path,path);assert.deepEqual(signal.recipients,[p.id]);
   assert.deepEqual(grant.receiptNotices,[grant.id]);
   await recovery.retry(source,id);assert.equal(writes.length,before+1);
  }
  config.itemReceived.enabled=false;
  await recovery.reveal(AC,{key:"receipt-disabled",uuid:hidden.uuid,quantity:1,category:"Curiosity"});
  const id=rec(AC,"receipt-disabled").id,before=writes.length;
  await recovery.assign(AC,id,a.uuid,1);
  const grant=rec(AC,"receipt-disabled").grants[0],receipt=messages.find(m=>m.getFlag(AC,"itemReceipt")?.grant===grant.id);
  assert.ok(receipt);assert.equal(writes.length,before);
 }finally{game.settings.get=oldGet;game.settings.set=oldSet;a.createEmbeddedDocuments=oldCreate;}
});

import {resolveReceiptItem,openReceiptItem,bindReceiptLinks} from "../scripts/recovery.mjs";
test("receipt name and thumbnail open only the recipient's actual embedded item, including old cards and replacements",async()=>{
 const oldFrom=globalThis.fromUuid,oldUser=game.user,oldFoundry=globalThis.foundry;
 const rendered=[],artwork=[];
 const owner={documentName:"Actor",uuid:"Actor.ReceiptOwner",testUserPermission:u=>u.id===p.id,items:[]};
 const outsider={documentName:"Actor",uuid:"Actor.ReceiptOther",testUserPermission:u=>u.id===other.id,items:[]};
 const embedded=(actor,id,grant="g1",source=AC)=>({documentName:"Item",parent:actor,id,uuid:actor.uuid+".Item."+id,name:"Plain Ring",img:"ring.webp",getFlag:(ns,k)=>ns===source&&k===K?{grant}:undefined,sheet:{render:async force=>rendered.push([id,force])}});
 const item=embedded(owner,"one"),lookalike=embedded(owner,"two","g2"),world={documentName:"Item",uuid:"Item.World",sheet:{render:()=>{throw Error("world item must never open");}}};
 owner.items=[item,lookalike];
 globalThis.fromUuid=async uuid=>[owner,outsider,item,lookalike,world].find(x=>x.uuid===uuid);
 game.user=p;
 const receipt={actorUuid:owner.uuid,grant:"g1",key:"g1"};
 const message={author:gm,whisper:[gm.id,p.id],getFlag:(ns,k)=>ns===AC&&k==="itemReceipt"?receipt:undefined};
 try{
  assert.equal(await resolveReceiptItem(message,AC,item.uuid,p),item);
  assert.equal(await openReceiptItem(message,AC,item.uuid,p),item);assert.deepEqual(rendered,[["one",true]]);
  assert.equal(await resolveReceiptItem(message,AC,world.uuid,p),null);
  assert.equal(await resolveReceiptItem(message,AC,item.uuid,other),null);
  assert.equal(await resolveReceiptItem({...message,author:p},AC,item.uuid,p),null);
  // The old UUID remains valid via a unique same-character grant after
  // replacement; duplicate grants or transfers out of the actor cannot open.
  const transformed=embedded(owner,"new");owner.items=[transformed,lookalike];
  assert.equal(await resolveReceiptItem(message,AC,item.uuid,p),transformed);
  const makeLink=(uuid,textContent)=>{const handlers={};return {dataset:{uuid},textContent,title:"",setAttribute(k,v){this[k]=v;},addEventListener(k,fn){handlers[k]=fn;},handlers,querySelector:()=>textContent?null:({alt:"Plain Ring"})};};
  const title=makeLink(item.uuid,"Plain Ring"),art=makeLink(item.uuid,""),actorLink=makeLink(owner.uuid,"Owner");
  const root={querySelectorAll:()=>[title,art,actorLink]};
  bindReceiptLinks(message,root,AC);bindReceiptLinks(message,root,AC);
  assert.equal(title.title,"Open Item in Gear: Plain Ring");assert.equal(art.title,"View Artwork: Plain Ring");assert.equal(title.tabIndex,0);assert.equal(actorLink.handlers.click,undefined);
  const evt={preventDefault(){},stopPropagation(){},stopImmediatePropagation(){}};
  globalThis.foundry={...oldFoundry,applications:{apps:{ImagePopout:class{constructor(data){artwork.push(data.src);}render(){}}}}};await title.handlers.click(evt);await art.handlers.click(evt);assert.deepEqual(rendered.slice(-1),[["new",true]]);assert.deepEqual(artwork,["ring.webp"]);
  owner.items.push(embedded(owner,"duplicate"));assert.equal(await resolveReceiptItem(message,AC,item.uuid,p),null);
  owner.items=[lookalike];outsider.items=[embedded(outsider,"moved")];assert.equal(await resolveReceiptItem(message,AC,item.uuid,p),null);
  await assert.rejects(openReceiptItem(message,AC,item.uuid,p),/no longer in the recipient's gear/);
  // Currency entries can be exact embedded documents without a recovery grant.
  const coin=embedded(owner,"coin","",EC);owner.items.push(coin);const ecReceipt={author:gm,whisper:[p.id],getFlag:(ns,k)=>ns===EC&&k==="itemReceipt"?{actorUuid:owner.uuid,grant:"currency-award"}:undefined};
  assert.equal(await resolveReceiptItem(ecReceipt,EC,coin.uuid,p),coin);
 }finally{globalThis.fromUuid=oldFrom;game.user=oldUser;globalThis.foundry=oldFoundry;}
});

test("concealment removes linked disclosure and deferred cards, restores receipts and every discovery copy, leaves unrelated copies intact",async()=>{
 game.user=gm;mode="gm";nonparty.items=collection([]);
 const oldFrom=fromUuid,oldCreate=a.createEmbeddedDocuments,oldMessageCreate=ChatMessage.create;
 a.createEmbeddedDocuments=async(...args)=>{const copies=await oldCreate(...args);for(const i of copies)i.uuid=a.uuid+".Item."+i.id;return copies;};
 ChatMessage.create=async data=>{const m=await oldMessageCreate(data);m.delete=async()=>{const n=messages.indexOf(m);if(n>=0)messages.splice(n,1);};return m;};
 try{
  for(const source of [AC,EC]){
   const identity={template:"cleanup:"+source,type:"equipment",
    publicItem:{name:"Serpent Medallion",img:"icons/ordinary.webp",description:"An ordinary medallion.",value:"15",system:{number:1,cost:"15",description:"An ordinary medallion.",isArtifact:false,power:{}}},
    trueItem:{name:"Serpent-Bite Medallion",img:"icons/secret.webp",classification:"Mystical Treasure",value:"100",system:{number:1,cost:"100",description:"Secret powers and true identity.",isArtifact:true,power:{0:{name:"Secret Power"}}}}};
   const master=doc({uuid:"Item.Cleanup-"+source,documentName:"Item",name:identity.trueItem.name,img:identity.trueItem.img,system:identity.trueItem.system,flags:{[source]:{hiddenIdentity:identity}}});
   globalThis.fromUuid=async uuid=>uuid===master.uuid?master:oldFrom(uuid);
   const key="conceal-card-cleanup:"+source,msg=await recovery.reveal(source,{key,uuid:master.uuid,quantity:1,privateFind:false});
   const id=rec(source,key).id;await recovery.assign(source,id,a.uuid,1);
   const g=rec(source,key).grants[0],ref={source,id,grant:g.id};
   const revealed=await recovery.transformPhysical(ref,true);
   const receipt=messages.find(m=>m.getFlag(source,"itemReceipt")?.grant===g.id);
   assert.ok(receipt);assert.match(receipt.content,/Serpent-Bite Medallion/);
   // A duplicated discovery card with the exact recovery flag, an active
   // deferred request, a player result, and a stale standalone success card.
   const dup=await ChatMessage.create({content:"Serpent-Bite Medallion",flags:{[source]:{[K]:{id}}}});
   const req=await ChatMessage.create({content:"Serpent-Bite Medallion"});req.author=p;
   const ns=source===AC?EC:AC;
   const j=doc({flags:{[ns]:{identificationRequestsV2:true,requests:{[req.id]:{id:req.id,receipt:ref,status:"awaitingRoll",itemUuid:revealed.uuid}}}}});journals.push(j);
   const deferred=await ChatMessage.create({content:"Serpent-Bite Medallion",flags:{[ns]:{identificationDeferredPrompt:{id:req.id}}}});
   const roll=await ChatMessage.create({content:"Serpent-Bite Medallion",flags:{[ns]:{identificationDeferredRoll:{id:req.id}}}});roll.author=p;
   const notice=await ChatMessage.create({content:"Serpent-Bite Medallion",flags:{[source]:{identityNotice:{grant:g.id}}}});
   const stale=await ChatMessage.create({content:'<a data-ident-doc="'+revealed.uuid+'" data-ident-source="'+source+'" data-ident-grant="'+g.id+'">Serpent-Bite Medallion</a>'});
   const unrelated=await ChatMessage.create({content:"Serpent-Bite Medallion",flags:{[source]:{identityNotice:{grant:"different-grant"}}}});
   const concealed=await recovery.transformPhysical(ref,false);
   assert.equal(concealed.name,"Serpent Medallion");
   for(const m of [req,deferred,roll,notice,stale])assert.ok(!messages.includes(m),m.id+" "+JSON.stringify(m.flags)+" "+m.content);
   assert.ok(messages.includes(unrelated));assert.equal(j.getFlag(ns,"requests")[req.id].status,"invalid");
   for(const m of [receipt,msg,dup]){assert.ok(messages.includes(m));assert.doesNotMatch(m.content,/Serpent-Bite Medallion|Secret Power|icons\/secret\.webp/);assert.match(m.content,/Serpent Medallion/);}
   assert.ok(receipt.content.includes(concealed.uuid));
   await recovery.transformPhysical(ref,false);assert.ok(messages.includes(unrelated));
  }
 }finally{globalThis.fromUuid=oldFrom;a.createEmbeddedDocuments=oldCreate;ChatMessage.create=oldMessageCreate;}
});

test("bulk and single discovery reveal cue once; approved player claim replaces pending with one owned receipt",async()=>{
 game.user=gm;mode="approval";const oldGet=game.settings.get,oldSet=game.settings.set,oldCreate=a.createEmbeddedDocuments,writes=[];
 game.settings.get=(ns,k)=>k==="soundEvents"?{itemsRevealed:{path:"revealed.ogg",audience:"All Players"},itemReceived:{path:"received.ogg",audience:"Player"}}:oldGet(ns,k);
 game.settings.set=async(...args)=>writes.push(args);
 a.createEmbeddedDocuments=async(...args)=>{const copies=await oldCreate(...args);for(const i of copies)i.uuid=a.uuid+".Item."+i.id;return copies;};
 try{
  for(const key of ["batch-cue-a","batch-cue-b"])await recovery.reveal(AC,{key,uuid:hidden.uuid,quantity:2,privateFind:true,batchScope:"cue-test"});
  await recovery.shareBatch(AC,"cue-test");await recovery.shareBatch(AC,"cue-test");await new Promise(setImmediate);
  assert.equal(writes.filter(w=>w[2]?.path==="revealed.ogg").length,1);
  assert.deepEqual(writes.find(w=>w[2]?.path==="revealed.ogg")[2].recipients,[p.id,other.id]);
  const r=rec(AC,"batch-cue-a"),claim=request(AC,r.id,a.uuid,2);claim.delete=async()=>messages.splice(messages.indexOf(claim),1);messages.push(claim);
  await recovery.process(claim,p.id);const row=pendingRows(AC).find(x=>x.id.endsWith(claim.id));assert.ok(row);await row.actions.approve();await new Promise(setImmediate);
  assert.ok(!messages.includes(claim));const receipts=messages.filter(m=>m.getFlag(AC,"itemReceipt")?.key==="claim:"+claim.id);
  assert.equal(receipts.length,1);assert.match(receipts[0].content,/Item Claim — Approved/);assert.match(receipts[0].content,/Open Item in Gear/);assert.equal(writes.filter(w=>w[2]?.path==="received.ogg").length,1);
 }finally{game.settings.get=oldGet;game.settings.set=oldSet;a.createEmbeddedDocuments=oldCreate;mode="gm";}
});
