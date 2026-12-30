import test from 'node:test';
import assert from 'node:assert/strict';
import {claimName,claimHTML,receiptValue} from '../scripts/recovery.mjs';
import {equalCurrency,remainderOf,validateCurrencyPlan} from '../scripts/party-currency.mjs';
import {DISCLOSURES} from '../scripts/identity-model.mjs';
test('claim identity follows disclosure, rejects private leakage, and receipt grammar is compact',()=>{
 const q={status:'pending'},r={name:'Weathered Decorative Object',privateFind:true,shared:true,identity:{publicItem:{name:'Weathered Decorative Object'},trueItem:{name:'Minor Hymnal to Prios'}},disclosed:[]};
 assert.equal(claimName(r,q),r.name);r.disclosed=[...DISCLOSURES];assert.equal(claimName(r,q),'Minor Hymnal to Prios');r.shared=false;assert.equal(claimName(r,q),'Item');
 assert.equal(receiptValue('181 each',1),'181 Thaler');assert.equal(receiptValue('181 each',2),'181 Thaler each');assert.doesNotMatch(claimHTML('Item','PC',1,'approved'),/Actions|data-claim-controls/);
});
test('equal splits preserve integer remainders and custom percentages require 100',()=>{
 const make=(n,total)=>({mode:'award',totals:{Thaler:total,Shilling:0,Orteg:0},rows:Array.from({length:n},(_,i)=>({uuid:'Actor.'+i,selected:true,amounts:{Thaler:0,Shilling:0,Orteg:0}}))});
 let p=equalCurrency(make(10,9));assert.equal(remainderOf(p).Thaler,9);p=equalCurrency(make(9,10));assert.equal(remainderOf(p).Thaler,1);p.rows[0].amounts.Thaler++;assert.equal(remainderOf(p).Thaler,0);validateCurrencyPlan(p,{});
 p=equalCurrency(make(1,20));assert.equal(p.rows[0].percent,100);assert.equal(p.rows[0].amounts.Thaler,20);p.percentMode=true;p.rows[0].percent=99;assert.throws(()=>validateCurrencyPlan(p,{}),/100%/);
});
