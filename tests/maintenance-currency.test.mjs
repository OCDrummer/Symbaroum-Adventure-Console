import test from 'node:test';
import assert from 'node:assert/strict';
import {validateCurrencyPlan,splitCurrency} from '../scripts/party-currency.mjs';
import {supportedSoundEvents} from '../scripts/sound-events.mjs';
import {reconcileCurrencyEntries} from '../scripts/currency.mjs';
import {signature,contentField} from '../scripts/content-updates.mjs';
const money=(n=0)=>({Thaler:n,Shilling:0,Orteg:0});
test('integer equal splits retain remainder',()=>{assert.equal(splitCurrency(11,3),3);assert.equal(splitCurrency(3.5,2),0);assert.equal(splitCurrency(11,0),0);});
test('award plans allow an unallocated remainder, reject overallocation, fractions and unselected allocations',()=>{
 const p={mode:'award',totals:money(11),rows:[{uuid:'a',name:'A',selected:true,amounts:money(3)}]};
 assert.equal(validateCurrencyPlan(p,{}),p);
 for(const [amount,selected] of [[12,true],[1.5,true],[3,false]])assert.throws(()=>validateCurrencyPlan({...p,rows:[{...p.rows[0],selected,amounts:money(amount)}]},{}));
});
test('removal plans cannot overdraw or leave an unallocated remainder',()=>{
 const p={mode:'remove',totals:money(3),rows:[{uuid:'a',name:'A',selected:true,amounts:money(3)}]};
 assert.equal(validateCurrencyPlan(p,{a:money(4)}),p);
 assert.throws(()=>validateCurrencyPlan(p,{a:money(2)}),/Insufficient/);
 assert.throws(()=>validateCurrencyPlan({...p,totals:money(4)},{a:money(4)}),/full removal/);
});
test('duplicate currency merge deletion retry preserves balance and receipts',async()=>{
 const ID='symbaroum-adventure-console';const a={id:'a',system:{number:7},flags:{},getFlag(_,k){return this.flags[k]},async update(p){this.system.number=p['system.number'];this.flags.currencyReceipts=p['flags.'+ID+'.currencyReceipts'];this.flags.currencyMerged=p['flags.'+ID+'.currencyMerged'];}};
 const b={id:'b',system:{number:5},getFlag(_,k){return k==='currencyReceipts'?{tx:5}:undefined;}};
 const actor={async deleteEmbeddedDocuments(){throw Error('offline');}};
 await assert.rejects(reconcileCurrencyEntries(actor,[a,b]),/offline/);assert.equal(a.system.number,12);
 actor.deleteEmbeddedDocuments=async()=>{};await reconcileCurrencyEntries(actor,[a,b]);assert.equal(a.system.number,12);assert.equal(a.flags.currencyReceipts.tx,5);
});
test('sound settings show only supported events',()=>{
 const ac=supportedSoundEvents('symbaroum-adventure-console'),ec=supportedSoundEvents('symbaroum-encounter-console');
 assert.ok(ac.includes('deathFatal'));assert.ok(!ec.includes('deathFatal'));assert.ok(ec.includes('encounterCompleted'));assert.ok(!ac.includes('encounterCompleted'));assert.ok(ec.includes('itemReceived')&&ac.includes('itemReceived'));
});
test('content mismatch requires known unmodified baseline',()=>{
 const d={uuid:'Item.1',system:{description:'old'}};const path='system.description';
 assert.equal(contentField(d,path,'old','Items','Example',{}).status,'Current');
 assert.equal(contentField(d,path,'new','Items','Example',{}).status,'Conflict');
 assert.equal(contentField(d,path,'new','Items','Example',{['Item.1|'+path]:signature('old')}).status,'Update');
 d.system.description='GM edit';assert.equal(contentField(d,path,'new','Items','Example',{['Item.1|'+path]:signature('old')}).status,'Conflict');
});
