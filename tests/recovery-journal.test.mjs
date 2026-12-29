import test from "node:test";
import assert from "node:assert/strict";
import {openRecoveryJournal,recoveryJournalDocument} from "../scripts/recovery.mjs";
const AC="symbaroum-adventure-console",EC="symbaroum-encounter-console";
const calls=[];
const flags=(ns,values)=>({getFlag:(s,k)=>s===ns?values[k]:undefined});
const journal={id:"J",uuid:"JournalEntry.J",documentName:"JournalEntry",ownership:{default:0},sheet:{render:(...args)=>calls.push(args)},pages:[]};
const page={id:"P",uuid:"JournalEntry.J.JournalEntryPage.P",documentName:"JournalEntryPage",parent:journal,...flags(AC,{cardId:"Artifacts:13"})};
journal.pages=[page];
const item={uuid:"Item.X",...flags(AC,{identityTemplate:"Artifacts:13",identityRole:"concealed"})};
const record={source:AC,uuid:item.uuid,identity:{template:"Artifacts:13",journalCard:"Artifacts:13",journalUuid:null}};
function world(){calls.length=0;globalThis.game={user:{isGM:true},items:[item],journal:[journal],modules:new Map([[AC,{api:{pageFor:async id=>id==="Artifacts:13"?page:null}}]])};globalThis.fromUuid=async u=>u===page.uuid?page:u===journal.uuid?journal:null;}
test("Fine Sand Hourglass resolves the exact Xtala's Hourglass catalog page even after assignment",async()=>{
 world();assert.equal(await openRecoveryJournal({...record,grants:[{status:"assigned"}]},item),page);assert.deepEqual(calls,[[true,{pageId:"P"}]]);
});
test("stale UUID and unavailable catalog API fall back to managed page flags",async()=>{
 world();game.modules.clear();assert.equal(await openRecoveryJournal({...record,identity:{...record.identity,journalUuid:"JournalEntry.Missing"}},item),page);assert.deepEqual(calls,[[true,{pageId:"P"}]]);
});
test("direct JournalEntry and JournalEntryPage references both open",async()=>{
 world();assert.equal(await openRecoveryJournal({...record,identity:{journalUuid:journal.uuid}},item),journal);
 assert.equal(await openRecoveryJournal({...record,identity:{journalUuid:page.uuid}},item),page);
 assert.deepEqual(calls,[[true],[true,{pageId:"P"}]]);
});
test("encounter reward resolves a linked page by native item UUID rather than a similar name",async()=>{
 world();const reward={uuid:"Item.R",...flags(EC,{encounterId:"ee-1"})};
 const linked={...page,id:"RewardPage",text:{content:"See @UUID[Item.R]{Reward}"},...flags(EC,{})};
 const unrelated={...journal,...flags(EC,{encounterId:"ee-2",structuredV2:true})};
 const reference={...journal,...flags(EC,{encounterId:"ee-1",structuredV2:true}),pages:[linked]};
 linked.parent=reference;game.journal=[unrelated,reference];game.items=[reward];
 assert.equal(await openRecoveryJournal({source:EC,uuid:reward.uuid},reward),linked);assert.deepEqual(calls,[[true,{pageId:"RewardPage"}]]);
});
test("missing reference is reported, and no player can resolve GM journal links",async()=>{
 world();await assert.rejects(openRecoveryJournal({source:AC,uuid:"none"},null),/No linked journal/);
 game.user.isGM=false;await assert.rejects(recoveryJournalDocument(record,item),/GM only/);assert.equal(calls.length,0);
});
