import assert from "node:assert/strict";
import test from "node:test";
import {compactCard,secondaryResult,consolePrivateRolls,cardPreferences} from "../scripts/cards.mjs";
import {recoveryHTML} from "../scripts/recovery.mjs";
globalThis.game={user:{id:"gm",isGM:true},world:{id:"example"},modules:new Map()};
test("private dice suppression preserves GM result without creating roll placeholder",()=>{
 assert.equal(cardPreferences().hidePrivateRolls,true);
 const r=consolePrivateRolls("<b>Result</b>",[{formula:"1d2",total:1}]);
 assert.equal(r.rolls,undefined);
 assert.match(r.content,/1d2 = 1/);
});
test("secondary result has a distinct outcome, actual roll and probability",()=>{
 for(const pass of [true,false]){
  const html=secondaryResult("Sparse Treasure",pass,"1d2: "+(pass?1:2)+" · 50%");
  assert.match(html,/50%/);assert.match(html,pass?/Passed/:/Failed/);
 }
 assert.match(compactCard("Stationary Discreet","Stationary Discreet Test — Success","8 vs 13",{color:"#596b40"}),/background:linear-gradient\(110deg,#596b40,#596b40\)/);
});
test("one-item recovery cards have statuses, concise value, no redundant numbering or secret role",()=>{
 for(const ctx of ["Curiosity","Mystical Treasure","Artifact","Book","Debris","Monster Trophy"]){
  const html=recoveryHTML({title:"A Very Long Item Name",context:ctx,quantity:1,remaining:1,value:"1d10+10",description:"Safe appearance"});
  assert.match(html,/Available/);assert.match(html,/Estimated Value: 1d10\+10 thaler/);assert.doesNotMatch(html,/1 of 1|1\/1|Apparent value|data-recovery-handle/);assert.match(html,/overflow-wrap:anywhere/);
 }
 const claimed=recoveryHTML({title:"A Ring",context:"Curiosity",quantity:1,remaining:0,assignments:[{name:"Fenya",quantity:1,claimed:true}]});assert.match(claimed,/Claimed/);
});
import {revealedCardHTML} from "../scripts/chat-visibility.mjs";
test("all safe public reveal sections use the shared collapse controls and escape content",()=>{
 const art="modules/example/terrain.webp";
 const html=revealedCardHTML("Marshland <secret>",["<script>private</script>"],art);
 for(const section of ["body","art","Narration"])assert.match(html,new RegExp('data-sym-section="'+section+'"'));
 assert.match(html,/data-sym-card="Revealed Card"/);assert.match(html,/Marshland &lt;secret&gt;/);assert.doesNotMatch(html,/<script>/);
 assert.doesNotMatch(revealedCardHTML("Discovery",[],"https://evil.example/image.webp"),/<img/);
 assert.doesNotMatch(revealedCardHTML("Discovery",[],"modules/example/..\/private.webp"),/<img/);
 assert.match(revealedCardHTML("Discovery",[],""),/Ask the GM for details/);
});

import {cardSection,openState} from "../scripts/cards.mjs";
test("roll details are a collapsed footer by default",()=>{
 const result=consolePrivateRolls("<b>Outcome</b><div>Card body and action controls</div>",[{formula:"1d20",total:8}]);
 assert.match(result.content,/action controls<\/div><details data-sym-card="Result" data-sym-section="Roll details" style=/);
 assert.match(result.content,/Roll Details/);assert.equal(openState("Result","Roll details"),false);
 const phase=compactCard("Encounter Phase","Phase","Narration and GM guidance")+cardSection("Encounter Phase","Roll details","Roll Details","Test: 9");
 assert.ok(phase.indexOf("GM guidance")<phase.indexOf("Roll Details"));
 assert.equal(openState("Encounter Phase","Roll details"),false);
});

import {compactRecoveryLayout} from "../scripts/recovery.mjs";
test("recovery header icons stay small; sole assigned-state gear stays left in the header",()=>{
 const node=(title="",textContent="")=>({title,textContent,style:{values:{},setProperty(k,v,p){assert.equal(p,"important");this.values[k]=v;}},querySelector(){return null;},querySelectorAll(){return [];}});
 const a=node("Open Item Journal"),b=node("Reveal True Identity"),icon=node("Open True Identity Journal"),gear=node("Manage Distribution"),name=node(),controls=node(),row=node(),label=node(),footer=node(),card=node(),root=node();
 name.parentElement=node();controls.querySelectorAll=()=>[a,b];row.querySelectorAll=()=>[icon];row.querySelector=()=>label;footer.querySelectorAll=()=>[gear];
 const summary=node();summary.append=el=>{el.parentElement=summary;};
 const expected={":scope > details > summary":summary,"[data-recovery-title]":name,"[data-recovery-title-controls]":controls,"[data-recovery-identity-row]":row,"[data-recovery-controls]":footer};
 card.querySelector=s=>expected[s];root.querySelector=()=>card;
 compactRecoveryLayout(root);
 assert.equal(name.parentElement.style.values.display,"flex");assert.equal(controls.style.values.display,"inline-flex");
 for(const el of [a,b,icon]){assert.equal(el.style.values.width,"18px");assert.equal(el.style.values["max-height"],"18px");assert.equal(el.style.values.color,"inherit");}
 assert.equal(gear.style.values["margin-inline-start"],"0");assert.equal(gear.style.values.height,"18px");assert.equal(footer.parentElement,summary);
 assert.equal(footer.style.values.display,"flex");assert.equal(footer.style.values["justify-content"],"flex-start");
});

import {reconcileManagedChatRows} from "../scripts/cards.mjs";
test("chat clear reconciles deleted managed cards on recipient clients, preserves live and unrelated rows",()=>{
 const known=new Set(),deleted=new Set();
 const row=(id,managed=true,marked=false)=>({dataset:{messageId:id,...(marked?{symManagedChat:"1"}:{})},querySelector:()=>managed?{}:null,remove(){this.removed=true;}});
 const live=row("live"),a=row("ac"),e=row("ec",false,true),native=row("native",false),unknown=row("unknown"),explicit=row("explicit");
 const rows=[live,a,e,native,unknown,explicit],root={querySelectorAll:()=>rows.filter(r=>!r.removed)};
 const messages=new Map([["live",{}],["ac",{}],["ec",{}],["native",{}]]);
 assert.equal(reconcileManagedChatRows(root,messages,{known,deleted}),0);
 assert.deepEqual([...known],["live","ac","ec"]);
 messages.delete("ac");deleted.add("ac");assert.equal(reconcileManagedChatRows(root,messages,{known,deleted}),1);assert.ok(a.removed);assert.ok(!live.removed&&!e.removed&&!native.removed&&!unknown.removed);
 // A bulk flush can remove documents even if a specific callback is missed.
 messages.delete("ec");messages.delete("native");deleted.add("explicit");
 assert.equal(reconcileManagedChatRows(root,messages,{known,deleted}),2);assert.ok(e.removed&&explicit.removed);assert.ok(!native.removed&&!unknown.removed&&!live.removed);
 messages.clear();assert.equal(reconcileManagedChatRows(root,messages,{known,deleted,clear:true}),2);assert.ok(live.removed&&unknown.removed);assert.ok(!native.removed);
 assert.equal(reconcileManagedChatRows(root,messages,{known,deleted,clear:true}),0);
});
