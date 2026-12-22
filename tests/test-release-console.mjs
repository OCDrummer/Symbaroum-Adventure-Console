import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {linkEncounterActors} from '../scripts/actor-links.mjs';
const ID='symbaroum-adventure-console';
const base=new URL('../',import.meta.url);
const d=JSON.parse(await fs.readFile(new URL('data/catalog.json',base),'utf8'));
const source=await fs.readFile(new URL('scripts/console.mjs',base),'utf8');
// Audit the real renderer against every habitat card, both heading layouts,
// and all four recommendations. All alternatives and links must remain.
const decorate=Function(source.slice(source.indexOf('function decorateSuggestedScenario('),source.indexOf('async function show('))+';return decorateSuggestedScenario;')();
const habitatKeys=['Bright forest','Wild forest','Dark forest','Bright water','Wild water','Dark water','Mountain','Underworld'];
const habitatIDs=new Set(habitatKeys.flatMap(key=>d.pools[key].map(r=>r.cardId)));
// Audit every shipped composition table with a synthetic world Actor for
// every non-placeholder primary/secondary row. Stripping generated links
// must recover the byte-identical original HTML, including all dice.
const compositionNames=html=>[...html.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/gi)].flatMap(t=>{
 const rows=[...t[0].matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)];
 if(!rows.length)return [];
 const header=[...rows[0][0].matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/gi)].map(x=>x[1].trim());
 if(header.join('|')!=='Enemy|Exp.|Vet.')return [];
 return rows.slice(1).map(r=>/<td\b[^>]*>([\s\S]*?)<\/td>/i.exec(r[0])?.[1]).filter(Boolean);
});
const placeholder=name=>/^(?:none\b|conditional manifestations\b|corrupted nature\b)/i.test(name);
const compositionCards=new Set([...habitatIDs,...Object.entries(d.cards).filter(([id,c])=>!id.startsWith("GM User Guide:")&&compositionNames(c.html).length>0).map(([id])=>id)]);
const nameSet=new Set([...compositionCards].flatMap(id=>compositionNames(d.cards[id].html)).filter(n=>!placeholder(n)));
const syntheticActors=[...nameSet].map((name,i)=>({name,uuid:'Actor.Test'+i}));
let rowCount=0,linkCount=0;
const unlinked=html=>html.replace(/<span class="ac-enemy-actor">@UUID\[Actor\.[A-Za-z0-9]+\]\{([^}]+)\}<\/span>/g,'$1');
for(const id of compositionCards){
 const raw=d.cards[id].html,names=compositionNames(raw).filter(n=>!placeholder(n));
 const linked=linkEncounterActors(raw,syntheticActors);
 assert.equal(unlinked(linked),raw,id+' preserve entire card');
 assert.equal(linkEncounterActors(raw,[]),raw,id+' no actors unchanged');
 assert.equal(linkEncounterActors(linked,syntheticActors),linked,id+' idempotent');
 assert.equal((linked.match(/class="ac-enemy-actor"/g)||[]).length,names.length,id+' link all explicit rows');
 rowCount+=compositionNames(raw).length;linkCount+=names.length;
}
console.log('PASS: actor links reviewed across '+compositionCards.size+' encounter cards, '+rowCount+' enemy rows and '+linkCount+' named composition rows; source content and dice unchanged.');

const headingNumbers=html=>[...html.matchAll(/<(?:div|strong)\b[^>]*>\s*(?:Scenario ([1-4])|([1-4])\.\s*Scene)(?=\s*<)/gi)].map(m=>Number(m[1]??m[2]));
for(const id of habitatIDs){
 const original=d.cards[id].html;
 for(let n=1;n<=4;n++){
  const decorated=decorate(original,n,'JOURNAL_LINK');
  assert.equal(decorated.placed,true,id);assert.equal(decorated.highlighted,true,id);assert.equal(decorated.fallback,'',id);
  assert.equal((decorated.html.match(/data-ac-suggested-scenario=/g)||[]).length,1,id);
  assert.ok(decorated.html.includes('data-ac-suggested-scenario="'+n+'"'),id);
  assert.deepEqual(headingNumbers(decorated.html),[1,2,3,4],id);
  assert.ok(decorated.html.includes('Suggested Scenario: '+n),id);
  assert.ok(decorated.html.includes('1d4 = '+n),id);
  assert.ok(decorated.html.indexOf('Suggested Scenario: '+n)<decorated.html.indexOf('Encounter Scenarios'),id);
  assert.equal((decorated.html.match(/JOURNAL_LINK/g)||[]).length,1,id);
  assert.deepEqual(decorated.html.match(/\[\[.*?\]\]/g)??[],original.match(/\[\[.*?\]\]/g)??[],id+' retain quantity rolls');
  assert.ok(!original.includes('data-ac-suggested-scenario'),id+' original unmodified');
 }
}
console.log('PASS: '+habitatIDs.size+' distinct habitat cards × four recommended scenes retain every alternative, clickable title and quantity formulas.');

