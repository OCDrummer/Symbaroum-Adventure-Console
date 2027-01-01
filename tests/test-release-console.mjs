import * as coreCompat from "../scripts/foundry-compat.mjs";
Object.assign(globalThis,coreCompat);
import * as unifiedUI from "../scripts/unified-ui.mjs";
import * as sessionNotes from "../scripts/session-notes.mjs";
Object.assign(globalThis,unifiedUI,sessionNotes);
import {pendingMount,guardDay,bindPendingActions,refreshPending,expandPending} from "../scripts/pending-actions.mjs";
Object.assign(globalThis,{pendingMount,guardDay,bindPendingActions,refreshPending,expandPending});
import * as roster from "../scripts/roster.mjs";
import {reconcileDeathRecord,flushDeathSync} from "../scripts/death-sync.mjs";
import * as cards from "../scripts/cards.mjs";
import * as combinedCards from "../scripts/combined-cards.mjs";
Object.assign(globalThis,combinedCards);
import {privateRecordsFolder} from "../scripts/private-records.mjs";
import * as deathCards from "../scripts/death-cards.mjs";
import * as sounds from "../scripts/sound-events.mjs";
import {recovery,revealBatchHTML,itemSettingsHTML,bindItemSettings,currencySettingsHTML,bindCurrencySettings} from "../scripts/recovery.mjs";
import {decorateEncounterScaling,scalingConfig} from "../scripts/encounter-scaling.mjs";
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {placeItemLinkInHeader as itemHeader,itemLinkMarkup} from '../scripts/item-links.mjs';
import {linkEncounterActors,countEncounterActorMatches,invalidateEncounterActors} from '../scripts/actor-links.mjs';
const ID='symbaroum-adventure-console';
const base=new URL('../',import.meta.url);
const d=JSON.parse(await fs.readFile(new URL('data/catalog.json',base),'utf8'));
const source=await fs.readFile(new URL('scripts/console.mjs',base),'utf8');
// Audit the real renderer against every habitat card, both heading layouts,
// and all four recommendations. All alternatives and links must remain.
const decorate=Function(source.slice(source.indexOf('function highlightWaterComposition('),source.indexOf('async function show('))+';return decorateSuggestedScenario;')();
const habitatKeys=['Bright forest','Wild forest','Dark forest','Bright water','Wild water','Dark water','Mountain','Underworld'];
const decorateRegion=Function(source.slice(source.indexOf('function decorateSuggestedRegion('),source.indexOf('async function show('))+';return decorateSuggestedRegion;')();
for(const row of d.pools['Vengeful Terrain']){
 const original=d.cards[row.cardId].html;
 const blocks=[...original.matchAll(/(<div\b[^>]*>\s*(Bright|Wild|Dark) Davokar(?: Water)?\s*<\/div>)([\s\S]*?)(?=<div\b[^>]*>\s*(?:Bright|Wild|Dark) Davokar(?: Water)?\s*<\/div>|<\/div>\s*$)/gi)];
 assert.equal(blocks.length,3,row.n);
 for(const region of ['Bright','Wild','Dark']){
  const expected=region+' Davokar'+(row.n==='Choking Undine'?' Water':'');
  const selected=decorateRegion(original,region,'JOURNAL_LINK');
  assert.equal(selected.placed,true,row.n);
  assert.equal(selected.highlighted,true,row.n);
  assert.equal(selected.fallback,'',row.n);
  assert.equal((selected.html.match(/data-ac-suggested-region=/g)||[]).length,1,row.n);
  assert.ok(selected.html.includes('data-ac-suggested-region="'+expected+'"'),row.n);
  assert.ok(selected.html.includes('Suggested: '+expected),row.n);
  assert.equal((selected.html.match(/JOURNAL_LINK/g)||[]).length,1,row.n);
  assert.deepEqual(selected.html.match(/\[\[.*?\]\]/g)??[],original.match(/\[\[.*?\]\]/g)??[],row.n+' preserve all dice');
  for(const [,heading,key,body] of blocks){
   assert.ok(selected.html.includes(body),row.n+' preserves '+key+' composition and narration');
   if(key===region)assert.ok(selected.html.includes('data-ac-suggested-region="'+expected+'"')&&selected.html.includes(heading.replace('</div>','<span')),row.n+' highlights the correct heading');
   else assert.ok(selected.html.includes(heading+body),row.n+' preserves unselected region');
  }
 }
}
console.log('PASS: all four Vengeful Terrain manifestations × three regional recommendations preserve alternatives, title link and quantity formulas.');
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

const headingNumbers=html=>[...html.matchAll(/<(?:div|strong)\b[^>]*>\s*(?:Scenario ([1-4])(?: — Suggested)?|([1-4])\.\s*Scene(?:\s*Suggested)?)(?=\s*<)/gi)].map(m=>Number(m[1]??m[2]));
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
const waterIDs=new Set(habitatKeys.filter(k=>k.endsWith(' water')).flatMap(k=>d.pools[k].map(r=>r.cardId)));
let regionalWaterCount=0;
for(const id of waterIDs){
 const original=d.cards[id].html;
 const blocks=[...original.matchAll(/(<div\b[^>]*>\s*(Bright|Wild|Dark) Davokar Water\s*<\/div>)(\s*<table\b[^>]*>[\s\S]*?<\/table>)/gi)];
 if(blocks.length)regionalWaterCount++;
 for(const region of ['Bright','Wild','Dark']){
  const decorated=decorate(original,3,'JOURNAL_LINK',region);
  assert.deepEqual(headingNumbers(decorated.html),[1,2,3,4],id);
  assert.deepEqual(decorated.html.match(/\[\[.*?\]\]/g)??[],original.match(/\[\[.*?\]\]/g)??[],id);
  assert.equal((decorated.html.match(/data-ac-suggested-water-region=/g)||[]).length,blocks.length?1:0,id);
  if(blocks.length){
   assert.equal(blocks.length,3,id);assert.ok(decorated.html.includes('Suggested Quantities: '+region+' Davokar Water'),id);
   assert.ok(decorated.html.includes('data-ac-suggested-water-region="'+region+' Davokar Water"'),id);
   for(const [,heading,key,table] of blocks){
    assert.ok(decorated.html.includes(table),id+' quantities unaltered');
    if(key!==region)assert.ok(decorated.html.includes(heading+table),id+' unselected region unchanged');
   }
  }
 }
}
assert.equal(regionalWaterCount,11);
for(const row of d.pools['Settlements & Outposts']){
 const original=d.cards[row.cardId].html;
 for(let n=1;n<=4;n++){
  const decorated=decorate(original,n,'JOURNAL_LINK');
  assert.ok(decorated.placed&&decorated.highlighted,row.n);
  assert.deepEqual(headingNumbers(decorated.html),[1,2,3,4],row.n);
  assert.deepEqual(decorated.html.match(/\[\[.*?\]\]/g)??[],original.match(/\[\[.*?\]\]/g)??[],row.n);
  assert.equal((decorated.html.match(/JOURNAL_LINK/g)||[]).length,1,row.n);
 }
}
console.log('PASS: all 11 regional water profiles and nine settlement cards preserve alternatives, dice and clickable titles.');

