import test from "node:test";
import assert from "node:assert/strict";
import {recovery,registerRecovery,recoveryHTML} from "../scripts/recovery.mjs";
const AC="symbaroum-adventure-console",EC="symbaroum-encounter-console",K="symbaroumRecoveryV1";
const gm={id:"GM",isGM:true,active:true},p={id:"P",isGM:false,active:true},other={id:"O",isGM:false,active:true};
const collection=xs=>({contents:xs,get:id=>xs.find(x=>x.id===id),[Symbol.iterator]:function*(){yield* xs;}});
let count=0,mode="gm";const journals=[],messages=[],items=[],actors=[];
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
globalThis.game={user:gm,users:collection([gm,p,other]),actors:collection(actors),journal:collection(journals),messages:collection(messages),modules:new Map([[AC,{active:true}],[EC,{active:true}]]),settings:{get:()=>mode}};
globalThis.Hooks={on(){},once(){}};globalThis.foundry={utils:{randomID:()=>"R"+(++count)}};
globalThis.fromUuid=async uuid=>[a,nonparty,hidden,shared].find(x=>x.uuid===uuid);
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
 await recovery.assign(AC,id,a.uuid,2);assert.equal(items.length,1);assert.equal(items[0].system.number,2);assert.equal(hidden.system.number,1);assert.deepEqual(hidden.ownership,{default:0});assert.match(msg.content,/1 of 3 available/);
 assert.equal(items[0].getFlag("private","text"),undefined);
 await assert.rejects(recovery.assign(AC,id,a.uuid,2),/remaining/);
 const denied=request(AC,id,a.uuid,1);await recovery.process(denied,p.id);assert.equal(rec(AC,"find1").requests[denied.id].status,"denied");
 mode="approval";const waiting=request(AC,id,a.uuid,1);await recovery.process(waiting,p.id);assert.equal(rec(AC,"find1").requests[waiting.id].status,"pending");assert.equal(items.length,1);
 mode="free";const forged=request(AC,id,a.uuid,1,p);await recovery.process(forged,other.id);assert.equal(rec(AC,"find1").requests[forged.id],undefined);
 const invalid=request(AC,id,a.uuid,1,other);await recovery.process(invalid,other.id);assert.equal(rec(AC,"find1").requests[invalid.id].status,"denied");
 const q1=request(AC,id,a.uuid,1),q2=request(AC,id,a.uuid,1);
 await Promise.all([recovery.process(q1,p.id),recovery.process(q2,p.id)]);assert.equal(items.length,2);assert.match(msg.content,/0 of 3 available/);
 await recovery.process(q1,p.id);assert.equal(items.length,2);
 const grant=rec(AC,"find1").grants[0];await recovery.undo(AC,id,grant.id);assert.equal(items.length,1);assert.match(msg.content,/2 of 3 available/);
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