const pools=Object.fromEntries(Object.entries(d.pools).map(([k,rs])=>[k,rs.map(r=>({...r,html:d.cards[r.cardId].html}))]));
// Test the real console action function before constructing the Dialog.
// Stubs are limited to Foundry services and the HTML template boundary.
const instrument=source.replace('export async function launch(){','async function launch(){').replace('const adventureDialog=new Dialog(', 'return {run,getSite:()=>structuredClone(site),ruinCard,content,readPrefs,savePrefs,persistGuide,syncAutomaticGuide,changeGuide,currentOrientation,invalidateOrientation,requiredBushcraftLabel};\nconst adventureDialog=new Dialog(');
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
const execute=new AsyncFunction(instrument+'\nreturn launch();');
const valdef={guide:'manual',reg:'Wild',hab:'forest',vig:'13',bush:'2',req:'0',mod:'0',orientationMode:'auto',dis:'',newCap:'8',success:'3',lootQty:'1',directQty:'1',pool:'Books'};
const actors=[['Ari',13,10],['Boru',13,12],['Skip',15,20]].map(([name,v,ds],i)=>({name,id:'P'+i,uuid:'Actor.P'+i,hasPlayerOwner:true,system:{attributes:{vigilant:{value:v},discreet:{value:ds}}}}));
function pkey(a){return encodeURIComponent(a.uuid).replace(/\./g,'%2E')}
async function setup({values={},site=null,dice=[],pcs=[],prefs={},adventure={},pending=null,confirm=true,guideActors=actors,guideVig=undefined}={}){
 const queue=[...dice], messages=[], rolls=[], timeline=[], saved={symbaroumAdventureSite:structuredClone(site),symbaroumAdventureGuideVigilant:guideVig,symbaroumAdventurePCPrefsV1:prefs,symbaroumAdventurePreferencesV1:adventure,symbaroumAdventureOrientationV1:pending};
 globalThis.game={modules:new Map([[ID,{api:{getPoolsForConsole:async()=>pools,tableFor:async k=>({name:k,results:pools[k].map(r=>({range:[r.l,r.u]}))}),pageFor:async cid=>({uuid:'JournalEntry.Journal.JournalEntryPage.'+cid.replace(/[^a-z0-9]/gi,'') }),getItemLinkForCard:()=>'',linkEncounterActors,placeItemLinkInHeader:(html)=>({html,placed:false}),getCardForConsole:async cid=>({cardId:cid,n:d.cards[cid].title,html:d.cards[cid].html})}}]]),user:{isGM:true,id:'GM',getFlag:(n,k)=>saved[k],setFlag:async(n,k,v)=>{saved[k]=structuredClone(v)}},actors:guideActors,users:[],world:{id:'TEST'}};
 globalThis.canvas={tokens:{controlled:[]}};globalThis.localStorage={getItem:()=>null,setItem(){}};
 globalThis.foundry={applications:{api:{DialogV2:{confirm:async()=>confirm}},ux:{TextEditor:{implementation:{enrichHTML:async t=>t}}}},utils:{getProperty:()=>undefined},applications:{api:{DialogV2:{confirm:async()=>confirm}},ux:{TextEditor:{implementation:{enrichHTML:async t=>t}}}}};
 globalThis.document={createElement:()=>({content:{firstElementChild:null,querySelectorAll:()=>[]},innerHTML:''})};
 globalThis.ui={notifications:{warn:()=>{},error:msg=>{throw Error(msg)}}};
 globalThis.ChatMessage={getWhisperRecipients:()=>[{id:'GM'}],getSpeaker:()=>({}),create:async m=>{assert.deepEqual(m.whisper,['GM']);messages.push(m);timeline.push({chat:m.content});return m;}};
 globalThis.Roll=class{constructor(f){this.formula=f}async evaluate(){const next=queue.shift();assert.ok(next,'Unexpected roll '+this.formula);assert.equal(this.formula,next[0]);this.total=next[1];rolls.push([this.formula,this.total]);timeline.push({roll:this.formula});return this;}};
 const test=await execute();
 const vals={...valdef,...values};
 const rows=pcs.map(([name,v,mode])=>({cells:[{textContent:name}],querySelector(k){return {value:k==='.search-mode'?mode:String(v)}}}));
 const fields=new Map();const root={querySelector(k){if(!fields.has(k))fields.set(k,{value:String(vals[k.slice(1)]??''),dataset:{}});return fields.get(k)},querySelectorAll(k){assert.equal(k,'[data-search-actor]');return rows;}};
 const done=()=>assert.equal(queue.length,0,'All expected dice were used');
 return {run:async(act,pool)=>{if(root.querySelector('#guide').value==='auto')test.syncAutomaticGuide(root);return test.run(root,act,pool);},
 syncGuide:()=>test.syncAutomaticGuide(root),
 requirementLabel:()=>test.requiredBushcraftLabel(root.querySelector("#reg").value,root.querySelector("#hab").value),
 setField:(k,v)=>{root.querySelector('#'+k).value=String(v);},
 getField:k=>root.querySelector('#'+k),
 changeGuide:async v=>{root.querySelector('#guide').value=v;test.changeGuide(root);test.readPrefs(root);await Promise.all([test.persistGuide(root),test.savePrefs(),test.invalidateOrientation(root)]);},
 saveInputs:async()=>{test.syncAutomaticGuide(root);test.readPrefs(root);await Promise.all([test.persistGuide(root),test.savePrefs(),test.invalidateOrientation(root)]);},
 currentOrientation:()=>test.currentOrientation(root),setAutomatic:async checked=>{test.readPrefs({querySelector:k=>k==="#autoStationary"?{checked}:null});await test.savePrefs();},saved,site:test.getSite,ruinCard:test.ruinCard,content:test.content,messages,rolls,timeline,done,joined:()=>messages.map(m=>m.content).join('\n')};
}
const first=(key,n)=>pools[key].find(r=>r.n===n).l;
// Automatic orientation margin, validation, all three thresholds, and no eligible guide.
for(const [die,key,fail] of [[8,'SUCCESS BY 5+',false],[9,'SUCCESS',false],[13,'SUCCESS',false],[14,'FAILURE',true]]){
 const t=await setup({dice:[['1d20',die],...(fail?[['1d1000',1]]:[])]});
 await t.run('orient');t.done();assert.ok(t.joined().includes('ORIENTATION — '+key));
}
let t=await setup({values:{vig:'13',bush:'1',orientationMode:'auto'},dice:[['1d20',10]]});
await t.run('orient');t.done();assert.ok(t.joined().includes('No Misfortune; baseline events'));
t=await setup({values:{bush:'0',orientationMode:'great'},dice:[['1d1000',1]]});await t.run('orient');t.done();assert.ok(t.joined().includes('No eligible guide'));
t=await setup({values:{vig:'0'}});await assert.rejects(t.run('orient'),/Guide Vigilant/);t.done();
// Automatic guide selection uses actual sheet Vigilant, the required regional
// Bushcraft tier, the existing penalties, and a stable qualified-first tie-break.
const guidePC=(name,v,b)=>({name,id:name,uuid:'Actor.'+name,hasPlayerOwner:true,system:{attributes:{vigilant:{value:v}}},items:b?[{type:'boon',name:'Bushcraft',system:{level:b}}]:[]});
const candidates=[guidePC('High Raw',16,1),guidePC('Qualified',14,2),guidePC('Master',13,3),guidePC('No Bushcraft',20,0)];
t=await setup({values:{reg:'Bright',hab:'forest',req:'0'},adventure:{reg:'Bright',hab:'forest',req:'0'},guideActors:candidates});
assert.ok(t.content.includes('I (Bright Davokar) — Automatic'));assert.ok(t.content.includes('III — GM Override'));
assert.equal(t.requirementLabel(),'I (Bright Davokar) — Automatic');
t.setField('reg','Wild');assert.equal(t.requirementLabel(),'II (Wild Davokar) — Automatic');
t.setField('reg','Dark');assert.equal(t.requirementLabel(),'III (Dark Davokar) — Automatic');
t.setField('reg','Bright');t.setField('hab','Underworld');assert.equal(t.requirementLabel(),'III (Underworld) — Automatic');
t.setField('req','1');t.setField('guide','auto');assert.equal(t.syncGuide().name,'High Raw');assert.equal(t.getField('req').value,'1');assert.equal(t.requirementLabel(),'III (Underworld) — Automatic');
await t.saveInputs();assert.equal(t.saved.symbaroumAdventurePreferencesV1.req,'1');
console.log('PASS: regional Required Bushcraft option shows the correct tier, Underworld and GM overrides remain stable.');

// Multiple embedded Bushcraft cards stack, while unrelated cards do not.
const stacked=guidePC('Stacked',16,1);
stacked.items.push({type:'boon',name:'Bushcraft',system:{level:1}},{type:'boon',name:'Other Boon',system:{level:3}});
t=await setup({values:{guide:'auto',reg:'Wild'},guideActors:[stacked,guidePC('Single',15,2)],dice:[['1d20',11]]});
assert.equal(t.syncGuide().name,'Stacked');assert.equal(t.getField('bush').value,'2');assert.equal(t.syncGuide().target,16);
await t.run('orient');t.done();assert.ok(t.joined().includes('Bushcraft penalty 0'));
stacked.items.push({type:'boon',name:'Bushcraft',system:{level:2}});
t=await setup({values:{guide:'auto',reg:'Dark'},guideActors:[stacked]});
assert.equal(t.syncGuide().b,3);assert.equal(t.getField('bush').value,'3');assert.equal(t.syncGuide().target,16);
await t.changeGuide(pkey(stacked));assert.equal(t.getField('bush').value,'3');
console.log('PASS: multiple Bushcraft cards stack, unrelated boons are ignored, the effective level caps at III, and named guides use the same calculation.');