const pools=Object.fromEntries(Object.entries(d.pools).map(([k,rs])=>[k,rs.map(r=>({...r,html:d.cards[r.cardId].html}))]));
// Test the real console action function before constructing the Dialog.
// Stubs are limited to Foundry services and the HTML template boundary.
const instrument=source.replace(/^import[^\n]*\n/gm,"").replaceAll('export ','').replace('export function editAutomaticExclusion','function editAutomaticExclusion').replace('export const hasConsoleSession=','const hasConsoleSession=').replace('export async function syncIdentificationCorruption','async function syncIdentificationCorruption').replace('export async function handleV38ChatAction','async function handleV38ChatAction').replace('export async function openPartyRoster','async function openPartyRoster').replace('export async function launch(){','async function launch(){').replace('const adventureDialog=new (legacyDialogClass())(', 'return {conditionsHTML,conditionActions:id=>{editingCondition=id;return selectedConditionActions();},run,setToughnessDamage:(id,config)=>{const c=expedition.conditions.find(c=>c.id===id);c.toughnessDamage=parseToughnessDamage(config.mode,config.formula,config.apply,config.actorUuid);if(config.actorUuid)c.actorUuid=config.actorUuid;return saveExpedition();},archiveHistory,completeHistory,rosterSearchHTML,parseToughnessDamage,getSite:()=>structuredClone(site),ruinCard,content,readPrefs,savePrefs,persistGuide,syncAutomaticGuide,changeGuide,currentOrientation,invalidateOrientation,requiredBushcraftLabel,runRecoverable,activateSite,undoRuin,resolveCondition,reconcileDiscardedSheetSteps,queueLoss:(id,loss)=>queueConditionLoss(expedition.conditions.find(c=>c.id===id),loss),clearLoss:id=>clearConditionLoss(expedition.conditions.find(c=>c.id===id)),getExpedition:()=>structuredClone(expedition),getInterrupted:()=>structuredClone(interrupted),rosterHTML,partyActors,savePrefs,clearHistory,resultHTML,performCleanup,resetExpedition,bindResetSelection,chooseResetSections,ruinsHTML,isFindRecord};\nconst adventureDialog=new (legacyDialogClass())(');
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
Object.assign(globalThis,roster,cards,deathCards,sounds,{dispatchSound:sounds.playEvent,recovery,revealBatchHTML,privateRecordsFolder,reconcileDeathRecord,flushDeathSync,itemSettingsHTML,bindItemSettings,currencySettingsHTML,bindCurrencySettings,identityToolsHTML:()=>"",bindIdentityTools:()=>{},bindStigmaLinks:()=>{},stigmaLink:e=>e.title,embedStigma:async()=>{},deleteStigma:async()=>{},identityCatalog:async()=>({entries:[]}),hiddenDiscovery:async()=>{throw Error("Unexpected hidden discovery")}});
const execute=new AsyncFunction(instrument+'\nreturn launch();');
const valdef={guide:'manual',reg:'Wild',hab:'forest',vig:'13',bush:'2',req:'0',mod:'0',orientationMode:'auto',dis:'',newCap:'8',success:'3',lootQty:'1',directQty:'1',pool:'Books'};
const actors=[['Ari',13,10],['Boru',13,12],['Skip',15,20]].map(([name,v,ds],i)=>({name,id:'P'+i,uuid:'Actor.P'+i,hasPlayerOwner:true,system:{attributes:{vigilant:{value:v},discreet:{value:ds}}}}));
function pkey(a){return encodeURIComponent(a.uuid).replace(/\./g,'%2E')}
async function setup({values={},site=null,dice=[],pcs=[],prefs={},adventure={},pending=null,confirm=true,guideActors=actors,guideVig=undefined,expeditionRecord=null,operationRecord=null,operationBaseRecord=null,failChatAt=null,failAfterChat=false,priorMessages=[],failFlag=null,systemId='symbaroum',generation=13}={}){
 const queue=[...dice], messages=[...priorMessages], rolls=[], timeline=[], flagWrites=[], saved={symbaroumCardPresentation:{hidePrivateRolls:false},symbaroumAdventureSite:structuredClone(site),symbaroumAdventureGuideVigilant:guideVig,symbaroumAdventurePCPrefsV1:prefs,symbaroumAdventurePreferencesV1:{dailyChat:"all",...adventure},symbaroumAdventureOrientationV1:pending,symbaroumAdventureExpeditionV1:expeditionRecord,symbaroumAdventureOperationV1:operationRecord,symbaroumAdventureOperationBaseV1:operationBaseRecord};
 globalThis.game={release:{generation},system:{id:systemId},modules:new Map([[ID,{api:{getPoolsForConsole:async()=>pools,getCorruptionCatalog:async()=>d.corruption,tableFor:async k=>({name:k,results:pools[k].map(r=>({range:[r.l,r.u]}))}),pageFor:async cid=>({uuid:'JournalEntry.Journal.JournalEntryPage.'+cid.replace(/[^a-z0-9]/gi,'') }),getItemLinkForCard:cid=>process.env.AC_CAPTURE==='render'&&/^(Artifacts|Mystical Treasures|Curiosities|Books|Debris):/.test(cid)?itemLinkMarkup({uuid:'Item.Example'+cid.replace(/[^a-z0-9]/gi,'')}):'',linkEncounterActors,countEncounterActorMatches,decorateEncounterScaling,scalingConfig,placeItemLinkInHeader:process.env.AC_CAPTURE==='render'?itemHeader:(html)=>({html,placed:false}),getCardForConsole:async cid=>({cardId:cid,n:d.cards[cid].title,html:d.cards[cid].html})}}]]),user:{isGM:true,id:'GM',getFlag:(n,k)=>saved[k],setFlag:async(n,k,v)=>{if(k===failFlag)throw Error('Injected flag failure');flagWrites.push({key:k,value:structuredClone(v)});saved[k]=structuredClone(v)},update:async changes=>{const entries=Object.entries(changes).map(([path,value])=>[path.split('.').at(-1),value]);if(entries.some(([key])=>key===failFlag))throw Error('Injected flag failure');for(const [key,value] of entries){flagWrites.push({key,value:structuredClone(value),atomic:true});saved[key]=structuredClone(value);}}},actors:guideActors,messages,users:[{id:'GM',isGM:true,active:true}],world:{id:'TEST'}};
 game.settings={get:()=>({masterEnabled:false}),set:async()=>{}};globalThis.canvas={tokens:{controlled:[]}};globalThis.localStorage={getItem:()=>null,setItem(){}};
 globalThis.foundry={applications:{api:{DialogV2:{confirm:async()=>confirm}},ux:{TextEditor:{implementation:{enrichHTML:async t=>t}}}},utils:{getProperty:()=>undefined},applications:{api:{DialogV2:{confirm:async()=>confirm}},ux:{TextEditor:{implementation:{enrichHTML:async t=>t}}}}};
 globalThis.document={createElement:()=>({content:{firstElementChild:null,querySelectorAll:()=>[]},innerHTML:''})};
 globalThis.ui={notifications:{warn:()=>{},error:msg=>{throw Error(msg)}}};
 Object.defineProperty(messages,"get",{value:id=>messages.find(m=>m.id===id)});let messageSeq=messages.length;globalThis.ChatMessage={getWhisperRecipients:()=>[{id:'GM'}],getSpeaker:()=>({}),create:async m=>{assert.deepEqual(m.whisper,['GM']);const fail=failChatAt!==null&&messages.length===failChatAt;if(fail&&!failAfterChat){failChatAt=null;throw Error('Injected chat failure');}assert.equal(m.rolls,undefined,"GM chat must not embed private Roll documents");const match=m.content.match(/data-sym-section="Roll details"[^>]*>[\s\S]*?<div[^>]*>([^<]*)<\/div><\/details>\s*$/);if(match)m.rolls=match[1].split(" · ").map(x=>{const [formula,total]=x.split(" = ");return{formula,total:Number(total)}});m.id='M'+messageSeq++;m.delete=async()=>{const i=messages.indexOf(m);if(i>=0)messages.splice(i,1);};m.author=game.user;m.update=async patch=>{if(patch.content)m.content=patch.content;if(patch.whisper)m.whisper=patch.whisper;for(const [key,value] of Object.entries(patch))if(key.startsWith('flags.')){const [,ns,k]=key.split('.');((m.flags??={})[ns]??={})[k]=value;}return m;};m.getFlag=(ns,key)=>m.flags?.[ns]?.[key];messages.push(m);timeline.push({chat:m.content});if(fail){failChatAt=null;throw Error('Injected chat failure after delivery');}return m;}};
 globalThis.Roll=class{constructor(f){this.formula=f}async evaluate(){const next=queue.shift();if(next?.[0]==='FAIL')throw Error('Injected roll failure');assert.ok(next,'Unexpected roll '+this.formula);assert.equal(this.formula,next[0]);this.total=next[1];rolls.push([this.formula,this.total]);timeline.push({roll:this.formula});return this;}};
 const test=await execute();
 const vals={...valdef,...values};
 const rows=pcs.map(([name,v,mode])=>({cells:[{textContent:name}],querySelector(k){return {value:k==='.search-mode'?mode:String(v)}}}));
 const fields=new Map();const root={querySelector(k){if(!fields.has(k))fields.set(k,{id:k.slice(1),value:String(vals[k.slice(1)]??''),dataset:{}});return fields.get(k)},querySelectorAll(k){if(k==='input[id],select[id]')return Object.keys(vals).map(id=>this.querySelector('#'+id));assert.equal(k,'[data-search-actor]');return rows;}};
 const done=()=>assert.equal(queue.length,0,'All expected dice were used');
 return {conditionsHTML:test.conditionsHTML,conditionActions:test.conditionActions,archiveHistory:test.archiveHistory,completeHistory:test.completeHistory,rosterSearchHTML:test.rosterSearchHTML,run:async(act,pool)=>{if(root.querySelector('#guide').value==='auto')test.syncAutomaticGuide(root);return test.run(root,act,pool);},
 recoverable:async(act,pool)=>test.runRecoverable(root,act,pool),setToughnessDamage:test.setToughnessDamage,parseToughnessDamage:test.parseToughnessDamage,queueLoss:test.queueLoss,clearLoss:test.clearLoss,reconcileDiscard:test.reconcileDiscardedSheetSteps,expedition:test.getExpedition,interrupted:test.getInterrupted,activate:test.activateSite,undo:test.undoRuin,resolveCondition:test.resolveCondition,clearHistory:test.clearHistory,resultHTML:test.resultHTML,performCleanup:test.performCleanup,resetExpedition:test.resetExpedition,bindResetSelection:test.bindResetSelection,chooseResetSections:test.chooseResetSections,ruinsHTML:test.ruinsHTML,isFindRecord:test.isFindRecord,
 syncGuide:()=>test.syncAutomaticGuide(root),
 requirementLabel:()=>test.requiredBushcraftLabel(root.querySelector("#reg").value,root.querySelector("#hab").value),
 setField:(k,v)=>{root.querySelector('#'+k).value=String(v);},
 getField:k=>root.querySelector('#'+k),
 changeGuide:async v=>{root.querySelector('#guide').value=v;test.changeGuide(root);test.readPrefs(root);await Promise.all([test.persistGuide(root),test.savePrefs(),test.invalidateOrientation(root)]);},
 saveInputs:async()=>{test.syncAutomaticGuide(root);test.readPrefs(root);await Promise.all([test.persistGuide(root),test.savePrefs(),test.invalidateOrientation(root)]);},
 currentOrientation:()=>test.currentOrientation(root),setAutomatic:async checked=>{test.readPrefs({querySelector:k=>k==="#autoStationary"?{checked}:null});await test.savePrefs();},saved,flagWrites,rosterHTML:test.rosterHTML,partyActors:test.partyActors,savePrefs:test.savePrefs,site:test.getSite,ruinCard:test.ruinCard,content:test.content,messages,rolls,timeline,done,joined:()=>messages.map(m=>m.content).join('\n')};
}
const first=(key,n)=>pools[key].find(r=>r.n.toLowerCase()===n.toLowerCase()).l;
// Automatic orientation margin, validation, all three thresholds, and no eligible guide.
for(const [die,key,fail] of [[8,'SUCCESS BY 5+',false],[9,'SUCCESS',false],[13,'SUCCESS',false],[14,'FAILURE',true]]){
 const t=await setup({dice:[['1d20',die],...(fail?[['1d1000',1]]:[])]});
 await t.run('orient');t.done();assert.ok(t.joined().includes('ORIENTATION — '+key));
}
let t=await setup({values:{vig:'13',bush:'1',orientationMode:'auto'},dice:[['1d20',10]]});
await t.run('orient');t.done();assert.ok(t.joined().includes('ORIENTATION — SUCCESS'));
t=await setup({values:{bush:'0',orientationMode:'great'},dice:[['1d1000',1]]});await t.run('orient');t.done();assert.ok(t.joined().includes('No eligible guide'));
t=await setup({values:{vig:'0'}});await assert.rejects(t.run('orient'),/Guide Vigilant/);t.done();
// Automatic guide selection uses actual sheet Vigilant, the required regional
// Bushcraft tier, the existing penalties, and a stable qualified-first tie-break.
const guidePC=(name,v,b)=>({name,id:name.replace(/[^A-Za-z0-9]/g,''),uuid:'Actor.'+name.replace(/[^A-Za-z0-9]/g,''),hasPlayerOwner:true,system:{attributes:{vigilant:{value:v}}},items:b?[{type:'boon',name:'Bushcraft',system:{level:b}}]:[]});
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
await t.run('orient');t.done();assert.ok(t.joined().includes('ORIENTATION — SUCCESS'));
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
assert.ok(t.joined().includes('Qualified · 9 vs Vigilant 14'));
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
assert.ok(t.timeline[0].chat.includes('START OF TRAVEL DAY —'));
assert.ok(t.timeline[0].chat.includes('Wild Davokar · Forest'));
assert.ok(t.timeline[0].chat.includes('Guide: Boru · Bushcraft II'));
assert.equal(t.timeline[1].roll,'1d20');
assert.equal(t.messages[0].rolls,undefined);
assert.ok(t.messages.at(-1).content.includes('END OF TRAVEL DAY —'));
assert.equal(t.messages.filter(m=>m.content.includes('START OF TRAVEL')).length,1);
t=await setup({values:{guide:pkey(actors[1]),reg:'Wild',hab:'Mountain'},dice:[['1d20',8],['1d1000',1]]});
await t.run('daily');t.done();assert.ok(t.timeline[0].chat.includes('Wild Davokar · Mountain'));assert.ok(t.timeline[0].chat.includes('Guide: Boru · Bushcraft II'));
t=await setup({values:{orientationMode:'fail'},dice:[['1d1000',1],['1d1000',1]]});
await t.run('daily');t.done();assert.ok(t.timeline[0].chat.includes('Guide: Manual Guide · Bushcraft II'));assert.equal(t.timeline[1].roll,'1d1000');
assert.ok(t.messages[1].content.includes('ORIENTATION — FAILURE'));
t=await setup({values:{guide:'auto'},guideActors:[],dice:[['1d1000',1],['1d1000',1]]});
await t.run('daily');t.done();assert.ok(t.timeline[0].chat.includes('No Eligible Guide'));assert.ok(t.messages.at(-1).content.includes('END OF TRAVEL'));
t=await setup({values:{vig:'0'}});await assert.rejects(t.run('daily'),/Guide Vigilant/);assert.equal(t.messages.length,0);t.done();
t=await setup({values:{mod:''}});await assert.rejects(t.run('daily'),/Orientation modifier/);assert.equal(t.messages.length,0);t.done();
t=await setup({values:{vig:'0'},dice:[['1d1000',1]]});await t.run('master');t.done();assert.ok(t.timeline[0].chat.includes('Daily Events Only · Baseline'));assert.ok(!t.timeline[0].chat.includes('Guide:'));assert.equal(t.timeline[1].roll,'1d1000');
t=await setup({dice:[['1d20',8]]});await t.run('orient');t.done();assert.ok(!t.joined().includes('START OF TRAVEL'));
for(const act of ['daily','master']){
 const continued=await setup({pending:t.saved.symbaroumAdventureOrientationV1,dice:[['1d1000',1]]});
 await continued.run(act);continued.done();assert.ok(continued.timeline[0].chat.includes('START OF TRAVEL'));assert.ok(continued.timeline[0].chat.includes('Recorded Orientation'));assert.equal(continued.timeline[1].roll,'1d1000');assert.ok(continued.messages.at(-1).content.includes('END OF TRAVEL'));
}
console.log('PASS: start-of-travel-day banners precede rolls, correctly label automatic/named/manual/no guide and recorded/baseline paths, and do not announce an invalid orientation.');
// Independent travel actions must never create full-day bookends.
for(const [act,values,dice,expected] of [
 ['terrain',{reg:'Bright'},[['1d100',20]],'Forest Clearing'],
 ['terrain',{},[['1d100',88],['1d10',2]],'Gobble Gnome'],
 ['vengeful',{},[['1d10',2]],'Gobble Gnome'],
 ['mis',{},[['1d1000',1]],'Abandoned Campsite'],
 ['habitat',{},[['1d100',100]],'No encounter occurred'],
 ['scene',{},[['1d8500+1500',1501],['1d4',2]],'Suggested Scenario: 2'],
 ['ruin',{},[['1d100',6],['1d6+2',7]],'Maximum Finds: 7']
]){
 t=await setup({values,dice});await t.run(act);t.done();
 assert.ok(t.joined().includes(expected),act);
 if(act==='scene')assert.ok(t.joined().includes('Generated Encounter'));
 assert.ok(!t.joined().includes('START OF TRAVEL'),act);
 assert.ok(!t.joined().includes('END OF TRAVEL'),act);
 if(act==='terrain'&&values.reg==='Bright')assert.equal(t.messages.length,1,'Bright Forest clearing is just one card');
}
console.log('PASS: standalone Bright Special Terrain roll 20 and all independent travel actions emit no travel day bookends.');
// Vengeful Terrain highlights the active region in standalone and Special
// Terrain follow-up flows. The only dice are the existing table dice.
for(const reg of ['Bright','Wild','Dark']){
 const terrainKey='Special Terrain / '+reg;
 const terrainRoll=first(terrainKey,'Vengeful Terrain');
 for(const entity of pools['Vengeful Terrain']){
  const expected=reg+' Davokar'+(entity.n==='Choking Undine'?' Water':'');
  for(const act of ['vengeful','terrain']){
   const dice=act==='terrain'?[['1d100',terrainRoll],['1d10',entity.l]]:[['1d10',entity.l]];
   t=await setup({values:{reg},dice});await t.run(act);t.done();
   assert.equal(t.messages.length,1);
   const message=t.messages.at(-1);
   assert.ok(message.content.includes('Suggested: '+expected),act+' '+entity.n);
   assert.ok(message.content.includes('data-ac-suggested-region="'+expected+'"'));
   assert.deepEqual(message.rolls.map(r=>r.formula),act==='terrain'?['1d100','1d10']:['1d10']);
   assert.equal(message.content.includes('data-ac-followup-trigger="true"'),act==='terrain');
   if(act==='terrain'){
    assert.ok(message.content.includes('@UUID[JournalEntry.Journal.JournalEntryPage.SpecialTerrain17]{Vengeful Terrain}'));
    assert.ok(message.content.includes('1d100 = '+terrainRoll));
    assert.ok(message.content.includes('The natural world seems to stir'));
    assert.ok(!message.content.includes('Roll Vengeful Terrain subtable;'));
   }
   assert.ok(!t.joined().includes('START OF TRAVEL'));
  }
 }
}
// Actual controller dispatch: standalone and follow-up use only the elemental cue.
for(const act of ['vengeful','terrain']){
 const dice=act==='terrain'?[['1d100',first('Special Terrain / Wild','Vengeful Terrain')],['1d10',1]]:[['1d10',1]];
 t=await setup({dice});
 const log=[];game.settings={get:()=>Object.fromEntries(Object.keys(sounds.EVENTS).map(k=>[k,{path:k,audience:"GM"}])),set:async(_ns,_key,v)=>log.push(v.path)};
 foundry.utils.randomID=()=>String(log.length+1);
 await t.run(act);t.done();assert.deepEqual(log,['vengefulTerrain']);
}
for(const [type,formula,expected] of [['lootArtifacts','1d12','rareTreasure'],['lootMystical','1d143','rareTreasure'],['lootBooks','1d100','findDiscovered']]){
 t=await setup({values:{lootType:type,lootQty:'2'},dice:[[formula,1],[formula,1],[formula,1],[formula,1]]});
 const log=[];game.settings={get:()=>Object.fromEntries(Object.keys(sounds.EVENTS).map(k=>[k,{path:k,audience:"GM"}])),set:async(_ns,_key,v)=>log.push(v.path)};
 foundry.utils.randomID=()=>String(log.length+1);
 await t.run('loot');assert.deepEqual(log,[expected]);await t.run('loot');t.done();assert.deepEqual(log,[expected,expected]);
}
console.log('PASS: one exclusive discovery sound per multi-item generation, and separate actions repeat; Vengeful Terrain sound replaces Special Terrain.');
console.log('PASS: standalone and combined Special Terrain/elemental message for all 12 elemental-region combinations; both links, original dice and trigger narration retained.');
// A single full travel day, all four flags, shared habitat and terrain followup.
const all=first('Orientation Success 5+ / Wild','All four events');
const terr=first('Special Terrain / Wild','Vengeful Terrain');
t=await setup({values:{orientationMode:'great'},dice:[['1d1000',all],['1d100',6],['1d6+2',7],['1d100',terr],['1d10',2],['1d8500+1500',1501],['1d4',2]]});
const cueLog=[];const config=Object.fromEntries(Object.keys(sounds.EVENTS).map(key=>[key,{path:key,audience:"GM"}]));game.settings={get:()=>config,set:async(_ns,_setting,v)=>cueLog.push(v.path)};foundry.utils.randomID=()=>String(cueLog.length+1);sounds.beginDaySoundBatch();
await t.run('daily');t.done();assert.deepEqual(cueLog,['travelDayAdvanced','orientationSuccess','ruinDiscovered','vengefulTerrain','enemyEncountered']);assert.equal(t.site().remaining,7);assert.equal(t.site().region,'Wild');assert.equal(t.site().habitat,'forest');assert.equal(t.site().day,0);assert.ok(t.messages.at(-1).content.includes('END OF TRAVEL'));assert.ok(t.joined().includes('Maximum Finds: 7 | Remaining: 7'));assert.ok(!t.joined().includes('[[/roll 1d6+2]]'));assert.ok(!t.joined().includes('[[1d6+2]]'));
assert.ok(t.messages.at(-1).content.includes('Encounter · Enemies · Ruin · Special Terrain'));const combined=t.messages.filter(m=>m.content.includes('data-sym-root="Combined Expedition Encounter"'));assert.equal(combined.length,1);assert.match(combined[0].content,/Encounter · Enemies · Ruins · Vengeful Terrain/);assert.ok(combined[0].content.includes('Encounter Trigger'));assert.equal(combined[0].rolls.length,7);
assert.ok(!t.joined().includes('Resolve cards, distance, rations and corruption'));
assert.equal(t.messages.filter(m=>m.content.includes('END OF TRAVEL')).length,1);
 assert.equal(t.messages.filter(m=>m.content.includes('START OF TRAVEL')).length,1);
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
 assert.ok(end.includes('END OF TRAVEL'),row.n);
 assert.equal(t.joined().includes('Follow-ups resolved below.'),wanted.length>0,row.n);
 assert.ok(end.includes(wanted.length?wanted.join(' · '):'No daily events'),row.n);
 if(wanted.length)assert.ok(end.includes('>'+wanted.join(' · ')+'</div>'),row.n);if(wanted.length>1)assert.equal(t.messages.filter(m=>m.content.includes('data-sym-root="Combined Expedition Encounter"')).length,1,row.n);
 assert.equal(t.messages.filter(m=>m.content.includes('END OF TRAVEL')).length,1);
 assert.equal(t.messages.filter(m=>m.content.includes('START OF TRAVEL')).length,1);
 assert.ok(!t.joined().includes('Resolve cards, distance, rations and corruption'));
}
const retained={name:'Retained ruin',cap:'1d6+2',total:4,remaining:2,recovered:2,day:1,region:'Wild',habitat:'forest'};
t=await setup({site:retained,confirm:false,dice:[['1d1000',first('Master Daily Events / Wild','Ruins + Encounter')],['1d8500+1500',1501],['1d4',1]]});
await t.run('master');t.done();assert.deepEqual(t.site(),retained);
assert.ok(t.messages.at(-1).content.includes('Encounter'));
assert.ok(t.messages.at(-1).content.includes('>Encounter</div>'));
assert.ok(t.messages.at(-1).content.includes('Ruin discovery skipped'));
assert.equal(t.messages.filter(m=>m.content.includes('Ruin discovery skipped')).length,1);
console.log('PASS: end-of-travel-day banner covers all 16 daily-event combinations and canceled ruin discovery, with no extra rolls or duplicate summaries.');
// A real Wraith Owl row resolves a world actor in every console draw mode.
const owl=first('Mountain','Wraith Owl Over the Silent Camp');
const owlActor={name:'Wraith Owl',uuid:'Actor.WraithOwl',id:'WraithOwl'};
for(const [act,dice] of [['scene',[['1d7800+2200',owl],['1d4',3]]],['habitat',[['1d100',1],['1d7800+2200',owl],['1d4',3]]],['direct',[['1d7800+2200',owl],['1d4',3]]]]){
 t=await setup({values:{hab:'Mountain',pool:'Mountain'},guideActors:[owlActor],dice});
 await t.run(act);t.done();
 assert.ok(t.joined().includes('@UUID[Actor.WraithOwl]{Wraith Owl}'),act);
 assert.equal(t.messages.length,1);
 assert.ok(t.joined().includes('[[/roll 1d2]]'));
}
t=await setup({values:{hab:'Mountain'},guideActors:[],dice:[['1d7800+2200',owl],['1d4',3]]});await t.run('scene');t.done();assert.ok(!t.joined().includes('@UUID[Actor.WraithOwl]'));assert.ok(t.joined().includes('>Wraith Owl</td>'));
// Renames/imports are evaluated when the next encounter is generated.
t=await setup({values:{hab:'Mountain'},guideActors:[owlActor],dice:[['1d7800+2200',owl],['1d4',1],['1d7800+2200',owl],['1d4',2]]});
await t.run('scene');owlActor.name='Something Else';invalidateEncounterActors();await t.run('scene');t.done();assert.ok(t.messages[0].content.includes('@UUID[Actor.WraithOwl]'));assert.ok(!t.messages[1].content.includes('@UUID[Actor.WraithOwl]'));owlActor.name='Wraith Owl';invalidateEncounterActors();
console.log('PASS: required, raw and direct World Actor links, missing actor fallback and live world changes.');
// Required encounter: one card holds both native rolls, the linked title,
// the recommendation, and all four selectable alternatives.
const kotka=first('Mountain','Kotka at the Shattered Shrine');
// The old guarantee checkbox preference must not change the new independent
// actions. The ordinary check can still return No Encounter.
t=await setup({values:{hab:'Mountain'},adventure:{guarantee:true},dice:[['1d100',100]]});
assert.ok(t.content.includes('data-act="habitat"')&&t.content.includes('Check for Encounter'));
assert.ok(t.content.includes('data-act="scene"')&&t.content.includes('Generate Encounter'));
assert.ok(!t.content.includes("Daily Event Probabilities"));assert.ok(!t.content.includes('id="probTable"'));
assert.ok(t.content.includes('data-act="ruin"')&&t.content.includes("Generate Ruin"));
for(const [act,label] of [["terrain","Generate Special Terrain"],["mis","Generate Misfortune"],["vengeful","Generate Vengeful Terrain"]])assert.ok(t.content.includes('data-act="'+act+'"')&&t.content.includes(label));assert.ok(!t.content.includes("Discover Ruin"));
assert.ok(!t.content.includes('id="guarantee"'));assert.ok(!t.content.includes('data-act="encounter"'));
await t.run('habitat');t.done();assert.equal(t.messages.length,1);assert.ok(t.joined().includes('No encounter occurred'));assert.ok(!t.joined().includes('Suggested Scenario:'));

