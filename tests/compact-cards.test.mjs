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