t=await setup({values:{guide:'auto',reg:'Wild'},guideActors:candidates,adventure:{guide:'auto'},dice:[['1d20',9]]});
assert.ok(t.content.includes('Automatic — Best Guide'));
assert.equal(t.syncGuide().name,'Qualified');assert.equal(t.getField('vig').value,'14');assert.equal(t.getField('bush').value,'2');
assert.equal(t.getField('vig').readOnly,true);assert.equal(t.getField('bush').disabled,true);
t.setField('reg','Bright');assert.equal(t.syncGuide().name,'High Raw');
t.setField('reg','Dark');assert.equal(t.syncGuide().name,'Master');
t.setField('reg','Bright');t.setField('hab','Underworld');assert.equal(t.syncGuide().name,'Master');
t.setField('req','1');assert.equal(t.syncGuide().name,'High Raw');
t.setField('req','0');t.setField('hab','forest');t.setField('reg','Wild');await t.run('orient');t.done();
assert.ok(t.joined().includes('Orientation — Qualified: 9 vs 14'));
assert.ok(t.currentOrientation());
candidates[1].system.attributes.vigilant.value=12;candidates[2].system.attributes.vigilant.value=14;
await t.saveInputs();assert.equal(t.getField('guide').dataset.autoName,'Master');assert.equal(t.saved.symbaroumAdventureOrientationV1,null,"same target but different guide invalidates pending Orientation");
t=await setup({values:{guide:'auto',reg:'Wild'},guideActors:[guidePC('Unqualified',17,1),guidePC('Qualified',14,2)]});
assert.equal(t.syncGuide().name,'Qualified','same target prefers a guide qualified for navigation benefits');
t=await setup({values:{guide:'auto'},guideActors:[guidePC('No Bushcraft',20,0)],dice:[['1d1000',1]]});
assert.equal(t.syncGuide(),undefined);assert.equal(t.getField('vig').value,'');assert.equal(t.getField('bush').value,'0');await t.run('orient');t.done();assert.ok(t.joined().includes('No eligible guide'));
t=await setup({values:{guide:'manual',vig:'10',bush:'1'},adventure:{guide:'manual',bush:'1'},guideVig:10,guideActors:candidates});
await t.changeGuide('auto');assert.equal(t.saved.symbaroumAdventurePreferencesV1.guide,'auto');assert.equal(t.saved.symbaroumAdventureGuideVigilant,10);
await t.changeGuide('manual');assert.equal(t.getField('vig').value,'10');assert.equal(t.getField('bush').value,'1');assert.equal(t.getField('vig').readOnly,false);assert.equal(t.getField('bush').disabled,false);
await t.changeGuide(pkey(candidates[0]));assert.equal(t.getField('vig').value,'16');assert.equal(t.getField('bush').value,'1');
await t.changeGuide('manual');assert.equal(t.getField('vig').value,'10');assert.equal(t.getField('bush').value,'1');
const savedManual=t.saved.symbaroumAdventurePreferencesV1;await t.changeGuide('auto');
const relaunched=await setup({values:{guide:'auto'},adventure:t.saved.symbaroumAdventurePreferencesV1,guideVig:t.saved.symbaroumAdventureGuideVigilant,guideActors:candidates});
assert.equal(relaunched.syncGuide().name,'Master');await relaunched.changeGuide('manual');assert.equal(relaunched.getField('vig').value,String(savedManual.manualVig));assert.equal(relaunched.getField('bush').value,savedManual.manualBush);
console.log('PASS: automatic best guide, regional and manual requirements, tie-breaks, no eligible guide, live score refresh, pending result invalidation, manual score preservation and relaunch.');