t=await setup({values:{hab:'Mountain'},dice:[['1d7800+2200',kotka],['1d4',4]]});
await t.run('scene');t.done();
assert.equal(t.messages.length,1);assert.deepEqual(t.messages[0].rolls.map(r=>r.formula),['1d7800+2200','1d4']);
assert.ok(t.joined().includes('Suggested Scenario: 4'));assert.ok(t.joined().includes('data-ac-suggested-scenario="4"'));
assert.deepEqual(headingNumbers(t.messages[0].content),[1,2,3,4]);assert.ok(t.joined().includes('A narrow path passes behind the ruins.'));
assert.ok(t.joined().includes('One abandons a torn pack.'));assert.ok(!t.joined().includes(': paired scenario '));
// Ordinary encounter checks retain the configured occurrence probabilities and recommend a
// scenario only when a real encounter occurs, across all eight habitats.
for(const key of habitatKeys){
 const parts=key.split(' '),values=parts.length===2?{reg:parts[0],hab:parts[1]}:{hab:key};
 const firstScene=pools[key][0].l,select='1d'+(10001-firstScene)+'+'+(firstScene-1);
 t=await setup({values,dice:[['1d100',1],[select,firstScene],['1d4',3]]});await t.run('habitat');t.done();
 assert.equal(t.messages.length,1,key);assert.ok(t.joined().includes('Encounter Check'),key);
 assert.ok(t.joined().includes('Suggested Scenario: 3'),key);
 assert.ok(t.joined().includes('data-ac-suggested-scenario="3"'),key);
 assert.deepEqual(headingNumbers(t.messages[0].content),[1,2,3,4],key);
 assert.deepEqual(t.messages[0].rolls.map(r=>r.formula),['1d100',select,'1d4'],key);
 t=await setup({values,dice:[['1d100',100]]});await t.run('habitat');t.done();
 assert.equal(t.messages.length,1,key);assert.ok(t.joined().includes('No encounter occurred'),key);
 assert.ok(!t.joined().includes('Suggested Scenario:'),key);
}
t=await setup({values:{hab:'Mountain',pool:'Mountain'},dice:[['1d7800+2200',kotka],['1d4',2]]});await t.run('direct');t.done();assert.equal(t.messages.length,1);assert.ok(t.joined().includes('Suggested Scenario: 2'));
// Roll-twice wrappers never receive a recommendation; each actual scene
// receives exactly one, with duplicate table draws rejected as before.
const twice=pools.Mountain.find(r=>/^Roll twice/i.test(r.n)).l;
const second=pools.Mountain.find(r=>r.l>2200&&r.l!==kotka&&!/corrupted nature|roll twice/i.test(r.n)).l;
t=await setup({values:{hab:'Mountain'},dice:[['1d7800+2200',twice],['1d7800+2200',kotka],['1d4',4],['1d7800+2200',kotka],['1d7800+2200',second],['1d4',2]]});
await t.run('scene');t.done();assert.equal(t.messages.length,3);assert.ok(!t.messages[0].content.includes('Suggested Scenario:'));assert.ok(t.messages[1].content.includes('Suggested Scenario: 4'));assert.ok(t.messages[2].content.includes('Suggested Scenario: 2'));
assert.equal(t.messages[1].rolls.length,2);assert.deepEqual(t.messages[2].rolls.map(r=>r.total),[kotka,second,2]);assert.match(t.messages[2].content,/Reroll/);
// Raw Roll Twice: the wrapper gets no suggestion; each distinct actual card
// gets its own optional suggestion, and the conditioned follow-up draws remain unchanged.
t=await setup({values:{hab:'Mountain'},dice:[['1d100',1],['1d7800+2200',twice],['1d7800+2200',kotka],['1d4',1],['1d7800+2200',second],['1d4',3]]});
await t.run('habitat');t.done();assert.equal(t.messages.length,3);
assert.ok(!t.messages[0].content.includes('Suggested Scenario:'));
assert.ok(t.messages[1].content.includes('Suggested Scenario: 1'));
assert.ok(t.messages[2].content.includes('Suggested Scenario: 3'));
console.log('PASS: configured/required encounter checks in every habitat preserve conditional weights and attach a suggestion to each actual scene, including Roll Twice. No Encounter and Roll Twice wrappers do not receive suggestions.');
// Direct encounter draws retain raw odds and add only a recommendation,
// never recursively resolving a Roll Twice, corruption or special terrain.
for(const key of habitatKeys){
 const scene=pools[key][0],wrapper=pools[key].find(r=>/roll twice/i.test(r.n));
 for(const [row,hasSuggestion] of [[scene,true],[wrapper,false]]){
  const dice=[['1d'+(10001-pools[key][0].l)+'+'+(pools[key][0].l-1),row.l],...(hasSuggestion?[['1d4',2]]:[])];
  t=await setup({values:{pool:key},dice});await t.run('direct');t.done();assert.equal(t.messages.length,1,key);
  assert.equal(t.joined().includes('Suggested Scenario: 2'),hasSuggestion,key);
 }
}
for(const region of ['Bright','Wild','Dark']){
 const key=region+' water',leech=first(key,'Drilling Leech Clusters'),min=pools[key][0].l;
 for(const act of ['habitat','scene','direct']){
  const values=act==='direct'?{pool:key,reg:region==='Bright'?'Dark':'Bright',hab:'forest'}:{reg:region,hab:'water'};
  t=await setup({values,dice:[...(act==='habitat'?[['1d100',1]]:[]),['1d'+(10001-min)+'+'+(min-1),leech],['1d4',4]]});
  await t.run(act);t.done();
  assert.equal(t.messages.length,1,act);
  assert.ok(t.joined().includes('Suggested Quantities: '+region+' Davokar Water'),act);
  assert.ok(t.joined().includes('Suggested Scenario: 4'),act);
  assert.ok(t.joined().includes('data-ac-suggested-water-region="'+region+' Davokar Water"'),act);
 }
}
for(const row of pools['Settlements & Outposts']){
 t=await setup({values:{pool:'Settlements & Outposts'},dice:[['1d100',row.l],['1d4',1]]});
 await t.run('direct');t.done();assert.equal(t.messages.length,1,row.n);
 assert.ok(t.joined().includes('Suggested Scenario: 1'),row.n);
 assert.ok(t.joined().includes('data-ac-suggested-scenario="1"'),row.n);
}
for(const [qty,dice,len] of [['1d6',[['1d6',1],['1d100',1],['1d4',2]],1],['1d6',[['1d6',2],['1d100',1],['1d4',2],['1d100',14],['1d4',3]],3]]){
 t=await setup({values:{pool:'Settlements & Outposts',directQty:qty},dice});
 await t.run('direct');t.done();assert.equal(t.messages.length,len);
 assert.equal(t.messages.flatMap(m=>m.rolls??[]).filter(r=>r.formula==='1d6').length,1);
 assert.equal(t.messages.filter(m=>m.content.includes('Suggested Scenario:')).length,len===1?1:2);
}
t=await setup({values:{pool:'Vengeful Terrain',reg:'Dark'},dice:[['1d10',10]]});await t.run('direct');t.done();assert.equal(t.messages.length,1);assert.ok(t.joined().includes('Suggested: Dark Davokar Water'));
console.log('PASS: direct checks across eight habitats, all settlement entries, quantity rolls, and all water regions; wrappers stay raw and Vengeful Terrain highlights without an extra die.');
// Compound misfortune has two distinct results; reject recursive and duplicate draws;
// Lair explicitly rolls raw habitat and accepts No Encounter.
const compound=first('Misfortunes / Wild','From Bad to Worse'),lair=first('Misfortunes / Wild','Lair of Evil');
t=await setup({values:{orientationMode:'fail'},dice:[['1d1000',compound],['1d1000',compound],['1d1000',1],['1d1000',1],['1d1000',lair],['1d10000',1],['1d1000',1]]});
await t.run('daily');t.done();assert.ok(t.joined().includes('Lair of Evil — additional raw habitat check'));assert.ok(t.joined().includes('No encounter occurred'));assert.equal(t.rolls.filter(x=>x[0]==='1d1000').length,6);
// Lair of Evil's actual encounter uses the same optional suggestion.
t=await setup({dice:[['1d1000',lair],['1d10000',pools['Wild forest'][0].l],['1d8500+1500',pools['Wild forest'][0].l],['1d4',2]]});await t.run('mis');t.done();
assert.ok(t.joined().includes('Lair of Evil — additional raw habitat check'));assert.ok(t.joined().includes('Suggested Scenario: 2'));
assert.equal(t.messages.length,1);
assert.deepEqual(t.messages[0].rolls.map(r=>r.formula),['1d1000','1d10000','1d8500+1500','1d4']);
assert.ok(t.messages[0].content.includes('@UUID[JournalEntry.Journal.JournalEntryPage.Misfortunes44]{Lair of Evil}'));
assert.ok(t.messages[0].content.includes('The remains of many different animals'));
assert.ok(!t.messages[0].content.includes('Explicit follow-up rolled automatically; see the following cards.'));
t=await setup({dice:[['1d1000',lair],['1d10000',1]]});await t.run('mis');t.done();
assert.equal(t.messages.length,1);assert.deepEqual(t.messages[0].rolls.map(r=>r.formula),['1d1000','1d10000']);
assert.ok(t.joined().includes('No encounter occurred')&&t.joined().includes('1d1000 = '+lair));
t=await setup({dice:[['1d20',20],['1d1000',lair],['1d10000',pools['Wild forest'][0].l],['1d8500+1500',pools['Wild forest'][0].l],['1d4',3]]});
await t.run('orient');t.done();assert.equal(t.messages.length,1);
assert.ok(t.joined().includes('ORIENTATION — FAILURE')&&t.joined().includes('data-ac-followup-trigger="true"'));
assert.deepEqual(t.messages[0].rolls.map(r=>r.formula),['1d20','1d1000','1d10000','1d8500+1500','1d4']);
t=await setup({values:{pool:'Special Terrain / Bright'},dice:[['1d100',first('Special Terrain / Bright','Vengeful Terrain')]]});
await t.run('direct');t.done();assert.equal(t.messages.length,1);
assert.ok(!t.joined().includes('data-ac-followup-trigger="true"'));assert.ok(t.joined().includes('Vengeful Terrain'));
t=await setup({values:{pool:'Misfortunes / Wild'},dice:[['1d1000',lair]]});
await t.run('direct');t.done();assert.equal(t.messages.length,1);
assert.ok(!t.joined().includes('data-ac-followup-trigger="true"'));assert.ok(t.joined().includes('Lair of Evil'));
console.log('PASS: Lair of Evil merged with actual encounter or No Encounter, retains Orientation failure and all original dice; direct raw wrappers remain separate.');
// Corrupted terrain: three dangers, disallow second Virulent family and duplicate.
const corrupted=first('Special Terrain / Wild','Corrupted nature');
t=await setup({dice:[['1d100',corrupted],['1d100',1],['1d20',1],['1d20',2],['1d20',1],['1d20',5],['1d20',5],['1d20',6]]});
await t.run('terrain');t.done();assert.ok(t.joined().includes('One corruption zone'));
assert.equal(t.messages.length,1);assert.equal(t.messages[0].rolls.length,8);assert.ok(!t.joined().includes("stagger arrivals"));assert.ok(t.joined().includes("Reroll ·"));
// Persisted tracked locale survives the travel selector's default on reopen;
// sparse manual attempts continue after misses (previous bug).
const site={name:'Test ruin',cap:'1d6+2',total:4,remaining:1,recovered:3,day:1,sparse:true,region:'Dark',habitat:'water'};
const prefs={[pkey(actors[2])]:{mode:'skip',d:20,v:15}};
// A failed manual Stationary test and automatic Day 2 check recommend a
// scenario when the recorded site's habitat draw is nonempty, not the Travel selector.
for(const act of ['stationary','search']){
 t=await setup({site,values:{reg:'Bright',hab:'forest',stationPC:'manual',dis:'12',success:'0'},prefs,dice:[['1d20',20],['1d9700+300',pools['Dark water'][0].l],['1d4',4]]});
 await t.run(act);t.done();
 const m=t.messages.find(m=>m.content.includes('Suggested Scenario: 4'));
 assert.ok(m,act);assert.ok(m.content.includes('Dark water'),act);
 assert.deepEqual(m.rolls.map(r=>r.formula),['1d20','1d9700+300','1d4'],act);
 assert.equal(t.site().day,act==='stationary'?site.day:site.day+1);
 assert.equal(t.site().remaining,site.remaining);
}
t=await setup({values:{reg:'Bright',hab:'forest',success:'3'},site,prefs,guideActors:[...actors,{...actors[0],name:'Fourth',id:'P3',uuid:'Actor.P3'}],dice:[['1d20',20],['1d9700+300',301],['1d4',1],['1d2',2],['1d2',2],['1d2',1],['1d20',19],['1d12',1]]});
await t.run('search');t.done();assert.equal(t.site().remaining,0);assert.equal(t.site().recovered,4);assert.equal(t.site().day,2);assert.ok(t.messages.at(-1).content.includes('3 successful Vigilant tests'));assert.ok(t.messages.at(-1).content.includes('1 find recovered'));assert.ok(t.joined().includes('Automatic Stationary Discreet Test'));assert.ok(t.joined().includes('Dark water'));assert.ok(t.joined().includes('Boru'));assert.ok(t.joined().includes('Artifact'));assert.ok(t.joined().includes('Stationary Discreet failed'));assert.ok(t.messages.some(m=>m.rolls?.length===3&&m.rolls.map(r=>r.formula).join(',')==='1d2,1d20,1d12'));
t=await setup({site:{...site,day:0},values:{success:'2.5'}});await assert.rejects(t.run('search'),/whole number of successful/);t.done();assert.equal(t.site().day,0);
// Two PC search tests, with first success and second failed test, skip third.
t=await setup({site:{...site,day:0,sparse:false,region:'Wild',remaining:3,recovered:1},pcs:[['Ari',13,'auto'],['Boru',13,'auto'],['Skip',15,'skip']],dice:[['1d20',11],['1d20',9],['1d199',1],['1d20',20]]});
await t.run('searchActors');t.done();assert.equal(t.site().remaining,2);assert.equal(t.site().day,1);assert.ok(t.joined().includes('Ari · 11 vs 13'));assert.ok(t.messages.some(m=>m.content.includes('Search Day Results')&&m.content.includes('Boru · 20 vs 13')&&m.content.includes('Failed')));assert.ok(t.joined().includes('Boru')&&t.joined().includes('20 vs 13'));assert.ok(!t.joined().includes('Skip:'));assert.ok(t.messages.at(-1).content.includes('1 successful Vigilant test'));assert.ok(t.messages.at(-1).content.includes('1 find recovered'));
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
  assert.ok(!t.messages[0].content.includes('1 of 1'));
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
t=await setup({dice:[['1d20',20],['1d1000',1],['1d1000',1]]});await t.run('orient');await t.run('master');t.done();assert.equal(t.rolls.length,3);assert.ok(t.messages.at(-1).content.includes('END OF TRAVEL'));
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
assert.ok(t.joined().includes('END OF SITE SEARCH DAY —'));assert.ok(!t.joined().includes('RUIN CLEARED'));assert.ok(t.ruinCard(t.site(),true).includes('No finds left'));
const exhaustedSite=t.site();
t=await setup({site:exhaustedSite,adventure:{autoClear:true},values:{newCap:'6'}});
await t.run('cap');t.done();assert.equal(t.site().remaining,2);assert.equal(t.site().total,6);assert.equal(t.site().recovered,4);assert.equal(t.site().day,1);
assert.ok(t.ruinCard(t.site(),true).includes('2 finds left'));assert.ok(!t.ruinCard(t.site(),true).includes('No finds left'));
assert.ok(t.joined().includes('>MAXIMUM FINDS UPDATED</div>'));assert.ok(t.joined().includes('Maximum</div><b>6</b>'));assert.ok(t.joined().includes('Recovered</div><b>4</b>'));assert.ok(t.joined().includes('Remaining</div><b style="color:#285b3b">2</b>'));
t.setField('newCap','4');await t.run('cap');assert.equal(t.site().remaining,0);assert.ok(t.site());assert.ok(!t.joined().includes('RUIN CLEARED'));
await t.saveInputs();assert.ok(!Object.hasOwn(t.saved.symbaroumAdventurePreferencesV1,'autoClear'));
t=await setup({site:{...exhaustedSite,name:'Rune-covered <Obelisk>'},adventure:{confirmExhausted:true},confirm:true});
await t.run('clearRuin');t.done();assert.equal(t.site(),null);assert.equal(t.messages.length,1);assert.ok(t.joined().includes('Rune-covered &lt;Obelisk&gt;'));assert.ok(t.joined().includes('>RUIN CLEARED</div>'));
console.log('PASS: exhausted ruins survive search and cap adjustment, legacy autoClear is ignored, GM overrides reopen the site, and manual clearing posts one compact escaped card.');
t=await setup({site:{...site,day:0},values:{stationPC:pkey(actors[0])},dice:[['1d20',11],['1d9700+300',301],['1d4',1]]});await t.run('stationary');t.done();assert.ok(t.joined().includes('Ari'));assert.equal(t.site().day,0);assert.ok(t.joined().includes('STATIONARY DISCREET TEST — FAILURE'));assert.ok(t.joined().includes('Encounter triggered.'));assert.ok(!t.joined().includes('Automatic Stationary Discreet Test'));
t=await setup({site,values:{stationPC:'manual',dis:'20'},dice:[['1d20',19]]});await t.run('stationary');t.done();assert.ok(t.joined().includes('GM Override'));assert.ok(t.joined().includes('STATIONARY DISCREET TEST — SUCCESS'));
t=await setup({values:{lootType:'lootDebris',lootQty:'2'},dice:[['1d10',3],['1d10',9]]});await t.run('loot');t.done();assert.equal(t.messages.length,3);
t=await setup({values:{lootType:'lootBooks',lootQty:'1'},dice:[['1d100',1]]});await t.run('loot');t.done();assert.ok(t.joined().includes('Books'));
console.log('PASS: pending Orientation survives relaunch and is consumed once; saved manual pass/fail, daily event follow-ups, confirmation, auto-switch, retained exhausted ruins, manual stationary PC override, Books/Debris generation.');


