import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {pairedValueRolls} from "../scripts/value-rolls.mjs";
import {identificationCard} from "../scripts/identification.mjs";
import {claimHTML} from "../scripts/recovery.mjs";
test("all eight encounter occurrence gates have exact conditional ranges and no empty result",()=>{
 const c=JSON.parse(fs.readFileSync(new URL("../data/catalog.json",import.meta.url)));
 assert.equal(Object.keys(c.encounterOccurrence).length,8);
 for(const [k,g] of Object.entries(c.encounterOccurrence)){
  const rows=c.pools[k];assert.equal(rows[0].l,g.none+1);assert.equal(rows.at(-1).u,g.sides);
  assert.equal(rows.reduce((sum,r)=>sum+r.u-r.l+1,0),g.sides-g.none);
  for(let i=0;i<rows.length;i++){assert.ok(!/^no encounter$/i.test(rows[i].n));if(i)assert.equal(rows[i].l,rows[i-1].u+1);}
 }
});
test("paired value formula is idempotent and unaffected by power dice",()=>{
 const original="<p><strong>Estimated value (thaler):</strong> [[/roll 1d10+10]]</p><p>Power [[/roll 1d4]]</p>";
 const actual=pairedValueRolls(original);assert.match(actual,/\[\[\/roll 1d10\+10\]\] \[\[1d10\+10\]\]/);assert.equal(pairedValueRolls(actual),actual);assert.match(actual,/Power \[\[\/roll 1d4\]\]<\/p>/);
});
test("identification and claim status cards are spoiler-free and compact",()=>{
 const q={name:"Basalt Pebble",actorName:"Brackish"};
 assert.match(identificationCard(q),/Attempting Identification/);
 assert.match(identificationCard(q,"failed"),/Identification revealed nothing further\./);
 assert.doesNotMatch(identificationCard(q,"failed"),/hidden identity|true identity|unknown/i);
 assert.match(identificationCard(q,"success",{name:"Pebble of the Quiet Step",uuid:"Actor.a.Item.b"}),/data-ident-doc="Actor.a.Item.b"/);
 for(const status of ["pending","approved","denied"])assert.match(claimHTML("Brooch","Brackish",1,status),new RegExp(status,"i"));
 assert.doesNotMatch(claimHTML("Brooch","Brackish",1,"pending"),/× 1/);
});
test("adjust finds starts and resets at zero, with early no-op before persistence",()=>{
 const source=fs.readFileSync(new URL("../scripts/console.mjs",import.meta.url),"utf8");
 assert.match(source,/id="addFinds"[^>]*value="0"[^>]*text-align:center/);
 assert.match(source,/case 'addFinds':[^\n]*if\(n===0\)return;[^\n]*saveSite\(\);root\.querySelector\('#addFinds'\)\.value='0'/);
 assert.match(source,/if\(act==='addFinds'&&Number\(\$\('addFinds'\)\.value\)===0\)return;\s*busy=true/);
 assert.match(source,/ok&&n===0\?'No Change'/);
});