// Matching travel day bookends for a full day or daily-events-only action.
t=await setup({values:{guide:'auto',reg:'Wild',hab:'forest'},guideActors:[guidePC('Boru',13,2)],dice:[['1d20',8],['1d1000',1]]});
await t.run('daily');t.done();
assert.ok(t.timeline[0].chat.includes('◆ START OF TRAVEL DAY ◆'));
assert.ok(t.timeline[0].chat.includes('Wild Davokar · Forest'));
assert.ok(t.timeline[0].chat.includes('Guide: Boru · Bushcraft II'));
assert.equal(t.timeline[1].roll,'1d20');
assert.equal(t.messages[0].rolls,undefined);
assert.ok(t.messages.at(-1).content.includes('◆ END OF TRAVEL DAY ◆'));
assert.equal(t.messages.filter(m=>m.content.includes('START OF TRAVEL DAY')).length,1);
t=await setup({values:{guide:pkey(actors[1]),reg:'Wild',hab:'Mountain'},dice:[['1d20',8],['1d1000',1]]});
await t.run('daily');t.done();assert.ok(t.timeline[0].chat.includes('Wild Davokar · Mountain'));assert.ok(t.timeline[0].chat.includes('Guide: Boru · Bushcraft II'));
t=await setup({values:{orientationMode:'fail'},dice:[['1d1000',1],['1d1000',1]]});
await t.run('daily');t.done();assert.ok(t.timeline[0].chat.includes('Guide: Manual Guide · Bushcraft II'));assert.equal(t.timeline[1].roll,'1d1000');
assert.ok(t.messages[1].content.includes('ORIENTATION — FAILURE'));
t=await setup({values:{guide:'auto'},guideActors:[],dice:[['1d1000',1],['1d1000',1]]});
await t.run('daily');t.done();assert.ok(t.timeline[0].chat.includes('No Eligible Guide'));assert.ok(t.messages.at(-1).content.includes('END OF TRAVEL DAY'));
t=await setup({values:{vig:'0'}});await assert.rejects(t.run('daily'),/Guide Vigilant/);assert.equal(t.messages.length,0);t.done();
t=await setup({values:{mod:''}});await assert.rejects(t.run('daily'),/Orientation modifier/);assert.equal(t.messages.length,0);t.done();
t=await setup({values:{vig:'0'},dice:[['1d1000',1]]});await t.run('master');t.done();assert.ok(t.timeline[0].chat.includes('Daily Events Only · Baseline'));assert.ok(!t.timeline[0].chat.includes('Guide:'));assert.equal(t.timeline[1].roll,'1d1000');
t=await setup({dice:[['1d20',8]]});await t.run('orient');t.done();assert.ok(!t.joined().includes('START OF TRAVEL DAY'));
for(const act of ['daily','master']){
 const continued=await setup({pending:t.saved.symbaroumAdventureOrientationV1,dice:[['1d1000',1]]});
 await continued.run(act);continued.done();assert.ok(continued.timeline[0].chat.includes('START OF TRAVEL DAY'));assert.ok(continued.timeline[0].chat.includes('Recorded Orientation'));assert.equal(continued.timeline[1].roll,'1d1000');assert.ok(continued.messages.at(-1).content.includes('END OF TRAVEL DAY'));
}
console.log('PASS: start-of-travel-day banners precede rolls, correctly label automatic/named/manual/no guide and recorded/baseline paths, and do not announce an invalid orientation.');
// Independent travel actions must never create full-day bookends.
for(const [act,values,dice,expected] of [
 ['terrain',{reg:'Bright'},[['1d100',20]],'Forest clearing'],
 ['terrain',{},[['1d100',88],['1d10',2]],'Gobble Gnome'],
 ['vengeful',{},[['1d10',2]],'Gobble Gnome'],
 ['mis',{},[['1d1000',1]],'Abandoned Campsite'],
 ['habitat',{},[['1d10000',1]],'No Encounter'],
 ['scene',{},[['1d8500+1500',1501],['1d4',2]],'Suggested Scenario: 2'],
 ['ruin',{},[['1d100',6],['1d6+2',7]],'Maximum Finds: 7']
]){
 t=await setup({values,dice});await t.run(act);t.done();
 assert.ok(t.joined().includes(expected),act);
 if(act==='scene')assert.ok(t.joined().includes('Generated Encounter'));
 assert.ok(!t.joined().includes('START OF TRAVEL DAY'),act);
 assert.ok(!t.joined().includes('END OF TRAVEL DAY'),act);
 if(act==='terrain'&&values.reg==='Bright')assert.equal(t.messages.length,1,'Bright Forest clearing is just one card');
}
console.log('PASS: standalone Bright Special Terrain roll 20 and all independent travel actions emit no travel day bookends.');
// A single full travel day, all four flags, shared habitat and terrain followup.
const all=first('Orientation Success 5+ / Wild','All four events');
const terr=first('Special Terrain / Wild','Vengeful Terrain');
t=await setup({values:{orientationMode:'great'},dice:[['1d1000',all],['1d100',6],['1d6+2',7],['1d100',terr],['1d10',2],['1d8500+1500',1501],['1d4',2]]});
await t.run('daily');t.done();assert.equal(t.site().remaining,7);assert.equal(t.site().region,'Wild');assert.equal(t.site().habitat,'forest');assert.equal(t.site().day,0);assert.ok(t.messages.at(-1).content.includes('END OF TRAVEL DAY'));assert.ok(t.joined().includes('Maximum Finds: 7 | Remaining: 7'));assert.ok(!t.joined().includes('[[/roll 1d6+2]]'));assert.ok(!t.joined().includes('[[1d6+2]]'));
assert.ok(t.messages.at(-1).content.includes('4 Daily Event Categories Generated'));
assert.ok(t.messages.at(-1).content.includes('Encounter · Enemies · Ruin · Special Terrain'));
assert.ok(!t.joined().includes('Resolve cards, distance, rations and corruption'));
assert.equal(t.messages.filter(m=>m.content.includes('END OF TRAVEL DAY')).length,1);
 assert.equal(t.messages.filter(m=>m.content.includes('START OF TRAVEL DAY')).length,1);
// All 16 daily-event combinations: show only the generated categories,
// without counting the shared scene or any follow-up card a second time.
for(const row of pools['Master Daily Events / Wild']){
 const labels=['Encounter','Enemies','Ruin','Special Terrain'];
 const needles=[/encounter/i,/enemies/i,/ruins/i,/terrain/i];
 const wanted=labels.filter((_,i)=>/all four/i.test(row.n)||needles[i].test(row.n));
 const dice=[['1d1000',row.l]];
 if(wanted.includes('Ruin'))dice.push(['1d100',6],['1d6+2',7]);
 if(wanted.includes('Special Terrain'))dice.push(['1d100',1]);
 if(wanted.includes('Encounter')||wanted.includes('Enemies'))dice.push(['1d8500+1500',1501],['1d4',1]);
 t=await setup({dice});await t.run('master');t.done();
 const end=t.messages.at(-1).content;
 assert.ok(end.includes('END OF TRAVEL DAY'),row.n);
 assert.equal(t.joined().includes('Applicable follow-ups resolved automatically below.'),wanted.length>0,row.n);
 assert.ok(end.includes(wanted.length?wanted.length+' Daily Event '+(wanted.length===1?'Category':'Categories')+' Generated':'No Daily Events Generated'),row.n);
 if(wanted.length)assert.ok(end.includes('>'+wanted.join(' · ')+'</p>'),row.n);
 assert.equal(t.messages.filter(m=>m.content.includes('END OF TRAVEL DAY')).length,1);
 assert.equal(t.messages.filter(m=>m.content.includes('START OF TRAVEL DAY')).length,1);
 assert.ok(!t.joined().includes('Resolve cards, distance, rations and corruption'));
}
const retained={name:'Retained ruin',cap:'1d6+2',total:4,remaining:2,recovered:2,day:1,region:'Wild',habitat:'forest'};
t=await setup({site:retained,confirm:false,dice:[['1d1000',first('Master Daily Events / Wild','Ruins + Encounter')],['1d8500+1500',1501],['1d4',1]]});
await t.run('master');t.done();assert.deepEqual(t.site(),retained);
assert.ok(t.messages.at(-1).content.includes('1 Daily Event Category Generated'));
assert.ok(t.messages.at(-1).content.includes('>Encounter</p>'));
assert.ok(t.messages.at(-1).content.includes('Ruin discovery skipped'));
assert.equal(t.messages.filter(m=>m.content.includes('Ruin discovery skipped')).length,1);
console.log('PASS: end-of-travel-day banner covers all 16 daily-event combinations and canceled ruin discovery, with no extra rolls or duplicate summaries.');
// A real Wraith Owl row resolves a world actor in every console draw mode.
const owl=first('Mountain','Wraith Owl Over the Silent Camp');
const owlActor={name:'Wraith Owl',uuid:'Actor.WraithOwl',id:'WraithOwl'};
for(const [act,dice] of [['scene',[['1d7800+2200',owl],['1d4',3]]],['habitat',[['1d10000',owl]]],['direct',[['1d10000',owl]]]]){
 t=await setup({values:{hab:'Mountain',pool:'Mountain'},guideActors:[owlActor],dice});
 await t.run(act);t.done();
 assert.ok(t.joined().includes('@UUID[Actor.WraithOwl]{Wraith Owl}'),act);
 assert.equal(t.messages.length,1);
 assert.ok(t.joined().includes('[[/roll 1d2]]'));
}
t=await setup({values:{hab:'Mountain'},guideActors:[],dice:[['1d7800+2200',owl],['1d4',3]]});await t.run('scene');t.done();assert.ok(!t.joined().includes('@UUID[Actor.WraithOwl]'));assert.ok(t.joined().includes('>Wraith Owl</td>'));
// Renames/imports are evaluated when the next encounter is generated.
t=await setup({values:{hab:'Mountain'},guideActors:[owlActor],dice:[['1d7800+2200',owl],['1d4',1],['1d7800+2200',owl],['1d4',2]]});
await t.run('scene');owlActor.name='Something Else';await t.run('scene');t.done();assert.ok(t.messages[0].content.includes('@UUID[Actor.WraithOwl]'));assert.ok(!t.messages[1].content.includes('@UUID[Actor.WraithOwl]'));owlActor.name='Wraith Owl';
console.log('PASS: required, raw and direct World Actor links, missing actor fallback and live world changes.');
// Required encounter: one card holds both native rolls, the linked title,
// the recommendation, and all four selectable alternatives.
const kotka=first('Mountain','Kotka at the Shattered Shrine');
// The old guarantee checkbox preference must not change the new independent
// actions. The ordinary check can still return No Encounter.
t=await setup({values:{hab:'Mountain'},adventure:{guarantee:true},dice:[['1d10000',1]]});
assert.ok(t.content.includes('data-act="habitat"')&&t.content.includes('Check for Encounter'));
assert.ok(t.content.includes('data-act="scene"')&&t.content.includes('Generate Encounter'));
assert.ok(!t.content.includes("Daily Event Probabilities"));assert.ok(!t.content.includes('id="probTable"'));
assert.ok(t.content.includes('data-act="ruin"')&&t.content.includes("Generate Ruin"));
for(const [act,label] of [["terrain","Generate Special Terrain"],["mis","Generate Misfortune"],["vengeful","Generate Vengeful Terrain"]])assert.ok(t.content.includes('data-act="'+act+'"')&&t.content.includes(label));assert.ok(!t.content.includes("Discover Ruin"));
assert.ok(!t.content.includes('id="guarantee"'));assert.ok(!t.content.includes('data-act="encounter"'));
await t.run('habitat');t.done();assert.equal(t.messages.length,1);assert.ok(t.joined().includes('No Encounter'));assert.ok(!t.joined().includes('Suggested Scenario:'));