// Reproduce the reported transition from Daily Events Only to new tracked ruin.
t=await setup({dice:[['1d1000',first('Master Daily Events / Wild','Ruins')],['1d100',69],['2d10+2',16]]});
await t.run('master');t.done();
assert.equal(t.site().name,'The Amber Hive');assert.equal(t.site().remaining,16);assert.equal(t.site().day,0);
const travelCard=t.ruinCard(t.site(),true),excavationCard=t.ruinCard(t.site());
assert.ok(travelCard.includes('The Amber Hive'));assert.ok(travelCard.includes('16 finds left'));
assert.ok(travelCard.includes('class="ac-ruin-actions"'));assert.ok(travelCard.includes('data-ui="goExcavation"'));
assert.ok(travelCard.includes('title="Clear Ruin"'));assert.ok(!excavationCard.includes('data-ui="goExcavation"'));
assert.ok(t.ruinCard({...t.site(),remaining:0},true).includes('No finds left'));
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
assert.ok(t.timeline[0].chat.includes('START OF SITE SEARCH DAY —'));
assert.ok(t.timeline[0].chat.includes('The Court of Whispering Pillars'));
assert.ok(t.timeline[0].chat.includes('9 finds left'));
assert.ok(!t.timeline[0].chat.includes('Stationary Discreet'));
assert.equal(t.messages[0].rolls,undefined);assert.equal(t.timeline[1].roll,'1d20');
assert.ok(t.messages.at(-1).content.includes('END OF SITE SEARCH DAY —'));
assert.equal(t.messages.filter(m=>m.content.includes('START OF SITE SEARCH DAY —')).length,1);
t=await setup({site:{...site,day:1,sparse:false},values:{success:'1',stationPC:'manual',dis:'20'},dice:[['1d20',2],['1d20',1],['1d10',7]]});
await t.run('search');t.done();
assert.ok(t.timeline[0].chat.includes('START OF SITE SEARCH DAY —'));
assert.ok(t.timeline[0].chat.includes('1 find left'));
assert.ok(t.timeline[0].chat.includes('Stationary Discreet:'));
assert.equal(t.timeline[1].roll,'1d20');assert.ok(t.messages[1].content.includes('STATIONARY DISCREET TEST — SUCCESS'));
assert.ok(t.messages.at(-1).content.includes('END OF SITE SEARCH DAY —'));assert.equal(t.site().remaining,0);
t=await setup({site:{...site,day:1},values:{success:'0',stationPC:'manual',dis:''}});
await assert.rejects(t.run('search'),/No valid Discreet target/);t.done();assert.equal(t.messages.length,0);assert.equal(t.site().day,1);
t=await setup({site:{...site,day:0},values:{success:'0'}});
await t.run('search');t.done();assert.equal(t.messages.length,3);assert.ok(t.messages[0].content.includes('0 successful Vigilant tests entered'));assert.ok(t.messages[1].content.includes('Search Day Results'));assert.ok(t.messages[2].content.includes('END OF SITE SEARCH DAY —'));
t=await setup({site:{...site,day:0},values:{stationPC:'manual',dis:'20'},dice:[['1d20',2]]});
await t.run('stationary');t.done();assert.ok(!t.joined().includes('START OF SITE SEARCH DAY —'));assert.equal(t.site().day,0);
console.log('PASS: opening/closing search-day bookends, pre-roll ordering, active PC count, manual success count, Day 2 notice, no false start or standalone-test banner.');


// GM preference disables only automatic stationary checks: a later search
// proceeds without a valid target, while an explicit manual test still rolls.
t=await setup({site:{...site,day:1,sparse:false},adventure:{skipStationary:true,method:'manual'},values:{success:'1',stationPC:'manual',dis:''},dice:[['1d20',1],['1d10',7]]});
assert.ok(t.content.includes('id="autoStationary" type="checkbox" >'));
assert.ok(t.content.includes('Automatically Roll from Day 2'));
await t.run('searchDay');t.done();
assert.equal(t.site().day,2);assert.equal(t.site().remaining,0);
assert.ok(t.messages[0].content.includes('START OF SITE SEARCH'));
assert.ok(!t.joined().includes('STATIONARY DISCREET TEST — SUCCESS'));assert.ok(!t.joined().includes('Stationary Discreet failed'));
assert.equal(t.rolls.length,2);
t=await setup({site:{...site,day:1},adventure:{skipStationary:true},values:{stationPC:'manual',dis:'20'},dice:[['1d20',2]]});
await t.run('stationary');t.done();assert.ok(t.joined().includes('STATIONARY DISCREET TEST — SUCCESS'));assert.equal(t.site().day,1);
t=await setup({site:{...site,day:1}});assert.ok(t.content.includes('id="autoStationary" type="checkbox" checked'));
console.log('PASS: saved skip-automatic-stationary preference defaults off, avoids rolls and target validation when enabled, and permits manual stationary tests.');


// The positive checkbox belongs inside the Stationary Discreet Test section.
// Preserve the saved inverse flag.
const stationSection=t.content.match(/<details class="ac-section" data-section="station"[\s\S]*?<\/details>/)?.[0];
assert.ok(stationSection);assert.ok(stationSection.includes('id="autoStationary" type="checkbox" checked'));
assert.ok(stationSection.includes('Manual Stationary Discreet Test'));
const stationEnd=t.content.indexOf(stationSection)+stationSection.length;
const dayButton=t.content.indexOf('data-act="searchDay"',stationEnd);
const dayOptions=t.content.slice(stationEnd,dayButton);
assert.ok(!dayOptions.includes('id="autoStationary"'));
assert.ok(stationSection.includes('Automatically Roll from Day 2'));
assert.ok(!t.content.includes('id="skipStationary"'));
await t.setAutomatic(false);assert.equal(t.saved.symbaroumAdventurePreferencesV1.skipStationary,true);
const reopened=await setup({site:{...site,day:1},adventure:t.saved.symbaroumAdventurePreferencesV1});
assert.ok(reopened.content.includes('id="autoStationary" type="checkbox" >'));
await reopened.setAutomatic(true);assert.equal(reopened.saved.symbaroumAdventurePreferencesV1.skipStationary,false);
const enabledAgain=await setup({site:{...site,day:1},adventure:reopened.saved.symbaroumAdventurePreferencesV1});
assert.ok(enabledAgain.content.includes('id="autoStationary" type="checkbox" checked'));
console.log('PASS: positive auto-stationary checkbox outside the manual section, adjacent to Resolve Site Search Day; existing enabled/disabled settings retained across launches.');

// Expedition: saved roster excludes unrelated owned actors, and finds survive site switches.
{
 const a={name:'Old Ruin',cap:'1d6',remaining:2,total:4,recovered:2,day:3,sparse:false,region:'Wild',habitat:'forest'};
 const b={...a,name:'New Ruin',remaining:5,total:5,recovered:0,day:0};
 const t=await setup({site:a,expeditionRecord:{roster:['Actor.P0'],day:7,favorites:['Books']}});
 assert.ok(!t.content.includes('Favorites'));assert.ok(!t.content.includes('Favorite Table'));assert.ok(!('favorites' in t.expedition()));assert.ok(t.content.includes('Expedition'));
 assert.ok(t.content.includes('Ari'));assert.equal(t.expedition().day,7);
 await t.activate(b);assert.equal(t.expedition().ruins.length,2);assert.equal(t.site().name,'New Ruin');
 await t.undo();assert.deepEqual(t.site(),a);assert.equal(t.expedition().ruins.length,2);
 await t.run('clearRuin');assert.equal(t.site(),null);await t.undo();assert.deepEqual(t.site(),a);
 const re=await setup({site:t.site(),expeditionRecord:t.saved.symbaroumAdventureExpeditionV1});assert.deepEqual(re.site(),a);assert.equal(re.expedition().ruins.length,2);
}
console.log('PASS: expedition site migration, retained sites, active switching, clear/undo, roster persistence and legacy favorite removal.');
// Durable recovery across a fresh launch, including ambiguous chat delivery.
for(const failAfterChat of [false,true]){
 const t=await setup({values:{orientationMode:'pass'},dice:[['1d1000',1]],failChatAt:1,failAfterChat});
 await assert.rejects(t.recoverable('daily'),/Injected chat/);assert.ok(t.interrupted());
 const re=await setup({site:t.site(),adventure:t.saved.symbaroumAdventurePreferencesV1,pending:t.saved.symbaroumAdventureOrientationV1,expeditionRecord:t.saved.symbaroumAdventureExpeditionV1,operationRecord:t.saved.symbaroumAdventureOperationV1,operationBaseRecord:t.saved.symbaroumAdventureOperationBaseV1,priorMessages:t.messages,dice:[['1d1000',1]]});
 // Use the actual orientation-success table formula, as in the baseline suite.
 await re.recoverable('resume');re.done();assert.equal(re.interrupted(),null);assert.equal(re.expedition().day,1);
 assert.equal(re.messages.filter(m=>m.content.includes('START OF TRAVEL')).length,1);
 assert.equal(re.messages.filter(m=>m.content.includes('ORIENTATION — SUCCESS')).length,1);
 assert.equal(re.messages.filter(m=>m.content.includes('END OF TRAVEL')).length,1);
}
console.log('PASS: interrupted travel resumes recorded input and avoids duplicate chat, including acknowledged and ambiguous delivery.');
{
 const a={name:'Watchtower',cap:'1d4',total:3,remaining:3,recovered:0,day:0,sparse:false,region:'Wild',habitat:'forest'};
 const t=await setup({site:a,adventure:{method:'manual'},values:{success:'2'},dice:[['1d20',1],['1d10',3],['FAIL',0]]});
 await assert.rejects(t.recoverable('searchDay'),/Injected roll failure/);assert.equal(t.site().remaining,2);
 const re=await setup({site:t.site(),adventure:t.saved.symbaroumAdventurePreferencesV1,expeditionRecord:t.saved.symbaroumAdventureExpeditionV1,operationRecord:t.saved.symbaroumAdventureOperationV1,operationBaseRecord:t.saved.symbaroumAdventureOperationBaseV1,priorMessages:t.messages,dice:[['1d20',1],['1d10',4]]});
 await re.recoverable('resume');re.done();assert.equal(re.site().remaining,1);assert.equal(re.site().day,1);assert.equal(re.site().recovered,2);
 assert.equal(re.messages.filter(m=>m.content.includes('START OF SITE SEARCH DAY —')).length,1);assert.equal(re.messages.filter(m=>m.content.includes('END OF SITE SEARCH DAY —')).length,1);
 assert.equal(re.expedition().history.filter(e=>e.pool==='Debris').length,2);
}
console.log('PASS: interrupted search replays past finds without rerolling, duplicating cards or double-decrementing site capacity.');
// Optional deterministic captures from the real renderer (no release-time dice).
if(process.env.AC_CAPTURE){
 process.env.AC_CAPTURE='render';
 const sk=first('Mystical Treasures','Blackened Lock Key');
 const af=first('Artifacts','Feud Crystal');
 const t=await setup({site:{name:'Ancient Watchtower',cap:'1d4',total:4,remaining:2,recovered:2,day:1,sparse:true,region:'Wild',habitat:'forest'},values:{stationPC:pkey(actors[1]),dis:'12'},pcs:[['Ari',13,'auto'],['Boru',12,'auto'],['Eira',14,'auto'],['Ragna',10,'auto'],['Soren',15,'skip']],dice:[['1d20',17],['1d8500+1500',1527],['1d4',2],['1d20',6],['1d2',1],['1d20',15],['1d143',sk],['1d20',7],['1d2',2],['1d20',5],['1d2',1],['1d20',20],['1d12',af],['1d20',18]]});
 await t.run('searchActors');t.done();
 const serial=messages=>messages.map(m=>({content:m.content,rolls:m.rolls?.map(x=>({formula:x.formula,total:x.total}))??[]}));
 await fs.writeFile('/tmp/ac-day2.json',JSON.stringify(serial(t.messages)));
 const v=await setup({values:{reg:'Bright'},dice:[['1d100',96],['1d10',8]]});
 await v.run('terrain');v.done();await fs.writeFile('/tmp/ac-vengeful.json',JSON.stringify(serial(v.messages)));
 const l=await setup({dice:[['1d20',20],['1d1000',lair],['1d10000',1527],['1d8500+1500',1527],['1d4',3]]});await l.run('orient');l.done();await fs.writeFile('/tmp/ac-lair.json',JSON.stringify(serial(l.messages)));
 const w=await setup({values:{hab:'water',pool:'Wild water'},dice:[['1d8700+1300',3201],['1d4',2]]});await w.run('direct');w.done();await fs.writeFile('/tmp/ac-water.json',JSON.stringify(serial(w.messages)));
 const z=await setup({values:{pool:'Settlements & Outposts'},dice:[['1d100',1],['1d4',3]]});await z.run('direct');z.done();await fs.writeFile('/tmp/ac-settlement.json',JSON.stringify(serial(z.messages)));

}
{
 const t=await setup({adventure:{scaleEncounters:true,disposition:true,scaleSize:'7'},values:{pool:'Settlements & Outposts'},dice:[['1d100',1],['1d4',2],['1d4',4]]});
 await t.run('direct');t.done();assert.ok(t.joined().includes('Optional House Rule'));assert.ok(t.joined().includes('7 PCs vs. reference party of 5'));assert.ok(t.joined().includes('Friendly (1d4 = 4)'));
 const c={id:'c',name:'Boru',type:'Moderate Disease',attribute:'Strong',score:10,initial:12,day:0,good:0,status:'Active'};
 const w=await setup({dice:[['1d20',3],['1d20',4],['1d20',15],['1d20',5],['1d20',3],['1d20',4]]});
 await w.resolveCondition(c);assert.equal(c.good,1);await w.resolveCondition(c);assert.equal(c.score,9);assert.equal(c.good,1);await w.resolveCondition(c);assert.equal(c.status,'Recovering');await w.resolveCondition(c);assert.equal(c.score,10);w.done();
 const q={id:'q',name:'Ari',type:'Strong Disease',attribute:'Strong',score:12,initial:12,day:0,good:0,status:'Active'};
 await w.resolveCondition(q,1);await w.resolveCondition(q,2);assert.equal(q.good,0);await w.resolveCondition(q,1);await w.resolveCondition(q,1);assert.equal(q.status,'Recovering');assert.equal(q.score,7);
}
console.log('PASS: optional advisory scaling/disposition, moderate nonconsecutive recovery and strong consecutive recovery, manual loss without rerolls.');

