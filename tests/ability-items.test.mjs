import test from 'node:test';
import assert from 'node:assert/strict';
import {matchesAbility,nativeCopy,findNativeAbility} from '../scripts/ability-items.mjs';
const id='symbaroum-encounter-console';
globalThis.foundry={utils:{deepClone:structuredClone}};
const expected={type:'trait',name:'Robust (EC)',flags:{[id]:{abilityTemplate:{name:'Robust',reference:'robust'}}},system:{novice:{isActive:true},adept:{isActive:false},master:{isActive:false}}};
const source={_id:'existing',type:'trait',name:'Robust',flags:{automation:{script:'kept'}},effects:[{name:'Bonus'}],system:{reference:'robust',description:'User-owned',novice:{isActive:false,description:'private rules'},adept:{isActive:true},master:{isActive:false}}};
test('require exact compatible name, type and reference; never select console fallback first',()=>{
 assert.ok(matchesAbility(source,expected,id));assert.ok(!matchesAbility({...source,name:'Robust (AC)'},expected,id));assert.ok(!matchesAbility({...source,type:'ability'},expected,id));assert.ok(!matchesAbility({...source,system:{reference:'wrong'}},expected,id));
});
test('native clone preserves scripts, descriptions, effects and source, selects requested tier',()=>{
 const copy=nativeCopy(source,expected);assert.equal(copy._id,undefined);assert.deepEqual(copy.flags,source.flags);assert.deepEqual(copy.effects,source.effects);assert.equal(copy.system.novice.description,'private rules');assert.equal(copy.system.novice.isActive,true);assert.equal(copy.system.adept.isActive,false);assert.equal(source.system.adept.isActive,true);
});
test('select first compatible world Item before compendium; skip generated fallback',async()=>{
 globalThis.game={items:[{...source,name:'Robust (EC)'},source,{...source,_id:'other'}],packs:[]};
 assert.equal(await findNativeAbility(expected,id),source);
});