t=await setup({values:{hab:'Mountain'},dice:[['1d7800+2200',kotka],['1d4',4]]});
await t.run('scene');t.done();
assert.equal(t.messages.length,1);assert.deepEqual(t.messages[0].rolls.map(r=>r.formula),['1d7800+2200','1d4']);
assert.ok(t.joined().includes('Suggested Scenario: 4'));assert.ok(t.joined().includes('data-ac-suggested-scenario="4"'));
assert.deepEqual(headingNumbers(t.messages[0].content),[1,2,3,4]);assert.ok(t.joined().includes('A narrow path passes behind the ruins.'));
assert.ok(t.joined().includes('One abandons a torn pack.'));assert.ok(!t.joined().includes(': paired scenario '));
t=await setup({values:{hab:'Mountain'},dice:[['1d10000',kotka]]});await t.run('habitat');t.done();assert.equal(t.messages.length,1);assert.ok(!t.joined().includes('Suggested Scenario:'));
t=await setup({values:{hab:'Mountain',pool:'Mountain'},dice:[['1d10000',kotka]]});await t.run('direct');t.done();assert.equal(t.messages.length,1);assert.ok(!t.joined().includes('Suggested Scenario:'));
// Roll-twice wrappers never receive a recommendation; each actual scene
// receives exactly one, with duplicate table draws rejected as before.
const twice=pools.Mountain.find(r=>/^Roll twice/i.test(r.n)).l;
const second=pools.Mountain.find(r=>r.l>2200&&r.l!==kotka&&!/corrupted nature|roll twice/i.test(r.n)).l;
t=await setup({values:{hab:'Mountain'},dice:[['1d7800+2200',twice],['1d7800+2200',kotka],['1d4',4],['1d7800+2200',kotka],['1d7800+2200',second],['1d4',2]]});
await t.run('scene');t.done();assert.equal(t.messages.length,3);assert.ok(!t.messages[0].content.includes('Suggested Scenario:'));assert.ok(t.messages[1].content.includes('Suggested Scenario: 4'));assert.ok(t.messages[2].content.includes('Suggested Scenario: 2'));
assert.equal(t.messages[1].rolls.length,2);assert.equal(t.messages[2].rolls.length,2);
console.log('PASS: required and roll-twice encounters attach the suggested scene to the correct card; raw and direct rolls remain unchanged.');
// Compound misfortune has two distinct results; reject recursive and duplicate draws;
// Lair explicitly rolls raw habitat and accepts No Encounter.
const compound=first('Misfortunes / Wild','From Bad to Worse'),lair=first('Misfortunes / Wild','Lair of Evil');
t=await setup({values:{orientationMode:'fail'},dice:[['1d1000',compound],['1d1000',compound],['1d1000',1],['1d1000',1],['1d1000',lair],['1d10000',1],['1d1000',1]]});
await t.run('daily');t.done();assert.ok(t.joined().includes('Lair of Evil — additional raw habitat check'));assert.ok(t.joined().includes('No Encounter'));assert.equal(t.rolls.filter(x=>x[0]==='1d1000').length,6);
// Corrupted terrain: three dangers, disallow second Virulent family and duplicate.
const corrupted=first('Special Terrain / Wild','Corrupted nature');
t=await setup({dice:[['1d100',corrupted],['1d100',1],['1d20',1],['1d20',2],['1d20',1],['1d20',5],['1d20',5],['1d20',6]]});
await t.run('terrain');t.done();assert.ok(t.joined().includes('One corruption zone'));
// Persisted tracked locale survives the travel selector's default on reopen;
// sparse manual attempts continue after misses (previous bug).
const site={name:'Test ruin',cap:'1d6+2',total:4,remaining:1,recovered:3,day:1,sparse:true,region:'Dark',habitat:'water'};
const prefs={[pkey(actors[2])]:{mode:'skip',d:20,v:15}};
t=await setup({values:{reg:'Bright',hab:'forest',success:'3'},site,prefs,dice:[['1d20',20],['1d10000',1],['1d2',2],['1d2',2],['1d2',1],['1d20',19],['1d12',1]]});
await t.run('search');t.done();assert.equal(t.site().remaining,0);assert.equal(t.site().recovered,4);assert.equal(t.site().day,2);assert.ok(t.messages.at(-1).content.includes('3 Successful Vigilant Tests'));assert.ok(t.messages.at(-1).content.includes('1 Find Recovered'));assert.ok(t.joined().includes('Automatic Stationary Discreet Test'));assert.ok(t.joined().includes('Dark water'));assert.ok(t.joined().includes('Boru'));assert.ok(t.joined().includes('Artifact'));assert.ok(t.joined().includes('Stationary Discreet check failed'));assert.ok(t.messages.some(m=>m.rolls?.length===2&&m.rolls[0].formula==='1d20'&&m.rolls[1].formula==='1d12'));
t=await setup({site:{...site,day:0},values:{success:'2.5'}});await assert.rejects(t.run('search'),/whole number of successful/);t.done();assert.equal(t.site().day,0);
// Two PC search tests, with first success and second failed test, skip third.
t=await setup({site:{...site,day:0,sparse:false,region:'Wild',remaining:3,recovered:1},pcs:[['Ari',13,'auto'],['Boru',13,'auto'],['Skip',15,'skip']],dice:[['1d20',11],['1d20',9],['1d199',1],['1d20',20]]});
await t.run('searchActors');t.done();assert.equal(t.site().remaining,2);assert.equal(t.site().day,1);assert.ok(t.joined().includes('Ari: 11 vs Vigilant 13 — SUCCESS'));assert.ok(t.joined().includes('FAILED SEARCHES (1)'));assert.ok(t.joined().includes('Boru: 20 vs Vigilant 13 — FAILURE'));assert.ok(!t.joined().includes('Skip:'));assert.ok(t.messages.at(-1).content.includes('1 Successful Vigilant Test'));assert.ok(t.messages.at(-1).content.includes('1 Find Recovered'));
t=await setup({site,values:{newCap:'8'}});await t.run('cap');assert.equal(t.site().total,8);assert.equal(t.site().remaining,5);
t=await setup({site,values:{newCap:'2'}});await assert.rejects(t.run('cap'),/at least 3/);assert.equal(t.site().remaining,1);
// Every regional find-type outcome; category die retained alongside direct item roll.
const thresholds={Bright:[5,15,19],Wild:[4,13,18],Dark:[2,11,18]};
for(const [reg,[db,cur,mys]] of Object.entries(thresholds))for(let die=1;die<=20;die++){
 const type=die<=db?'Debris':die<=cur?'Curiosities':die<=mys?'Mystical Treasures':'Artifacts';
 const formula={Debris:'1d10',Curiosities:'1d199','Mystical Treasures':'1d143',Artifacts:'1d12'}[type];
 t=await setup({values:{reg},dice:[['1d20',die],[formula,die<=db?7:1]]});
 await t.run('lootRandom');t.done();assert.ok(t.joined().includes(type));
 assert.equal(t.messages.length,1);assert.ok(!t.messages[0].content.includes('GENERATING RANDOM FINDS'));assert.equal(t.messages[0].rolls.length,2);
 if(type==='Debris')assert.ok(t.joined().includes('Appraised value: 7 thaler'));
}
// All six standalone treasure choices get one batch banner; dice-based
// quantities attach exactly once, and per-item native rolls and numbering stay.
for(const [act,label,itemDice,itemRollCount] of [
 ['lootRandom','RANDOM FINDS',[['1d20',5],['1d199',1]],2],
 ['lootCuriosities','CURIOSITIES',[['1d199',1]],1],
 ['lootMystical','MYSTICAL TREASURES',[['1d143',1]],1],
 ['lootArtifacts','ARTIFACTS',[['1d12',1]],1],
 ['lootBooks','BOOKS',[['1d100',1]],1],
 ['lootDebris','DEBRIS',[['1d10',5]],1]
]){
 for(const qty of ['1','1d6']){
  t=await setup({values:{lootType:act,lootQty:qty},site,dice:[...(qty==='1d6'?[['1d6',1]]:[]),...itemDice]});
  await t.run('loot');t.done();assert.deepEqual(t.site(),site);assert.equal(t.messages.length,1,act);
  assert.ok(!t.messages[0].content.includes('GENERATING '+label),act);
  assert.ok(t.messages[0].content.includes('1 of 1'));
  assert.equal(t.messages[0].rolls.length,itemRollCount+(qty==='1d6'?1:0));
  if(qty==='1d6')assert.ok(t.messages[0].rolls.some(r=>r.formula==='1d6'));
 }
 for(const qty of ['2','1d6']){
  t=await setup({values:{lootType:act,lootQty:qty},site,dice:[...(qty==='1d6'?[['1d6',2]]:[]),...itemDice,...itemDice]});
  await t.run('loot');t.done();assert.deepEqual(t.site(),site);
  assert.equal(t.messages.length,3,act);const banner=t.messages[0];
  assert.ok(banner.content.includes('GENERATING '+label),act);
  assert.ok(banner.content.includes('Quantity: 2'+(qty==='1d6'?' (1d6)':'')));
  assert.equal(banner.rolls?.length??0,qty==='1d6'?1:0);
  if(qty==='1d6')assert.equal(banner.rolls[0].formula,'1d6');
  const offset=qty==='1d6'?1:0;assert.ok(t.timeline[offset].chat.includes('GENERATING '+label));assert.equal(t.timeline[offset+1].roll,itemDice[0][0]);
  for(let j=1;j<=2;j++){
    assert.ok(t.messages[j].content.includes(j+' of 2'));
    assert.equal(t.messages[j].rolls.length,itemRollCount);
    assert.ok(!t.messages[j].rolls.some(r=>r.formula==='1d6'));
  }
  assert.ok(!t.joined().includes('Random treasure finds:'));
 }
}
for(const qty of ['0','1d6-1']){
 t=await setup({values:{lootType:'lootBooks',lootQty:qty},dice:qty==='0'?[]:[['1d6-1',0]]});
 await t.run('loot');t.done();assert.equal(t.messages.length,1);
 assert.ok(t.messages[0].content.includes('GENERATING BOOKS'));assert.ok(t.messages[0].content.includes('Quantity: 0'));
}
t=await setup({values:{lootType:'lootBooks',lootQty:'101'}});await assert.rejects(t.run('loot'),/between 0 and 100/);assert.equal(t.messages.length,0);
console.log('PASS: all six treasure batch banners, fixed and dice quantities, zero and invalid counts, per-item rolls and numbering, no site-cap consumption.');
// Quantity dice evaluated once; 1 of n on each result; exact regional subpool offset.
t=await setup({values:{directQty:'1d6',pool:'Artifacts southern'},dice:[['1d6',3],['1d6+30',31],['1d6+30',32],['1d6+30',36]]});
await t.run('direct');t.done();assert.equal(t.messages.length,4);
assert.ok(t.messages[0].content.includes('DIRECT TABLE DRAW'));assert.ok(t.messages[0].content.includes('Artifacts Southern'));assert.ok(t.messages[0].content.includes('Quantity: 3 (1d6)'));
assert.equal(t.messages[0].rolls.length,1);assert.equal(t.messages[0].rolls[0].formula,'1d6');
for(let i=1;i<=3;i++){assert.ok(t.messages[i].content.includes(i+' of 3 (1d6 = 3)'));assert.equal(t.messages[i].rolls.length,1);}
for(const [qty,dice] of [['1',[['1d100',1]]],['1d6',[['1d6',1],['1d100',1]]],['0',[]],['1d6-1',[['1d6-1',0]]]]){
 t=await setup({values:{directQty:qty,pool:'Books'},site,dice});await t.run('direct');t.done();
 assert.deepEqual(t.site(),site);assert.equal(t.messages.length,1);
 const zero=qty==='0'||qty==='1d6-1';assert.equal(t.joined().includes('DIRECT TABLE DRAW'),zero);
 assert.equal(t.messages[0].rolls?.length??0,zero?(qty==='0'?0:1):(qty==='1'?1:2));
 if(zero)assert.ok(t.joined().includes('No Results'));
}
t=await setup({values:{directQty:'1d6',pool:'Ruins'},site,confirm:false,dice:[['1d6',1]]});await t.run('direct');t.done();assert.equal(t.messages.length,1);assert.ok(t.joined().includes('Ruin discovery skipped'));assert.equal(t.messages[0].rolls[0].formula,'1d6');
t=await setup({values:{directQty:'3',pool:'Ruins'},site,confirm:false});await t.run('direct');t.done();assert.equal(t.messages.length,2);assert.ok(t.joined().includes('0 of 3 results drawn'));
console.log('PASS: direct batches and single/zero results, dice attached exactly once, and canceled ruin draws reported without false results.');
t=await setup({values:{directQty:'100000d6'}});await assert.rejects(t.run('direct'),/100 dice/);t.done();
console.log('PASS: real console action paths: orientation, no guide, all-four event sequence, one shared habitat, compound misfortune, Lair extra raw check, corruption deduplication, persisted site locale, sparse manual cap, PC rolls/exclusions, cap overrides, all 60 find-type results including attached rolls, quantity and offset tables.');

