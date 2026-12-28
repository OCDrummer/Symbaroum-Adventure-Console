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
