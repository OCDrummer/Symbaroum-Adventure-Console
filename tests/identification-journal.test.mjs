import test from "node:test";
import assert from "node:assert/strict";
import {previewLinks,transformPreview} from "../scripts/identification.mjs";
const mundane={name:"Fine Sand Hourglass",img:"icons/ordinary.webp",uuid:"Actor.B.Item.X"};
const relic={name:"Xtala’s Hourglass",img:"icons/true.webp",uuid:"Actor.B.Item.Y"};
const info={ordinaryUuid:"Item.Ordinary",trueUuid:"Item.True",trueJournalUuid:"JournalEntry.Artifacts.JournalEntryPage.Hourglass"};
test("approval preview shows only the true artifact's journal when no mundane reference exists",()=>{
 const links=previewLinks(info,mundane,true),html=transformPreview(mundane,relic,"Brackish",links);
 assert.equal(links.fromJournal,undefined);assert.equal(links.toJournal,info.trueJournalUuid);
 assert.equal((html.match(/fa-book-open/g)||[]).length,1);
 assert.match(html,/Fine Sand Hourglass<\/a>/);
 assert.match(html,/title="Open Journal: Xtala’s Hourglass"/);
 assert.doesNotMatch(html,/Open Journal: Fine Sand Hourglass/);
});
test("conceal preview reverses the side with the journal, not the reference",()=>{
 const links=previewLinks(info,relic,false),html=transformPreview(relic,mundane,"Brackish",links);
 assert.equal(links.fromJournal,info.trueJournalUuid);assert.equal(links.toJournal,undefined);
 assert.equal((html.match(/fa-book-open/g)||[]).length,1);
 assert.match(html,/Open Journal: Xtala’s Hourglass/);
});
test("genuinely independent ordinary references get their own icon, but duplicate UUIDs never do",()=>{
 const independent={...info,ordinaryJournalUuid:"JournalEntry.Mundane"};
 const links=previewLinks(independent,mundane,true);
 assert.equal(links.fromJournal,"JournalEntry.Mundane");
 const html=transformPreview(mundane,relic,"Brackish",links);
 assert.equal((html.match(/fa-book-open/g)||[]).length,2);
 assert.match(html,/data-ident-doc="JournalEntry.Mundane" title="Open Journal: Fine Sand Hourglass"/);
 assert.equal(previewLinks({...info,ordinaryJournalUuid:info.trueJournalUuid},mundane,true).fromJournal,undefined);
});

import {identificationCard,mountIdentificationReview} from "../scripts/identification.mjs";
test("pending card includes a compact review slot, not decision controls or placeholder",()=>{
 const html=identificationCard({name:"Fine Sand Hourglass",actorName:"Brackish"});
 assert.match(html,/data-ident-title/);assert.match(html,/<span data-ident-controls><\/span>/);
 assert.doesNotMatch(html,/Actions|fa-check|fa-xmark|Approve|Decline/);
 assert.doesNotMatch(identificationCard({name:"Fine Sand Hourglass",actorName:"Brackish"},"failed"),/data-ident-controls/);
});
test("only a GM gets one review icon, including legacy cards; click opens review without deciding",()=>{
 let removed=false,reviewed=0,created=null;const el=()=>({dataset:{},style:{setProperty(){}},children:[],append(n){n.parentElement=this;this.children.push(n);},querySelector(){return null;},setAttribute(k,v){this[k]=v;}});
 const title=el(),slot=el(),icon=el(),old=el(),card=el();
 slot.parentElement=old;slot.querySelector=s=>s==="span[hidden]"?{remove(){removed=true;}}:null;
 card.querySelector=()=>title;
 const root={querySelector:s=>s==="[data-ident-controls]"?slot:s==='[data-sym-root="Identification"]'?card:s==="[data-review-identification]"?created:null};
 globalThis.document={createElement:()=>{const b=el();b.querySelector=()=>icon;created=b;return b;}};
 globalThis.game={user:{isGM:false}};
 assert.equal(mountIdentificationReview(root,()=>reviewed++),undefined);assert.equal(created,null);assert.ok(removed);
 game.user.isGM=true;const button=mountIdentificationReview(root,()=>reviewed++);
 assert.equal(slot.parentElement,title);assert.equal(button.title,"Review Identification");assert.equal(button["aria-label"],"Review Identification");
 assert.match(button.innerHTML,/fa-clipboard-check/);assert.equal(reviewed,0);
 button.onclick({preventDefault(){},stopPropagation(){}});assert.equal(reviewed,1);
 assert.equal(mountIdentificationReview(root,()=>reviewed++),undefined);assert.equal(slot.children.length,1);
});

import {resolveIdentifiedItem} from "../scripts/identification.mjs";
test("success card links only the identified item, with a stable physical receipt",()=>{
 const q={name:"Fine Sand Hourglass",actorName:"Brackish",actorUuid:"Actor.B",receipt:{source:"symbaroum-adventure-console",id:"privateRecord",grant:"grantA"}};
 const html=identificationCard(q,"success",{name:"Xtala’s Hourglass",uuid:"Actor.B.Item.New"});
 assert.equal((html.match(/data-ident-doc=/g)||[]).length,1);
 assert.match(html,/data-ident-doc="Actor.B.Item.New" data-ident-source="symbaroum-adventure-console" data-ident-grant="grantA"/);
 assert.match(html,/<b>Fine Sand Hourglass<\/b>/);assert.doesNotMatch(html,/privateRecord|JournalEntry|data-ident-doc="Item\./);
});
test("identified item link survives embedded document replacement and authorized transfer",async()=>{
 const source="symbaroum-adventure-console",viewer={id:"P",isGM:false},gm={id:"GM",isGM:true};
 const a={documentName:"Actor",uuid:"Actor.A",testUserPermission:u=>u.id==="P",items:[]},b={documentName:"Actor",uuid:"Actor.B",testUserPermission:()=>false,items:[]};
 const copy=(parent,uuid,grant)=>({parent,uuid,type:"equipment",getFlag:(s,k)=>s===source&&k==="symbaroumRecoveryV1"?{recovery:"new-record",grant}:undefined});
 const item=copy(a,"Actor.A.Item.New","grantA"),other=copy(a,"Actor.A.Item.Other","grantB");
 a.items=[item,other];globalThis.game={user:viewer,actors:[a,b]};globalThis.fromUuid=async u=>[a,b,item,other].find(x=>x.uuid===u);
 const link={uuid:"Actor.A.Item.Old",actorUuid:a.uuid,source,grant:"grantA"};
 assert.equal(await resolveIdentifiedItem(link,viewer),item);
 a.items=[other];const moved=copy(b,"Actor.B.Item.Moved","grantA");b.items=[moved];
 assert.equal(await resolveIdentifiedItem(link,viewer),null);
 assert.equal(await resolveIdentifiedItem(link,gm),moved);
 assert.equal(await resolveIdentifiedItem({...link,grant:"unknown"},gm),null);
 globalThis.fromUuid=async()=>({uuid:"Item.Template",type:"equipment",parent:null});assert.equal(await resolveIdentifiedItem({uuid:"Item.Template"},gm),null);
});