// New workflows, including saved orientation and real outcomes after relaunch.
t=await setup({dice:[['1d20',8]]});await t.run('orient');t.done();
const recorded=t.saved.symbaroumAdventureOrientationV1;assert.equal(recorded.key,'Orientation Success 5+');
const t2=await setup({pending:recorded,dice:[['1d1000',1]]});await t2.run('daily');t2.done();assert.equal(t2.saved.symbaroumAdventureOrientationV1,null);
t=await setup({dice:[['1d20',20],['1d1000',1],['1d1000',1]]});await t.run('orient');await t.run('master');t.done();assert.equal(t.rolls.length,3);assert.ok(t.messages.at(-1).content.includes('END OF TRAVEL DAY'));
t=await setup({dice:[['1d1000',1]]});await t.run('master');t.done();assert.equal(t.rolls.length,1);
t=await setup({site,confirm:false});await t.run('clearRuin');assert.equal(t.site().name,site.name);assert.equal(t.messages.length,0);
t=await setup({site:{...site,remaining:0},confirm:false});await t.run('clearRuin');assert.equal(t.site(),null);assert.equal(t.messages.length,1);assert.ok(t.joined().includes('>RUIN CLEARED</div>'));assert.ok(t.joined().includes(site.name));assert.ok(!t.joined().includes('Tracked ruin cleared by GM'));
t=await setup({site,confirm:false});await t.run('ruin');t.done();assert.equal(t.site().name,site.name);
t=await setup({site,adventure:{confirmReplacement:false,autoSwitch:true},dice:[['1d100',6],['1d6+2',7]]});await t.run('ruin');t.done();assert.equal(t.site().remaining,7);assert.equal(t.saved.symbaroumAdventurePreferencesV1.tab,'Excavation');
// A legacy automatic-clear preference must no longer delete a ruin.
t=await setup({site:{...site,day:0,sparse:false},adventure:{autoClear:true,method:'manual'},values:{success:'1'},dice:[['1d20',1],['1d10',5]]});
assert.ok(!t.content.includes('Automatically Clear Ruins When Finds Are Exhausted'));
await t.run('searchDay');t.done();
assert.equal(t.site().remaining,0);assert.equal(t.site().total,4);assert.equal(t.site().recovered,4);assert.equal(t.site().day,1);
assert.ok(t.joined().includes('END OF SEARCH DAY 1'));assert.ok(!t.joined().includes('RUIN CLEARED'));assert.ok(t.ruinCard(t.site(),true).includes('Finds Exhausted'));
const exhaustedSite=t.site();
t=await setup({site:exhaustedSite,adventure:{autoClear:true},values:{newCap:'6'}});
await t.run('cap');t.done();assert.equal(t.site().remaining,2);assert.equal(t.site().total,6);assert.equal(t.site().recovered,4);assert.equal(t.site().day,1);
assert.ok(t.ruinCard(t.site(),true).includes('Finds Remain'));assert.ok(!t.ruinCard(t.site(),true).includes('Finds Exhausted'));
assert.ok(t.joined().includes('>MAXIMUM FINDS UPDATED</div>'));assert.ok(t.joined().includes('Maximum</div><b>6</b>'));assert.ok(t.joined().includes('Recovered</div><b>4</b>'));assert.ok(t.joined().includes('Remaining</div><b style="color:#285b3b">2</b>'));
t.setField('newCap','4');await t.run('cap');assert.equal(t.site().remaining,0);assert.ok(t.site());assert.ok(!t.joined().includes('RUIN CLEARED'));
await t.saveInputs();assert.ok(!Object.hasOwn(t.saved.symbaroumAdventurePreferencesV1,'autoClear'));
t=await setup({site:{...exhaustedSite,name:'Rune-covered <Obelisk>'},adventure:{confirmExhausted:true},confirm:true});
await t.run('clearRuin');t.done();assert.equal(t.site(),null);assert.equal(t.messages.length,1);assert.ok(t.joined().includes('Rune-covered &lt;Obelisk&gt;'));assert.ok(t.joined().includes('>RUIN CLEARED</div>'));
console.log('PASS: exhausted ruins survive search and cap adjustment, legacy autoClear is ignored, GM overrides reopen the site, and manual clearing posts one compact escaped card.');
t=await setup({site:{...site,day:0},values:{stationPC:pkey(actors[0])},dice:[['1d20',11],['1d10000',1]]});await t.run('stationary');t.done();assert.ok(t.joined().includes('Ari'));assert.equal(t.site().day,0);assert.ok(t.joined().includes('MANUAL STATIONARY DISCREET — FAILURE'));assert.ok(t.joined().includes('Manual Stationary Discreet Test'));assert.ok(!t.joined().includes('Automatic Stationary Discreet Test'));
t=await setup({site,values:{stationPC:'manual',dis:'20'},dice:[['1d20',19]]});await t.run('stationary');t.done();assert.ok(t.joined().includes('GM Override'));assert.ok(t.joined().includes('MANUAL STATIONARY DISCREET — SUCCESS'));
t=await setup({values:{lootType:'lootDebris',lootQty:'2'},dice:[['1d10',3],['1d10',9]]});await t.run('loot');t.done();assert.equal(t.messages.length,3);
t=await setup({values:{lootType:'lootBooks',lootQty:'1'},dice:[['1d100',1]]});await t.run('loot');t.done();assert.ok(t.joined().includes('Books'));
console.log('PASS: pending Orientation survives relaunch and is consumed once; saved manual pass/fail, daily event follow-ups, confirmation, auto-switch, retained exhausted ruins, manual stationary PC override, Books/Debris generation.');