// Conditions must not inherit the generic flex-1 button row: a full-width
// select used to crush every action button into a few pixels in Foundry.
{
 const base={name:'Brackish [Matt1]',attribute:'Strong',initial:10,score:10,day:0,status:'Active',notes:'Long notes <keep> readable'};
 const conditions=[
  {...base,id:'weak-1',type:'Weak Disease'},
  {...base,id:'weak-2',type:'Weak Disease'},
  {...base,id:'strong',type:'Strong Disease'},
  {...base,id:'recovering',type:'Moderate Disease',status:'Recovering'},
  {...base,id:'recovered',type:'Moderate Disease',status:'Recovered'},
  {...base,id:'parasite',type:'Glint Infestation'}
 ];
 const t=await setup({adventure:{tab:'Expedition'},expeditionRecord:{conditions}});
 const html=t.content;
 const list=t.conditionsHTML();
 assert.equal((list.match(/data-select-act="editCondition"/g)||[]).length,conditions.length);
 assert.ok(!list.includes('data-condition-loss='));
 for(const c of conditions)assert.ok(list.includes('data-select-id="'+c.id+'"'));
 assert.ok(list.includes('Long notes &lt;keep&gt; readable'));
 assert.ok(html.includes('id="conditionShared"'));
 t.done();
}
console.log('PASS: independently sized, wrapping condition controls; separate loss selector/button groups for duplicate character names, all condition statuses and unchanged loss choices.');

// Performance regressions: one roster collection, one actor lookup index per
// habitat, no unchanged-setting writes, and no repeated large snapshot payload.
{
 const largeActors=Array.from({length:1500},(_,i)=>({id:'A'+i,uuid:'Actor.A'+i,name:'Actor '+i,hasPlayerOwner:i<5}));
 let actorIterations=0;
 const world={*[Symbol.iterator](){actorIterations++;yield* largeActors;}};
 const t=await setup({guideActors:world});
 actorIterations=0;
 const roster=t.rosterHTML();
 assert.equal(actorIterations,1,'Roster must collect world Actors once');
 assert.equal((roster.match(/data-act="rosterRemove"/g)||[]).length,5);
 assert.doesNotMatch(roster,/Actor 1499/);
 assert.deepEqual(t.partyActors().map(a=>a.name),largeActors.slice(0,5).map(a=>a.name));
 assert.ok(!t.content.includes('data-roster='),'Collapsed roster is generated lazily');
 const options=/<select id="pool">([\s\S]*?)<\/select>/.exec(t.content)[1];
 const labels=[...options.matchAll(/<option[^>]*>([^<]*)<\/option>/g)].map(m=>m[1]);
 assert.deepEqual(labels,[...labels].sort((a,b)=>a.localeCompare(b)));
 await t.savePrefs();await t.savePrefs();await t.savePrefs();
 assert.equal(t.flagWrites.filter(w=>w.key==='symbaroumAdventurePreferencesV1').length,1);
}
{
 const cards=[...compositionCards].slice(0,100).map(id=>d.cards[id]);
 let scans=0;const world={*[Symbol.iterator](){scans++;yield* syntheticActors;}};
 const expected=cards.filter(c=>linkEncounterActors(c.html,syntheticActors).includes('ac-enemy-actor')).length;
 assert.equal(countEncounterActorMatches(cards,world),expected);
 assert.equal(scans,1);
}
{
 const history=Array.from({length:500},(_,i)=>({kind:'result',day:i,title:'A long historical entry '+i+' '.repeat(200)}));
 const t=await setup({expeditionRecord:{history},values:{orientationMode:'pass'},dice:[],failChatAt:1});
 await assert.rejects(t.recoverable('daily'),/Injected chat/);
 const checkpointKey='symbaroumAdventureOperationV1',baseKey='symbaroumAdventureOperationBaseV1';
 const base=t.flagWrites.filter(w=>w.key===baseKey&&w.value);
 const checkpoints=t.flagWrites.filter(w=>w.key===checkpointKey&&w.value);
 assert.equal(base.length,1);
 assert.equal(JSON.parse(base[0].value).initial.expedition.history.length,500);
 assert.ok(checkpoints.length>1);
 for(const {value} of checkpoints){const data=JSON.parse(value);assert.ok(!data.initial&&!data.root);assert.ok(value.length<base[0].value.length/10);}
 const oldStyle=JSON.stringify({...JSON.parse(base[0].value),...JSON.parse(t.saved[checkpointKey])});
 const legacy=await setup({operationRecord:oldStyle,priorMessages:t.messages,dice:[['1d1000',1]]});
 await legacy.recoverable('resume');legacy.done();
 assert.equal(legacy.interrupted(),null);
 assert.equal(legacy.saved[checkpointKey],null);assert.equal(legacy.saved[baseKey],null);
 const missing=await setup({operationRecord:t.saved[checkpointKey]});
 await assert.rejects(missing.recoverable('resume'),/starting snapshot missing/);
}
console.log('PASS: 1,500-Actor roster scans once, habitat preview shares index, alphabetical unpinned tables, unchanged preferences skip writes, lightweight recovery with legacy compatibility and missing-snapshot safety.');

// Clear History is deliberately scoped to the single history collection.
{
 const history=[{kind:'result',pool:'Books',title:'Old Book',cardId:'Books:1',messageId:'M0',day:6,total:1}];
 const record={day:9,roster:['Actor.P0'],ruins:[{id:'R1',site:{name:'Old Ruin',cap:'1d6',total:8,remaining:3,recovered:5,day:2,region:'Wild',habitat:'forest'}}],activeRuin:'R1',undo:{previous:'R2',after:'R1',snapshot:'test'},conditions:[{id:'C1',name:'Ari',type:'Strong Disease',status:'Active',day:3,score:7,initial:10}],history};
 const oldMessages=[{id:'M0',content:'Old Book'}];
 for(const confirm of [false,true]){
  const t=await setup({site:record.ruins[0].site,expeditionRecord:record,confirm,priorMessages:oldMessages});
  const before=t.expedition();
  assert.ok(t.resultHTML().includes('Old Book'));assert.ok(t.resultHTML(true).includes('Old Book'));
  assert.match(t.content,/<details[^>]*data-section="history"[\s\S]*?data-act="exportHistory"[\s\S]*?data-act="clearHistory"/);
  assert.equal(await t.clearHistory(),confirm);
  assert.deepEqual(t.expedition(),{...before,history:confirm?[]:history});
  assert.deepEqual(t.site(),record.ruins[0].site);
  assert.deepEqual(t.messages,oldMessages);
  if(confirm){
   const saved=JSON.parse(t.saved.symbaroumAdventureExpeditionV1);
   assert.deepEqual(saved,{...before,history:[]});
   assert.match(t.resultHTML(),/No recorded results/);assert.match(t.resultHTML(true),/No recorded results/);
   const writes=t.flagWrites.length;assert.equal(await t.clearHistory(),false);assert.equal(t.flagWrites.length,writes);
   const reopen=await setup({site:t.site(),expeditionRecord:t.saved.symbaroumAdventureExpeditionV1,priorMessages:t.messages});
   assert.deepEqual(reopen.expedition().history,[]);assert.equal(reopen.expedition().day,9);
  }
 }
 const failing=await setup({expeditionRecord:{history},failFlag:'symbaroumAdventureExpeditionV1'});
 await assert.rejects(failing.clearHistory(),/Injected flag failure/);
 assert.deepEqual(failing.expedition().history,history);
 const interrupted=await setup({expeditionRecord:{history},operationRecord:{id:'op',version:'1.1.18',act:'daily',events:[]}});
 await assert.rejects(interrupted.clearHistory(),/interrupted operation/i);
 assert.deepEqual(interrupted.expedition().history,history);
}
console.log('PASS: confirmed Clear History preserves all other expedition data, chat and finds; Cancel, empty history, pending recovery and failed persistence are safe.');

{
 const active={name:'Active <Ruin>',cap:'1d6',total:8,remaining:3,recovered:5,day:4,sparse:true,region:'Wild',habitat:'forest'};
 const inactive={...active,name:'Inactive Ruin',total:4,remaining:0,recovered:4,day:2};
 const other={...active,name:'Other Ruin',total:6,remaining:6,recovered:0,day:0};
 const ruins=[{id:'A',site:active},{id:'B',site:inactive},{id:'C',site:other}];
 const history=[
  ...['Curiosities','Curiosities valuable','Curiosities southern','Artifacts expanded','Artifacts southern','Mystical Treasures','Books','Debris','Monster Trophies'].map((pool,i)=>({kind:'result',pool,title:'Find '+i,cardId:pool+':1',day:8})),
  {kind:'result',pool:'Mountain',title:'Trophy clue',day:8},
  {kind:'result',pool:'Ruins',title:'Ruin discovery',day:7},
  {kind:'search',title:'Search Day 4',day:7},
  {kind:'travel',title:'Travel Day 8',day:8},
  {kind:'result',pool:'Misfortunes / Wild',title:'Lost curiosities',day:8}
 ];
 const conditions=[{id:'1',name:'Ari',type:'Strong Disease',day:3,status:'Active',score:8,initial:10},{id:'2',name:'Ari',type:'Weak Disease',day:1,status:'Recovering',score:9,initial:10},{id:'3',name:'Boru',type:'Weak Disease',day:2,status:'Recovered',score:12,initial:12}];
 const record={day:9,roster:['Actor.P0'],ruins,activeRuin:'A',undo:{previous:'B',after:'A',snapshot:JSON.stringify(active)},history,conditions};
 const msg=[{id:'M1',content:'Original result remains in chat'}];
 const create=options=>setup({site:active,expeditionRecord:record,priorMessages:msg,...options});
 const verify=(t,before,changes,siteExpected=active)=>{
  assert.deepEqual(t.expedition(),{...before,...changes,...(changes.day===0?{dayCounts:{travel:0,exploration:0,downtime:0,consecutive:0}}:{})});assert.deepEqual(t.site(),siteExpected);assert.deepEqual(t.messages,msg);
 };
 let t=await create();let before=t.expedition();
 assert.match(t.content,/Clear Finds History/);assert.match(t.content,/Clear Active History/);assert.match(t.content,/Clear All Ruins/);assert.match(t.content,/Clear All Conditions/);assert.match(t.content,/Clear Recovered/);assert.match(t.content,/Reset All Day Counts/);assert.match(t.content,/Reset Expedition/);
 assert.match(t.ruinsHTML(),/Active &lt;Ruin&gt;/);assert.match(t.ruinsHTML(),/No finds left/);
 assert.equal((t.ruinsHTML().match(/title="Remove Ruin"/g)||[]).length,3);
 assert.equal(await t.performCleanup('clearFinds'),true);
 verify(t,before,{history:history.slice(9)});
 assert.ok(!t.resultHTML().includes('Find 0'));assert.ok(!t.resultHTML(true).includes('Find 0'));
 assert.equal(await t.performCleanup('clearFinds'),false);
 t=await create();before=t.expedition();assert.equal(await t.performCleanup('removeRuin','C'),true);
 verify(t,before,{ruins:ruins.slice(0,2)});assert.deepEqual(t.expedition().undo,record.undo);
 t=await create();before=t.expedition();assert.equal(await t.performCleanup('removeRuin','B'),true);
 verify(t,before,{ruins:[ruins[0],ruins[2]],undo:null});
 t=await create();before=t.expedition();assert.equal(await t.performCleanup('removeRuin','A'),true);
 verify(t,before,{ruins:ruins.slice(1),activeRuin:null,undo:null},null);
 assert.equal(t.saved.symbaroumAdventureSite,null);
 assert.ok(t.flagWrites.some(w=>w.key==='symbaroumAdventureSite'&&w.atomic));
 const re=await setup({site:t.saved.symbaroumAdventureSite,expeditionRecord:t.saved.symbaroumAdventureExpeditionV1});
 assert.equal(re.site(),null);assert.equal(re.expedition().ruins.length,2);assert.equal(re.expedition().activeRuin,null);
 await re.activate(other,'C');assert.deepEqual(re.site(),other);
 // Clear all deletes saved site records, not their separate history.
 t=await create();before=t.expedition();assert.equal(await t.performCleanup('clearRuins'),true);
 verify(t,before,{ruins:[],activeRuin:null,undo:null},null);
 t=await create();before=t.expedition();assert.equal(await t.performCleanup('clearRecovered'),true);
 verify(t,before,{conditions:conditions.slice(0,2)});
 t=await create();before=t.expedition();assert.equal(await t.performCleanup('clearConditions'),true);
 verify(t,before,{conditions:[]});
 t=await create();before=t.expedition();assert.equal(await t.performCleanup('resetDay'),true);
 verify(t,before,{day:0});
 t=await create();before=t.expedition();assert.equal(await t.performCleanup('resetExpedition',null,async()=>['ruins','roster']),true);
 verify(t,before,{ruins:[],activeRuin:null,undo:null},null);
 assert.deepEqual(t.expedition().roster,before.roster);
 t=await create();before=t.expedition();assert.equal(await t.resetExpedition(['day','history','conditions']),true);
 verify(t,before,{day:0,history:[],conditions:[]});
 // Test every possible selective reset combination and ensure nothing else changes.
 const keys=['day','ruins','history','conditions','archives'];
 for(let mask=0;mask<32;mask++){
  const selected=keys.filter((_,i)=>mask&(1<<i)),set=new Set(selected);
  const t=await create();const before=t.expedition();
  assert.equal(await t.resetExpedition(selected),mask!==0);
  const expected={};
  if(set.has('day'))expected.day=0;
  if(set.has('ruins'))Object.assign(expected,{ruins:[],activeRuin:null,undo:null});
  if(set.has('history'))expected.history=[];
  if(set.has('conditions'))expected.conditions=[];
  if(set.has('archives')&&Object.hasOwn(before,'archivedCount'))expected.archivedCount=0;
  verify(t,before,expected,set.has('ruins')?null:active);
 }
 for(const act of ['clearFinds','clearHistory','removeRuin','clearRuins','clearRecovered','clearConditions','resetDay','resetExpedition']){
  const t=await create({confirm:false});const before=t.expedition();
  assert.equal(await t.performCleanup(act,'A',async()=>keys),false);verify(t,before,{});
 }
 t=await create();before=t.expedition();assert.equal(await t.performCleanup('resetExpedition',null,async()=>null),false);verify(t,before,{});
 for(const key of ['symbaroumAdventureSite','symbaroumAdventureExpeditionV1']){
  // Start with a byte-identical existing flag so launch's migration is a no-op.
  t=await create({expeditionRecord:JSON.stringify({...record,dayCounts:{travel:9,exploration:0,downtime:0,consecutive:0},elapsedDays:9,stigmas:[],health:{},recurringCorruption:[],partyStatus:{},deathTests:{},historyEnabled:true}),failFlag:key});before=t.expedition();
  await assert.rejects(t.performCleanup('clearRuins'),/Injected flag failure/);verify(t,before,{});
  assert.deepEqual(JSON.parse(t.saved.symbaroumAdventureExpeditionV1),before);
  assert.deepEqual(t.saved.symbaroumAdventureSite,active);
 }
 t=await create({operationRecord:{id:'blocked',version:'1.1.18',act:'search',events:[]}});
 before=t.expedition();await assert.rejects(t.performCleanup('removeRuin','A'),/interrupted operation/);verify(t,before,{});
}
console.log('PASS: selective cleanup of nine find families, active/inactive ruins and undo, recovered vs active conditions, day and archived-history reset (roster preserved), all 32 reset combinations, cancel/empty/recovery locks and atomic failure protection.');

// Performance regression: state and delivered-card checkpoints use one atomic
// User update, reducing server round trips while preserving recovery intent.
{
 const site={name:'Test Ruin',cap:'1d6',total:4,remaining:4,recovered:0,day:0,region:'Wild',habitat:'forest'};
 const t=await setup({site,adventure:{method:'manual',skipStationary:true},values:{success:'1'},dice:[['1d20',1],['1d10',4]]});
 await t.recoverable('searchDay');t.done();
 const writes=t.flagWrites;
 assert.ok(writes.some(w=>w.key==='symbaroumAdventureOperationV1'&&w.atomic&&w.value&&JSON.parse(w.value).events.some(e=>e.type==='chat'&&e.done)));
 assert.ok(writes.some(w=>w.key==='symbaroumAdventureSite'&&w.atomic));
 assert.equal(t.site().remaining,3);
}
console.log('PASS: atomic recovery/history and site/expedition writes reduce independent operations.');

