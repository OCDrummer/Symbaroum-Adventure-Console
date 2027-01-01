import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {coreGeneration,supportsCore,additiveEffectChange,sameAdditiveEffectChange,privateTableDrawOptions,legacyDialogClass,legacyApplicationClass} from '../scripts/foundry-compat.mjs';
const v13={release:{generation:13}},v14={version:"14.359"};
test('supported core versions and manifest permit v13 and v14 without claiming live v14 verification',()=>{
 assert.equal(coreGeneration(v13),13);assert.equal(coreGeneration(v14),14);
 assert.equal(supportsCore(v13),true);assert.equal(supportsCore(v14),true);
 for(const ref of [{version:"12.331"},{version:"15.0"},{}])assert.equal(supportsCore(ref),false);
 const m=JSON.parse(readFileSync(new URL('../module.json',import.meta.url)));
 assert.deepEqual(m.compatibility,{minimum:"13",verified:"13",maximum:"14"});
});
test('generation-specific native active effect payload and idempotent comparison',()=>{
 const key="system.attributes.strong.temporaryMod",a=additiveEffectChange(key,-2,v13),b=additiveEffectChange(key,-2,v14);
 assert.deepEqual(a,{key,value:"-2",priority:20,mode:2});
 assert.deepEqual(b,{key,value:"-2",priority:20,type:"add",phase:"initial"});
 assert.ok(sameAdditiveEffectChange({...a,value:-2},a));assert.ok(sameAdditiveEffectChange({...b,value:-2},b));
 assert.equal(sameAdditiveEffectChange(a,b),false);
 assert.equal(sameAdditiveEffectChange({...b,phase:"final"},b),false);
 assert.equal(sameAdditiveEffectChange({...b,type:"override"},b),false);
 assert.equal(sameAdditiveEffectChange({...b,value:"-1"},b),false);
});
test('private table draws use the documented v13 or v14 mode without automatic chat',async()=>{
 const calls=[];const table={draw:async opts=>{calls.push(opts);return {roll:{total:1},results:[{name:"GM result"}]}}};
 for(const core of [v13,v14])assert.equal((await table.draw(privateTableDrawOptions(core))).results[0].name,"GM result");
 assert.deepEqual(calls,[{displayChat:false,rollMode:"gmroll"},{displayChat:false,messageMode:"gm"}]);
});
test('legacy app classes prefer the supported v13/v14 namespace, retaining fallback',()=>{
 const previous={foundry:globalThis.foundry,Dialog:globalThis.Dialog,Application:globalThis.Application};
 class NamespaceDialog{} class NamespaceApplication{} class LegacyDialog{} class LegacyApplication{}
 try {
  Object.assign(globalThis,{foundry:{appv1:{api:{Dialog:NamespaceDialog,Application:NamespaceApplication}}},Dialog:LegacyDialog,Application:LegacyApplication});
  assert.equal(legacyDialogClass(),NamespaceDialog);assert.equal(legacyApplicationClass(),NamespaceApplication);
  globalThis.foundry={};
  assert.equal(legacyDialogClass(),LegacyDialog);assert.equal(legacyApplicationClass(),LegacyApplication);
 }finally{Object.assign(globalThis,previous);}
});