// Reproduce the reported transition from Daily Events Only to new tracked ruin.
t=await setup({dice:[['1d1000',first('Master Daily Events / Wild','Ruins')],['1d100',69],['2d10+2',16]]});
await t.run('master');t.done();
assert.equal(t.site().name,'The Amber Hive');assert.equal(t.site().remaining,16);assert.equal(t.site().day,0);
const travelCard=t.ruinCard(t.site(),true),excavationCard=t.ruinCard(t.site());
assert.ok(travelCard.includes('The Amber Hive'));assert.ok(travelCard.includes('16/16 Finds Remaining'));
assert.ok(travelCard.includes('class="ac-ruin-actions"'));assert.ok(travelCard.includes('data-ui="goExcavation"'));
assert.ok(travelCard.includes('title="Clear Ruin"'));assert.ok(!excavationCard.includes('data-ui="goExcavation"'));
assert.ok(t.ruinCard({...t.site(),remaining:0},true).includes('Finds Exhausted'));
assert.ok(!t.ruinCard({...t.site(),remaining:0},true).includes('disabled'));assert.ok(t.ruinCard({...t.site(),remaining:0},true).includes('data-ui="goExcavation"'));
assert.equal(t.ruinCard(null,true),'');
assert.ok(t.content.includes('grid-template-columns:16px minmax(0,1fr) max-content'));
assert.ok(t.content.includes('width:auto!important;min-width:0!important;flex:0 0 auto!important'));
assert.ok(t.content.includes('@container (max-width:340px)'));
if(process.env.AC_LAYOUT_FIXTURE){
 const fixture=t.content.replace('<div id="travelRuin"></div>','<div id="travelRuin">'+travelCard+'</div>').replace('<div id="excavationRuin"></div>','<div id="excavationRuin">'+excavationCard+'</div>');
 await fs.writeFile(process.env.AC_LAYOUT_FIXTURE,fixture);
}
console.log('PASS: Daily Events Only discovers Amber Hive; travel and excavation render separate compact ruin cards, active and exhausted states.');