// Reset selection: master checkbox mirrors the five category choices;
// the Continue callback returns only the real reset categories.
{
 const t=await setup(), keys=['day','ruins','history','conditions','roster'];
 const checkbox=value=>({value,checked:false,indeterminate:false,handlers:{},addEventListener(type,fn){this.handlers[type]=fn;},change(){this.handlers.change();}});
 const master=checkbox('all'),choices=keys.map(checkbox);
 const root={querySelector:s=>s==='input[name="ac-reset-all"]'?master:null,querySelectorAll:s=>s.endsWith(':checked')?choices.filter(c=>c.checked):choices};
 let dialog;
 globalThis.Dialog=class {constructor(data){dialog=data;}render(){dialog.render([root]);return this;}};
 const selection=t.chooseResetSections();
 assert.match(dialog.content,/name="ac-reset-all"><span>Select All/);
 assert.equal(master.checked,false);assert.equal(master.indeterminate,false);
 assert.ok(choices.every(c=>!c.checked));
 master.checked=true;master.change();assert.ok(choices.every(c=>c.checked));assert.equal(master.checked,true);
 choices[2].checked=false;choices[2].change();assert.equal(master.indeterminate,true);assert.equal(master.checked,false);
 choices[2].checked=true;choices[2].change();assert.equal(master.checked,true);assert.equal(master.indeterminate,false);
 master.checked=false;master.change();assert.ok(choices.every(c=>!c.checked));assert.equal(master.indeterminate,false);
 choices[1].checked=true;choices[1].change();assert.equal(master.indeterminate,true);
 master.checked=true;master.change();assert.ok(choices.every(c=>c.checked));assert.equal(master.indeterminate,false);
 dialog.buttons.next.callback([root]);assert.deepEqual(await selection,keys);
 const cancelled=t.chooseResetSections();dialog.buttons.cancel.callback();assert.equal(await cancelled,null);
}
console.log('PASS: Select All, deselect all, mixed state, individual selection, Continue and Cancel in Reset Expedition.');