// Search day bookends: opening message precedes every roll and reports the
// pre-search count. Day 1 omits stationary notice; day 2 announces it.
t=await setup({site:{...site,name:'The Court of Whispering Pillars',total:10,remaining:9,recovered:1,day:0,sparse:false},pcs:[['Ari',13,'auto'],['Boru',13,'fail'],['Skip',15,'skip']],dice:[['1d20',14]]});
await t.run('searchActors');t.done();
assert.ok(t.timeline[0].chat.includes('◆ START OF SEARCH DAY 1 ◆'));
assert.ok(t.timeline[0].chat.includes('The Court of Whispering Pillars'));
assert.ok(t.timeline[0].chat.includes('9 finds remaining · 2 PCs searching'));
assert.ok(!t.timeline[0].chat.includes('Stationary Discreet'));
assert.equal(t.messages[0].rolls,undefined);assert.equal(t.timeline[1].roll,'1d20');
assert.ok(t.messages.at(-1).content.includes('◆ END OF SEARCH DAY 1 ◆'));
assert.equal(t.messages.filter(m=>m.content.includes('START OF SEARCH DAY')).length,1);
t=await setup({site:{...site,day:1,sparse:false},values:{success:'1',stationPC:'manual',dis:'20'},dice:[['1d20',2],['1d20',1],['1d10',7]]});
await t.run('search');t.done();
assert.ok(t.timeline[0].chat.includes('◆ START OF SEARCH DAY 2 ◆'));
assert.ok(t.timeline[0].chat.includes('1 find remaining · 1 successful Vigilant test entered'));
assert.ok(t.timeline[0].chat.includes('Stationary Discreet test required.'));
assert.equal(t.timeline[1].roll,'1d20');assert.ok(t.messages[1].content.includes('STATIONARY DISCREET — SUCCESS'));
assert.ok(t.messages.at(-1).content.includes('◆ END OF SEARCH DAY 2 ◆'));assert.equal(t.site().remaining,0);
t=await setup({site:{...site,day:1},values:{success:'0',stationPC:'manual',dis:''}});
await assert.rejects(t.run('search'),/No valid Discreet target/);t.done();assert.equal(t.messages.length,0);assert.equal(t.site().day,1);
t=await setup({site:{...site,day:0},values:{success:'0'}});
await t.run('search');t.done();assert.equal(t.messages.length,2);assert.ok(t.messages[0].content.includes('0 successful Vigilant tests entered'));assert.ok(t.messages[1].content.includes('END OF SEARCH DAY 1'));
t=await setup({site:{...site,day:0},values:{stationPC:'manual',dis:'20'},dice:[['1d20',2]]});
await t.run('stationary');t.done();assert.ok(!t.joined().includes('START OF SEARCH DAY'));assert.equal(t.site().day,0);
console.log('PASS: opening/closing search-day bookends, pre-roll ordering, active PC count, manual success count, Day 2 notice, no false start or standalone-test banner.');


// GM preference disables only automatic stationary checks: a later search
// proceeds without a valid target, while an explicit manual test still rolls.
t=await setup({site:{...site,day:1,sparse:false},adventure:{skipStationary:true,method:'manual'},values:{success:'1',stationPC:'manual',dis:''},dice:[['1d20',1],['1d10',7]]});
assert.ok(t.content.includes('id="autoStationary" type="checkbox" >'));
assert.ok(t.content.includes('Automatic tests disabled. Manual tests remain available.'));
await t.run('searchDay');t.done();
assert.equal(t.site().day,2);assert.equal(t.site().remaining,0);
assert.ok(t.messages[0].content.includes('Automatic Stationary Discreet test skipped (GM preference).'));
assert.ok(!t.joined().includes('STATIONARY DISCREET — SUCCESS'));assert.ok(!t.joined().includes('Stationary Discreet check failed'));
assert.equal(t.rolls.length,2);
t=await setup({site:{...site,day:1},adventure:{skipStationary:true},values:{stationPC:'manual',dis:'20'},dice:[['1d20',2]]});
await t.run('stationary');t.done();assert.ok(t.joined().includes('STATIONARY DISCREET — SUCCESS'));assert.equal(t.site().day,1);
t=await setup({site:{...site,day:1}});assert.ok(t.content.includes('id="autoStationary" type="checkbox" checked'));
console.log('PASS: saved skip-automatic-stationary preference defaults off, avoids rolls and target validation when enabled, and permits manual stationary tests.');


// The positive checkbox belongs to the day-resolution action, not the
// collapsible manual test section. Preserve the saved inverse flag.
const stationSection=t.content.match(/<details class="ac-section" data-section="station"[\s\S]*?<\/details>/)?.[0];
assert.ok(stationSection);assert.ok(!stationSection.includes('type="checkbox"'));
assert.ok(stationSection.includes('Manual Stationary Discreet Test'));
const stationEnd=t.content.indexOf(stationSection)+stationSection.length;
const dayButton=t.content.indexOf('data-act="searchDay"',stationEnd);
const dayOptions=t.content.slice(stationEnd,dayButton);
assert.ok(dayOptions.includes('id="autoStationary" type="checkbox" checked'));
assert.ok(dayOptions.includes('Automatically Roll Stationary Discreet Tests'));
assert.ok(!t.content.includes('id="skipStationary"'));
await t.setAutomatic(false);assert.equal(t.saved.symbaroumAdventurePreferencesV1.skipStationary,true);
const reopened=await setup({site:{...site,day:1},adventure:t.saved.symbaroumAdventurePreferencesV1});
assert.ok(reopened.content.includes('id="autoStationary" type="checkbox" >'));
await reopened.setAutomatic(true);assert.equal(reopened.saved.symbaroumAdventurePreferencesV1.skipStationary,false);
const enabledAgain=await setup({site:{...site,day:1},adventure:reopened.saved.symbaroumAdventurePreferencesV1});
assert.ok(enabledAgain.content.includes('id="autoStationary" type="checkbox" checked'));
console.log('PASS: positive auto-stationary checkbox outside the manual section, adjacent to Resolve Search Day; existing enabled/disabled settings retained across launches.');