assert.match(source,/\.ac #expeditionDayTop\{font-size:18px!important;font-weight:800!important/);

assert.match(source,/ac-orient-fail/);assert.match(source,/p\.fail\?'Failed'/);assert.match(source,/p\.roll\+' vs '\+p\.target/);

// Staged next-release condition automation: queued losses, elapsed days and recovery.
{
 const weak={id:'weak',name:'Ari',attribute:'Strong',type:'Weak Disease',score:9,initial:10,day:2,good:0,status:'Active'};
 const other={id:'other',name:'Boru',type:'Glint Infestation',score:null,initial:null,day:1,status:'Active'};
 const inactive={...weak,id:'done',status:'Recovered'};
 const record={day:4,conditions:[weak,other,inactive]};
 const t=await setup({expeditionRecord:structuredClone(record)});
 assert.ok(!t.content.includes('data-act="conditionDay" data-id="weak"'));
 await t.queueLoss('weak',1);await t.clearLoss('weak');assert.equal(t.expedition().conditions[0].pendingLoss,undefined);
 await t.queueLoss('weak',0);assert.deepEqual(t.expedition().conditions[0],{...weak,pendingLoss:0});
 assert.equal(t.messages.length,0);assert.equal(t.rolls.length,0);
 await assert.rejects(t.queueLoss('weak',2),/valid manual/);
 const re=await setup({expeditionRecord:t.saved.symbaroumAdventureExpeditionV1});
 assert.ok(re.conditionsHTML().includes('Next Day: Loss 0'));
 await re.recoverable('advanceDay');
 assert.equal(re.expedition().day,5);
 assert.equal(re.expedition().conditions[0].day,3);
 assert.equal(re.expedition().conditions[0].status,'Recovering');
 assert.equal(re.expedition().conditions[0].pendingLoss,undefined);
 assert.equal(re.expedition().conditions[1].day,2);
 assert.equal(re.expedition().conditions[2].day,2);
 assert.ok(re.joined().includes('Manual Outcome'));
 await re.recoverable('advanceDay');
 assert.equal(re.expedition().conditions[0].score,10);
 assert.equal(re.expedition().conditions[0].status,'Recovered');
 re.done();
 // All completed days now advance the shared expedition clock, including legacy countDays=false.
 for(const act of ['master','daily','searchDay']){
  const site={name:'Old Ruin',cap:'1d4',total:3,remaining:3,recovered:0,day:0,sparse:false,region:'Wild',habitat:'forest'};
  const a=await setup({expeditionRecord:{day:4,conditions:[structuredClone(other)]},site,adventure:{method:'manual',countDays:false},values:{orientationMode:'pass',success:'0'},dice:act==='searchDay'?[]:[['1d1000',1]]});
  await a.recoverable(act);a.done();assert.equal(a.expedition().day,5);assert.equal(a.expedition().conditions[0].day,2);
  assert.ok(a.messages.at(-2).content.includes('Glint Infestation'));assert.ok(a.messages.at(-1).content.includes('END OF'));
 }
 const manual=await setup({expeditionRecord:structuredClone(record),adventure:{autoConditions:false}});
 assert.ok(manual.conditionsHTML().includes('data-select-id="weak"'));
 await manual.queueLoss('weak',0);
 await manual.recoverable('advanceDay');assert.equal(manual.expedition().conditions[0].day,2);
 await manual.recoverable('conditionDay','weak');
 assert.equal(manual.expedition().conditions[0].status,'Recovering');assert.equal(manual.expedition().conditions[1].day,1);manual.done();
 // Interruption after delivering either condition result: replay without duplicate loss or chat.
 for(const failChatAt of [0]){
  const a=await setup({expeditionRecord:{...record,conditions:[{...weak,pendingLoss:0},other]},failChatAt,failAfterChat:true});
  await assert.rejects(a.recoverable('advanceDay'),/Injected chat failure/);
  const b=await setup({adventure:a.saved.symbaroumAdventurePreferencesV1,expeditionRecord:a.saved.symbaroumAdventureExpeditionV1,operationRecord:a.saved.symbaroumAdventureOperationV1,operationBaseRecord:a.saved.symbaroumAdventureOperationBaseV1,priorMessages:a.messages});
  await b.recoverable('resume');b.done();assert.equal(b.expedition().day,5);assert.equal(b.expedition().conditions[0].day,3);assert.equal(b.expedition().conditions[1].day,2);assert.equal(b.messages.filter(m=>!m.content.includes("DOWNTIME DAY")).length,1);
 }
}
console.log('PASS: queued zero loss stays pending, survives relaunch, advances only on elapsed days, auto/manual modes and interrupted condition resolution.');


// Opt-in sheet synchronization uses the actual system's additive temporaryMod
// schema, not direct changes to a base value, and never alters other effects.
function sheetActor(name='Ari',id='SheetA'){
 const actor={id,name,uuid:'Actor.'+id,hasPlayerOwner:true,isOwner:true,system:{attributes:{}},effects:[],writes:[],failAfterWrite:false};
 const base={strong:12,cunning:11},manual={strong:1,cunning:0};
 for(const attr of ['strong','cunning']){
   const data={value:base[attr],bonus:0};
   Object.defineProperty(data,'temporaryMod',{get:()=>manual[attr]+actor.effects.filter(e=>!e.disabled).flatMap(e=>e.changes).filter(x=>x.key==='system.attributes.'+attr+'.temporaryMod').reduce((n,x)=>n+Number(x.value),0)});
   Object.defineProperty(data,'total',{get:()=>data.value+data.bonus+data.temporaryMod});
   actor.system.attributes[attr]=data;
 }
 actor.effects.push({id:'unrelated',name:'Other condition',changes:[{key:'system.attributes.strong.temporaryMod',mode:2,value:'-1'}]});
 const maybeFail=()=>{if(actor.failAfterWrite){actor.failAfterWrite=false;throw Error('Injected Actor update failure after delivery');}};
 actor.createEmbeddedDocuments=async(type,rows)=>{assert.equal(type,'ActiveEffect');for(const row of rows){actor.effects.push({...structuredClone(row),id:row._id??'E'+actor.writes.length});actor.writes.push(['create',row]);}maybeFail();};
 actor.updateEmbeddedDocuments=async(type,rows)=>{assert.equal(type,'ActiveEffect');for(const row of rows){const e=actor.effects.find(x=>x.id===row._id);assert.ok(e);Object.assign(e,structuredClone(row));actor.writes.push(['update',row]);}maybeFail();};
 actor.deleteEmbeddedDocuments=async(type,ids)=>{assert.equal(type,'ActiveEffect');for(const id of ids){assert.notEqual(id,'unrelated');actor.effects=actor.effects.filter(e=>e.id!==id);actor.writes.push(['delete',id]);}maybeFail();};
 return actor;
}
const linkFor=a=>({actorUuid:a.uuid,actorName:a.name,owner:'GM'});
const disease=(id,type,initial=12,overrides={})=>({id,name:'Ari',type,attribute:type==='Spite Sickness'?'Cunning':'Strong',score:initial,initial,day:0,good:0,status:'Active',...overrides});
const ownedEffects=a=>a.effects.filter(e=>e.flags?.[ID]?.conditionEffect);
{
 const a=sheetActor();
 const base=disease('W','Weak Disease');
 const off=await setup({guideActors:[a],expeditionRecord:{conditions:[base]},dice:[['1d20',15]]});
 assert.ok(!off.content.includes('id="conditionSheetDefault"'));
 assert.match(off.content,/id="condApplySheet" type="checkbox" hidden/);
 await off.recoverable('advanceDay');off.done();assert.equal(a.writes.length,0);assert.equal(a.system.attributes.strong.total,12);
 // Saved default prechecks the new-record checkbox only.
 const linked=await setup({guideActors:[a],adventure:{conditionSheetDefault:true},expeditionRecord:{conditions:[disease('W','Weak Disease')]}});
 assert.ok(!linked.content.includes('id="conditionSheetDefault"'));
 assert.match(linked.content,/id="condApplySheet" type="checkbox" hidden/);
 assert.equal(linked.expedition().conditions[0].sheetLink,undefined);
 await linked.recoverable('conditionLink',{id:'W',actorUuid:a.uuid});
 assert.equal(linked.expedition().conditions[0].sheetLink.actorUuid,a.uuid);
 await linked.queueLoss('W',1);assert.equal(a.writes.length,0);
 await linked.recoverable('advanceDay');assert.equal(a.system.attributes.strong.total,11);assert.equal(a.system.attributes.strong.value,12);
 assert.equal(ownedEffects(a).length,1);assert.equal(ownedEffects(a)[0].changes[0].value,'-1');assert.match(linked.joined(),/Character sheet updated/);
 await linked.queueLoss('W',0);await linked.recoverable('advanceDay');assert.equal(linked.expedition().conditions[0].status,'Recovering');assert.equal(a.system.attributes.strong.total,11);
 await linked.recoverable('advanceDay');assert.equal(a.system.attributes.strong.total,12);assert.equal(a.system.attributes.strong.value,12);assert.equal(ownedEffects(a).length,0);assert.equal(a.effects[0].id,'unrelated');
 assert.equal(linked.expedition().conditions[0].sheetLink,undefined);linked.done();
}
{
 const a=sheetActor();
 const conditions=[disease('A','Weak Disease',12,{sheetLink:linkFor(a),pendingLoss:1}),disease('B','Moderate Disease',12,{sheetLink:linkFor(a)}),disease('C','Spite Sickness',11,{sheetLink:linkFor(a),pendingLoss:2})];
 const t=await setup({guideActors:[a],expeditionRecord:{conditions},dice:[['1d20',12],['1d20',10]]});
 await t.recoverable('advanceDay');t.done();
 assert.equal(a.system.attributes.strong.total,10);assert.equal(a.system.attributes.cunning.total,9);
 assert.deepEqual(t.expedition().conditions.map(c=>c.score),[11,11,9]);
 assert.equal(ownedEffects(a).length,3);assert.equal(a.system.attributes.strong.value,12);assert.equal(a.system.attributes.cunning.value,11);
 // Bulk clearing cannot leave active sheet penalties orphaned.
 await assert.rejects(t.performCleanup('clearConditions'),/Uncheck Apply/);
 await assert.rejects(t.resetExpedition(['conditions']),/Uncheck Apply/);
 await t.recoverable('conditionUnlink','A');assert.equal(a.system.attributes.strong.total,11);assert.equal(t.expedition().conditions[0].sheetLink,undefined);
 await t.recoverable('conditionRecover','B');assert.equal(a.system.attributes.strong.total,12);assert.equal(t.expedition().conditions[1].status,'Recovered');
 await t.recoverable('conditionRemove','C');assert.equal(a.system.attributes.cunning.total,11);assert.equal(ownedEffects(a).length,0);assert.equal(a.effects.length,1);
 await assert.rejects(t.recoverable('conditionLink',{id:'A',actorUuid:'Actor.DoesNotExist'}),/supported world Actor/);
 // Linking a previously tracked loss applies it only when the sheet is at initial score.
 await t.recoverable('conditionLink',{id:'A',actorUuid:a.uuid});assert.equal(a.system.attributes.strong.total,11);
}
for(const interruption of ['actor','chat']){
 const a=sheetActor();
 const conditions=[disease('A','Weak Disease',12,{sheetLink:linkFor(a),pendingLoss:1}),disease('B','Weak Disease',12,{sheetLink:linkFor(a),pendingLoss:1})];
 const t=await setup({guideActors:[a],expeditionRecord:{conditions},failChatAt:interruption==='chat'?0:null,failAfterChat:true});
 if(interruption==='actor')a.failAfterWrite=true;
 await assert.rejects(t.recoverable('advanceDay'),/Injected/);
 const re=await setup({guideActors:[a],expeditionRecord:t.saved.symbaroumAdventureExpeditionV1,operationRecord:t.saved.symbaroumAdventureOperationV1,operationBaseRecord:t.saved.symbaroumAdventureOperationBaseV1,priorMessages:t.messages});
 await re.recoverable('resume');re.done();
 assert.equal(ownedEffects(a).length,2);assert.equal(a.system.attributes.strong.total,10);assert.equal(a.writes.filter(([op])=>op==='create').length,2);
 assert.equal(re.messages.filter(m=>!m.content.includes("DOWNTIME DAY")).length,1);assert.deepEqual(re.expedition().conditions.map(c=>c.day),[1,1]);
}
{
 const a=sheetActor(),condition=disease('V14','Weak Disease',12,{sheetLink:linkFor(a),pendingLoss:1});
 // Strict v14 fixture refuses a v13 numeric effect mode. The unrelated native
 // effect represents a world already migrated by Foundry's own migration.
 const migrated=a.effects[0].changes[0];delete migrated.mode;migrated.type='add';migrated.phase='initial';
 for(const op of ['createEmbeddedDocuments','updateEmbeddedDocuments']){
   const original=a[op];a[op]=async(type,rows)=>{for(const row of rows)for(const ch of row.changes??[]){assert.equal(ch.type,'add');assert.equal(ch.phase,'initial');assert.ok(!('mode' in ch));}return original(type,rows);};
 }
 const t=await setup({guideActors:[a],generation:14,expeditionRecord:{conditions:[condition]}});
 await t.recoverable('advanceDay');
 assert.equal(ownedEffects(a).length,1);assert.equal(a.system.attributes.strong.total,11);
 assert.equal(ownedEffects(a)[0].changes[0].type,'add');assert.equal(ownedEffects(a)[0].changes[0].phase,'initial');
 await t.queueLoss('V14',1);await t.recoverable('advanceDay');
 assert.equal(ownedEffects(a).length,1);assert.equal(a.system.attributes.strong.total,10);
 await t.recoverable('conditionRecover','V14');assert.equal(ownedEffects(a).length,0);
 assert.equal(a.system.attributes.strong.total,12);assert.equal(a.effects[0].id,'unrelated');
 console.log('PASS: Foundry v14 condition effect payload, progression, recovery and unrelated effect preservation (strict mock).');
}
console.log('PASS: condition sheet opt-in, persistent new-condition default, unrelated modifiers, Strong/Cunning, stacked diseases, cleanup protection, link/unlink, recovery and uncertain Actor/chat delivery.');

{
 const a=sheetActor(),c=disease('A','Weak Disease',12,{sheetLink:linkFor(a),pendingLoss:1});
 const t=await setup({guideActors:[a],expeditionRecord:{conditions:[c]},failChatAt:1});
 await assert.rejects(t.recoverable('advanceDay'),/Injected/);
 assert.equal(a.system.attributes.strong.total,11);
 assert.equal(t.expedition().conditions[0].day,0);
 await t.reconcileDiscard();assert.equal(a.system.attributes.strong.total,12);assert.equal(ownedEffects(a).length,0);
}
{
 const a=sheetActor(),c=disease('A','Weak Disease',12,{score:11});
 const b=await setup({guideActors:[a],expeditionRecord:{conditions:[c]},systemId:'other-system'});
 await assert.rejects(b.recoverable('conditionLink',{id:'A',actorUuid:a.uuid}),/supported world Actor/);
 const t=await setup({guideActors:[a],expeditionRecord:{conditions:[c]}});
 a.system.attributes.strong.value=11;
 await assert.rejects(t.recoverable('conditionLink',{id:'A',actorUuid:a.uuid}),/original condition score/);
 assert.equal(t.interrupted(),null);assert.equal(a.writes.length,0);
}
console.log('PASS: interrupted condition effect reconciles to saved progress on discard; invalid system or manually modified baseline cannot link.');

// Condition identity is independent of sheet synchronization and is retained
// through recovery, rename, unlink and actor deletion.
{
 const a=sheetActor('Ari','SheetA');
 a.img='worlds/test/portraits/ari.webp';
 const c=disease('P','Weak Disease',12,{sheetLink:linkFor(a),pendingLoss:1});
 const t=await setup({guideActors:[a],adventure:{conditionSheetDefault:true},expeditionRecord:{conditions:[c]}});
 assert.match(t.content,/Actor\.SheetA/);
 assert.match(t.content,/condName/);
 await t.recoverable('advanceDay');
 assert.match(t.joined(),/src="worlds\/test\/portraits\/ari\.webp"/);
 assert.match(t.joined(),/@UUID\[Actor\.SheetA\]\{Ari\}/);
 assert.match(t.joined(),/title="UUID: Actor\.SheetA"/);
 assert.equal(t.expedition().conditions[0].actorUuid,a.uuid);
 await t.queueLoss('P',0);await t.recoverable('advanceDay');
 await t.recoverable('advanceDay');
 assert.equal(t.expedition().conditions[0].sheetLink,undefined);
 assert.equal(t.expedition().conditions[0].actorUuid,a.uuid);
 assert.match(t.messages.findLast(m=>!m.content.includes('DOWNTIME DAY')).content,/@UUID\[Actor\.SheetA\]\{Ari\}/);
 t.done();
}
{
 const a=sheetActor('Ari','SheetA'),b=sheetActor('Ari','SheetB');
 const records=[
  disease('exact','Other',12,{name:'Boru'}),
  disease('ambiguous','Other'),
  disease('missing','Other',12,{actorUuid:'Actor.Deleted'}),
  disease('remembered','Other',12,{name:'Old name',actorUuid:b.uuid}),
 ];
 const unique=sheetActor('Boru','BoruA');unique.img='worlds/test/boru.webp';
 const t=await setup({guideActors:[a,b,unique],expeditionRecord:{conditions:records}});
 await t.recoverable('advanceDay');t.done();
 assert.match(t.messages.find(m=>!m.content.includes("DOWNTIME DAY")).content,/@UUID\[Actor\.BoruA\]\{Boru\}/);
 assert.match(t.messages.find(m=>!m.content.includes("DOWNTIME DAY")).content,/src="icons\/svg\/mystery-man\.svg"/);
 
 
 
 assert.match(t.messages.find(m=>!m.content.includes("DOWNTIME DAY")).content,/@UUID\[Actor\.SheetB\]\{Ari\}/);
 assert.deepEqual(t.expedition().conditions.map(c=>c.actorUuid),[unique.uuid,undefined,'Actor.Deleted',b.uuid]);
 assert.equal(a.writes.length+b.writes.length+unique.writes.length,0);
}
console.log('PASS: full Actor UUID labels and guidance; portrait and native links; no sheet writes for tracking-only conditions; identity preserved through natural recovery; ambiguous and deleted Actors remain unlinked.');

// Display actual tests and targets, not invented rolls or stale tracker totals.
// A manual zero is distinct from automatic and is consumed only once.
{
 const a=sheetActor();
 const c=disease('display','Moderate Disease',12,{sheetLink:linkFor(a)});
 // An unrelated sheet modifier changes the effective target to 10; the
 // condition still tracks only its own loss.
 a.system.attributes.strong.value=10;
 const t=await setup({guideActors:[a],expeditionRecord:{conditions:[c]},dice:[['1d20',6],['1d20',14]],adventure:{autoConditions:false}});
 assert.match(t.conditionActions("display"),/<option value="auto" selected>Automatic Roll/);
 assert.match(t.conditionActions("display"),/Queue Loss/);
 assert.match(t.conditionActions("display"),/Apply Now/);
 await t.recoverable('conditionDay','display');t.done();
 const html=t.messages[0].content;
 assert.match(html,/Strong Test · Target 10/);
 assert.match(html,/Roll 1: 6[\s\S]*?✓ Success/);
 assert.match(html,/Roll 2: 14[\s\S]*?✗ Failure/);
 assert.match(html,/Strong: 12 → 11 \/ 12/);
 assert.match(html,/Loss 1/);
 assert.match(html,/Character sheet updated · Strong 10 → 9/);
 await t.queueLoss('display',0);
 const q=await setup({guideActors:[a],expeditionRecord:t.expedition(),adventure:{autoConditions:false}});
 assert.match(q.conditionActions("display"),/<option value="0" selected>Manual Loss: 0/);
 assert.match(q.conditionsHTML(),/Next Day: Loss 0/);
 assert.match(q.conditionActions("display"),/Restore Automatic Roll/);
 await q.recoverable('conditionDay','display');q.done();
 assert.match(q.joined(),/Manual Outcome/);
 assert.match(q.joined(),/No tests rolled/);
 assert.doesNotMatch(q.joined(),/Roll 1:/);
 assert.equal(q.expedition().conditions[0].pendingLoss,undefined);
 const resumed=await setup({guideActors:[a],expeditionRecord:q.expedition(),adventure:{autoConditions:false},dice:[['1d20',8],['1d20',16]]});
 assert.match(resumed.conditionActions("display"),/<option value="auto" selected>Automatic Roll/);
 await resumed.recoverable('conditionDay','display');resumed.done();
 assert.match(resumed.joined(),/Strong Test · Target 9/);
}
{
 const conditions=[disease('strong','Strong Disease',10),disease('spite','Spite Sickness',11),disease('recover','Weak Disease',10,{score:9,status:'Recovering'}),disease('critical','Strong Disease',10,{score:1})];
 const t=await setup({expeditionRecord:{conditions},dice:[['1d20',10],['1d20',11],['1d20',12],['1d20',20]]});
 await t.recoverable('advanceDay');t.done();
 assert.match(t.messages.find(m=>!m.content.includes("DOWNTIME DAY")).content,/Unavoidable Loss: 1/);
 assert.match(t.messages.find(m=>!m.content.includes("DOWNTIME DAY")).content,/Roll 1: 10[\s\S]*?✓ Success/);
 assert.match(t.messages.find(m=>!m.content.includes("DOWNTIME DAY")).content,/Cunning Test · Target 11/);
 assert.match(t.messages.find(m=>!m.content.includes("DOWNTIME DAY")).content,/Restore 1 attribute point/);
 assert.match(t.messages.find(m=>!m.content.includes("DOWNTIME DAY")).content,/Recovered/);
 
 assert.match(t.messages.find(m=>!m.content.includes("DOWNTIME DAY")).content,/Calculated loss: 2 \(limited by remaining attribute\)/);
 assert.match(t.messages.find(m=>!m.content.includes("DOWNTIME DAY")).content,/GM Adjudication/);
}
console.log('PASS: actual automatic dice and targets, manual zero override and reset, Strong Disease unavoidable loss, Spite Sickness Cunning tests, recovery and bounded loss at zero.');

// Symbaroum 6.1.6's actual current Toughness path: health.toughness.value.
// Mock an atomic Actor document update including the replay receipt.
function damageActor(name='Ari',uuid='WoundA',current=12,max=15){
 const a=sheetActor(name,uuid);
 a.system.health={toughness:{value:current,max,threshold:6}};a.flags={};a.woundWrites=0;
 a.getFlag=(ns,k)=>a.flags[ns]?.[k];
 a.update=async changes=>{
   for(const [path,val] of Object.entries(changes)){
     if(path==='system.health.toughness.value')a.system.health.toughness.value=val;
     else{const [,ns,key]=path.split('.');(a.flags[ns]??={})[key]=structuredClone(val);}
   }
   a.woundWrites++;
   if(a.failAfterWound){a.failAfterWound=false;throw Error('Injected Toughness update failure after delivery');}
 };
 return a;
}
{
 const a=damageActor(),c=disease('parasite','Glint Infestation',null,{attribute:'',score:null,initial:null});
 const t=await setup({guideActors:[a],expeditionRecord:{conditions:[c]},dice:[['1d4',3]],adventure:{autoConditions:false}});
 assert.match(t.content,/Affects Toughness/);assert.doesNotMatch(t.content,/data-act="conditionDamage"/);
 assert.equal(t.parseToughnessDamage('none','',true,a.uuid),null);
 assert.throws(()=>t.parseToughnessDamage('roll','999d20'),/bounded dice/);
 assert.throws(()=>t.parseToughnessDamage('fixed','-3'),/fixed damage/);
 assert.throws(()=>t.parseToughnessDamage('roll','1d4;game'),/bounded dice/);
 await t.setToughnessDamage('parasite',{mode:'roll',formula:'1d4',apply:true,actorUuid:a.uuid});
 await t.recoverable('conditionDay','parasite');t.done();
 assert.equal(a.system.health.toughness.value,9);assert.equal(a.system.health.toughness.max,15);
 assert.match(t.joined(),/Roll: 1d4/);assert.match(t.joined(),/Toughness: 12 → 9 \/ 15/);
 assert.equal(t.messages[0].rolls.length,1);
 assert.equal(t.expedition().conditions[0].day,1);
 await t.setToughnessDamage('parasite',{mode:'fixed',formula:'2',apply:false});
 await t.recoverable('conditionDay','parasite');assert.equal(a.system.health.toughness.value,9);
 assert.match(t.messages.findLast(m=>!m.content.includes('DOWNTIME DAY')).content,/Console-only Toughness updated/);
 await t.recoverable('conditionRecover','parasite');assert.equal(a.system.health.toughness.value,9);
 if(process.env.AC_CAPTURE)await fs.writeFile('/tmp/ac-condition-v36.html',t.messages[0].content);
}
{
 const a=damageActor('Ari','WoundB',4,15);
 const c=disease('strong','Strong Disease',12,{sheetLink:linkFor(a),pendingLoss:1,toughnessDamage:{mode:'fixed',formula:'7',apply:true,actorUuid:a.uuid}});
 const t=await setup({guideActors:[a],expeditionRecord:{conditions:[c]}});
 await t.recoverable('advanceDay');t.done();
 assert.equal(a.system.health.toughness.value,0);assert.equal(a.system.health.toughness.max,15);
 assert.equal(t.expedition().conditions[0].score,11);assert.equal(t.expedition().conditions[0].status,'GM Adjudication');
 assert.match(t.joined(),/Toughness is zero/);assert.match(t.joined(),/Condition modifier −1/);
 await t.recoverable('conditionRecover','strong');assert.equal(a.system.health.toughness.value,0);
}
{
 const a=damageActor('Ari','WoundC');
 const c=disease('weak','Weak Disease',10,{score:9,pendingLoss:0,toughnessDamage:{mode:'roll',formula:'1d4',apply:true,actorUuid:a.uuid}});
 const t=await setup({guideActors:[a],expeditionRecord:{conditions:[c]},dice:[['1d4',2]]});await t.recoverable('advanceDay');t.done();
 assert.equal(t.expedition().conditions[0].status,'Recovering');assert.equal(a.woundWrites,1);
 await t.recoverable('advanceDay');assert.equal(a.woundWrites,1);
}
for(const failAt of ['actor','chat']){
 const a=damageActor('Ari','WoundD'),c=disease('wound','Other',null,{score:null,initial:null,toughnessDamage:{mode:'roll',formula:'1d4',apply:true,actorUuid:a.uuid},actorUuid:a.uuid});
 if(failAt==='actor')a.failAfterWound=true;
 const t=await setup({guideActors:[a],expeditionRecord:{conditions:[c]},dice:[['1d4',3]],failChatAt:failAt==='chat'?1:null,failAfterChat:true});
 await assert.rejects(t.recoverable('advanceDay'),/Injected/);assert.equal(a.system.health.toughness.value,9);
 const re=await setup({guideActors:[a],expeditionRecord:t.saved.symbaroumAdventureExpeditionV1,operationRecord:t.saved.symbaroumAdventureOperationV1,operationBaseRecord:t.saved.symbaroumAdventureOperationBaseV1,priorMessages:t.messages});
 await re.recoverable('resume');re.done();assert.equal(a.system.health.toughness.value,9);assert.equal(a.woundWrites,1);assert.equal(re.messages.filter(m=>!m.content.includes("DOWNTIME DAY")).length,1);assert.equal(re.expedition().conditions[0].day,1);
 assert.ok(t.flagWrites.some(w=>w.key==='symbaroumAdventureOperationBaseV1'&&w.atomic));
}
console.log('PASS: optional fixed/rolled Toughness damage, independent sheet opt-in, no damage during recovery, zero Toughness adjudication, atomic damage receipts and exactly-once replay.');

// v37: bounded active records, atomic archive verification, retry without duplicates.
{
 const history=Array.from({length:501},(_,i)=>({kind:'condition',title:'History '+i,day:i,detail:{summary:'Strong 13 → 12',toughness:{before:15,after:12}}}));
 const t=await setup({expeditionRecord:{history}});
 game.journal=[];game.folders=[];
 let failAfterPage=true;
 globalThis.Folder={create:async x=>{const f={...x,id:'FolderA',getFlag:(n,k)=>x.flags?.[n]?.[k]};game.folders.push(f);return f;}};
 globalThis.JournalEntry={create:async x=>{
  const j={...x,id:'ArchiveA',pages:[],getFlag:(n,k)=>x.flags?.[n]?.[k],createEmbeddedDocuments:async(_t,items)=>{
    const p=items.map(v=>({...v,getFlag:(n,k)=>v.flags?.[n]?.[k]}));j.pages.push(...p);
    if(failAfterPage){failAfterPage=false;throw Error('Injected ambiguous archive delivery');}return p;
  }};game.journal.push(j);return j;
 }};
 await t.archiveHistory();assert.equal(t.expedition().history.length,501);assert.equal(game.journal[0].pages.length,1);
 assert.equal(t.completeHistory().length,501,'Archived copies are deduplicated during export');
 await t.archiveHistory();assert.equal(t.expedition().history.length,51);assert.equal(t.expedition().archivedCount,450);
 assert.equal(game.journal[0].pages.length,9);assert.equal(game.journal[0].ownership.default,0);
 assert.deepEqual(t.completeHistory().map(e=>e.title),history.map(e=>e.title));
 assert.ok(game.journal[0].pages.every(p=>p.ownership.default===0));
 delete globalThis.Folder;delete globalThis.JournalEntry;
}
{
 const a=damageActor('Ari','CustomA'),c=disease('custom','Other',12,{actorUuid:a.uuid,attribute:'Strong',testAttribute:'Strong',testModifier:0,attributeEnabled:true,attributeLoss:{mode:'roll',formula:'1d4',trigger:'fail'},toughnessDamage:{mode:'fixed',formula:'2',apply:true,actorUuid:a.uuid,trigger:'daily'},sheetLink:linkFor(a)});
 const t=await setup({guideActors:[a],expeditionRecord:{roster:[a.uuid],conditions:[c]},dice:[['1d20',18],['1d4',2]]});
 await t.recoverable('advanceDay');t.done();
 assert.equal(t.expedition().conditions[0].score,10);
 assert.equal(a.system.health.toughness.value,10);
 const e=t.expedition().history.findLast(x=>x.kind==='condition');assert.equal(e.kind,'condition');assert.equal(e.detail.attribute.roll,2);assert.equal(e.detail.toughness.actual,2);
 assert.equal(t.parseToughnessDamage(null,'2').mode,'fixed');assert.equal(t.parseToughnessDamage(null,'1d4+1').mode,'roll');
 const suspended=await setup({guideActors:[a],expeditionRecord:{...t.expedition(),roster:[]}});
 await suspended.recoverable('advanceDay');assert.equal(suspended.expedition().conditions[0].day,1);assert.equal(suspended.messages.filter(m=>!m.content.includes("DOWNTIME DAY")).length,0);
}
console.log('PASS: v37 archive failure and retry, 501-record migration, export dedupe, combined custom effects, expression inference, history and off-roster suspension.');

// v38: corruption catalog and daily counters; threshold and transformation cards.
{
 const a=damageActor('Ari','CorruptionA'),u=a.uuid;
 const initial={roster:[u],health:{[u]:{mode:'console',res:13,temp:4,perm:2,tough:9,max:14}}};
 const t=await setup({guideActors:[a],expeditionRecord:initial,dice:[['1d4',2],['1d68',9]]});
 await t.recoverable('corruptionApply',{actorUuid:u,type:'temporary',direction:'add',formula:'1',test:'none',mod:0,mode:'console'});t.done();
 assert.equal(t.expedition().health[u].perm,4);assert.equal(t.expedition().health[u].temp,5);
 assert.equal(t.messages.length,1);assert.match(t.joined(),/CORRUPTION THRESHOLD REACHED/);
 const sug=Object.values(t.expedition().stigmaSuggestions)[0];assert.ok(sug);
 await t.recoverable('stigmaAssign',{...sug,days:1});assert.equal(t.expedition().stigmas.length,1);assert.equal(t.messages.length,1);assert.match(t.joined(),/Stigma Acquired|Stigma Assigned/i);assert.match(t.joined(),/data-ac-linked-stigma/);
 await t.recoverable('advanceDay');assert.equal(t.expedition().dayCounts.downtime,1);assert.equal(t.expedition().dayCounts.consecutive,1);assert.equal(t.expedition().stigmas[0].healed,true);
 const b=await setup({guideActors:[a],expeditionRecord:{roster:[u],health:{[u]:{mode:'console',res:13,temp:5,perm:6,tough:9,max:14}}},dice:[['1d4',2],['1d50',1]]});
 await b.recoverable('corruptionApply',{actorUuid:u,type:'permanent',direction:'add',formula:'1',test:'none',mod:0,mode:'console'});b.done();
 assert.equal(b.messages.filter(m=>!m.content.includes("DOWNTIME DAY")).length,1);assert.match(b.joined(),/ABOMINATION THRESHOLD REACHED/);assert.equal(b.expedition().partyStatus[u],'Abomination');
}
{
 const a=damageActor('Ari','CorruptionB'),u=a.uuid;
 const t=await setup({guideActors:[a],expeditionRecord:{roster:[u],historyEnabled:false,health:{[u]:{mode:'console',res:13,temp:3,perm:1,tough:9,max:14}},recurringCorruption:[{id:'daily',actorUuid:u,type:'temporary',direction:'subtract',formula:'1d4',test:'pass',mod:2,mode:'console'}]},dice:[['1d20',15],['1d4',2]]});
 await t.recoverable('advanceDay');t.done();assert.equal(t.expedition().health[u].temp,1);assert.equal(t.expedition().history.length,0);assert.equal(t.expedition().dayCounts.downtime,1);
}
console.log('PASS: v38 threshold, integrated transformation, stigma assignment and expiry, recurring Resolute effect, counters and disabled history.');

// v39: schedules edit in-place, apply only on assignment/daily as configured,
// and log both configuration and individual applications with Actor identity.
{
 const a=damageActor('Ari','V39A'),u=a.uuid;
 const t=await setup({guideActors:[a],expeditionRecord:{roster:[u],health:{[u]:{mode:'console',res:16,temp:0,perm:0,tough:12,max:15}}}});
 const config={id:'r1',actorUuid:u,type:'temporary',direction:'add',formula:'1',test:'none',mod:0,timing:'both'};
 await t.recoverable('corruptionManage',config);
 assert.equal(t.expedition().health[u].temp,1);
 assert.equal(t.expedition().recurringCorruption.length,1);
 await t.recoverable('corruptionManage',{...config,editing:true,formula:'2'});
 assert.equal(t.expedition().health[u].temp,1);
 assert.equal(t.expedition().recurringCorruption.length,1);
 await t.recoverable('advanceDay');assert.equal(t.expedition().health[u].temp,3);
 const h=t.expedition().history;assert.ok(h.some(e=>e.source==='On Assignment'&&e.actorUuid===u));assert.ok(h.some(e=>e.source==='Daily Resolution'&&e.actorUuid===u));
 await t.recoverable('corruptionManage',{id:'r1',action:'corPause'});
 await t.recoverable('advanceDay');assert.equal(t.expedition().health[u].temp,3);
}
console.log('PASS: v39 recurring rule edit is in-place; on-assignment/daily history and Actor attribution; pause prevents repeat.');
// v40 compact interface, threshold rules and tracking transitions.
{
 const a=damageActor('Ari','V40'),u=a.uuid;
 const t=await setup({guideActors:[a],expeditionRecord:{roster:[u],health:{[u]:{mode:'console',res:13,temp:4,perm:2,tough:9,max:14}},stigmas:[]},dice:[['1d4',1],['1d68',1],['1d4',1]]});
 assert.match(t.content,/id="healthLegend"/);assert.match(t.content,/Random Stigma/);assert.match(t.content,/data-act="newCondition"/);assert.match(t.content,/data-act="corNew"/);assert.match(t.content,/data-act="stigmaNew"/);assert.match(t.content,/id="corEditor" hidden/);assert.match(t.content,/id="stigmaEditor" hidden/);assert.match(t.content,/id="conditionEditor" hidden/);
 await t.recoverable('corruptionApply',{actorUuid:u,type:'temporary',direction:'add',formula:'1',test:'none',mod:0,mode:'console'});const mark=Object.values(t.expedition().stigmaSuggestions)[0];assert.equal(mark.permanent,false);
 await t.recoverable('stigmaAssign',{...mark,days:1});
 await t.recoverable('corruptionApply',{actorUuid:u,type:'temporary',direction:'add',formula:'1',test:'none',mod:0,mode:'console'});assert.equal(t.expedition().health[u].perm,4,'further gain adds official 1d4 permanent');
 await t.recoverable('advanceDay');assert.equal(t.expedition().stigmas[0].healed,true);assert.match(t.joined(),/TEMPORARY STIGMA HEALED/);assert.match(t.joined(),/duration elapsed/);t.done();
}
{
 const a=damageActor('Ari','V40P'),u=a.uuid;
 const t=await setup({guideActors:[a],expeditionRecord:{roster:[u],health:{[u]:{mode:'console',res:13,temp:0,perm:8,tough:9,max:14}},stigmas:[{id:'s',actorUuid:u,catalogId:'S019',permanent:true,expires:null,day:0}]}});
 await t.recoverable('corruptionApply',{actorUuid:u,type:'permanent',direction:'subtract',formula:'2',test:'none',mod:0,mode:'console'});
 assert.equal(t.expedition().stigmas[0].healed,true);assert.match(t.joined(),/PERMANENT STIGMA HEALED/);assert.match(t.joined(),/Permanent 8 → 6/);assert.ok(t.expedition().history.some(r=>r.kind==='stigma'&&r.detail.summary.includes('below threshold')));
}
{
 const a=damageActor('Ari','V40Switch'),u=a.uuid;
 for(const k of ['accurate','cunning','discreet','persuasive','quick','resolute','strong','vigilant'])a.system.attributes[k]??={total:13,value:13,temporaryMod:0};
 a.system.health.corruption={temporary:0,permanent:2};
 const attrs=Object.fromEntries(Object.keys(a.system.attributes).map(k=>[k,a.system.attributes[k].total]));
 const initial={roster:[u],health:{[u]:{mode:'sheet',res:attrs.resolute,temp:0,perm:2,tough:12,max:15}}};
 const t=await setup({guideActors:[a],expeditionRecord:initial});
 await t.recoverable('healthChange',{actorUuid:u,values:{mode:'console',attributes:attrs,res:attrs.resolute,tough:8,max:15,temp:0,perm:2}});
 assert.equal(a.system.health.toughness.value,12);assert.equal(t.expedition().health[u].tough,8);assert.match(t.joined(),/TRACKING MODE CHANGED/);
 await t.recoverable('healthChange',{actorUuid:u,adopt:true,values:{mode:'sheet',attributes:attrs,res:attrs.resolute,tough:12,max:15,temp:0,perm:2}});assert.equal(t.expedition().health[u].tough,12);
 const blocked=await setup({guideActors:[a],expeditionRecord:{...initial,conditions:[{...disease('blocked','Weak Disease',a,{status:'GM Adjudication'}),score:0,initial:10,actorUuid:u,status:'GM Adjudication'}]}});
 await assert.rejects(blocked.recoverable('healthChange',{actorUuid:u,values:{mode:'console',attributes:attrs,res:attrs.resolute,tough:8,max:15,temp:0,perm:2}}),/Recover or remove active attribute penalties/);
}
console.log('PASS: v40 compact layout, official repeated threshold consequence, both stigma recoveries, explicit mode switch and GM-adjudication penalty guard.');
{
 const a=damageActor('Ari','V41Zero'),u=a.uuid;
 const t=await setup({guideActors:[a],expeditionRecord:{roster:[u],health:{[u]:{mode:'console',res:0,temp:0,perm:0,tough:9,max:14}}}});
 await assert.rejects(t.recoverable('corruptionApply',{actorUuid:u,type:'temporary',direction:'add',formula:'1',test:'none',mod:0,mode:'console'}),/positive Resolute/);
 assert.notEqual(t.expedition().partyStatus[u],'Abomination');
}
console.log('PASS: v41 zero Resolute requires GM adjudication; no spurious transformation.');

// v42: reject successful searches beyond the eligible party.
{
 const t=await setup({site:{...site,day:0},prefs,values:{success:'3'}});
 await assert.rejects(t.run('search'),/from 0 to 2/);assert.equal(t.site().day,0);assert.equal(t.messages.length,0);
}
{
 const a=damageActor('Ari','UndoAbom'),u=a.uuid;
 const t=await setup({guideActors:[a],expeditionRecord:{roster:[u],partyStatus:{[u]:'Abomination'},health:{[u]:{mode:'console',res:10,temp:7,perm:3,tough:8,max:14,transformed:true,transformation:{previousStatus:'Recovering',previousCorruption:{temp:2,perm:3}}}}}});
 await t.recoverable('sceneEnd',{uuids:[u]});assert.equal(t.expedition().health[u].temp,7);
 await t.recoverable('undoAbomination',{actorUuid:u,restore:true,status:'Active'});assert.equal(t.expedition().health[u].temp,2);assert.equal(t.expedition().health[u].transformed,false);assert.equal(t.expedition().partyStatus[u],'Recovering');assert.match(t.joined(),/GM CORRECTION/);assert.equal(t.expedition().day,0);
 await t.recoverable('sceneEnd',{uuids:[u]});assert.equal(t.expedition().health[u].temp,0);
}
console.log('PASS: v42 eligible search count, abomination protection, explicit undo and subsequent scene end.');

// v45: Adventure Console remains the authoritative persisted source consumed by
// Encounter Console. The display counter may reset; elapsed time cannot rewind.
{
 const roster=actors.slice(0,2).map(a=>a.uuid);
 const t=await setup({guideActors:actors,expeditionRecord:{roster,dayCounts:{travel:4,exploration:3,downtime:1,consecutive:1},elapsedDays:20}});
 assert.doesNotMatch(t.content,/data-section="encounterIntegration"/);
 assert.match(t.content,/data-section="automaticExclusions"/);
 assert.match(t.content,/id="rosterSearch"[^>]+drop an Actor or scene Token/);
 t.setField('reg','Dark');t.setField('hab','water');await t.saveInputs();
 assert.equal(t.saved.symbaroumAdventurePreferencesV1.reg,'Dark');
 assert.equal(t.saved.symbaroumAdventurePreferencesV1.hab,'water');
 await t.recoverable('advanceDay');t.done();
 const e=JSON.parse(t.saved.symbaroumAdventureExpeditionV1);
 assert.deepEqual(e.roster,roster);assert.equal(e.day,9);assert.equal(e.elapsedDays,21);
 assert.equal(await t.performCleanup('resetDay'),true);
 const corrected=JSON.parse(t.saved.symbaroumAdventureExpeditionV1);
 assert.equal(corrected.day,0);assert.equal(corrected.elapsedDays,21);
 assert.deepEqual(corrected.roster,roster);
}
{
 const a=damageActor('Ari','V45Threshold'),u=a.uuid;
 a.system.health.corruption={temporary:4,permanent:2};
 const before={mode:'sheet',res:13,temp:4,perm:2,tough:12,max:15};
 const t=await setup({guideActors:[a],adventure:{stigmaAssignment:'manual',transformationMode:'manual'},expeditionRecord:{roster:[u],health:{[u]:before}}});
 await t.recoverable('externalCorruption',{actorUuid:u,before,after:{...before,res:12}});
 assert.match(t.joined(),/CORRUPTION THRESHOLD REACHED/);
 assert.match(t.joined(),/GM review/);
 assert.equal(t.expedition().health[u].perm,2);
 await t.recoverable('externalCorruption',{actorUuid:u,before:{...before,res:12},after:{...before,res:6}});
 assert.match(t.joined(),/ABOMINATION THRESHOLD REACHED/);
 assert.equal(t.expedition().partyStatus[u],'Abomination');t.done();
}
console.log('PASS: v45 persisted integration day/location/roster contract and external Resolute threshold crossings without duplicate corruption.');


// Death tests use the natural d20, signed optional modifier and native skull counter.
{
 const a=damageActor('Death Test PC','DeathA',4,15);a.system.health.corruption={temporary:0,permanent:0};a.system.attributes.resolute={total:13,value:13};a.system.nbrOfFailedDeathRoll=0;
 const oldUpdate=a.update;a.update=async changes=>{if(Object.hasOwn(changes,'system.nbrOfFailedDeathRoll')){a.system.nbrOfFailedDeathRoll=changes['system.nbrOfFailedDeathRoll'];return;}return oldUpdate(changes);};
 const u=a.uuid,t=await setup({guideActors:[a],expeditionRecord:{roster:[u],health:{[u]:{mode:'sheet',res:13,temp:0,perm:0,tough:4,max:15}}},dice:[['1d4',3]]});
 await t.recoverable('deathTest',{uuid:u,manual:12,mod:-2,initiate:true});assert.equal(a.system.health.toughness.value,0);assert.equal(a.system.nbrOfFailedDeathRoll,0);
 await t.recoverable('deathTest',{uuid:u,manual:10,mod:1});assert.equal(a.system.nbrOfFailedDeathRoll,1);
 await t.recoverable('deathTest',{uuid:u,manual:1,mod:20});assert.equal(a.system.health.toughness.value,0);assert.equal(t.expedition().deathTests[u].healingPending,true);await t.recoverable('deathHeal',{uuid:u});assert.equal(a.system.health.toughness.value,3);assert.equal(a.system.nbrOfFailedDeathRoll,0);t.done();
 const b=await setup({guideActors:[a],expeditionRecord:t.expedition()});await b.recoverable('deathTest',{uuid:u,manual:20,mod:-20,initiate:true});assert.equal(a.system.nbrOfFailedDeathRoll,3);assert.equal(b.expedition().deathTests[u].pending,true);b.done();
}
console.log('PASS: Death Tests initiate at zero, apply signed modifiers, respect natural 1 and 20, and synchronize native skulls.');

for(const [chance,die,trigger] of [[0,1,false],[100,100,true],[20,20,true],[20,21,false]]){
 const a=await setup({values:{reg:"Bright",hab:"forest"},adventure:{occurrence:{"Bright forest":chance}},dice:[["1d100",die],...(trigger?[["1d7800+2200",pools["Bright forest"][0].l],["1d4",3]]:[])]});
 await a.run("habitat");a.done();assert.equal(a.joined().includes("No encounter occurred"),!trigger);
 assert.equal(a.expedition().day,0);
}
console.log("PASS: standalone chance boundaries 0, 100, exact threshold; no expedition advance.");
// Actual independently committed orientation failure → misfortune, saved reuse silent.
const newCues=[];const soundCapture=out=>{game.settings={get:()=>config,set:async(_ns,_key,v)=>out.push(v.path)};foundry.utils.randomID=()=>String(out.length+1);};
t=await setup({dice:[['1d20',20],['1d1000',1]]});soundCapture(newCues);await t.run('orient');t.done();
assert.deepEqual(newCues,['orientationFailure','misfortune']);
const reused=await setup({pending:t.saved.symbaroumAdventureOrientationV1,dice:[['1d1000',1]]});soundCapture(newCues);sounds.beginDaySoundBatch();await reused.run('daily');reused.done();
assert.deepEqual(newCues,['orientationFailure','misfortune','travelDayAdvanced']);
console.log("PASS: actual orientation failure, misfortune and saved-result reuse sound trigger order.");

const dayCues=[];
const down=await setup({});soundCapture(dayCues);await down.recoverable("advanceDay");down.done();
assert.deepEqual(dayCues,["downtimeDayAdvanced"]);
dayCues.length=0;
const search=await setup({site:{...site,day:0},adventure:{method:'manual',skipStationary:true},values:{success:'0'}});
soundCapture(dayCues);sounds.beginDaySoundBatch();await search.run("searchDay");search.done();
assert.deepEqual(dayCues.filter(k=>k.endsWith("DayAdvanced")),["searchDayAdvanced"]);

console.log("PASS: one committed downtime/search sound, with mutually exclusive day type.");

// Vengeful Terrain has an exclusive sound event, whether rolled directly
// or as a regional terrain follow-up. The wrapper and manifestation share one cue.
for (const reg of ["Bright","Wild","Dark"]) {
 for (const act of ["vengeful","terrain","direct"]) {
  const terrainCues=[];
  const dice=act==="terrain"?[["1d100",first("Special Terrain / "+reg,"Vengeful Terrain")],["1d10",2]]:[["1d10",2]];
  const run=await setup({values:{reg,pool:"Vengeful Terrain"},dice});soundCapture(terrainCues);
  await run.run(act);run.done();assert.deepEqual(terrainCues,["vengefulTerrain"],reg+" "+act);
 }
}
console.log("PASS: direct Vengeful Terrain and automatic terrain follow-ups emit one configured Vengeful Terrain cue across all three regions.");
