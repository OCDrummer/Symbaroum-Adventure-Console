import {partyDeathCardHTML} from "./death-cards.mjs";
import {combinedDailyCard,orientationMisfortuneCard,dailyFlags,dailyConditionCard} from "./combined-cards.mjs";
import {additiveEffectChange,sameAdditiveEffectChange,legacyDialogClass} from "./foundry-compat.mjs";
import {displaySettingsHTML,bindDisplaySettings,DISPLAY_HELP} from "./unified-ui.mjs";
import {resetCardDisplay} from "./cards.mjs";
import {bindArtwork,standardizeActionIcons} from "./artwork-share.mjs";
import {dayBusy,withDayLock,dayTicketValid,rememberWindow,readUI,writeUI,activeEncounterHTML,installedVersion,unavailableReason} from "./unified-ui.mjs";
import {notesMount,bindSessionNotes,archiveSessionNotes,refreshSessionNotes} from "./session-notes.mjs";
import {pendingMount,bindPendingActions,guardDay,refreshPending,expandPending} from "./pending-actions.mjs";
import {automaticActors,sortRoster,rosterMatches,droppedWorldActor,exclusionEdit,rosterPreview,previewHTML} from "./roster.mjs";
import {deathRollMode,recoveryRollMode,deleteDeathCards,deathStatus,newDeathEpisode,upsertDeathCard,deathCue,DEATH_TEST_TOOLTIP,DEATH_TEST_TOOLTIP_HTML} from "./death-cards.mjs";
import {beginDaySoundBatch,endDaySoundBatch,dayAdvanceCue,conditionProgressed,soundSettingsHTML,bindSoundSettings,refreshSoundControls,playEvent as dispatchSound,discoveryCue} from "./sound-events.mjs";
const playEvent=(key,options={})=>dispatchSound(key,{...options,source:"symbaroum-adventure-console"});
import {reconcileDeathRecord,flushDeathSync} from "./death-sync.mjs";
import {embedStigma,deleteStigma,stigmaLink,bindStigmaLinks} from "./stigma-items.mjs";
import {identityToolsHTML,bindIdentityTools} from "./identity-content.mjs";
import {recovery,itemSettingsHTML,bindItemSettings,revealBatchHTML,currencySettingsHTML,bindCurrencySettings} from './recovery.mjs';
import {consolePrivateRolls,secondaryResult,compactCard,cardSection,cardArtwork,decorateCardHTML,cardSettingsHTML,bindCardSettings,bindCards} from "./cards.mjs";
import {privateRecordsFolder} from "./private-records.mjs";
let activeDialog;
let launching=false,closing=false,closePending=null;
let operationInProgress=false,activeDayAction=null;
const dayActs=new Set(["daily","master","searchDay","search","searchActors","advanceDay","completeDay","resume"]);
export function expeditionTimeStatus(){const ns="symbaroum-adventure-console",get=k=>(game.users.activeGM??game.user).getFlag(ns,k);let e={};try{const v=get("symbaroumAdventureExpeditionV1");e=typeof v==="string"?JSON.parse(v):v??{};}catch{}return {day:(e.day??0)+1,dayCounts:e.dayCounts??{travel:e.day??0,exploration:0,downtime:0},elapsed:e.elapsedDays??e.day??0,blocked:!!(operationInProgress||get("symbaroumAdventureOperationV1")||e.pendingDay),busy:operationInProgress||dayBusy(),pending:!!e.pendingDay};}
export async function advanceIntegratedDay(expected){if(!game.user?.isGM||game.users.activeGM?.id&&game.users.activeGM.id!==game.user.id)throw Error("Only the active GM may advance time.");const before=expeditionTimeStatus();if(before.blocked||before.busy||before.day!==expected?.day||before.elapsed!==expected?.elapsed)return false;return withDayLock("symbaroum-adventure-console",expected,async ticket=>{if(!activeDialog)await launch();for(let i=0;!activeDayAction&&i<120;i++)await new Promise(r=>setTimeout(r,50));if(!activeDayAction)throw Error("Adventure Console could not open its day controls.");return activeDayAction(expected,ticket);});}
let activeChatAction=null,actorUpdateHook=null,integrationHook=null,activeExclusionEdit=null,exclusionQueue=Promise.resolve();
export function editAutomaticExclusion(name,remove=false){
 const task=exclusionQueue.then(async()=>{
  if(!game.user?.isGM||game.users.activeGM?.id&&game.users.activeGM.id!==game.user.id)throw Error('Only the active GM may edit automatic exclusions.');
  if(activeExclusionEdit)return activeExclusionEdit(name,remove);
  if(hasConsoleSession())throw Error('Wait for Adventure Console to finish its current operation.');
  const ns='symbaroum-adventure-console',key='symbaroumAdventureExpeditionV1',raw=game.user.getFlag(ns,key);
  if(game.user.getFlag(ns,'symbaroumAdventureOperationV1'))throw Error('Resolve the interrupted operation first.');
  const state=typeof raw==='string'?JSON.parse(raw):structuredClone(raw??{});
  state.autoExclusions=exclusionEdit(state.autoExclusions,name,remove);
  await game.user.setFlag(ns,key,JSON.stringify(state));return state.autoExclusions;
 });exclusionQueue=task.catch(()=>{});return task;
}
export async function syncIdentificationCorruption(effect,open=false){
 if(!game.user.isGM)return false;
 if(!activeChatAction&&open&&!activeDialog)await launch();
 if(!activeChatAction)return false;
 return activeChatAction({identificationCorruption:effect});
}
export async function handleV38ChatAction(data){if(!activeDialog){await launch();}if(!activeChatAction)throw Error("Open the Adventure Console as GM.");return activeChatAction(data);}
// The existing hotbar launcher doubles as a toggle. Installation work is
// unnecessary while a console is open, opening, closing or saving.
export const hasConsoleSession=()=>!!(activeDialog||launching||closing||closePending||operationInProgress);
export async function openPartyRoster(){
 if(!activeDialog)await launch();
 const root=activeDialog?.element?.[0]??activeDialog?.element;
 root?.querySelector?.('[data-act="manageParty"]')?.click();
 activeDialog?.bringToTop?.();
}
export async function launch(){
if(launching||closing||closePending)return;
if(operationInProgress){activeDialog?.bringToTop?.();ui.notifications.warn('Adventure Console: wait for the current operation to finish before closing.');return;}
if(activeDialog){
 const dialog=activeDialog;closing=true;
 try{await dialog.close();if(closePending)await closePending;if(activeDialog===dialog)activeDialog=undefined;}
 catch(error){console.error('Adventure Console close failed',error);ui.notifications.error('Could not close the Adventure Console.');}
 finally{closing=false;}
 return;
}
launching=true;
await flushDeathSync();
// Symbaroum GM Adventure Console — Foundry v13 module
try {
if (!game.user.isGM) return ui.notifications.warn('GM only.');
if(game.users?.activeGM?.id&&game.users.activeGM.id!==game.user.id)return ui.notifications.warn('Only the active GM can modify the expedition.');
const DATA = await game.modules.get('symbaroum-adventure-console').api.getPoolsForConsole();
const NS='symbaroum-adventure-console';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=x=>structuredClone(x);
const expeditionKey='symbaroumAdventureExpeditionV1',operationKey='symbaroumAdventureOperationV1',operationBaseKey='symbaroumAdventureOperationBaseV1';
const parseFlag=(key,fallback)=>{const raw=game.user.getFlag(NS,key);try{return typeof raw==='string'?JSON.parse(raw):raw==null?fallback:clone(raw);}catch{return fallback;}};
const flagWriter=(key,encode=value=>value)=>{
 let previous=JSON.stringify(game.user.getFlag(NS,key)??null),queue=Promise.resolve();
 const write=value=>{
   const snapshot=clone(value),payload=encode(snapshot),stamp=JSON.stringify(payload);
   queue=queue.catch(()=>{}).then(async()=>{if(stamp===previous)return;await game.user.setFlag(NS,key,payload);previous=stamp;});
   return queue;
 };
 write.flush=()=>queue.catch(()=>{});
 write.changed=value=>JSON.stringify(encode(value))!==previous;
 write.markSaved=value=>{previous=JSON.stringify(encode(value));};
 return write;
};
const writeExpedition=flagWriter(expeditionKey,JSON.stringify),writeSite=flagWriter('symbaroumAdventureSite');
const id=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
let expedition={day:0,roster:null,ruins:[],activeRuin:null,undo:null,history:[],conditions:[],...parseFlag(expeditionKey,{})};
delete expedition.favorites;
function migrateExpedition(e){
 const nn=v=>Number.isSafeInteger(v)&&v>=0?v:0;
 if(!e.dayCounts)e.dayCounts={travel:nn(e.day),exploration:0,downtime:0,consecutive:0};
 for(const k of ['travel','exploration','downtime','consecutive'])e.dayCounts[k]=nn(e.dayCounts[k]);
 e.dayCounts.consecutive=Math.min(e.dayCounts.consecutive,e.dayCounts.downtime);
 e.day=e.dayCounts.travel+e.dayCounts.exploration+e.dayCounts.downtime;
 e.elapsedDays=Number.isSafeInteger(e.elapsedDays)?nn(e.elapsedDays):e.day;
 e.stigmas??=[];for(const s of e.stigmas)if(s.revealed===undefined)s.revealed=true;e.health??={};e.deathTests??={};e.recurringCorruption??=[];e.partyStatus??={};e.historyEnabled??=true;
 return e;
}
expedition=migrateExpedition(expedition);
const currentDay=()=>expedition.day+1;
const dayRecoveryScope=()=>game.user.id+':'+expedition.elapsedDays;
const dayRevealAction=()=>revealBatchHTML(NS,dayRecoveryScope());
const dayCountText=()=>{const c=expedition.dayCounts;return 'Travel Days: '+c.travel+' · Search Days: '+c.exploration+' · Downtime Days: '+c.downtime;};
const corruptionLibrary=await game.modules.get(NS).api.getCorruptionCatalog?.()??[];
const stigmaLibrary=corruptionLibrary.filter(x=>x.kind==='stigma');
const transformationLibrary=corruptionLibrary.filter(x=>x.kind==='transformation');
const libraryEntry=key=>corruptionLibrary.find(x=>x.id===key);
const statusOf=uuid=>{if(expedition.health[uuid]?.transformed)return 'Abomination';if(expedition.deathTests?.[uuid]?.dead)return 'Dead';const explicit=expedition.partyStatus[uuid]??'Active';if(explicit==='Absent')return explicit;const a=actorByUUID(uuid),h=expedition.health[uuid];const tough=h?.mode==='console'?h.tough:a?.system?.health?.toughness?.value;if(tough===0)return 'Incapacitated';return explicit;};
const eligibleActivity=uuid=>statusOf(uuid)==='Active';
const eligibleCondition=uuid=>!['Absent','Abomination','Dead'].includes(statusOf(uuid));
let interrupted=parseFlag(operationKey,null),operationBase=parseFlag(operationBaseKey,null),operation=null,cursor=0,replayLimit=0;
// Older checkpoints embedded the entire initial expedition in every write.
// Hydrate newer checkpoints from their immutable starting snapshot.
if(interrupted&&!interrupted.initial&&operationBase?.id===interrupted.id&&operationBase.version===interrupted.version){
 interrupted={...interrupted,initial:operationBase.initial,root:operationBase.root};
}
let progress=()=>{};
async function saveOperationBase(){
 if(operationBase?.id===operation.id&&operationBase.version===operation.version&&operationBase.initial&&operationBase.root)return;
 const base={id:operation.id,version:operation.version,initial:operation.initial,root:operation.root};
 if(typeof game.user.update==='function'){
   await game.user.update({['flags.'+NS+'.'+operationBaseKey]:JSON.stringify(base),['flags.'+NS+'.'+operationKey]:operationPayload()});
   operationBase=base;return true;
 }
 await game.user.setFlag(NS,operationBaseKey,JSON.stringify(base));operationBase=base;return false;
}
const operationPayload=()=>{const {id,version,act,pool,events,soundReceipts}=operation;return JSON.stringify({id,version,act,pool,events,soundReceipts});};
const saveOperation=()=>game.user.setFlag(NS,operationKey,operationPayload());
async function clearOperation(){
 await game.user.setFlag(NS,operationKey,null);interrupted=null;
 // The active checkpoint is already cleared; failure to remove the unused
 // snapshot must not turn a completed operation into a pending recovery.
 try{await game.user.setFlag(NS,operationBaseKey,null);operationBase=null;}
 catch(error){console.warn('Adventure Console: Could not remove the inactive recovery snapshot.',error);}
}
const replaying=()=>operation&&cursor<replayLimit;
const saveExpedition=async(checkpoint=false)=>{
 if(replaying())return;
 if(checkpoint&&operation&&game.user.update){
   // A delivered result's completed chat checkpoint and history are written together.
   // The pre-delivery intent remains durable, so interruption still reconciles its chat marker.
   await writeExpedition.flush();
   await game.user.update({['flags.'+NS+'.'+operationKey]:operationPayload(),['flags.'+NS+'.'+expeditionKey]:JSON.stringify(expedition)});
   writeExpedition.markSaved(expedition);
 }else{if(checkpoint&&operation)await saveOperation();await writeExpedition(expedition);}
};
let historySourceContext='Manual Adjustment';
let dailyNotices=[],inDailyEffects=false;
function record(event){if(inDailyEffects&&['condition','corruption','health','stigma'].includes(event.kind))dailyNotices.push(event);if(expedition.historyEnabled!==false){const uuid=event.actorUuid??event.detail?.actorUuid;expedition.history.push({day:currentDay(),elapsedDay:expedition.elapsedDays,time:new Date().toISOString(),source:historySourceContext,...(uuid?{actorUuid:uuid,actorName:actorByUUID(uuid)?.name??expedition.health[uuid]?.name??uuid}:{}),...event});}}
const changeText=(a,b)=>'Temporary '+(a.temp??'—')+' → '+(b.temp??'—')+' · Permanent '+(a.perm??'—')+' → '+(b.perm??'—');

// Archive only outside a recoverable operation, after all state is committed.
const HISTORY_LIMIT=100,HISTORY_BATCH=50;
let historyPage=0,archiveWarning='';
const archiveJournals=()=>Array.from(game.journal??[]).filter(j=>j.getFlag?.(NS,'historyArchive')?.owner===game.user.id);
const archivedRecords=()=>archiveJournals().flatMap(j=>Array.from(j.pages??[]).flatMap(p=>p.getFlag?.(NS,'historyBatch')?.records??[]));
const archivedCount=()=>Number(expedition.archivedCount??0);
async function archiveHistory(){
 if(expedition.historyEnabled===false||operation||interrupted||expedition.history.length<=HISTORY_LIMIT||!globalThis.JournalEntry?.create||!game.journal)return;
 try{
   expedition.archiveId??=id();expedition.historySequence??=0;
   for(const e of expedition.history)if(!e.archiveKey)e.archiveKey=expedition.archiveId+':'+(++expedition.historySequence);
   await writeExpedition(expedition);
   let journal=archiveJournals().find(j=>j.getFlag(NS,'historyArchive').expedition===expedition.archiveId);
   if(!journal){
     let folder=await privateRecordsFolder(NS);
     journal=await JournalEntry.create({name:'Expedition History — '+new Date().toISOString().slice(0,10)+' — '+expedition.archiveId.slice(0,8),folder:folder?.id??null,ownership:{default:0},flags:{[NS]:{historyArchive:{owner:game.user.id,expedition:expedition.archiveId}}}});
   }
   while(expedition.history.length>HISTORY_LIMIT){
     const records=clone(expedition.history.slice(0,HISTORY_BATCH)),key=records[0].archiveKey;
     let page=Array.from(journal.pages??[]).find(p=>p.getFlag?.(NS,'historyBatch')?.key===key);
     if(!page){
       const html='<h2>Expedition history</h2>'+records.map(e=>'<p><b>Expedition Day '+esc(e.day)+' — '+esc(e.title??e.kind)+'</b><br>'+esc(e.time??'')+'<br>'+esc(e.detail?.summary??JSON.stringify({pool:e.pool,roll:e.total}))+'</p>').join('');
       [page]=await journal.createEmbeddedDocuments('JournalEntryPage',[{name:'Entries '+records[0].archiveKey.split(':').at(-1)+'–'+records.at(-1).archiveKey.split(':').at(-1),type:'text',text:{content:html,format:1},ownership:{default:0},flags:{[NS]:{historyBatch:{key,records}}}}]);
     }
     if(JSON.stringify(page?.getFlag?.(NS,'historyBatch')?.records)!==JSON.stringify(records))throw Error('Archive verification failed');
     const next={...expedition,history:expedition.history.slice(HISTORY_BATCH),archivedCount:archivedCount()+records.length};
     await writeExpedition(next);expedition=next;
   }
   archiveWarning='';
 }catch(err){archiveWarning='Archive failed; active history retained. '+err.message;ui.notifications.warn(archiveWarning);}
}
function completeHistory(){
 const seen=new Set();
 return [...archivedRecords(),...expedition.history].filter(e=>!e.archiveKey||(!seen.has(e.archiveKey)&&seen.add(e.archiveKey)));
}
function nextEvent(type,key){const e=operation?.events[cursor];if(e&&(e.type!==type||e.key!==key))throw Error('Recovery sequence no longer matches. Discard the interrupted operation or restore the original module version.');return e;}
async function commitEvent(event){operation.events.push(event);await saveOperation();cursor++;}
const roll=async f=>{
 f=String(f);progress('Rolling '+f+'…');
 if(!operation)return new Roll(f).evaluate();
 const old=nextEvent('roll',f);
 if(old){cursor++;return Roll.fromData?Roll.fromData(old.data):Roll.fromJSON?Roll.fromJSON(JSON.stringify(old.data)):{formula:f,total:old.data.total};}
 const r=await new Roll(f).evaluate();const data=typeof r.toJSON==='function'?r.toJSON():{formula:r.formula,total:r.total};await commitEvent({type:'roll',key:f,data:typeof data==='string'?JSON.parse(data):data});return r;
};
const chat=async (html,r,recordedResult=false,recipientIds=null)=>{
 html=decorateCardHTML(html,/CORRUPTION THRESHOLD|ABOMINATION THRESHOLD/i.test(html)?"Corruption":/Stigma/i.test(html)?"Stigma":/Condition|Disease|Infestation/i.test(html)?"Condition":"Result");
 const payload={...consolePrivateRolls(html,r),whisper:recipientIds??ChatMessage.getWhisperRecipients('GM').map(u=>u.id),speaker:ChatMessage.getSpeaker()};
 if(!operation)return ChatMessage.create({...payload,flags:{[NS]:{gmCard:true}}});
 // Write an intent before posting; a surviving flagged message resolves an uncertain delivery.
 const index=cursor,old=nextEvent('chat','message');
 if(old?.done){cursor++;return {id:old.messageId};}
 const marker=operation.id+':'+index;
 if(!old){operation.events.push({type:'chat',key:'message',done:false});await saveOperation();}
 const existing=old?Array.from(game.messages??[]).find(m=>m.getFlag?.(NS,'operationStep')===marker):undefined;
 const message=existing??await ChatMessage.create({...payload,flags:{[NS]:{operationStep:marker}}});
 Object.assign(operation.events[index],{done:true,messageId:message?.id??null});if(!recordedResult)await saveOperation();cursor++;return message;
};
const notifyActor=async(uuid,title,body,color='#315a40')=>{const a=actorByUUID(uuid);if(!a)return;const ids=Array.from(game.users??[]).filter(u=>!u.isGM&&(u.character?.id===a.id||a.testUserPermission?.(u,'OWNER'))).map(u=>u.id);if(!ids.length)return;await chat(compactCard("Character Notice",title,esc(a.name)+' · '+esc(body),{color,always:''}),null,false,ids);};
const note=async(s,r)=>chat(`<p><b>${esc(s)}</b></p>`,r);
const orientationBanner=async(fail,key,detail,r)=>{const great=!fail&&key==='Orientation Success 5+',label=fail?'FAILURE':great?'SUCCESS BY 5+':'SUCCESS',bg=fail?'#842e2e':'#285b3b';
 const die=detail.match(/(\d+) vs (\-?\d+)/),name=detail.match(/Orientation(?: \(GM manual override)?(?: — ([^):]+))/)?.[1];
 const html=compactCard("Orientation","ORIENTATION — "+label,(name?esc(name)+' · ':'')+(die?die[1]+' vs Vigilant '+die[2]:detail.includes('No eligible guide')?'No eligible guide':'Manual result'),{color:bg,always:fail?'<b style="color:#842e2e">Misfortune triggered.</b>':""});
 if(fail)return {html,roll:r};await chat(html,r);return null;};

const savedGuide=Number(game.user.getFlag(NS,'symbaroumAdventureGuideVigilant'));
let guideVigilant=Number.isInteger(savedGuide)&&savedGuide>=1&&savedGuide<=20?savedGuide:13;
let guideSave=Promise.resolve();
function persistGuide(root){if(root.querySelector('#guide')?.value==='auto')return guideSave;const v=Number(root.querySelector('#vig').value);if(!Number.isInteger(v)||v<1||v>20||v===guideVigilant)return guideSave;guideVigilant=v;guideSave=guideSave.catch(()=>{}).then(()=>game.user.setFlag(NS,'symbaroumAdventureGuideVigilant',v)).catch(err=>{console.error(err);ui.notifications.warn('Could not save Guide Vigilant.');});return guideSave;}
let site=game.user.getFlag(NS,'symbaroumAdventureSite')||null;
function activeRuin(){return expedition.ruins.find(r=>r.id===expedition.activeRuin);}
function rememberSite(){if(!site)return;if(!activeRuin()){expedition.activeRuin=id();expedition.ruins.push({id:expedition.activeRuin,site:clone(site)});}else activeRuin().site=clone(site);}
async function saveSite(){
 rememberSite();if(replaying())return;
 await Promise.all([writeSite.flush(),writeExpedition.flush()]);
 if(writeSite.changed(site)&&writeExpedition.changed(expedition)&&game.user.update){
   await game.user.update({['flags.'+NS+'.symbaroumAdventureSite']:clone(site),['flags.'+NS+'.'+expeditionKey]:JSON.stringify(expedition)});
   writeSite.markSaved(site);writeExpedition.markSaved(expedition);
 }else await Promise.all([writeSite(site),saveExpedition()]);
}
async function activateSite(next,existingId=null){
 rememberSite();const previous=expedition.activeRuin;
 expedition.activeRuin=existingId??(next?(operation?operation.id+':ruin:'+cursor:id()):null);
 site=next?clone(next):null;
 if(site&&!activeRuin())expedition.ruins.push({id:expedition.activeRuin,site:clone(site)});
 expedition.undo=previous&&previous!==expedition.activeRuin?{previous,after:expedition.activeRuin,snapshot:JSON.stringify(site)}:null;
 if(next)record({kind:'ruin',title:next.name+' — Activated'});await saveSite();
}
async function undoRuin(){
 const u=expedition.undo;if(!u||u.after!==expedition.activeRuin||u.snapshot!==JSON.stringify(site))throw Error('Undo unavailable: the active ruin has changed. Select a saved ruin from Expedition instead.');
 const previous=expedition.ruins.find(r=>r.id===u.previous);if(!previous)throw Error('Previous ruin unavailable.');
 await activateSite(previous.site,previous.id);expedition.undo=null;await saveExpedition();
}
if(site){rememberSite();await saveExpedition();}else expedition.activeRuin=null;
async function initializeSite(s){
 const f=String(s.cap).replace(/\[\[|\]\]/g,'').trim();
 const r=await roll(f); if(!Number.isInteger(r.total)||r.total<0)throw Error('Invalid Maximum Finds result');
 s.total=r.total;s.remaining=r.total;s.recovered=0;return r;
}
// Migrate an old uninitialized site without rerolling already initialized sites.
if(site&&site.remaining===null){const r=await initializeSite(site);await saveSite();await note(`Maximum Finds: ${site.total} | Remaining: ${site.remaining}`,r);}

async function table(k){return game.modules.get(NS).api.tableFor(k);}
async function page(k,x){return game.modules.get(NS).api.pageFor(x.cardId);}
// The workbook may provide both a clickable formula and an adjacent immediate-roll preview.
// Keep one clickable manual formula; never silently roll a second preview in the console.
const pairedRolls=html=>html.replace(/\[\[\/roll\s+([^\]]+)\]\]\s*\[\[([^\]]+)\]\]/gi,(whole,a,b)=>a.replace(/\s/g,'')===b.replace(/\s/g,'')?'[[/roll '+a+']]':whole);
const plainRolls=html=>pairedRolls(html).replace(/\[\[(?:\/roll\s+)?([^\]]+)\]\]/gi,'$1');
// A suggested paired scenario is a chat presentation choice, never a change
// to the source journal or a restriction on which scene the GM uses.
// Both shipped layouts are supported: "Scenario N" and "N. Scene".
function highlightWaterComposition(content,region){
 const blocks=/(<div\b[^>]*>\s*(Bright|Wild|Dark) Davokar Water\s*<\/div>)(\s*<table\b[^>]*>[\s\S]*?<\/table>)/gi;
 let label='';
 const html=content.replace(blocks,(whole,heading,key,table)=>{
   if(key.toLowerCase()!==String(region).toLowerCase())return whole;
   label=key+' Davokar Water';
   const badge='<span style="display:inline-block;margin-left:6px;padding:1px 5px;border:1px solid #b89a57;border-radius:3px;background:#ece0bf;color:#51442f;font-size:10px;vertical-align:middle;">Suggested</span>';
   return '<div data-ac-suggested-water-region="'+label+'" style="border:2px solid #99762f;background-color:#f5eac9;border-radius:4px;padding:4px;box-sizing:border-box;">'+heading.replace(/<\/div>$/i,badge+'</div>')+table+'</div>';
 });
 return {html,label};
}
function decorateSuggestedScenario(content,n,journalMarkup,waterRegion=null){
 const water=waterRegion?highlightWaterComposition(content,waterRegion):{html:content,label:''};
 content=water.html;
 const suggestion=`<div data-ac-scenario-suggestion="${n}" style="border-top:1px solid #b6a88b;margin-top:7px;padding-top:5px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px;font-size:12px;"><b>Suggested Scenario: ${n}</b><span style="background:#ded5c0;padding:2px 5px;border-radius:3px;font-size:11px;">1d4 = ${n}</span></div>${water.label?'<div data-ac-water-region-suggestion="'+water.label+'" style="text-align:center;font-size:11px;margin-top:4px;"><b>Suggested Quantities: '+water.label+'</b></div>':''}`;
 const badge='<span style="display:inline-block;margin-left:6px;padding:1px 5px;border:1px solid #b89a57;border-radius:3px;background:#ece0bf;color:#51442f;font-size:10px;vertical-align:middle;">Suggested</span>';
 const scene=new RegExp('(<div\\b[^>]*style=")([^"]*)("[^>]*>\\s*)(<div\\b[^>]*>\\s*Scenario '+n+'\\s*</div>|<strong\\b[^>]*>\\s*'+n+'\\.\\s*Scene\\s*</strong>)','i');
 let highlighted=false;
 let html=content.replace(scene,(whole,open,style,rest,label)=>{
   highlighted=true;
   return open+style.replace(/;?$/,';')+'background-color:#f5eac9;border:2px solid #99762f;'+rest.replace(/>\s*$/, ' data-ac-suggested-scenario="'+n+'">')+label.replace(/(>)[^<>]*(<\/(?:div|strong)>)$/i,(_m,a,b)=>a+"Scenario "+n+" — Suggested"+b);
 });
 const guide='<div style="font-size:11px;margin-bottom:5px;">Read the opening if provided. Use the suggested scenario or choose another as appropriate. Pair its encounter and threat if indicated or provoked; combat is not automatic. Choose Experienced or Veteran quantities if opposition engages.</div>';
 // Preserve all four scenes. Replace only standard procedural boilerplate,
 // avoiding duplicate instructions on cards with the more detailed layout.
 html=html.replace(/(<h3\b[^>]*>Encounter Scenarios<\/h3>)(?:<div style="font-size:11px;margin-bottom:5px;">(?:Choose one numbered scene\.|Read the opening, then choose one numbered scene\.)[\s\S]*?<\/div>)?/i,'$1'+guide);
 const header=/^(\s*<div\b[^>]*>\s*<div\b[^>]*background(?:-color)?\s*:[^>]*>\s*)(<div\b[^>]*>(?:(?!<\/?div\b)[\s\S])*?<\/div>\s*)(<div\b[^>]*>)((?:(?!<\/?div\b)[\s\S])*?)(<\/div>\s*)((?:<div\b[^>]*>(?:(?!<\/?div\b)[\s\S])*?<\/div>\s*)?)(<\/div>)/i;
 let placed=false;
 html=html.replace(header,(whole,start,category,titleOpen,titleText,titleClose,subtitle,end)=>{
   placed=true;return start+category+titleOpen+(journalMarkup??titleText)+titleClose+subtitle+suggestion+end;
 });
 return {html,placed:placed&&!!journalMarkup,highlighted,fallback:placed?'':suggestion};
}
// A Vengeful Terrain profile has regional alternatives rather than a pool
// of numbered scenes. Recommend the selected region without rolling again.
// Keep the other regions, encounter text, and exact composition formulas.
function decorateSuggestedRegion(content,region,journalMarkup){
 const regionBlock=/(<div\b[^>]*>\s*(Bright|Wild|Dark) Davokar(?: Water)?\s*<\/div>)([\s\S]*?)(?=<div\b[^>]*>\s*(?:Bright|Wild|Dark) Davokar(?: Water)?\s*<\/div>|<\/div>\s*$)/gi;
 const badge='<span style="display:inline-block;margin-left:6px;padding:1px 5px;border:1px solid #b89a57;border-radius:3px;background:#ece0bf;color:#51442f;font-size:10px;vertical-align:middle;">Suggested</span>';
 let label='';
 let html=content.replace(regionBlock,(whole,heading,key,body)=>{
   if(key.toLowerCase()!==String(region).toLowerCase())return whole;
   label=key+' Davokar'+(/Davokar Water/i.test(heading)?' Water':'');
   return '<div data-ac-suggested-region="'+label+'" style="border:2px solid #99762f;background-color:#f5eac9;border-radius:4px;margin:8px 0;padding:4px;box-sizing:border-box;">'+heading.replace(/<\/div>$/i,badge+'</div>')+body+'</div>';
 });
 if(!label)return {html:content,placed:false,fallback:''};
 const suggestion='<div data-ac-region-suggestion="'+label+'" style="border-top:1px solid #b6a88b;margin-top:7px;padding-top:5px;text-align:center;font-size:12px;"><b>Suggested: '+label+'</b></div>';
 const header=/^(\s*<div\b[^>]*>\s*<div\b[^>]*background(?:-color)?\s*:[^>]*>\s*)(<div\b[^>]*>(?:(?!<\/?div\b)[\s\S])*?<\/div>\s*)(<div\b[^>]*>)((?:(?!<\/?div\b)[\s\S])*?)(<\/div>\s*)((?:<div\b[^>]*>(?:(?!<\/?div\b)[\s\S])*?<\/div>\s*)?)(<\/div>)/i;
 let placed=false;
 html=html.replace(header,(whole,start,category,titleOpen,titleText,titleClose,subtitle,end)=>{
   placed=true;return start+category+titleOpen+(journalMarkup??titleText)+titleClose+subtitle+suggestion+end;
 });
 return {html,placed:placed&&!!journalMarkup,highlighted:true,fallback:placed?'':suggestion};
}
// Collect only the linked results of one automatic event. Preserve the recovery tape
// by committing one chat intent after its dice have been evaluated.
async function cueOnce(key,options={},token=String(cursor)){
 const receipt=key+":"+token;if(operation){operation.soundReceipts??=[];if(operation.soundReceipts.includes(receipt))return;operation.soundReceipts.push(receipt);await saveOperation();}
 await playEvent(key,{source:NS,...options});
}
let chain=null;
const newCardLayout=()=>!operation||operation.cardLayout===2;
async function grouped(work,presentation=null){
 if(chain)return work();
 const group=chain={parts:[],partMeta:[],dice:[],labels:[],events:[],rejected:[],waves:0};
 try{
  const result=await work();
  if(group.parts.length){
   const guidance=group.waves>1?'<p>Multiple creature groups in one zone. Start with the weakest and stagger arrivals by 1d6+5 turns.</p>':group.waves&&group.conditionalWave?'<p>If Daemon response produces another attacking group, stage the groups weakest first, 1d6+5 turns apart.</p>':'';
   const summary=group.labels.map(esc).join(' → ');
   const html=presentation?.(group)??(group.parts.length===1&&!group.rejected.length?group.parts[0]:
    '<details><summary style="cursor:pointer;background:#43533d;color:white;padding:7px"><b>'+summary+'</b></summary><p><b>Roll Sequence</b> '+group.dice.map(r=>esc(r.formula)+' = '+esc(r.total)).join(' · ')+'</p>'+group.rejected.join('')+group.parts.join('<hr>')+'</details>');
   const msg=await chat(html+guidance,group.dice,true);
   for(const e of group.events)record({...e,messageId:msg?.id??null});
   await saveExpedition(true);
   const groupedCues=new Set();for(const e of group.events)if(e.soundEvent){const once=e.soundEvent==="misfortune"||e.soundEvent==="specialTerrain"||e.soundEvent==="vengefulTerrain"||!!presentation&&["enemyEncountered","encounterDiscovered"].includes(e.soundEvent);if(once&&groupedCues.has(e.soundEvent))continue;if(once)groupedCues.add(e.soundEvent);await cueOnce(e.soundEvent,{actor:e.actorUuid?actorByUUID(e.actorUuid):null},e.soundToken);}
  }
  return result;
 }finally{chain=null;}
}
let searchDiscovery=null;
let manualDiscovery=null;
// Manual generation is a distinct operation, not one cue per recovered item.
async function withManualDiscovery(work){
 const batch=manualDiscovery={count:0,rare:false,concealed:false,scope:id(),grouped:false};
 try{return await work();}
 finally{
   manualDiscovery=null;
   const cue=discoveryCue(batch.count,batch.rare);
   // Even if a later draw fails, previously committed finds still count.
   if(cue)await playEvent(cue,{gmOnly:batch.concealed});
 }
}
function recordManualDiscovery(rare,concealed=false){
 if(manualDiscovery){manualDiscovery.count++;manualDiscovery.rare||=rare;manualDiscovery.concealed||=concealed;}
}

async function show(k,x,r,t,context='',search=null,extra=null){
 const magical=/^(Curiosities|Mystical Treasures|Artifacts|Books|Monster Trophies|Debris):/.test(x.cardId??"");
 if(magical && typeof recovery!=="undefined"){
   const api=game.modules.get(NS).api, markup=api.getItemLinkForCard(x.cardId),uuid=/@UUID\[(Item\.[A-Za-z0-9]+)\]/.exec(markup)?.[1];
   if(uuid){
   const key=operation?operation.id+":find:"+cursor+":"+x.cardId:foundry.utils.randomID();
   const actor=search?.actorUuid?actorByUUID(search.actorUuid):null;
   const message=await recovery.reveal(NS,{key,uuid,quantity:1,privateFind:true,deferDiscoverySound:!!(searchDiscovery||manualDiscovery),batchScope:dayRecoveryScope(),presentationScope:searchDiscovery&&newCardLayout()?operation?.id:manualDiscovery?.grouped?manualDiscovery.scope:null,context:k,discoverer:actor?.name??"",discovererActor:actor,gmResult:search?.html??"",rolls:[search?.roll,r,extra?.roll].flat().filter(Boolean)});
   const rec=recovery.findRecord(NS,key);
   const rare=/^(Artifacts|Mystical Treasures)(?:$| )/.test(k)||!!rec?.identity;
   if(searchDiscovery){if(rare)searchDiscovery.rare=true;if(rec?.identity)searchDiscovery.concealed=true;}
   recordManualDiscovery(rare,!!rec?.identity);
   record({kind:"result",pool:k,title:recovery.findRecord(NS,key)?.name??"Recovered Item",cardId:x.cardId,total:r.total,context,actorUuid:search?.actorUuid??null,messageId:message?.id??null});
   await saveExpedition(true);return;
   }
 }
 const p=await page(k,x);
 // Use distinct native UUID links for the source journal and the physical Item.
 const editor=foundry.applications.ux.TextEditor?.implementation ?? globalThis.TextEditor;
 const enrich=editor.enrichHTML.bind(editor);
 const journalMarkup=`@UUID[${p.uuid}]{${esc(x.n.replace(/[{}]/g,''))}}`;
 const api=game.modules.get(NS).api;
 const worldItemMarkup=api.getItemLinkForCard(x.cardId),itemUUID=/@UUID\[(Item\.[A-Za-z0-9]+)\]/.exec(worldItemMarkup)?.[1];
 const itemTitle=itemUUID?'<span class="symbaroum-find-item-link">@UUID['+itemUUID+']{'+esc(x.n.replace(/[{}]/g,''))+'}</span> <span title="Open Item Journal">@UUID['+p.uuid+']{📖}</span>':journalMarkup;
 const itemMarkup=worldItemMarkup?`<p style="margin:3px 0"><button type="button" data-ac-reveal="${esc(x.cardId)}" data-discoverer="${esc(search?.actorUuid??"")}" data-context="${esc(k+" · "+(context||historySourceContext||"Expedition Find"))}" title="Reveal Item to Players">Reveal Item</button></p>`:"";
 const originalHTML=pairedRolls(extra?.cardHtml??x.html);
 const scaled=extra?.scaling?api.decorateEncounterScaling(originalHTML,extra.scaling):{html:originalHTML,count:0};
 const sourceHTML=api.linkEncounterActors(scaled.html);
 const placement=extra?.scenario?decorateSuggestedScenario(sourceHTML,extra.scenario,journalMarkup,extra.waterRegion):extra?.suggestedRegion?decorateSuggestedRegion(sourceHTML,extra.suggestedRegion,journalMarkup):api.placeItemLinkInHeader(sourceHTML,itemMarkup||" ",itemTitle);
 // In standard find cards both links are inside the colored header. If a
 // custom card has a different layout, keep the two links above the card.
 let [link,itemLink,body]=await Promise.all([placement.placed?'':enrich(journalMarkup,{async:true}),placement.placed||!itemMarkup?'':enrich(itemMarkup,{async:true}),enrich(placement.html,{async:true})]);
 const family=findFamily.test(k)?"Find":/Ruins/i.test(k)?"Ruin":/Misfortune/i.test(k)?"Misfortune":/Terrain|Corrupted Nature/i.test(k)?"Terrain":/forest|water|Mountain|Underworld|Settlements/i.test(k)?"Encounter":"Result";
 const template=document.createElement('template');template.innerHTML=body;
 const card=template.content.firstElementChild,header=card?.firstElementChild;
 const cardImage=x.img??cardArt.get(x.cardId);
 // Artwork is rendered exactly once, inside its independent section.
 for(const img of template.content.querySelectorAll('img')){
   if(img.getAttribute('src')===cardImage||img.dataset.symArtwork){const wrap=img.parentElement;if(wrap&&wrap!==header&&!wrap.textContent.trim()&&wrap.children.length===1)wrap.remove();else img.remove();}
 }
 for(const strong of [...template.content.querySelectorAll('strong')]){
   const label=strong.textContent.trim().replace(/\s*\((?:original|published|homebrew)\)/gi,'').replace(/^(?:Game Master )?guidance$/i,'GM Guidance');
   const block=strong.parentElement;if(!block||block===header||block.firstElementChild!==strong)continue;
   if(/^(?:Source(?:\s*\/\s*Basis)?|Basis|Source Reference)$/i.test(label)){block.remove();continue;}
   if(/^Appearance$/i.test(label)){strong.remove();continue;}
   if(/^Estimated value/i.test(label)&&header){const value=block.querySelector('div');if(value){const row=document.createElement('div');row.style.cssText='font-size:11px;font-weight:600';row.textContent='Estimated Value: ';while(value.firstChild)row.append(value.firstChild);const b=header.querySelector('[data-ac-reveal]')?.parentElement;header.insertBefore(row,b??null);block.remove();}continue;}
   if(/^(?:Read aloud|GM Guidance|Resolution|Power & use|Limitations & costs|Mechanical effects|Recovery|Enemy statistics)$/i.test(label)){
     const details=document.createElement('details'),summary=document.createElement('summary');details.dataset.symCard=family;details.dataset.symSection=label;details.open=!/GM Guidance|Enemy statistics/i.test(label);summary.textContent=label.replace(/^Read aloud$/i,'Read Aloud');summary.style.cursor='pointer';block.replaceWith(details);strong.remove();details.append(summary,block);
   }else strong.textContent=label;
 }
 for(const node of template.content.querySelectorAll('div,p,small'))for(const child of node.childNodes)if(child.nodeType===3)child.textContent=child.textContent.replace(/^(\s*)(?:Printed|Published|Original|Homebrew):\s*/i,'$1');
 if(header&&/background(?:-color)?\s*:/i.test(header.getAttribute('style')||'')&&header.nextSibling){
   const reveal=[...header.querySelectorAll('[data-ac-reveal]')];for(const b of reveal){b.style.cssText='background:rgba(255,255,255,.16);color:inherit;border:1px solid currentColor;border-radius:3px;padding:2px 5px;width:auto;font-size:11px;';b.innerHTML='<i class="fa-solid fa-share-nodes"></i> Reveal Item';}
   header.style.padding='4px 5px';header.style.marginBottom='2px';
   const details=document.createElement('details'),summary=document.createElement('summary');details.dataset.symCard=family;details.dataset.symSection='body';details.open=true;summary.style.cssText='cursor:pointer;padding:0;margin:0';
   card.insertBefore(details,header);summary.append(header);details.append(summary);
   if(cardImage&&family!=="Result")details.insertAdjacentHTML('beforeend',cardArtwork(family,cardImage));
   while(details.nextSibling)details.append(details.nextSibling);
   body=template.innerHTML;
 }else{body=template.innerHTML||body;if(cardImage&&family!=="Result")body=cardArtwork(family,cardImage)+body;}
 body=decorateCardHTML(body,family);
 const titleTemplate=document.createElement('template');
 titleTemplate.innerHTML=link;
 for(const a of titleTemplate.content.querySelectorAll('a')){
   a.style.setProperty('font-size','14px','important');
   a.style.setProperty('white-space','normal','important');
   a.style.setProperty('overflow-wrap','anywhere');
   a.style.setProperty('font-weight','bold');
 }
 const title=placement.placed?'':`<div style="font-size:14px;line-height:1.3;font-weight:bold;margin:3px 0;overflow-wrap:anywhere;white-space:normal">${titleTemplate.innerHTML}</div>`;
 const html=`<div data-ac-pool="${esc(k)}">${search?.html??''}${context?'<small>'+esc(context)+'</small>':''}${title}${itemLink}${placement.fallback??''}${body}${scaled.count?'<p style="font-size:11px"><b>Optional House Rule — Party Scaling:</b> '+esc(extra.scaling.label)+'. Green quantities are suggestions; click original dice once to roll and scale. Unique and conditional groups stay unchanged.</p>':''}${extra?.html??''}</div>`,dice=[search?.roll,r,extra?.roll].flat().filter(Boolean);
 const soundEvent=k==='Vengeful Terrain'?'vengefulTerrain':k==='Ruins'?'ruinDiscovered':/^Misfortunes \/ /i.test(k)?'misfortune':/^Special Terrain \/ /i.test(k)?'specialTerrain':family==='Encounter'&&!/roll twice|^no encounter$/i.test(x.n)?(search?.enemyCue||search?.stationaryCue&&/<h3\b[^>]*>\s*Enemy Composition\s*<\/h3>\s*<table/i.test(x.html??'')?'enemyEncountered':'encounterDiscovered'):magical&&!itemUUID?((searchDiscovery||manualDiscovery)?null:/^(Artifacts|Mystical Treasures):/.test(x.cardId)?'rareTreasure':'findDiscovered'):null;
 if(searchDiscovery&&/^(Artifacts|Mystical Treasures):/.test(x.cardId))searchDiscovery.rare=true;
 const event={kind:'result',soundEvent,soundToken:String(cursor),pool:k,title:x.n,cardId:x.cardId,img:x.img??cardArt.get(x.cardId),total:r.total,context,source:search?.source??historySourceContext,actorUuid:search?.actorUuid??null};
 if(chain){
   chain.parts.push(html);chain.partMeta.push({pool:k,title:x.n});chain.dice.push(...dice);chain.events.push(event);
   chain.labels.push(x.n+(extra?.scenario?' · Suggested Scenario: '+extra.scenario:''));
   return;
 }
 const message=await chat(html,dice,true);record({...event,messageId:message?.id??null});await saveExpedition(true);if(magical)recordManualDiscovery(/^(Artifacts|Mystical Treasures):/.test(x.cardId));if(soundEvent)await cueOnce(soundEvent,{actor:search?.actorUuid?actorByUUID(search.actorUuid):null},event.soundToken);
}
// Compact, clickable provenance strip for a one-result automatic follow-up.
// Keep the previously rolled die and prior banner on the resulting card.
async function triggerSummary(k,x,r,label,prior=null){
 const p=await page(k,x);
 const editor=foundry.applications.ux.TextEditor?.implementation ?? globalThis.TextEditor;
 const link=await editor.enrichHTML(`@UUID[${p.uuid}]{${esc(x.n.replace(/[{}]/g,''))}}`,{async:true});
 const readAloud=/<strong\b[^>]*>(?:Read aloud|Encounter)<\/strong>\s*<div\b[^>]*>([\s\S]*?)<\/div>/i.exec(x.html)?.[1];
 const detail=readAloud?`<details style="margin-top:4px;font-size:11px"><summary style="cursor:pointer">Read Aloud</summary><div style="font-style:italic;margin:4px 0">${readAloud}</div></details>`:'';
 return {html:`${prior?.html??''}<div data-ac-followup-trigger="true" style="padding:5px 6px;margin:4px 0;border:1px solid #aaa79e;border-radius:4px;background:#eee9dc;color:#302820"><div style="font-size:11px">${esc(label)}</div><div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center;justify-content:space-between"><b>${link}</b><span style="background:#ded5c0;border-radius:3px;padding:2px 5px;font-size:11px">${esc(r.formula)} = ${esc(r.total)}</span></div>${detail}</div>`,roll:[prior?.roll,r].flat().filter(Boolean)};
}
async function draw(k,{min,exclude=()=>false,context='',quiet=false,search=null,beforeShow=null}={}){
 progress('Drawing '+titleCase(k)+'…');const rows=DATA[k],t=await table(k),lo=min??rows[0].l,hi=rows.at(-1).u;
 if(!rows.some(x=>x.u>=lo&&!exclude(x)))throw Error('No eligible results in '+k);
 for(let i=0;i<200;i++){
 const r=await roll(`1d${hi-lo+1}${lo>1?'+'+(lo-1):''}`);
 const x=rows.find(x=>x.l<=r.total&&x.u>=r.total);if(!x||exclude(x)){
  if(chain&&x){chain.dice.push(r);chain.rejected.push('<p>Reroll · '+esc(k)+' · '+r.total+' — '+esc(x.n)+' excluded by the table rules.</p>');chain.events.push({kind:'result',pool:k,total:r.total,title:'Reroll · '+x.n,cardId:x.cardId});}
  continue;
 }
 // The evaluated workbook roll is authoritative. Do not call t.roll again:
 // Foundry may re-evaluate or filter results, particularly for conditional ranges.
 // The native table is retained as a reference; no existing table is modified.
 const nativeMatch=Array.from(t.results ?? []).some(y=>Number(y.range?.[0])===x.l && Number(y.range?.[1])===x.u);
 if(!nativeMatch) console.warn('Adventure Console: stored table range differs from workbook; using workbook result.',t.name,x.l,x.u);
 let extra=beforeShow?await beforeShow(x,r,t):null;
 if(chain&&extra?.defer){chain.labels.push(x.n);chain.events.push({kind:'result',pool:k,title:x.n,cardId:x.cardId,total:r.total,soundToken:String(cursor),soundEvent:/^Misfortunes \/ /i.test(k)?'misfortune':/^Special Terrain \/ /i.test(k)&&!/^Vengeful Terrain$/i.test(x.n)?'specialTerrain':null});}
 if(!quiet&&!extra?.defer&&prefs.scaleMode!=='off'&&/<table\b/i.test(x.html)){
  const scaling=game.modules.get(NS).api.scalingConfig(prefs,operation?.root?.partySizeSnapshot??(partyActors().length||5));
  if(scaling)extra={...extra,scaling};else if(prefs.scaleMode==='custom')ui.notifications.warn('Encounter Scaling: enter a custom multiplier between 0.1 and 10. Original quantities retained.');
 }
 if(!quiet&&!extra?.defer)await show(k,x,r,t,context,search,extra);return x;
 }throw Error('Redraw limit reached: '+k);
}
let busy=false;
const options=(a)=>a.map(x=>`<option>${esc(x)}</option>`).join('');
// Player-owned world actors plus selected scene actors; deduplicate linked actors.
let actorIndex=null,actorIndexRevision=null;
const collectActors=()=>{const revision=game.modules.get(NS).api.getEncounterActorRevision?.();
 if(!actorIndex||revision==null||revision!==actorIndexRevision){actorIndex=new Map(Array.from(game.actors??[],a=>[a.uuid,a]));actorIndexRevision=revision;}
 const list=new Map(actorIndex);for(const t of canvas?.tokens?.controlled??[]){const a=t.actor;if(a)list.set(a.uuid,a);}return [...list.values()];};
const sortActors=sortRoster;
const partyActors=(actors=null)=>{
 if(expedition.roster!==null&&actors===null&&typeof game.actors?.get==='function'){const controlled=new Map((canvas?.tokens?.controlled??[]).map(t=>[t.actor?.uuid,t.actor]));return sortActors(expedition.roster.map(uuid=>uuid.startsWith('Actor.')?game.actors.get(uuid.slice(6)):controlled.get(uuid)).filter(a=>a&&/^Actor\.[A-Za-z0-9]+$/.test(a.uuid??'')));}
 actors??=collectActors();if(expedition.roster!==null){const saved=new Set(expedition.roster);return sortActors(actors.filter(a=>saved.has(a.uuid)&&/^Actor\.[A-Za-z0-9]+$/.test(a.uuid??'')));}
 const controlled=new Set((canvas?.tokens?.controlled??[]).map(t=>t.actor?.uuid));
 const assigned=new Set(Array.from(game.users).filter(u=>!u.isGM&&u.character?.id).map(u=>u.character.id));
 return automaticActors(actors,[...assigned],expedition.autoExclusions??[]);
};
const attribute=(a,key)=>{const local=expedition.health[a?.uuid];if(local?.mode==='console'&&local.attributeBase&&Number.isInteger(local.attributeBase[key]))return effectiveLocalAttribute(a.uuid,key,local.attributeBase[key]);const s=a.system??{};for(const v of [s.attributes?.[key]?.total,s.attributes?.[key]?.value,s.attributes?.[key],s.attribute?.[key]?.value,s[key]?.value,s[key]]){if((typeof v==='number'||typeof v==='string')&&String(v).trim()&&Number.isFinite(Number(v))&&Number(v)>=1&&Number(v)<=20)return Number(v);}return null;};
const vigilant=a=>attribute(a,'vigilant');
const participatingPCs=()=>partyActors().filter(a=>eligibleActivity(a.uuid)&&(pcPrefs[pcKey(a)]?.mode??(vigilant(a)===null?'skip':'auto'))!=='skip').length;
const eligibleDiscreet=()=>partyActors().filter(a=>eligibleActivity(a.uuid)).map(a=>{const saved=pcPrefs[pcKey(a)];return {key:pcKey(a),name:a.name,v:Number(saved?.d??attribute(a,'discreet')),mode:saved?.mode??(vigilant(a)===null?'skip':'auto')};}).filter(a=>a.mode!=='skip'&&Number.isInteger(a.v)&&a.v>=1&&a.v<=20).sort((a,b)=>b.v-a.v);
const bestDiscreet=()=>eligibleDiscreet()[0];
const pcStorageKey=`symbaroumAdventureLocalPCPrefsV1:${game.world.id}:${game.user.id}`;
const pcKey=a=>encodeURIComponent(a.uuid).replace(/\./g,'%2E');
let pcLocal={};try{pcLocal=JSON.parse(localStorage.getItem(pcStorageKey)||'{}');}catch(err){console.warn(err);}
let pcPrefs={...(game.user.getFlag(NS,'symbaroumAdventurePCPrefsV1')||{}),...pcLocal};
function savePCSnapshot(snapshot){return game.user.setFlag(NS,'symbaroumAdventurePCPrefsV1',snapshot);}

let pcSave=Promise.resolve();
function persistPCs(root){const next={...pcPrefs};for(const el of root.querySelectorAll('[data-search-actor]')){const raw=el.querySelector('.search-vig').value;const v=Number(raw);const mode=el.querySelector('.search-mode').value;const key=el.dataset.searchActor;const dr=el.querySelector('.search-dis').value,d=Number(dr);next[key]={d:dr===''?'':Number.isInteger(d)&&d>=1&&d<=20?d:(next[key]?.d??''),v:raw===''?'':Number.isInteger(v)&&v>=1&&v<=20?v:(next[key]?.v??''),mode};}if(JSON.stringify(next)===JSON.stringify(pcPrefs))return pcSave;pcPrefs=next;const snapshot={...next};try{localStorage.setItem(pcStorageKey,JSON.stringify(snapshot));}catch(err){console.warn(err);}pcSave=pcSave.catch(()=>{}).then(()=>savePCSnapshot(snapshot)).catch(err=>{console.error(err);ui.notifications.warn('Could not save PC excavation preferences.');});return pcSave;}
const partyRows=()=>partyActors().filter(a=>eligibleActivity(a.uuid)).map(a=>{const saved=pcPrefs[pcKey(a)];const v=saved?.v??vigilant(a),d=saved?.d??attribute(a,'discreet');const mode=saved?.mode??(v===null?'skip':'auto');return `<tr data-search-actor="${esc(pcKey(a))}"><td><div class="ac-row ac-pc-cell">${actorThumb(a)}<span class="ac-pc-name" title="${esc(a.name)}">${esc(a.name)}</span><i class="fas fa-compass ac-guide-marker" data-guide-marker="${esc(pcKey(a))}" title="Current Guide" hidden></i></div></td><td><input class="search-vig" type="number" min="1" max="20" value="${esc(String(v??''))}" placeholder="Enter" style="width:65px"></td><td><input class="search-dis" type="number" min="1" max="20" value="${esc(String(d??''))}" placeholder="Enter" style="width:65px"></td><td><select class="search-mode">${[['auto','Auto Roll'],['pass','Manual Pass'],['fail','Manual Fail'],['skip','Not Searching']].map(([k,label])=>`<option value="${k}" ${mode===k?'selected':''}>${label}</option>`).join('')}</select></td></tr>`;}).join('');
let sectionState={...(game.user.getFlag(NS,'symbaroumAdventureSections')||{})};
delete sectionState.prob; // Removed reference-only panel.
let sectionSave=Promise.resolve();
function sectionOpen(key,defaultOpen){return (sectionState[key]??defaultOpen)?'open':'';}
function persistSections(root){const next={...sectionState};for(const el of root.querySelectorAll('details[data-section]'))next[el.dataset.section]=el.open;if(JSON.stringify(next)===JSON.stringify(sectionState))return sectionSave;sectionState=next;const snapshot={...next};sectionSave=sectionSave.catch(()=>{}).then(()=>game.user.setFlag(NS,'symbaroumAdventureSections',snapshot)).catch(err=>{console.error(err);ui.notifications.warn('Could not save section states.');});return sectionSave;}
/* Adventure Console markup: raw keys remain immutable; only labels are title-cased. */
const titleCase=s=>String(s).split(/(\s+|\/|&)/).map((w,i,a)=>/^\s+$|^[\/&]$/.test(w)?w:((i>0&&i<a.length-1&&/^(a|an|and|as|at|by|for|in|of|on|or|the|to|with)$/i.test(w))?w.toLowerCase():w.replace(/(^|[-–—])([a-z])/g,(_,p,c)=>p+c.toUpperCase()))).join('');
const settingsKey='symbaroumAdventurePreferencesV1',orientationKey='symbaroumAdventureOrientationV1';
const defaults={autoRevealStigmas:true,autoRevealConditions:false,tab:'Travel',reg:'Bright',hab:'forest',guide:'manual',bush:'1',req:'0',mod:'0',orientationMode:'auto',method:'actors',stationPC:'auto',dis:'',skipStationary:false,lootType:'lootRandom',lootQty:'1',pool:'Books',directQty:'1',filter:'',success:'1',confirmActive:true,confirmExhausted:false,confirmReplacement:true,autoSwitch:false,compact:false,scaleMode:'off',scaleMultiplier:'1',disposition:false,countDays:true,autoConditions:true,conditionSheetDefault:false,scaleSize:'',manualDayCompletion:false,defaultHealthMode:'sheet',stigmaCollection:'',stigmaAssignment:'suggest',transformationMode:'suggest',dailyChat:'changes',confirmTemp:true,confirmDowntime:false,healthLegend:false};
const occurrenceDefaults={'Bright forest':20,'Bright water':25,'Wild forest':35,'Wild water':40,'Dark forest':50,'Dark water':55,Mountain:30,Underworld:45};
const loadPrefs=saved=>{const p={...defaults,...saved};if(!saved?.scaleMode)p.scaleMode=saved?.scaleEncounters?'party':'off';delete p.scaleEncounters;return p;};
let prefs=loadPrefs(game.user.getFlag(NS,settingsKey));
prefs.occurrence=Object.fromEntries(Object.entries(occurrenceDefaults).map(([k,v])=>[k,Number.isInteger(prefs.occurrence?.[k])&&prefs.occurrence[k]>=0&&prefs.occurrence[k]<=100?prefs.occurrence[k]:v]));
// The two encounter actions are independent; ignore the obsolete checkbox preference.
delete prefs.guarantee;
// Exhausted ruins stay tracked even if an older GM enabled automatic clearing.
delete prefs.autoClear;
if(!['Travel','Excavation','Expedition','History','GM Tools'].includes(prefs.tab))prefs.tab='Travel';prefs.compact=false;prefs.countDays=true;
// Migrate the previous shared guide score into independent manual defaults.
if(!Number.isInteger(Number(prefs.manualVig))||Number(prefs.manualVig)<1||Number(prefs.manualVig)>20)prefs.manualVig=guideVigilant;
if(!['0','1','2','3'].includes(String(prefs.manualBush)))prefs.manualBush=String(prefs.bush);

let pending=game.user.getFlag(NS,orientationKey)||null;
const writePrefs=flagWriter(settingsKey),writePending=flagWriter(orientationKey);
function savePrefs(){return replaying()?Promise.resolve():writePrefs(prefs);}
function savePending(){return replaying()?Promise.resolve():writePending(pending);}
const opt=(pairs,selected)=>pairs.map(([v,l])=>`<option value="${esc(v)}" ${String(v)===String(selected)?'selected':''}>${esc(l)}</option>`).join('');
const simple=(a,selected)=>opt(a.map(v=>[v,titleCase(v)]),selected);
const checked=v=>v?'checked':'';
const actorBushcraft=a=>{const list=Array.from(a?.items??[]);const matches=list.filter(i=>['boon','ability'].includes(i.type)&&(/bushcraft/i.test(String(i.system?.reference??''))||/^bushcraft(?:\s|$)/i.test(String(i.name??''))));if(!matches.length)return 0;return Math.min(3,matches.reduce((total,i)=>{const level=Number(i.system?.level?.value??i.system?.level);return total+(Number.isInteger(level)&&level>=1?level:1);},0));};
const field=(id,label,control)=>`<label for="${id}">${esc(label)}${control}</label>`;
const inp=(id,value,attrs='')=>`<input id="${id}" value="${esc(value??'')}" ${attrs}>`;
const sel=(id,pairs,value)=>`<select id="${id}">${opt(pairs,value)}</select>`;
// Advertise the consequence, not just the label; these cover static and dynamic controls.
const actionTips={
 deathRoll:DEATH_TEST_TOOLTIP,deathManual:DEATH_TEST_TOOLTIP,deathSend:DEATH_TEST_TOOLTIP,
 displaySettings:DISPLAY_HELP,
 actorAudit:'Compare encounter references against world Actors; review and save mappings.',
 encounterConsole:'Open Encounter Console. Enable synchronization in its GM Tools.',
 addCondition:'Save the selected condition and its configured effects for the character.',
 advanceDay:'Complete one downtime day; advance elapsed time and resolve eligible daily effects.',
 autoRoster:'Use Foundry player-owned, assigned and controlled Actors instead of a saved roster.',
 cancelConditionEdit:'Cancel editing without changing the saved condition.',
 cap:'Update the maximum find capacity of the tracked ruin.',
 clearArchives:'Permanently remove archived history after confirmation.',
 clearConditions:'Remove tracked conditions after confirmation; review linked effects first.',
 clearFinds:'Clear recorded finds without deleting awarded Items or changing the ruin capacity.',
 clearHistory:'Clear active expedition records after confirmation; leave archived records intact.',
 clearRecovered:'Remove recovered conditions from the tracker.',
 clearRuins:'Clear saved ruin records after confirmation, without deleting Foundry documents.',
 completeDay:'Finish the generated day once and resolve daily effects.',
 corApply:'Apply corruption now or save a recurring effect using the selected test and amount.',
 corCancel:'Discard unsaved changes to the corruption effect.',
 corEdit:'Load this scheduled corruption effect for editing.',
 corNew:'Start a new corruption effect without changing existing records.',
 daily:'Run or continue the travel-day sequence using the selected guide and location.',
 direct:'Roll the selected table independently of a full adventure day.',
 discard:'Discard unresolved operation steps; completed effects remain.',
 exportHistory:'Export active and archived expedition records to a file.',
 habitat:'Roll an encounter for the selected habitat independently of the day sequence.',
 historyArchives:'Show archived history from GM-only journals.',
 historyNext:'Show the next page of matching expedition records.',
 historyPrev:'Show the previous page of matching expedition records.',
 loot:'Generate the chosen find type and quantity without reducing ruin capacity.',
 master:'Roll the daily event check and resolve its generated events.',
 mis:'Roll a standalone misfortune in the selected context.',
 orient:'Resolve the guide’s orientation test without completing a day.',
 refreshParty:'Refresh the eligible search party and attribute values.',
 resetDay:'Reset displayed day counts without rewinding elapsed recovery time.',
 resetExpedition:'Select saved expedition data to reset; installed documents stay intact.',
 resetOrient:'Clear the pending orientation result so it can be rolled again.',
 resume:'Continue the interrupted operation with its recorded inputs and rolls.',
 ruin:'Discover and track a ruin using the selected region and habitat.',
 scene:'Generate a standalone encounter using the selected context.',
 sceneEnd:'Confirm and clear eligible temporary corruption without advancing time.',
 searchDay:'Resolve the tracked ruin’s next search day and count actual completed time.',
 setDay:'Correct displayed counters without replaying daily effects.',
 stationary:'Roll an additional stationary Discreet test without advancing time.',
 stigmaCancel:'Discard unsaved stigma changes.',
 stigmaSave:'Assign the selected stigma or save changes to its duration and notes.',
 stigmaNew:'Start a new stigma assignment.',
 stigmaEdit:'Load the selected active stigma for editing.',
 stigmaRandom:'Choose a random stigma from the filtered collection.',
 terrain:'Roll special terrain and any configured follow-up dangers.',
 undoRuin:'Restore the immediately preceding ruin selection when still eligible.',
 vengeful:'Roll a vengeful terrain manifestation for the selected region.',
 clearTemp:'Clear the selected character’s temporary corruption after confirmation.',
 conditionApplySelected:'Resolve this condition immediately without advancing expedition time.',
 conditionClearLoss:'Clear the queued fixed attribute loss; use the normal roll next time.',
 conditionManual:'Queue the selected attribute loss for the next eligible test.',
 conditionPause:'Pause or resume automatic resolution of this condition.',
 conditionRecover:'Mark the condition recovered and restore its linked penalties as applicable.',
 conditionRemove:'Remove this condition and reconcile its tracked effects.',
 conditionLink:'Link the condition effects to the native character sheet.',
 conditionUnlink:'Switch the condition to console-only tracking.',
 corPause:'Pause or resume this scheduled corruption effect.',
 corRemove:'Remove this recurring effect without reversing earlier corruption.',
 corRun:'Resolve this scheduled effect now without advancing a day.',
 healthForm:'Edit attributes, Toughness, corruption and tracking mode for this character.',
 toughnessForm:'Heal or damage this character using a fixed amount or die formula.',
 stigmaDelete:'Delete the tracked stigma without changing corruption.',
 stigmaHeal:'Mark the stigma healed without changing corruption.',
 undoAbomination:'Correct the recorded transformation; review restoration values first.',
 clearRuin:'Clear the active ruin selection after checking remaining finds.',
 removeRuin:'Remove this saved ruin record after confirmation.',
 rosterAdd:'Add this exact world Actor to the saved party.',
 rosterRemove:'Remove this Actor from the party; the world Actor is not deleted.',
 rosterOpen:'Open the selected character sheet.',
 selectRuin:'Resume tracking this saved ruin without resetting its finds.',
 showStigmas:'Open Active Stigmas to review the character’s recorded stigmas.',
 newCondition:'Start a new condition assignment.',
 editCondition:'Edit this tracked condition.',
 selectHealth:'Select this character for health and corruption actions.',
 transformationSelect:'Choose or reroll the recorded abomination transformation.'
};
const actionTip=(act,label)=>actionTips[act]||('Open or run '+label+'.');
const encounterModule=()=>game.modules.get('symbaroum-encounter-console');
const encounterAvailable=()=>!!encounterModule()?.active&&typeof encounterModule()?.api?.open==='function';
const encounterStatus=()=>encounterModule()?.api?.integrationStatus?.()??(encounterAvailable()?'Standalone':'Not Connected');
const encounterTip='Helps the GM manage extended encounters. Optionally shares expedition context and party information.';
const integrationHeader=()=>encounterModule()?.active?'<button type="button" id="integrationIndicator" class="ac-icon" data-act="integrationSettings" title="'+esc(encounterStatus()+' — '+encounterTip)+'" aria-label="'+esc(encounterStatus())+'"><i class="fas '+(encounterStatus()==='Integrated'?'fa-link':'fa-unlink')+'"></i></button>':'';
const btn=(act,name,tip='',cls='')=>`<button type="button" data-act="${act}" class="${cls}" title="${esc(tip||actionTip(act,name))}">${esc(name)}</button>`;
const helpPages={displaySettings:'GM-Tools',documentation:'01',automaticExclusions:'Party-Discovery-and-Ownership',itemsAdmin:'Item-Recovery-and-Distribution',maintenance:'Content-Maintenance',occurrence:'Direct-Tables-and-Options',deathTests:'Death-Tests',deathSettings:'Death-Tests',soundSettings:'GM-Tools',encounterIntegration:'Encounter-Console-Integration',actorAudit:'Actor-Link-Audit',dailyConditions:'Conditions',partyHealth:'Party-Health-and-Downtime',corruption:'Corruption-and-Stigmas',corruptionSettings:'Corruption-and-Stigmas',stigmas:'Corruption-and-Stigmas',location:'Unified-Interface-and-Time',orientation:'02',actions:'04',ruin:'Ruins-and-Excavation',party:'05',station:'05b',treasure:'Treasure-Generation-and-Items',direct:'Direct-Tables-and-Options',options:'GM-Tools',expedition:'Understanding-Time-and-Day-Counters',roster:'Party-Discovery-and-Ownership',ruinHistory:'Ruins-and-Excavation',conditions:'Conditions',history:'Chat-Examples',recent:'Chat-Examples'};

const section=(id,label,body,open=true,summary='')=>`<details class="ac-section" data-section="${id}" ${sectionOpen(id,open)}><summary><span>${esc(label)}</span><span class="ac-summary" id="summary-${id}">${summary}</span>${id==='orientation'?'<button type="button" data-act="resetOrient" class="ac-icon" title="Clear Recorded Orientation (does not undo misfortune)" aria-label="Clear Recorded Orientation" hidden><i class="fas fa-rotate-left"></i></button>':''}<button type="button" class="ac-help" data-help="${helpPages[id]??'01'}" title="Open GM User Guide: ${esc(label)}" aria-label="Help: ${esc(label)}">?</button></summary><div class="ac-body">${body}</div></details>`;
const partySelect=()=>opt([['auto','Automatic — Best Guide'],['manual','Manual Guide'],...partyActors().filter(a=>eligibleActivity(a.uuid)).map(a=>[pcKey(a),a.name])],prefs.guide);
const requiredBushcraft=(reg,hab,req)=>Number(req)||(hab==='Underworld'?3:reg==='Bright'?1:reg==='Wild'?2:3);
const requiredBushcraftLabel=(reg,hab)=>`${['','I','II','III'][requiredBushcraft(reg,hab,0)]} (${hab==='Underworld'?'Underworld':reg+' Davokar'}) — Automatic`;

const bushcraftPenalty=(required,actual)=>Math.max(0,required-actual)===1?3:required-actual>=2?5:0;
function bestOrientationGuide(root){
 const get=id=>root.querySelector('#'+id)?.value??'',req=requiredBushcraft(get('reg'),get('hab'),get('req')),mod=Number(get('mod'));
 return partyActors().filter(a=>eligibleActivity(a.uuid)).map(a=>{
  const v=vigilant(a),b=actorBushcraft(a);
  return {key:pcKey(a),name:a.name,v,b,target:v+mod-bushcraftPenalty(req,b),qualified:b>=req};
 }).filter(g=>g.b>0&&Number.isInteger(g.v)&&g.v>=1&&g.v<=20)
 .sort((a,b)=>b.target-a.target||Number(b.qualified)-Number(a.qualified)||b.b-a.b||b.v-a.v||a.name.localeCompare(b.name)||a.key.localeCompare(b.key))[0];
}
function recordManualGuide(root){
 const v=Number(root.querySelector('#vig')?.value),b=root.querySelector('#bush')?.value;
 if(Number.isInteger(v)&&v>=1&&v<=20)prefs.manualVig=v;
 if(['0','1','2','3'].includes(String(b)))prefs.manualBush=String(b);
}
function syncAutomaticGuide(root){
 const guide=root.querySelector('#guide'),vig=root.querySelector('#vig'),bush=root.querySelector('#bush');
 const automatic=guide.value==='auto';
 vig.readOnly=automatic;bush.disabled=automatic;
 if(!automatic){delete guide.dataset.autoKey;delete guide.dataset.autoName;return;}
 const selected=bestOrientationGuide(root);
 guide.dataset.autoKey=selected?.key??'';
 guide.dataset.autoName=selected?.name??'';
 vig.value=selected?String(selected.v):'';
 bush.value=String(selected?.b??0);
 return selected;
}
function changeGuide(root){
 const guide=root.querySelector('#guide'),vig=root.querySelector('#vig'),bush=root.querySelector('#bush');
 // The input fields still show the previous selection here.
 if(prefs.guide==='manual')recordManualGuide(root);
 if(guide.value==='manual'){
  vig.value=String(prefs.manualVig);bush.value=String(prefs.manualBush);
 } else if(guide.value!=='auto'){
  const a=partyActors().find(a=>pcKey(a)===guide.value);
  vig.value=String(a?vigilant(a)??'':'');bush.value=String(actorBushcraft(a));
 }
 syncAutomaticGuide(root);
}

const tableChoices=Object.keys(DATA).map(key=>[key,titleCase(key)]).sort((a,b)=>a[1].localeCompare(b[1]));
const poolOptions=filter=>{const f=String(filter??'').trim().toLowerCase();return opt(tableChoices.filter(([,label])=>label.toLowerCase().includes(f)),prefs.pool);};
let selectedHealth=null,editingCondition=null,editingCorruption=null,editingStigma=null;
const selectedClass=(value,key)=>value===key?' ac-selected':'';
const portraitMarkup=(a,chatMode=false)=>{const img='<img loading="lazy" src="'+esc(safePortrait(a))+'" alt="" style="width:24px;height:24px;object-fit:cover;flex:none;border-radius:3px">';return a?.uuid?(chatMode?'<a data-ac-actor="'+esc(a.uuid)+'" title="Open Character Sheet: '+esc(a.name)+'">'+img+'</a>':'<button type="button" class="ac-thumb fixed" data-act="rosterOpen" data-id="'+esc(a.uuid)+'" title="Open Character Sheet: '+esc(a.name)+'" aria-label="Open Character Sheet">'+img+'</button>'):img;};
const actorThumb=a=>portraitMarkup(a);
const cardThumb=(cardId,img,chatMode=false)=>{const art='<img src="'+esc(img||'icons/svg/book.svg')+'" alt="" style="width:30px;height:30px;object-fit:cover;border-radius:3px">';return cardId?(chatMode?'<a data-ac-card="'+esc(cardId)+'" title="Open Journal">'+art+'</a>':'<button type="button" class="ac-thumb fixed" data-card="'+esc(cardId)+'" title="Open Journal" aria-label="Open Journal">'+art+'</button>'):art;};
const selectRow=(act,key,name)=>' tabindex="0" role="button" data-select-act="'+esc(act)+'" data-select-id="'+esc(key)+'" aria-label="'+esc(name)+'"';
const rosterHTML=()=>partyActors().map(a=>'<div style="display:grid;grid-template-columns:34px minmax(0,1fr) minmax(95px,28%) auto;align-items:center;gap:5px;padding:3px 0;border-bottom:1px solid #aaa6">'+actorThumb(a)+'<b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="'+esc(a.name)+'">'+esc(a.name)+'</b><select style="min-width:0;width:100%" data-party-status="'+esc(a.uuid)+'" aria-label="Participation status">'+opt(['Active','Recovering','Absent','Incapacitated','Abomination',...(statusOf(a.uuid)==='Dead'?['Dead']:[])].map(v=>[v,v]),statusOf(a.uuid))+'</select><button type="button" class="fixed" data-act="rosterRemove" data-id="'+esc(a.uuid)+'">Remove</button></div>').join('')||'<p>No party members. Search to add an Actor.</p>';
const rosterSearchHTML=q=>{q=String(q??'').trim().toLowerCase();if(!q)return '';const actors=collectActors(),selected=new Set(partyActors(actors).map(a=>a.uuid));return rosterMatches(game.actors,q,[...selected],canvas?.scene?.tokens?.contents??[]).map(a=>'<div class="ac-row">'+actorThumb(a)+'<div class="grow"><b>'+esc(a.name)+'</b><small style="display:block;overflow-wrap:anywhere">'+esc(a.folder?.name??'World Actors')+' · '+esc(a.uuid)+'</small></div><button type="button" class="fixed" data-act="rosterAdd" data-id="'+esc(a.uuid)+'">Add</button></div>').join('')||'<p>No matching Actors.</p>';};
const findFamily=/^(Curiosities|Mystical Treasures|Artifacts|Books|Debris|Monster Trophies)(?:$|[ :])/;
const isFindRecord=e=>e.kind==='result'&&(findFamily.test(e.pool??'')||findFamily.test(e.cardId??''));
const findLeft=n=>n===0?'No finds left':n+' '+(n===1?'find':'finds')+' left';
const ruinEntry=s=>DATA.Ruins?.find(x=>x.cardId===s?.cardId||x.n===s?.name);
const entryTitle=(cardId,title)=>cardId?'<a href="#" data-card="'+esc(cardId)+'" title="Open Journal: '+esc(title)+'" style="font-weight:bold;color:#31583f;text-decoration:underline">'+esc(title)+'</a>':esc(title);
const ruinTitle=s=>entryTitle(ruinEntry(s)?.cardId,s.name);
const ruinSummary=s=>(s.day??0)+' site search '+((s.day??0)===1?'day':'days')+' · '+(s.recovered??'?')+'/'+(s.total??'?')+' recovered · '+findLeft(s.remaining)+' · Last search: '+(s.lastFinds==null?'—':s.lastFinds+' '+(s.lastFinds===1?'Find':'Finds'));
const ruinsHTML=()=>expedition.ruins.slice().reverse().sort((a,b)=>Number(b.id===expedition.activeRuin)-Number(a.id===expedition.activeRuin)).map(r=>`<div class="ac-row ac-saved-ruin ${r.id===expedition.activeRuin?'ac-selectable ac-selected':''}"><div class="grow"><b>${ruinTitle(r.site)}</b><div class="ac-summary-text ${r.site.remaining===0?'ac-exhausted-text':'ac-remaining-text'}">${ruinSummary(r.site)}</div></div><div class="ac-saved-ruin-actions">${r.id===expedition.activeRuin?'<b>Active</b>':`<button type="button" class="fixed" data-act="selectRuin" data-id="${esc(r.id)}">Activate</button>`}<button type="button" data-act="removeRuin" data-id="${esc(r.id)}" class="ac-remove-icon ac-destructive" title="Remove Ruin" aria-label="Remove Ruin"><i class="fas fa-trash-can" aria-hidden="true"></i></button></div></div>`).join('')||'<p>No ruin tracked — Generate a Ruin in Adventure to begin.</p>';
let historyQuery='',historyKind='',historyActor='',historySource='',historyIncludeArchives=false;
const historyActorOf=e=>e.actorUuid??e.detail?.actorUuid??null;
const historySourceOf=e=>e.source??(e.kind==='result'?'Legacy / unspecified':e.kind==='condition'?'Condition activity':titleCase(e.kind??'Other'));
const filterHistory=()=> (historyIncludeArchives?completeHistory():expedition.history).filter(e=>(!historyKind||e.kind===historyKind)&&(!historyActor||historyActorOf(e)===historyActor)&&(!historySource||historySourceOf(e)===historySource)&&(!historyQuery||JSON.stringify(e).toLowerCase().includes(historyQuery.toLowerCase())));
const cardArt=new Map(Object.values(DATA).flat().map(x=>[x.cardId,x.img]).filter(x=>x[1]));for(const e of corruptionLibrary)cardArt.set(e.cardId,e.img);
const resultHTML=(recent=false)=>{const list=(recent?expedition.history.filter(e=>e.kind==='result'&&(isFindRecord(e)||/forest|water|Mountain|Underworld|Settlements|Ruins|Vengeful Terrain/i.test(e.pool))):filterHistory()).slice().reverse().slice(recent?0:historyPage*20,recent?12:(historyPage+1)*20);return list.map(e=>{const uuid=historyActorOf(e),a=actorByUUID(uuid),who=a?actorThumb(a)+'<small>'+esc(a.name)+'</small>':uuid?'<small>'+esc(e.actorName??uuid)+'</small>':'';return '<div class="ac-row ac-history-entry">'+(e.cardId?cardThumb(e.cardId,e.img??cardArt.get(e.cardId)):'')+'<div class="grow"><div class="ac-row ac-history-title"><b>'+esc(e.title??e.kind)+'</b>'+who+'</div><div class="ac-summary-text">Expedition Day '+esc(e.day)+' · '+esc(historySourceOf(e))+' · '+esc(e.pool??e.kind)+(e.total==null?'':' · Roll '+esc(e.total))+'</div>'+(e.detail?'<small>'+esc(e.detail.summary??'')+'</small>':'')+'</div>'+(e.messageId?'<button type="button" class="fixed" data-chat="'+esc(e.messageId)+'" title="View original chat result">Chat</button>':'')+'</div>';}).join('')||'<p>No recorded results.</p>';};
const activeCondition=c=>!!c&&['Active','Recovering'].includes(c.status);
const conditionDisease=type=>['Weak Disease','Moderate Disease','Strong Disease','Spite Sickness'].includes(type);
const sheetAttribute=(type,attr='Strong')=>type==='Spite Sickness'?'cunning':conditionDisease(type)?'strong':String(attr).toLowerCase();
// World Actor UUIDs resolve directly through Foundry's Collection; test/legacy arrays
// still work without materializing a copy of the entire world Actor list.
const actorByUUID=uuid=>{
 if(!/^Actor\.[A-Za-z0-9]+$/.test(uuid??''))return null;
 if(typeof game.actors?.get==='function'){const a=game.actors.get(uuid.slice(6));return a?.uuid===uuid?a:null;}
 if(actorIndex?.has(uuid))return actorIndex.get(uuid);
 for(const a of game.actors??[])if(a.uuid===uuid)return a;
 return null;
};
// Only the verified Symbaroum world Actor schema is writable.
const supportsConditionSheet=(a,type,attr)=>!!(game.system?.id==='symbaroum'&&a&&/^Actor\.[^.]+$/.test(a.uuid??'')&&a.isOwner!==false&&Number.isFinite(a.system?.attributes?.[sheetAttribute(type,attr)]?.temporaryMod)&&Number.isInteger(a.system?.attributes?.[sheetAttribute(type,attr)]?.total)&&a.effects&&typeof a.createEmbeddedDocuments==='function'&&typeof a.updateEmbeddedDocuments==='function'&&typeof a.deleteEmbeddedDocuments==='function');
const actorOptions=(actors,value='')=>opt([['','Choose Character Sheet…'],...actors.map(a=>[a.uuid,a.name])],value);
const toughnessPath='system.health.toughness.value';
const supportsToughnessSheet=a=>!!(game.system?.id==='symbaroum'&&validConditionActor(a)&&a.isOwner!==false&&typeof a.update==='function'&&Number.isSafeInteger(a.system?.health?.toughness?.value)&&a.system.health.toughness.value>=0&&Number.isSafeInteger(a.system.health.toughness.max)&&a.system.health.toughness.max>0);
function parseToughnessDamage(mode,raw,apply=false,actorUuid=''){
 if(mode==='none')return null;
 if(mode==null)mode=/^\s*\d+\s*$/.test(String(raw))?'fixed':'roll';
 const value=String(raw??'').trim().toLowerCase().replace(/\s+/g,'');
 let formula;
 if(mode==='fixed'&&/^\d+$/.test(value)&&Number(value)>=0&&Number(value)<=1000)formula=String(Number(value));
 else if(mode==='roll'){
   const m=/^(\d*)d(\d+)([+-]\d+)?$/.exec(value);
   if(m){const n=Number(m[1]||1),sides=Number(m[2]),mod=Number(m[3]||0);
     if(n>=1&&n<=100&&sides>=2&&sides<=1000&&Math.abs(mod)<=1000&&n*sides+mod>=1&&n*sides+mod<=1000)formula=n+'d'+sides+(mod>0?'+'+mod:mod<0?String(mod):'');
   }
 }
 if(!formula)throw Error('Enter fixed damage 1–1000 or a bounded dice expression such as 1d4 or 2d6+1 (maximum possible damage 1000).');
 return {mode,formula,apply:!!apply,...(apply?{actorUuid}: {})};
}
function toughnessSummary(c){
 const d=c.toughnessDamage;
 return d&&d.mode!=='none'?esc(d.formula)+' / Day · '+(d.apply?'Apply to Sheet':'Chat Only'):'None';
}
const validConditionActor=a=>!!a&&/^Actor\.[A-Za-z0-9]+$/.test(a.uuid??'');
// A present explicit UUID always wins. Never guess between duplicate names or
// silently rebind a record whose original Actor was deleted.
function rememberConditionActor(c){
 const uuid=c.sheetLink?.actorUuid||c.actorUuid;
 if(uuid){c.actorUuid=uuid;const a=actorByUUID(uuid);return validConditionActor(a)?a:null;}
 let match=null;
 for(const a of game.actors??[])if(validConditionActor(a)&&a.name===c.name){if(match)return null;match=a;}
 if(!match)return null;
 c.actorUuid=match.uuid;return match;
}
async function conditionChatHeader(c,actor){
 const name=actor?.name??c.name;
 const tooltip=actor?'UUID: '+actor.uuid:'';
 let label=esc(name),img='icons/svg/mystery-man.svg';
 if(actor){
   const path=typeof actor.img==='string'?actor.img.trim():'';
   if(path&&!/^(?!https?:)[a-z][a-z0-9+.-]*:/i.test(path)&&!/^\/\//.test(path)&&!/\.(?:webm|mp4|ogv)(?:[?#]|$)/i.test(path))img=path;
   // Use Foundry's native link rather than a custom sheet-opening handler.
   try{
     const editor=foundry.applications.ux.TextEditor?.implementation??globalThis.TextEditor;
     const markup=`@UUID[${actor.uuid}]{${esc(name.replace(/[{}]/g,''))}}`;
     label=await editor.enrichHTML(markup,{async:true});
     const template=document.createElement('template');template.innerHTML=label;
     const anchor=template.content.querySelector?.('a.content-link');
     if(anchor){anchor.setAttribute('title',tooltip);anchor.setAttribute('data-tooltip',tooltip);label=template.innerHTML;}
   }catch{label=esc(name);}
 }
 const hover=tooltip?` title="${esc(tooltip)}" data-tooltip="${esc(tooltip)}"`:'';
 return `<div style="display:flex;align-items:center;gap:7px;margin-bottom:5px;">${portraitMarkup(actor,true)}<div style="min-width:0;overflow-wrap:anywhere;"><b><span${hover}>${label}</span> — <a data-ac-condition-type="${esc(c.type)}" draggable="true" title="Drag to a character sheet to configure assignment" style="text-decoration:underline">${esc(c.type)}</a> · Condition Day ${c.day}</b><br><small>Expedition Day ${currentDay()}</small></div></div>`;
}
const conditionLossChoices=c=>c?.status==='Active'?(c.type==='Strong Disease'?[1,2]:c.type==='Weak Disease'?[0,1]:['Moderate Disease','Spite Sickness'].includes(c.type)?[0,1,2]:[]):[];
const groupState=new Map(Object.entries(game.user.getFlag(NS,'conditionGroupStates')??{}));
const groupRecords=(kind,rows,render)=>{const groups=new Map();for(const r of rows){const k=r.actorUuid||r.name;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}return [...groups].map(([uuid,items])=>{const key=kind+':'+uuid;return '<details class="ac-pc-group" data-pc-group="'+esc(key)+'" '+(groupState.get(key)!==false?'open':'')+'><summary>'+actorThumb(actorByUUID(uuid))+'<b>'+esc(actorByUUID(uuid)?.name??items[0].name??uuid)+'</b> '+(actorByUUID(uuid)?sheetIcon(uuid):'')+'<small class="ac-summary">'+items.length+'</small></summary>'+items.map(render).join('')+'</details>';}).join('');};
const conditionsHTML=()=>{const partyIds=new Set(partyActors().map(a=>a.uuid));return groupRecords('conditions',expedition.conditions,c=>{
 const active=activeCondition(c),a=actorByUUID(c.actorUuid);
 const summary=esc(c.status)+(c.paused?' · Paused':'')+(c.oneTime?' · One-Time':'')+(c.pendingLoss!=null?' · Next Day: Loss '+c.pendingLoss:'');
 return '<details class="ac-condition-card ac-condition-record'+selectedClass(editingCondition,c.id)+'" data-pc-group="'+esc('condition:'+c.id)+'" '+(groupState.get('condition:'+c.id)!==false?'open':'')+'><summary><b>'+esc(c.type)+'</b><small class="ac-summary">'+summary+'</small><button type="button" class="fixed" data-act="editCondition" data-select-act="editCondition" data-select-id="'+esc(c.id)+'" data-id="'+esc(c.id)+'" title="Edit this condition">Edit</button></summary><div class="ac-summary-text">Condition Day '+esc(c.day)+' · '+esc(c.attribute||'GM tracked')+(c.score==null?'':' '+esc(c.score)+' / '+esc(c.initial))+(c.actorUuid&&!partyIds.has(c.actorUuid)?' · Not in party':'')+'</div>'+(c.notes?'<small class="ac-condition-notes">'+esc(c.notes)+'</small>':'')+'</details>';

 })||'<p>No tracked conditions.</p>';};
const selectedConditionActions=()=>{const c=expedition.conditions.find(x=>x.id===editingCondition);if(!c)return '';const id=esc(c.id),losses=conditionLossChoices(c),pendingLoss=losses.includes(c.pendingLoss)?c.pendingLoss:null,partyIds=new Set(partyActors().map(a=>a.uuid));
 return '<div class="ac-condition-actions">'+(activeCondition(c)?stigmaButton('Apply Now','conditionApplySelected',c.id)+(losses.length?'<div class="ac-condition-manual"><select data-condition-loss="'+id+'" aria-label="Next Day Outcome"><option value="auto"'+(pendingLoss===null?' selected':'')+'>Automatic Roll</option>'+losses.map(n=>'<option value="'+n+'"'+(pendingLoss===n?' selected':'')+'>Manual Loss: '+n+'</option>').join('')+'</select>'+stigmaButton('Queue Loss','conditionManual',c.id)+'</div>'+(pendingLoss===null?'':stigmaButton('Restore Automatic Roll','conditionClearLoss',c.id)):'')+stigmaButton(c.paused?'Resume':'Pause','conditionPause',c.id)+stigmaButton('Mark Recovered','conditionRecover',c.id):'')+stigmaButton('Remove','conditionRemove',c.id)+'</div>';};
const caps=()=>site?.total??site?.remaining??'';
// The Travel and Excavation panels share the same status but have separate actions.
const ruinCard=(s,travel=false)=>{
 if(!s)return '';
 const exhausted=s.remaining===0;
 return `<div class="ac-ruin-card ${exhausted?'exhausted':''}"><i class="fas fa-landmark" aria-hidden="true"></i><div class="ac-ruin-text"><div class="ruin-name">${ruinTitle(s)} — <span class="status">${findLeft(s.remaining)}</span></div><div class="ac-summary-text">${esc(s.region??'Unknown Region')} Davokar • ${esc(titleCase(s.habitat??'Unknown Habitat'))} • Day ${s.day??0} • ${s.remaining}/${s.total??'?'} Finds Remaining</div></div><div class="ac-ruin-actions">${travel?`<button type="button" data-ui="goExcavation" title="Open Exploration">Explore</button>`:''}<button type="button" data-act="clearRuin" class="ac-icon" title="Clear Ruin" aria-label="Clear Ruin"><i class="fas fa-trash-can"></i></button></div></div>`;
};
const ATTRS=['Accurate','Cunning','Discreet','Persuasive','Quick','Resolute','Strong','Vigilant'];
const conditionForm=()=>`<div class="ac-grid"><label>Character<div class="ac-row ac-person-field"><span id="condPortrait"></span><select id="condName" class="grow">${actorOptions(partyActors().filter(validConditionActor))}</select></div></label><label>Condition<select id="condType">${opt([['Weak Disease','Weak Disease'],['Moderate Disease','Moderate Disease'],['Strong Disease','Strong Disease'],['Spite Sickness','Spite Sickness'],['Glint Infestation','Glint Infestation'],['Spite Infestation','Spite Infestation'],['Other','Other / GM Tracked']],'Weak Disease')}</select></label><div class="ac-span ac-grid"><label>Test Attribute<select id="condTest">${simple(['None',...ATTRS],'Strong')}</select></label><label>Test Modifier<input id="condMod" type="number" value="0" min="-20" max="20"></label></div><div class="ac-span ac-notice"><label><input type="checkbox" id="condAffectsAttr" checked>Affects Attribute</label><div id="condAttrFields" class="ac-grid ac-attr-grid"><label title="Attribute affected by this condition"><select aria-label="Affected Attribute" id="condAttr">${simple(ATTRS,'Strong')}</select></label><label>Current Attribute Score<input id="condScore" type="number" min="0" max="20"></label><label id="condLossField">Attribute Loss<input id="condLoss" value="1" placeholder="1 or 1d4"></label><label id="condLossTriggerField">Loss Trigger<select id="condLossTrigger">${opt([['fail','Failed Test'],['daily','Every Active Day']],'fail')}</select></label></div></div><div class="ac-span ac-notice"><label><input type="checkbox" id="condAffectsTough">Affects Toughness</label><div id="condToughFields" class="ac-grid" hidden><label>Current Toughness<input id="condToughNow" type="number" readonly></label><label>Maximum Toughness<input id="condToughMax" type="number" readonly></label><label>Toughness Loss<input id="condToughLoss" value="1d4" placeholder="2 or 1d4"></label><label>Loss Trigger<select id="condToughTrigger">${opt([['daily','Every Active Day'],['fail','Failed Test']],'daily')}</select></label></div></div><label class="ac-span">Notes / Treatment / Deadline<input id="condNotes"></label></div><div id="condTracking" hidden></div><input id="condApplySheet" type="checkbox" hidden><div class="ac-grid"><label>On Assignment<select id="condTiming"><option value="daily">Track — Starting Next Day</option><option value="now">Apply Immediately — Once Only</option><option value="both">Apply Immediately and Track Daily</option></select></label><label>Infection<select id="condExposure"><option value="established">Infection Established / GM Confirmed</option><option value="test">Exposure Test — Strong or Cunning</option></select></label></div><label><input id="condReveal" type="checkbox" ${checked(prefs.autoRevealConditions)}>Reveal to Player</label><div class="ac-grid ac-editor-actions">${btn('addCondition','Add Condition','','ac-primary')}${btn('cancelConditionEdit','Cancel Edit')}</div>`;
const content=`<div class="sym-adventure-console ac" aria-label="Symbaroum Adventure Console"><style>
.ac .ac-help{width:21px!important;min-width:21px!important;height:21px;min-height:21px;flex:none;padding:0;font-weight:700}.ac.compact-mode .ac-summary-text,.ac.compact-mode .ac-footer{font-size:10px!important}.ac.compact-mode .ac-body{gap:3px;padding:3px 5px}.ac.compact-mode .ac-section{margin:2px 0}.ac.compact-mode summary{min-height:23px;padding:2px 5px}.ac.compact-mode .ac-tabs{margin-bottom:2px}.ac{font-family:inherit;font-size:13px;line-height:1.25;padding:4px;box-sizing:border-box;max-width:100%;min-width:0}.ac *{box-sizing:border-box}.ac [hidden]{display:none!important}.ac label,.ac button,.ac select,.ac input,.ac summary,.ac td,.ac th,.ac p,.ac small{font-size:13px!important;line-height:1.25}.ac input,.ac select,.ac button{height:28px;min-height:28px;max-width:100%;margin:0;border-radius:4px;box-sizing:border-box}.ac button{padding:3px 7px;white-space:normal;cursor:pointer;line-height:1.15}.ac button:disabled{opacity:.55;cursor:default}.ac input,.ac select{width:100%;padding:2px 5px}.ac input[type=checkbox]{width:15px;height:15px;min-height:15px;vertical-align:middle;flex:none;margin-right:5px}.ac .ac-primary{background:#315a40;color:#fff;font-weight:700;min-height:33px;height:33px;border:1px solid #254b32;width:100%;}.ac .ac-header,.ac-row,.ac-tabs{display:flex;align-items:center;gap:6px;min-width:0}.ac .ac-header{margin:0 0 5px;justify-content:flex-end}.ac .ac-icon{width:29px;min-width:29px;padding:0;flex:none}.ac .ac-tabs{margin-bottom:5px}.ac .ac-tabs button{flex:1;font-weight:700;min-width:0}.ac .ac-tabs button[aria-selected=true]{background:#315a40;color:white;border-color:#315a40}.ac .ac-badge{font-size:11px;display:inline-block;padding:1px 5px;margin-left:4px;border-radius:8px;background:#315a40;color:#fff;vertical-align:middle}.ac .ac-badge.exhausted{background:#842e2e}.ac .ac-section{margin:4px 0;border:1px solid #8b795f;border-radius:4px;padding:0;overflow:hidden}.ac summary{display:flex;align-items:center;gap:5px;list-style:none;cursor:pointer;font-weight:700;background:rgba(139,121,95,.13);padding:5px 6px;min-height:27px}.ac summary::-webkit-details-marker{display:none}.ac summary::before{content:'▸';font-size:13px;margin-right:1px}.ac details[open]>summary::before{content:'▾'}.ac-summary{margin-left:auto;font-weight:400;font-size:11px;text-align:right;overflow-wrap:anywhere}.ac .ac-body{padding:5px 6px;display:grid;gap:5px}.ac-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:5px 8px;align-items:end}.ac label{display:block;min-width:0;margin:0}.ac label>input:not([type=checkbox]),.ac label>select{display:block;margin:2px 0 0}.ac .ac-span{grid-column:1/-1}.ac .ac-row>*{min-width:0}.ac .ac-row>.grow{flex:1;min-width:0}.ac .ac-row>.fixed{flex:none}.ac .ac-row>button.fixed{width:auto!important;min-width:0!important;flex:0 0 auto!important}.ac .ac-row.align-end{align-items:end}.ac .ac-row.align-end label{padding:0}.ac .ac-summary-text{font-size:11px;margin:0;color:inherit;opacity:.88}/* The Foundry/system button defaults can be width:100% even in flex rows.
 * Own the tracks and explicitly size the controls so text never collapses. */
.ac #expeditionDayTop{font-size:18px!important;font-weight:800!important;line-height:1.2;flex:1 1 auto;min-width:0;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.ac #travelRuin,.ac #excavationRuin{container-type:inline-size;min-width:0;width:100%}
.ac .ac-ruin-card{display:grid;grid-template-columns:16px minmax(0,1fr) max-content;align-items:center;gap:6px;background:#f5e9cc;color:#302820;border:1px solid #ad9461;border-radius:4px;padding:5px 6px;margin:4px 0;min-width:0}
.ac .ac-ruin-card.exhausted{background:#f8e1e1;border-color:#a85b5b}
.ac .ac-ruin-card .status{font-weight:700;color:#285b3b}
.ac .ac-ruin-card.exhausted .status{color:#842e2e}
.ac .ac-ruin-card .ac-ruin-text{min-width:0;white-space:normal;word-break:normal;overflow-wrap:break-word}
.ac .ac-ruin-card .ruin-name{font-size:13px;font-weight:700}
.ac .ac-ruin-card .ac-ruin-actions{display:flex;align-items:center;justify-content:flex-end;gap:5px;min-width:0;width:max-content;max-width:100%}
.ac .ac-ruin-card button{color:#302820;background:rgba(255,255,255,.4);border:1px solid #9e8864;width:auto!important;min-width:0!important;flex:0 0 auto!important;white-space:nowrap}
.ac .ac-ruin-card .ac-icon{width:29px!important;min-width:29px!important;max-width:29px;padding:0}
@container (max-width:340px){
  .ac .ac-ruin-card{grid-template-columns:16px minmax(0,1fr)}
  .ac .ac-ruin-card .ac-ruin-actions{grid-column:2;justify-self:end}
}
.ac .ac-bar{height:6px;border-radius:4px;background:rgba(120,112,98,.25);overflow:hidden}.ac .ac-bar>div{height:100%;background:#a58a50}.ac .ac-compact{display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap}.ac table{width:100%;border-collapse:collapse;margin:0;table-layout:fixed}.ac td,.ac th{padding:2px 3px;overflow-wrap:anywhere;text-align:left}.ac .ac-party th:nth-child(1){width:30%}.ac .ac-party th:nth-child(2),.ac .ac-party th:nth-child(3){width:15%}.ac .ac-party th:nth-child(4){width:40%}.ac .ac-party input,.ac .ac-party select{width:100%!important;min-width:0}.ac .ac-mode button[aria-pressed=true]{background:#315a40;color:white}.ac .ac-mode button{flex:1}.ac .ac-notice{border-left:3px solid #315a40;background:rgba(49,90,64,.1);padding:4px 6px}.ac .ac-notice.warn{border-color:#aa6b25}.ac #status{font-size:11px;margin:3px 0 0;min-height:0;overflow-wrap:anywhere}.ac .ac-ops label{display:flex;align-items:flex-start;gap:3px}.ac .ac-ops label:has(>select),.ac .ac-ops label:has(>input:not([type=checkbox])){display:block}.ac .ac-ops input[type=checkbox]{margin:1px 2px 0 0}.ac .ac-ops{gap:6px}.ac #stationPreview{font-size:12px}.ac .ac-footer{font-size:10px;opacity:.8}.ac .ac-clear-symbol{font-size:14px}.ac .ac-inline-buttons button{flex:1} .ac .ac-panel{min-width:0}
.ac .ac-history-actions{flex-wrap:wrap;gap:5px;margin-bottom:5px}
.ac .ac-history-actions button{flex:1 1 145px;min-width:0;white-space:normal;height:auto;min-height:28px}
.ac .ac-destructive{color:#842e2e;border-color:#a56b6b}
.ac .ac-history-actions button[data-act="exportHistory"]{flex-basis:100%}
.ac .ac-saved-ruin{flex-wrap:wrap;gap:5px;min-width:0}
.ac .ac-saved-ruin .grow{min-width:100px;overflow-wrap:anywhere}
.ac .ac-saved-ruin-actions{display:flex;align-items:center;gap:5px;flex:0 0 auto}
.ac .ac-saved-ruin-actions button{flex:0 0 auto!important;width:auto!important;min-width:0}
.ac .ac-saved-ruin-actions .ac-remove-icon{width:28px!important;min-width:28px!important;max-width:28px;padding:0}
.ac .ac-exhausted-text{color:#842e2e}.ac .ac-remaining-text{color:#315a40}
/* Each condition owns its control sizes. Never put a full-width select
 * in the shared flex-1 button row: Foundry and system themes can otherwise
 * shrink the adjacent buttons until their labels overlap. */
.ac .ac-condition-record{padding:0!important;border:1px solid #b6b29e}.ac .ac-condition-record>summary{min-height:26px;padding:2px 4px;gap:4px}.ac .ac-condition-record>summary button{width:auto!important;min-width:35px!important;min-height:23px;height:23px;flex:none;padding:1px 7px}.ac .ac-condition-record>div,.ac .ac-condition-record>small{padding:3px 6px}.ac #conditionList{display:grid;gap:6px;min-width:0;max-width:100%}
.ac .ac-condition-card{min-width:0;max-width:100%;padding:6px 8px;border-radius:3px;overflow-wrap:anywhere}
.ac .ac-condition-name,.ac .ac-condition-notes{display:block;min-width:0;overflow-wrap:anywhere}
.ac .ac-condition-notes{margin-top:3px;white-space:pre-wrap}
.ac .ac-condition-actions,.ac .ac-condition-manual{display:flex;align-items:center;flex-wrap:wrap;gap:5px;min-width:0;max-width:100%}
.ac .ac-condition-actions{margin-top:6px}
.ac .ac-condition-manual{flex:0 1 auto}
.ac .ac-condition-actions button{flex:0 0 auto!important;width:auto!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:28px;white-space:normal!important;overflow-wrap:normal;line-height:1.2}
.ac .ac-condition-manual select{flex:0 0 140px!important;width:140px!important;min-width:0!important;max-width:100%!important;height:28px}
.ac.compact-mode #conditionList{gap:4px}
.ac.compact-mode .ac-condition-card{padding:4px 6px}
.ac.compact-mode .ac-condition-actions{gap:4px;margin-top:4px}
.ac #dayCountsTop{margin-bottom:6px}.ac .ac-health-card{padding:4px 5px;border-bottom:1px solid #a99d87}.ac .ac-vital{display:grid;grid-template-columns:75px 1fr 45px;align-items:center;gap:4px;font-size:11px;margin:3px 0}.ac .ac-vital .ac-track{position:relative;background:#d5d1c6;height:10px;border-radius:3px;display:flex}.ac .ac-health-actions{display:flex;gap:4px;flex-wrap:wrap}.ac .ac-health-actions button{font-size:11px!important;height:24px;min-height:24px}.ac .ac-stigma-icon{color:#795779!important;min-height:23px;height:23px;width:auto}.ac .ac-stigma-row{display:flex;align-items:center;gap:6px;padding:4px;border-bottom:1px solid #bbb09c}.ac .ac-stigma-row img{width:34px;height:34px;object-fit:cover}.ac .ac-stigma-row .grow{flex:1}.ac .ac-threshold{position:absolute;left:50%;height:15px;top:-2px;border-left:2px solid #b35c27}.ac .ac-threshold-label{font-size:10px;color:#a65332;text-align:center}.ac #partyHealthList .ac-vital{margin-top:6px}
 .ac .ac-grid{align-items:start}.ac .ac-grid>label,.ac label:has(>select),.ac label:has(>input:not([type=checkbox])){display:flex;flex-direction:column;align-items:stretch;gap:2px;margin:0;min-width:0}.ac .ac-person-field{height:32px;align-items:center;gap:5px}.ac .ac-person-field>span{width:32px;flex:0 0 32px;height:32px}.ac .ac-grid>label>select,.ac .ac-grid>label>input:not([type=checkbox]){height:32px;margin:0}.ac .ac-check-row{display:flex;align-items:center;gap:5px;min-height:32px}.ac .ac-thumb{display:inline-flex!important;align-items:center;justify-content:center;padding:0!important;border:0!important;background:none!important;width:32px!important;min-width:32px!important;height:32px!important;min-height:32px!important;flex:0 0 32px!important;margin:0!important}.ac .ac-thumb img{max-width:32px;max-height:32px}.ac .ac-selectable{cursor:pointer;border:1px solid transparent;border-radius:3px;padding:4px}.ac .ac-selectable.ac-selected{border-color:#68855c;background:#cbd8bf;color:#263324}.ac .ac-selectable:focus-visible{outline:2px solid #68855c}.ac .ac-health-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}.ac .ac-health-actions button{min-width:0;white-space:normal;height:auto;min-height:28px}.ac .ac-history-title{flex-wrap:wrap;gap:3px}.ac .ac-history-title .ac-thumb,.ac .ac-history-title .ac-thumb img{width:20px!important;min-width:20px!important;height:20px!important;min-height:20px!important;flex-basis:20px!important}.ac .ac-pc-cell{gap:4px}.ac .ac-pc-cell .ac-thumb,.ac .ac-pc-cell .ac-thumb img{width:25px!important;min-width:25px!important;height:25px!important;min-height:25px!important;flex-basis:25px!important}.ac .ac-stigma-row{display:block}.ac .ac-stigma-row .ac-row{flex-wrap:wrap}

.ac .ac-editing{display:block;overflow-wrap:anywhere;margin:5px 0 1px}
.ac .ac-editor-actions>button:only-of-type,.ac .ac-editor-actions>button:not([hidden]):first-child:has(+button[hidden]){grid-column:1/-1}
.ac .ac-person-field>button[data-act="stigmaRandom"]{width:30px!important;min-width:30px!important;max-width:30px!important;flex:0 0 30px!important;padding:0!important;height:30px!important;display:flex;align-items:center;justify-content:center}.ac .ac-person-field:has(>button[data-act="stigmaRandom"])>select{flex:1 1 0!important;width:auto!important;min-width:0!important}
.ac .ac-editor-actions button{width:100%!important;min-width:0!important;white-space:normal;height:auto!important;min-height:30px}
.ac .ac-health-legend{margin:0;font-size:11px}.ac .ac-health-legend>summary{cursor:pointer;text-align:right;font-size:11px}.ac .ac-legend-grid{display:flex;flex-wrap:wrap;gap:4px 10px;padding:4px 0}
.ac .ac-swatch{display:inline-block;width:8px;height:8px;margin-right:2px}.ac .ac-swatch.temp{background:#c99a4a}.ac .ac-swatch.perm{background:#795779}
.ac [data-section="partyHealth"]>.ac-body{container-type:inline-size}.ac #partyHealthList{min-width:0}.ac .ac-health-card,.ac .ac-health-head{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) minmax(0,1.25fr);align-items:center;gap:6px;padding:4px 3px}
.ac .ac-health-head{font-size:11px;padding:0 3px;color:#504838}.ac .ac-health-card{min-height:39px;border-bottom:1px solid #b9ac97}
.ac .ac-health-person{display:flex;align-items:center;gap:4px;min-width:0}.ac .ac-health-person>.ac-thumb,.ac .ac-health-person>.ac-thumb img{width:26px!important;height:26px!important;min-width:26px!important;min-height:26px!important;flex:0 0 26px!important}
.ac .ac-health-name{min-width:0;flex:1;font-size:11px;line-height:1.2;overflow-wrap:anywhere}.ac .ac-health-symbols{display:flex;align-items:center;flex-wrap:wrap;gap:4px;font-size:10px}
.ac .ac-stigma-icon{font-size:10px!important;padding:0!important;background:none!important;border:0!important;flex:0 0 auto!important;width:auto!important;min-width:14px!important;min-height:14px!important;height:14px!important}
.ac .ac-health-stat{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px 3px;min-width:0;font-size:10px;font-variant-numeric:tabular-nums}
.ac .ac-health-stat .ac-track{height:9px;position:relative;display:flex;background:#d5d1c6;border-radius:2px}
.ac .ac-health-stat .ac-track>span:not(.ac-threshold){height:9px;display:block}
.ac .ac-health-stat .ac-threshold-label{position:relative;grid-column:1;height:11px;font-size:9px;line-height:11px;white-space:nowrap}
.ac .ac-health-stat .ac-threshold-label>span{position:absolute;transform:translateX(-50%);font-weight:600;white-space:nowrap}
.ac .ac-health-stat .ac-threshold{top:-2px;height:13px;border-left:2px solid currentColor}
.ac .ac-health-stat .ac-breakdown{grid-column:1/-1;display:flex;gap:6px;font-size:9px;line-height:10px}
.ac .ac-health-actions{display:flex;gap:4px;flex-wrap:wrap}.ac .ac-health-actions button{flex:1 1 100px!important;width:auto!important;min-width:0!important}
.ac .ac-stigma-row .ac-row{display:flex;gap:4px;align-items:center;flex-wrap:wrap}.ac .ac-stigma-row .ac-thumb,.ac .ac-stigma-row .ac-thumb img{width:25px!important;height:25px!important;min-width:25px!important;min-height:25px!important;flex:0 0 25px!important}
.ac .ac-stigma-row .ac-stigma-duration{font-size:10px;margin-left:auto;white-space:normal}
.ac #status{font-size:11px;line-height:1.2;padding:0;margin:2px 0 0;min-height:0}.ac #status:empty{display:none!important}.ac #status[data-progress]:not(.ac-error):not(:empty)::after{content:"";display:block;height:3px;margin-top:2px;border-radius:3px;background:linear-gradient(to right,#66845a var(--ac-progress),#d5d1c6 var(--ac-progress))}.ac #status.ac-error{color:#9a2525;font-weight:600}
.ac [hidden]{display:none!important}
@container (max-width:450px){.ac .ac-health-head{grid-template-columns:1fr 1fr}.ac .ac-health-head>b:first-child{display:none}.ac .ac-health-card{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:3px}.ac .ac-health-person{grid-column:1/-1}.ac .ac-health-stat{grid-column:auto}}

.ac .ac-pc-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.ac .ac-guide-marker{color:#285b3b}.ac .ac-health-actions button{flex:1 1 0!important;font-size:11px;white-space:normal}.ac .ac-steps{display:inline-flex;align-items:center;min-width:0;gap:2px}.ac .ac-steps>input{min-width:24px;flex:1}.ac .ac-steps>button{max-width:22px;min-width:22px;padding:0}.ac .ac-header .ac-icon{flex:none}.ac .ac-header #expeditionDayTop{flex:1 1 auto;min-width:max-content;white-space:nowrap}.ac .ac-header [data-act="advanceDay"]{width:auto;flex:0 0 auto;white-space:nowrap}.ac .ac-grid label.ac-history-archives{display:flex!important;flex-direction:row;align-items:center;justify-content:flex-start;gap:5px;grid-column:1/-1;min-height:20px}.ac .ac-grid label.ac-history-archives>input[type="checkbox"]{width:15px!important;height:15px!important;min-width:15px;flex:0 0 15px;margin:0}
.ac .ac-death-row{display:flex;align-items:center;gap:4px;min-width:0;padding:3px 0;border-bottom:1px solid #aaa397;flex-wrap:wrap}.ac .ac-death-row>*{min-width:0}.ac .ac-death-row .ac-death-name{display:flex;align-items:center;gap:4px;flex:1 1 150px;overflow-wrap:anywhere;line-height:1.1}.ac .ac-death-row .ac-death-name b{min-width:0}.ac .ac-death-count{white-space:nowrap}.ac .ac-death-row button{width:auto!important;flex:0 0 auto!important;min-width:0!important;padding:2px 5px}.ac .ac-death-row .ac-thumb{flex:0 0 25px!important;width:25px!important;min-width:25px!important;height:25px!important;min-height:25px!important}.ac .ac-death-mod{display:flex;align-items:center;gap:3px;white-space:nowrap}.ac .ac-death-mod input{width:40px!important;padding:1px;text-align:center;appearance:textfield}.ac .ac-death-mod input::-webkit-inner-spin-button{appearance:none}.ac .ac-death-mod button{width:22px!important}.ac .ac-death-row>button.ac-icon{width:27px!important;min-width:27px!important;flex:0 0 27px!important}.ac #condAttrFields{align-items:end}.ac .ac-stigma-row .ac-icon,#stigmaPreview .ac-icon{width:22px!important;height:24px!important;min-width:22px!important;min-height:24px!important;padding:2px!important;vertical-align:middle;display:inline-flex;align-items:center;justify-content:center}.ac .ac-pc-group>summary{padding:2px 4px;min-height:25px;display:flex;align-items:center;gap:5px}.ac .ac-pc-group .ac-thumb,.ac .ac-pc-group .ac-thumb img{width:22px!important;height:22px!important;min-width:22px!important;min-height:22px!important;flex:0 0 22px!important}.ac .ac-pc-group .ac-condition-card{padding:2px 5px;margin:1px 0}.ac .ac-pc-group .ac-stigma-row{padding:2px 5px}.ac .ac-settings-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;align-items:end}.ac .ac-wrap,.ac .ac-stigma-checks{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.ac .ac-adjust{align-items:center;flex-wrap:wrap}.ac .ac-adjust .ac-steps{flex:0 0 82px}.ac .ac-adjust .ac-steps input{width:34px!important;min-width:34px;flex:0 0 34px;text-align:center;padding:0;appearance:textfield;-moz-appearance:textfield}.ac #addFinds::-webkit-inner-spin-button,.ac #addFinds::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}.ac .ac-person-field>span:has(.fa-link),.ac .ac-person-field>span:has(.fa-unlink){display:flex;align-items:center;width:auto;flex:0 0 auto;gap:3px}.ac .ac-attr-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.ac .ac-party th{white-space:normal;overflow-wrap:normal;font-size:12px!important}
.ac summary.ac-orient-pass{background:#d6e8d1!important;color:#30352c!important}.ac summary.ac-orient-great{background:#b9d9b2!important;color:#30352c!important}.ac summary.ac-orient-fail{background:#efceca!important;color:#30352c!important}.ac summary.ac-orient-pass .ac-summary,.ac summary.ac-orient-fail .ac-summary{color:inherit!important}
.ac .ac-death-grid{display:grid;grid-template-columns:minmax(80px,1fr) 58px 79px 126px 25px;gap:4px;align-items:center;padding:2px 0;border-bottom:1px solid #aaa6;min-height:27px}.ac .ac-death-head{min-height:18px;font-size:11px}.ac .ac-death-head span:not(:first-child),.ac .ac-skulls{text-align:center}.ac .ac-death-person,.ac .ac-death-actions,.ac .ac-death-mod{display:flex;gap:3px;align-items:center;min-width:0}.ac .ac-death-person b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ac .ac-death-grid button{white-space:nowrap;font-size:11px;padding:0 3px;min-height:24px;height:24px;min-width:0;width:auto;line-height:22px}.ac .ac-death-grid input{height:24px;width:29px;text-align:center;padding:0}.ac .ac-death-actions button{flex:1}.ac .ac-death-mod{justify-content:center}.ac .ac-death-mod button{width:19px}.ac .ac-death-person img{width:22px;height:22px}.ac .ac-death-grid .ac-icon{justify-self:center}
.ac .ac-scaling-line:not([hidden]){display:flex;align-items:center;gap:5px;flex-wrap:wrap}.ac .ac-scaling-line label{flex:0 0 auto}.ac .ac-scaling-line input{text-align:center}.ac .ac-scaling-line small{margin-left:auto}.ac .ac-maintenance{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px}.ac .ac-maintenance button{height:auto;min-height:28px;font-size:11px;white-space:normal;padding:2px 4px}.ac [data-sym-sound] input[data-sound-path]{border:1px solid #aaa79e!important;background:rgba(255,255,255,.25)!important;box-shadow:none!important;border-radius:3px!important;height:24px!important;font-size:11px!important;padding:2px 4px!important}
 .ac input:not([type=checkbox]):not([type=range]):not([type=file]),.ac textarea,.ac select{background:rgba(120,112,98,.10)!important;border:1px solid #969588!important;border-radius:3px!important;box-shadow:none!important;color:inherit}
.ac .ac-person-field>span:empty{display:none}.ac .ac-grid>label>input:not([type=checkbox]),.ac .ac-grid>label>select,.ac .ac-person-field{height:28px}.ac .ac-steps>input{text-align:center}.ac label[for="success"]{display:flex;flex-direction:row;align-items:center;justify-content:space-between;gap:8px}.ac label[for="success"] .ac-steps{flex:0 0 82px}.ac .ac-exclusion-row{border-bottom:1px solid #aaa39755;padding:2px 0}.ac .ac-exclusion-row button{width:24px!important;padding:0}.ac button:disabled{opacity:.48;cursor:not-allowed}
 .ac label[for="directQty"],.ac label[for="lootQty"]{width:max-content;max-width:100%;padding-left:0}.ac label[for="directQty"] .ac-steps,.ac label[for="lootQty"] .ac-steps{width:126px}.ac #directQty,.ac #lootQty{width:76px;flex:none}.ac #dailyChat{width:auto}.ac [data-currency-panel] input[type=number]{height:26px}.ac [data-currency-panel] button{min-height:25px}.ac .ac-header #expeditionDayTop{margin-right:auto}.ac #exclusionName{height:28px}
</style>
<div class="ac-header"><span id="expeditionDayTop" class="grow" style="margin-right:auto"></span>${integrationHeader()}${btn('advanceDay','Advance Downtime Day','Advance expedition time once without travel or search; resolve daily effects.','fixed')}<button type="button" data-ui="expand" class="ac-icon" title="Expand All" aria-label="Expand All"><i class="fas fa-angles-down"></i></button><button type="button" data-ui="collapse" class="ac-icon" title="Collapse All" aria-label="Collapse All"><i class="fas fa-angles-up"></i></button></div><p id="status" role="status" aria-live="polite"></p><div id="dayCountsTop" class="ac-summary-text ac-notice"></div><div id="pendingDayBox" hidden class="ac-notice warn"><span id="pendingDayLabel"></span>${btn('completeDay','Complete Day & Resolve Conditions','Resolve daily effects and advance shared time.','ac-primary')}</div>
${section('location','Expedition Context',`<div class="ac-grid">${sel('reg',[['Bright','Bright Davokar'],['Wild','Wild Davokar'],['Dark','Dark Davokar']],prefs.reg)}${sel('hab',[['forest','Forest'],['water','Water'],['Mountain','Mountain'],['Underworld','Underworld']],prefs.hab)}</div>`,true)}
<div id="recoveryBox" class="ac-notice warn" hidden><b>Interrupted Operation</b><p id="recoverySummary"></p><div class="ac-row ac-inline-buttons">${btn('resume','Resume Operation')}${btn('discard','Discard Recovery')}</div></div>${pendingMount()}<div id="activeEncounterIndicator" hidden></div><nav class="ac-tabs" role="tablist" aria-label="Adventure Console">
${['Travel','Excavation','Expedition','History','GM Tools'].map(t=>`<button type="button" data-tab="${t}" role="tab" aria-selected="${prefs.tab===t}">${({Travel:"Adventure",Excavation:"Exploration",Expedition:"Conditions"})[t]??t}${t==='Excavation'?'<span id="excavationBadge" class="ac-badge" hidden></span>':''}</button>`).join('')}
</nav>
<div data-panel="Travel" class="ac-panel" ${prefs.tab==='Travel'?'':'hidden'}>
${section('orientation','Orientation Test',`<div class="ac-grid">
${field('guide','Guide',`<div class="ac-row ac-person-field"><span id="guidePortrait"></span><select id="guide" class="grow">${partySelect()}</select></div>`)}
${field('vig','Vigilant',inp('vig',prefs.guide==='manual'?prefs.manualVig:guideVigilant,'type="number" min="1" max="20"'))}
${field('bush','Bushcraft',sel('bush',[['0','None / Ineligible'],['1','I'],['2','II'],['3','III']],prefs.guide==='manual'?prefs.manualBush:prefs.bush))}
${field('req','Required Bushcraft',sel('req',[['0',requiredBushcraftLabel(prefs.reg,prefs.hab)],['1','I — GM Override'],['2','II — GM Override'],['3','III — GM Override']],prefs.req))}
<div class="ac-span">${field('mod','Orientation Modifier',sel('mod',[['3','+3 — Excellent Maps'],['2','+2 — Familiar Territory'],['0','0 — Normal Conditions'],['-2','−2 — Heavy Rain'],['-3','−3 — Dense Fog'],['-5','−5 — Extremely Difficult Conditions']],prefs.mod))}</div>
<div class="ac-span">${field('orientationMode','Orientation Resolution',sel('orientationMode',[['auto','Automatic — Roll 1d20'],['pass','Manual — Pass'],['great','Manual — Pass by 5+'],['fail','Manual — Fail']],prefs.orientationMode))}</div>
</div><div id="orientationTarget" class="ac-notice" aria-live="polite"></div>`,false)}
<div class="ac-grid" style="margin-top:4px">${btn('orient','Orientation Only','Record Orientation and resolve any triggered misfortune once.')}${btn('master','Daily Events Only','Alternative full travel day: uses recorded Orientation or baseline; completes/queues the day.')}</div>
${btn('daily','Resolve Travel Day','Resolve Orientation (or reuse recorded result), misfortune if required, then Daily Events and all follow-ups.','ac-primary')}
<div id="travelRuin"></div>
${section('actions','Standalone Actions',`<div class="ac-grid">${btn('habitat','Check for Encounter','Check whether an encounter occurs, then draw a regional scene if triggered.')}${btn('scene','Generate Encounter','Draw a guaranteed regional encounter.')}${btn('ruin','Generate Ruin','Track a new ruin and initialize maximum finds.')}${btn('terrain','Generate Special Terrain','Roll regional terrain and all required follow-ups.')}${btn('mis','Generate Misfortune','Roll regional misfortune and explicit follow-ups.')}${btn('vengeful','Generate Vengeful Terrain','Generate the elemental manifestation and highlight the selected region.')}</div>`,true)}
${section('treasure','Treasure Generation',`<div class="ac-grid">${field('lootType','Find Type',sel('lootType',[['lootRandom','Random Finds'],['lootCuriosities','Curiosities'],['lootMystical','Mystical Treasures'],['lootArtifacts','Artifacts'],['lootBooks','Books'],['lootDebris','Debris']],prefs.lootType))}${field('lootQty','Quantity or Dice Formula',inp('lootQty',prefs.lootQty,'type="text"'))}</div>${btn('loot','Generate Treasure','Standalone draws do not alter the tracked ruin.','ac-primary')}`,true)}
${section('direct','Direct Tables',`<div class="ac-grid" style="grid-template-columns:minmax(0,290px) max-content;justify-content:start;gap:10px">${field('pool','Roll Table',`<select id="pool">${poolOptions("")}</select>`)}${field('directQty','Quantity',inp('directQty',prefs.directQty,'type="text"'))}</div>${btn('direct','Draw Selected Table','Draw directly, without procedural follow-ups except for tracked ruins.','ac-primary')}`,true)}
</div>
<div data-panel="Excavation" class="ac-panel" ${prefs.tab==='Excavation'?'':'hidden'}>
 ${section('ruin','Discovered Ruins',`<div id="ruinHistoryList"></div><div class="ac-row ac-inline-buttons ac-history-actions">${btn('undoRuin','Undo Last Clear or Switch','Restore previous active site without reversing awards.')}${btn('clearRuins','Clear All Ruins','Permanently remove every saved ruin, including the active ruin.','ac-destructive')}</div><div class="ac-bar"><div id="ruinProgress"></div></div><div id="ruinDetails" class="ac-summary-text"></div><div class="ac-row ac-adjust"><label for="addFinds">Adjust Finds</label><input id="addFinds" type="number" min="-10000" max="10000" step="1" value="0" style="width:34px;text-align:center"><span id="addFindsPreview" style="font-weight:bold;flex:1"></span>${btn('addFinds','Apply','Adjust maximum and remaining finds without changing recovered finds.','fixed')}</div><input id="newCap" type="number" hidden>`,true)}
${section('party','Search Party',`<div class="ac-row ac-mode"><button type="button" data-method="actors" aria-pressed="${prefs.method==='actors'}">Roll PC Tests</button><button type="button" data-method="manual" aria-pressed="${prefs.method==='manual'}">Enter Successes</button></div><div id="manualFields" ${prefs.method==='manual'?'':'hidden'}>${field('success','Successful Vigilant Tests',inp('success',prefs.success,'type="number" min="0" max="30" step="1"'))}</div><div class="ac-row ac-inline-buttons">${btn("manageParty","Manage Party","Open the centralized Party Roster.")}${btn("refreshParty","Refresh Scores","Read current character scores.")}</div><div id="partyFields" ${prefs.method==='manual'?'hidden':''}><table class="ac-party"><thead><tr><th>PC</th><th>Vigilant</th><th>Discreet</th><th>Resolution</th></tr></thead><tbody id="partyRows">${partyRows()}</tbody></table></div><label title="After each successful search, there is only a 50% chance of recovering a find."><input id="sparse" title="After each successful search, there is only a 50% chance of recovering a find." type="checkbox" ${checked(site?.sparse)}>Sparse with Treasure</label>`,true)}
${section('station','Stationary Discreet Test',`<div class="ac-row ac-person-field"><span id="stationPortrait"></span><select id="stationPC" class="grow"></select></div><div id="manualDiscField" hidden>${field('dis','Discreet Target',inp('dis',prefs.dis,'type="number" min="1" max="20" placeholder="1–20"'))}</div><span id="stationPreview" hidden></span><label title="When enabled, roll a Stationary Discreet Test from search day 2 onward. Manual tests remain available."><input id="autoStationary" type="checkbox" ${checked(!prefs.skipStationary)}>Automatically Roll from Day 2</label><small hidden id="stationAutomaticStatus"></small>${btn('stationary','Manual Stationary Discreet Test','Run an additional test without advancing the search day. A failure guarantees a regional encounter.')}`,true)}
${btn('searchDay','Resolve Site Search Day','Resolve the configured search method and automatic stationary check if enabled, then advance the tracked excavation day.','ac-primary')}
</div>
<div data-panel="Expedition" class="ac-panel" ${prefs.tab==='Expedition'?'':'hidden'}>
${section('partyHealth','Party Health Overview',`<details id="healthLegend" class="ac-health-legend" ${prefs.healthLegend?'open':''}><summary>Legend</summary><div class="ac-legend-grid"><span><i class="fas fa-link" aria-hidden="true"></i> Sheet Linked</span><span><i class="fas fa-unlink" aria-hidden="true"></i> Console Only</span><span><i class="fas fa-pause-circle" aria-hidden="true"></i> Not Participating</span><span><i class="fas fa-exclamation-triangle" aria-hidden="true"></i> Active Stigma</span><span><i class="ac-swatch temp"></i> Temporary</span><span><i class="ac-swatch perm"></i> Permanent</span><span style="color:#39834a">● Below Threshold</span><span style="color:#db7b19">● Corruption Threshold</span><span style="color:#ff2424">● Abomination</span></div></details><div class="ac-health-head"><b>Character</b><b>Toughness</b><b>Corruption</b></div><div id="partyHealthList"></div><div id="healthShared"></div>`,true)}
${section('deathTests','Death Tests',`<div class="ac-row"><select id="deathPC" class="grow" aria-label="Select PC for Death Test">${actorOptions(partyActors())}</select>${btn('deathAdd','+','Select a PC for a Death Test. Toughness is unchanged until a test is confirmed.','fixed')}</div><div id="deathTestList"></div>`,false)}
${section('conditions','Diseases and Infestations',`<label><input id="autoConditions" type="checkbox" ${checked(prefs.autoConditions)}>Automatically Resolve Daily Conditions</label><small id="autoConditionsNote"></small><div id="conditionList"></div><div class="ac-row ac-inline-buttons">${btn('newCondition','+ Add Condition','Clear the editor for a new condition.')}</div><div id="conditionEditor" hidden><b class="ac-editing" id="conditionEditingLabel" hidden></b>${conditionForm()}</div><div id="conditionShared"></div><div class="ac-row ac-inline-buttons ac-history-actions">${btn('clearRecovered','Clear Recovered','Remove only recovered conditions.','ac-destructive')}${btn('clearConditions','Clear All Conditions','Remove all tracked conditions without changing Actor sheets.','ac-destructive')}</div>`,false)}
${section('corruption','Corruption Management',`<div id="recurringList"></div>${btn('corNew','+ Add Corruption')}<div id="corEditor" hidden><b class="ac-editing" id="corEditingLabel" hidden></b><div class="ac-grid"><label>Character<div class="ac-row ac-person-field"><span id="corPortrait"></span><select id="corPC" class="grow"></select></div></label><label>Corruption<select id="corType">${simple(['temporary','permanent'],'temporary')}</select></label><label>Change<select id="corDirection">${opt([['add','Add'],['subtract','Subtract']],'add')}</select></label><label>Amount or Dice<input id="corAmount" value="1d4"></label><label>On Assignment<select id="corTiming">${opt([['daily','Track — Starting Next Day'],['now','Apply Immediately — Once Only'],['both','Apply Immediately and Track Daily']],'now')}</select></label><label>Test<select id="corTest">${opt([['none','No Test'],['pass','Resolute — On Success'],['fail','Resolute — On Failure']],'none')}</select></label><label>Test Modifier<input id="corMod" type="number" min="-20" max="20" value="0"></label><label>Source / Notes<input id="corNotes"></label></div><small id="corTracking" hidden></small><div class="ac-grid ac-editor-actions">${btn('corApply','Apply / Schedule Corruption','','ac-primary')}${btn('corCancel','Cancel Edit')}</div></div><div id="corShared"></div>`,false)}
${section('stigmas','Active Stigmas',`<div id="stigmaList"></div>${btn('stigmaNew','+ Assign Stigma')}<div id="stigmaEditor" hidden><b class="ac-editing" id="stigmaEditingLabel" hidden></b><div class="ac-grid"><label>Character<div class="ac-row ac-person-field"><span id="stigmaPortrait"></span><select id="stigmaPC" class="grow"></select></div></label><label>Collection<select id="stigmaOrigin">${opt([['','All'],['Published','Published'],['Homebrew','Original']],'')}</select></label><label class="ac-span">Stigma<div class="ac-row ac-person-field"><input id="stigmaSearch" class="grow" type="text" list="stigmaOptions" placeholder="Search or choose stigma" autocomplete="off"><datalist id="stigmaOptions"></datalist><select id="stigmaChoice" hidden>${opt(stigmaLibrary.map(e=>[e.id,e.title]),'')}</select><button type="button" class="ac-icon fixed" data-act="stigmaRandom" title="Random Stigma" aria-label="Random Stigma"><i class="fas fa-dice" aria-hidden="true"></i></button></div></label></div><div id="stigmaPreview"></div><div class="ac-grid"><label>Duration<select id="stigmaDuration">${opt([['temporary','Temporary'],['permanent','Permanent']],'temporary')}</select></label><div class="ac-stigma-checks"><label><input id="stigmaOverride" type="checkbox">Override Recovery</label><label><input id="stigmaReveal" type="checkbox" ${checked(prefs.autoRevealStigmas)}>Reveal to Player</label></div><label id="stigmaDaysLabel">Duration (days)<input id="stigmaDays" type="number" min="1" max="365" value="1"></label><small id="stigmaRecovery" style="grid-column:1/-1"></small></div><label>Notes<input id="stigmaNotes"></label><div class="ac-grid ac-editor-actions">${btn('stigmaSave','Assign Stigma','','ac-primary')}${btn('stigmaCancel','Cancel Edit')}</div></div><div id="stigmaShared"></div>`,false)}
</div>
<div data-panel="History" class="ac-panel" ${prefs.tab==='History'?'':'hidden'}>
${notesMount()}
${section('history','Expedition History',`<label><input type="checkbox" id="historyEnabled" ${checked(expedition.historyEnabled)}>Enable Expedition History</label><div class="ac-grid"><label>Search History<input id="historyQuery" type="search" placeholder="Search..."></label><label>Event Type<select id="historyKind">${opt([['','All Events'],...["travel","search","downtime","result","condition","corruption","stigma","health","ruin"].map(k=>[k,titleCase(k)])],'')}</select></label><label>Character<select id="historyActor"></select></label><label>Source<select id="historySource"></select></label><label class="ac-history-archives"><input id="historyIncludeArchives" type="checkbox">Include Archived History</label></div><div class="ac-row ac-inline-buttons ac-history-actions">${btn('exportHistory','Export Expedition Record','Download your saved expedition before clearing history.')}${btn('clearFinds','Clear Finds History','Remove recorded finds only, preserving other activity and excavation progress.','ac-destructive')}${btn('clearHistory','Clear Active History','Clear all recorded history  after confirmation.','ac-destructive')}</div><div id="historyStats"></div><div id="historyList"></div><div class="ac-row">${btn('historyPrev','Previous')}${btn('historyNext','Next')}${btn('historyArchives','View Archives')}${btn('clearArchives','Clear Archives','Permanently remove archived history after confirmation.','ac-destructive')}</div><small>20 entries per page. Older entries are archived automatically in GM-only journals. Export includes active and archived records.</small>`,true)}
</div>
<div data-panel="GM Tools" class="ac-panel" ${prefs.tab==='GM Tools'?'':'hidden'}>
${section('expedition','Expedition Time Management',`<div id="dayCounts" class="ac-grid"></div><div class="ac-grid"><label>Travel Days<input id="expDay" type="number" min="0"></label><label>Search Days<input id="expSearch" type="number" min="0"></label><label>Cumulative Downtime Days<input id="expDowntime" type="number" min="0"></label><label>Consecutive Downtime Days<input id="expConsecutive" type="number" min="0"></label></div>${btn('setDay','Adjust Day Counts')}${btn('resetDay','Reset All Day Counts','Preserves condition durations and history.','ac-destructive')}<label><input id="manualDayCompletion" type="checkbox" ${checked(prefs.manualDayCompletion)}>Complete Generated Travel and Search Days Manually</label><label><input id="confirmDowntime" type="checkbox" ${checked(prefs.confirmDowntime)}>Confirm Advancing Downtime Day</label><input type="checkbox" id="countDays" checked hidden>`,true)}

${section('roster','Party Roster',`<div id="rosterMode" class="ac-summary-text"></div><label>Find and Add Character<input id="rosterSearch" type="search" placeholder="Actor name or drag &amp; drop token" title="Type a name or UUID, or drop an Actor or scene Token here."></label><div id="rosterResults"></div><div id="rosterList"></div>${btn('autoRoster','Use Automatic Party')}${field('defaultHealthMode','Default Tracking Mode for New Party Members',sel('defaultHealthMode',[['sheet','Sheet Linked'],['console','Console Only']],prefs.defaultHealthMode))}`,false)}


${section('automaticExclusions','Automatic Party Exclusions',`<div class="ac-row"><input id="exclusionName" placeholder="Actor name or drag &amp; drop token" title="Type an exact Actor name or drop an Actor or scene Token here"><button type="button" class="fixed" data-act="exclusionAdd" title="Add automatic exclusion">+</button></div><div id="exclusionTags"></div><small>Exclusions apply only to automatic party selection. Saved party rosters are unaffected.</small>`,false,'<span id="exclusionCount"></span>')}${encounterModule()?.active?section('encounterIntegration','Encounter Console Integration',btn('encounterConsole','Open Encounter Console',encounterTip),false,encounterStatus()):''}${section('itemsAdmin','Item Recovery & Distribution',itemSettingsHTML()+currencySettingsHTML()+identityToolsHTML(),false)}${section('deathSettings','Death Test Settings',field('recoveryRollMode','Recovery Rolls',sel('recoveryRollMode',[['gm','GM Rolls'],['player','Player Rolls']],recoveryRollMode())),false)}${section('displaySettings','Display Settings',displaySettingsHTML(NS),false)}${section('soundSettings','Sound Settings',soundSettingsHTML(NS),false)}${section('actorAudit','Actor Link Audit',btn('actorAudit','Open Actor Link Audit','Open the standalone world Actor reference audit.'),false)}
${section('ruinSettings','Ruin Management Settings',`
${[['confirmActive','Confirm Clearing a Ruin with Finds Remaining'],['confirmExhausted','Confirm Clearing a Ruin with Finds Exhausted'],['confirmReplacement','Confirm Replacing a Ruin with Finds Remaining'],['autoSwitch','Automatically Switch to Exploration When a Ruin Is Discovered']].map(([k,l])=>`<label><input type="checkbox" id="${k}" ${checked(prefs[k])}>${l}</label>`).join('')}`,false)}
${section('encounterSettings','Encounter Settings',`<label><input type="checkbox" id="disposition" ${checked(prefs.disposition)}>Suggest NPC Disposition (1d4)</label>${field('scaleMode','Encounter Scaling (Optional House Rule)',sel('scaleMode',[['off','Disabled'],['party','Scale by Party Size'],['custom','Custom Multiplier']],prefs.scaleMode))}<div id="scalePartyField" class="ac-scaling-line"><label for="scaleSize">Party Size Override (1–30)</label>${inp('scaleSize',prefs.scaleSize,'type="number" min="1" max="30" placeholder="Auto"')}<small id="scalePartyPreview"></small></div><div id="scaleCustomField">${field('scaleMultiplier','Custom Multiplier (0.1–10)',inp('scaleMultiplier',prefs.scaleMultiplier,'type="number" min="0.1" max="10" step="any"'))}</div><small id="scalePreview"></small><div style="margin-top:5px"><b>Encounter Occurrence Chance</b><small> · Standalone check only (house rule)</small><table style="width:auto;margin:3px 0"><thead><tr><th>Region</th><th>Forest / General</th><th>Water</th></tr></thead><tbody>${['Bright','Wild','Dark','Mountain','Underworld'].map(region=>'<tr><td>'+region+'</td>'+(['Mountain','Underworld'].includes(region)?[region,null]:[region+' forest',region+' water']).map(key=>key?'<td><span class="ac-steps"><button type="button" data-occ-step="-1" title="Decrease chance">−</button><input type="number" min="0" max="100" step="1" data-occurrence="'+key+'" value="'+prefs.occurrence[key]+'" style="width:48px;flex:none;text-align:center"><button type="button" data-occ-step="1" title="Increase chance">+</button>%</span></td>':'<td>—</td>').join('')+'</tr>').join('')}</tbody></table><button type="button" id="occurrenceDefaults" title="Restore the module house-rule chances">Restore Defaults</button></div>`,false)}
${section('corruptionSettings','Corruption & Stigma Settings',`<div class="ac-settings-grid">${field('stigmaCollection','Stigma Collection',sel('stigmaCollection',[['','All'],['Published','Published'],['Homebrew','Original']],prefs.stigmaCollection))}${field('stigmaAssignment','Stigma Assignment',sel('stigmaAssignment',[['suggest','Approval'],['auto','Random'],['manual','Manual']],prefs.stigmaAssignment))}${field('transformationMode','Abomination',sel('transformationMode',[['suggest','Approval'],['manual','Manual']],prefs.transformationMode))}</div><div class="ac-row ac-wrap"><label><input id="confirmTemp" type="checkbox" ${checked(prefs.confirmTemp)}>Confirm Clearing Temporary Corruption</label><label><input id="autoRevealStigmas" type="checkbox" ${checked(prefs.autoRevealStigmas)}>Auto-reveal Stigmas</label></div>`,false)}
${section('conditionSettings','Condition Resolution Settings',`<div class="ac-row ac-wrap" style="justify-content:flex-start;gap:10px"><label style="display:flex;align-items:center;gap:4px">Daily Condition Chat ${sel('dailyChat',[['changes','Changes & Failures'],['all','All Resolutions']],prefs.dailyChat)}</label><label><input id="autoRevealConditions" type="checkbox" ${checked(prefs.autoRevealConditions)}>Auto-reveal Conditions</label></div>`,false)}

${section('maintenance','Reset and Maintenance','<div class="ac-maintenance">'+btn('repairContent','Repair Content','Restore missing catalog documents and supported legacy repairs.')+btn('validateContent','Validate Library','Check managed content without applying updates.')+btn('contentUpdates','Content Updates','Review managed catalog changes and conflicts.')+btn('resetExpedition','Reset Expedition','Choose records to reset; sheets, awards and installed content stay unchanged.','ac-destructive')+'</div>',false)}${section('documentation','Help and Documentation',btn('userManual','User Manual','Open the Adventure Console User Manual.'),false)}<input type="checkbox" id="compact" hidden>
</div></div>`;
const prefTextIds=['reg','hab','guide','bush','req','mod','orientationMode','stationPC','dis','lootType','lootQty','pool','directQty','success','scaleMode','scaleSize','scaleMultiplier','defaultHealthMode','stigmaCollection','stigmaAssignment','transformationMode','dailyChat'];
const prefCheckIds=['autoRevealStigmas','autoRevealConditions','confirmActive','confirmExhausted','confirmReplacement','autoSwitch','compact','disposition','countDays','autoConditions','manualDayCompletion','confirmTemp','confirmDowntime'];
const orientationInputs=['reg','hab','guide','vig','bush','req','mod','orientationMode'];
const orientationSignature=root=>{
 const fields=orientationInputs.map(id=>root.querySelector('#'+id)?.value??'');
 const guide=root.querySelector('#guide');
 if(guide?.value==='auto')fields.push(guide.dataset?.autoKey??'');
 return JSON.stringify(fields);
};
function currentOrientation(root){return pending?.signature===orientationSignature(root)?pending:null;}
async function invalidateOrientation(root){if(pending&&!currentOrientation(root)){pending=null;await savePending();}}
function readPrefs(root){const selection=root.querySelector('#guide')?.value;if(selection==='manual')recordManualGuide(root);for(const id of prefTextIds){if(id==='bush'&&selection==='auto')continue;const el=root.querySelector('#'+id);if(el&&(!['stationPC','pool'].includes(id)||el.value!==''))prefs[id]=el.value;}for(const id of prefCheckIds){const el=root.querySelector('#'+id);if(el)prefs[id]=!!el.checked;}const automatic=root.querySelector('#autoStationary');if(automatic)prefs.skipStationary=!automatic.checked;const f=root.querySelector('#poolFilter');if(f)prefs.filter=f.value;}
async function confirmAction(title,content){
 const old=operation?nextEvent('confirm',title):null;if(old){cursor++;return old.value;}
 const value=!!await foundry.applications.api.DialogV2.confirm({window:{title},position:{width:365},content,rejectClose:false,default:'no',...(title==='Clear All Ruins?'?{yes:{label:'Clear Ruins'},no:{label:'Cancel'}}:{})});
 if(operation)await commitEvent({type:'confirm',key:title,value});return value;
}
// Clear/Reset operations are intentionally outside the replayable travel/search
// procedure. An outstanding checkpoint must be resolved first.
const cleanupActions=new Set(['clearHistory','clearFinds','removeRuin','clearRuins','clearRecovered','clearConditions','resetDay','resetExpedition']);
function requireCleanupReady(){if(interrupted||operation)throw Error('Resolve or discard the interrupted operation before clearing history or resetting expedition records.');}
// An active ruin is stored in two legacy-compatible flags. Update both in
// one Foundry User document transaction, so a failed deletion cannot leave a
// ghost ruin which is resurrected from the legacy flag on relaunch.
async function commitCleanup(next,nextSite=site){
 await writeSite.flush();await writeExpedition.flush();
 if(nextSite!==site){
   await game.user.update({[`flags.${NS}.${expeditionKey}`]:JSON.stringify(next),[`flags.${NS}.symbaroumAdventureSite`]:nextSite});
   writeExpedition.markSaved(next);writeSite.markSaved(nextSite);site=nextSite;
 }else await writeExpedition(next);
 expedition=next;
}
const cleanupPreserves='<p>Existing Foundry chat messages, awarded Items, Actor sheets, journals and roll tables will not change.</p>';
async function clearHistory(findsOnly=false){
 requireCleanupReady();
 const count=findsOnly?expedition.history.filter(isFindRecord).length:expedition.history.length;
 if(!count)return false;
 const title=findsOnly?'Clear Finds History?':'Clear All History?';
 if(!await confirmAction(title,`<p>Permanently clear <b>${count} recorded ${count===1?'entry':'entries'}</b> from active Expedition History? Archived history is not changed.</p><p>Export Expedition Record first if you want an archive. ${findsOnly?'Other activity records, ':''}travel days, party roster, saved ruins and remaining finds, and tracked conditions will not change.</p>${cleanupPreserves}`))return false;
 await commitCleanup({...expedition,history:findsOnly?expedition.history.filter(e=>!isFindRecord(e)):[]});
 return true;
}
async function removeRuins(ruinId=null){
 requireCleanupReady();
 const removed=ruinId===null?expedition.ruins:expedition.ruins.filter(r=>r.id===ruinId);
 if(!removed.length)return false;
 const all=ruinId===null,ids=new Set(removed.map(r=>r.id)),active=ids.has(expedition.activeRuin);
 if(!await confirmAction(all?'Clear All Ruins?':'Remove Ruin?',`<p>Permanently remove ${all?`<b>${removed.length} saved ruin records</b>`:'<b>'+esc(removed[0].site.name)+'</b>'}? Excavation progress cannot be undone.${active?' This also removes the active ruin from Excavation.':''}</p><p>History and past finds are preserved. Export first if needed.</p>${cleanupPreserves}`))return false;
 const u=expedition.undo;
 await commitCleanup({...expedition,ruins:expedition.ruins.filter(r=>!ids.has(r.id)),activeRuin:active?null:expedition.activeRuin,undo:all||active||ids.has(u?.previous)||ids.has(u?.after)?null:u},active?null:site);
 return true;
}
async function clearConditions(recoveredOnly=false){
 requireCleanupReady();
 const removing=recoveredOnly?expedition.conditions.filter(c=>c.status==='Recovered'):expedition.conditions;
 if(removing.some(c=>c.sheetLink))throw Error('Uncheck Apply to Character Sheet for linked conditions before clearing them. This removes managed effects and avoids orphaned penalties.');
 const count=removing.length;
 if(!count)return false;
 if(!await confirmAction(recoveredOnly?'Clear Recovered Conditions?':'Clear All Conditions?',`<p>Remove <b>${count} ${recoveredOnly?'recovered':'tracked'} condition ${count===1?'record':'records'}</b>? ${recoveredOnly?'Active and recovering conditions will be preserved.':'This does not cure or restore attributes on character sheets.'}</p>${cleanupPreserves}`))return false;
 await commitCleanup({...expedition,conditions:recoveredOnly?expedition.conditions.filter(c=>c.status!=='Recovered'):[]});
 return true;
}
async function resetDay(){
 requireCleanupReady();
 if(!expedition.day)return false;
 if(!await confirmAction('Reset Day Count?',`<p>Reset all completed day counters from <b>${expedition.day}</b> to zero? Elapsed condition time, saved ruins, site search days and historical entries will not change.</p>`))return false;
 if(expedition.pendingDay)throw Error('Complete the pending day before resetting counters.');
 await commitCleanup({...expedition,day:0,dayCounts:{travel:0,exploration:0,downtime:0,consecutive:0}});pending=null;await savePending();
 return true;
}
const resetSections=[['day','Day Counts & Orientation'],['ruins','Saved Ruins & Excavation Progress'],['history','Active History'],['archives','Archived History'],['conditions','Tracked Conditions']];
function resetCount(key){return key==='day'?expedition.day:key==='archives'?archivedCount():expedition[key].length;}
function bindResetSelection(html){
 const root=html?.[0]??html;
 const master=root?.querySelector('input[name="ac-reset-all"]');
 if(!master)return;
 const choices=Array.from(root.querySelectorAll('input[name="ac-reset-section"]'));
 const sync=()=>{
   const count=choices.filter(el=>el.checked).length;
   master.checked=choices.length>0&&count===choices.length;
   master.indeterminate=count>0&&count<choices.length;const next=root.querySelector('[data-button="next"]');if(next)next.disabled=count===0;const label=root.querySelector('[data-reset-count]');if(label)label.textContent=count+' selected';
 };
 master.addEventListener('change',()=>{for(const el of choices)el.checked=master.checked;sync();});
 for(const el of choices)el.addEventListener('change',sync);
 sync();
}
function chooseResetSections(){
 return new Promise(resolve=>{
   const dialog=new (legacyDialogClass())({title:'Reset Expedition',content:`<p>Select only the expedition records you want to reset. Nothing is selected by default.</p><label style="display:flex;align-items:center;gap:6px;font-weight:bold;border-bottom:1px solid #888;padding-bottom:7px;margin-bottom:7px"><input type="checkbox" name="ac-reset-all"><span>Select All</span><small data-reset-count style="margin-left:auto"></small></label><div style="display:grid;gap:3px">${resetSections.map(([key,label])=>`<label style="display:flex;align-items:flex-start;gap:6px"><input type="checkbox" name="ac-reset-section" value="${key}"><span>${esc(label)}</span><small style="margin-left:auto">${esc(resetCount(key))}</small></label>`).join('')}</div><p>Export Expedition Record first to keep an archive.</p>${cleanupPreserves}`,buttons:{cancel:{label:'Cancel',callback:()=>resolve(null)},next:{label:'Continue',callback:html=>resolve(Array.from((html?.[0]??html).querySelectorAll('input[name="ac-reset-section"]:checked')).map(el=>el.value))}},default:'cancel',render:bindResetSelection,close:()=>resolve(null)},{width:440});
   dialog.render(true);
 });
}
async function resetExpedition(keys){
 requireCleanupReady();
 const selected=new Set(Array.isArray(keys)?keys:[]);
 const chosen=resetSections.filter(([key])=>selected.has(key));
 if(!chosen.length)return false;
 if(selected.has('conditions')&&expedition.conditions.some(c=>c.sheetLink))throw Error('Uncheck Apply to Character Sheet for linked conditions before resetting condition records.');
 if(!await confirmAction('Reset Selected Expedition Records?',`<p>The following records will be reset:</p><ul>${chosen.map(([key,label])=>'<li>'+esc(label)+' — '+esc(resetCount(key))+'</li>').join('')}</ul><p>Unselected records, the module settings and per-character overrides will be preserved. Party roster and health tracking are preserved.</p>${cleanupPreserves}`))return false;
 const next={...expedition};
 if(selected.has('day')){if(expedition.pendingDay)throw Error('Complete pending day first.');next.day=0;next.dayCounts={travel:0,exploration:0,downtime:0,consecutive:0};pending=null;await savePending();}
 if(selected.has('ruins')){next.ruins=[];next.activeRuin=null;next.undo=null;}
 if(selected.has('history'))next.history=[];
 if(selected.has('conditions'))next.conditions=[];
 if(selected.has('archives')&&Object.hasOwn(next,'archivedCount'))next.archivedCount=0;
 await commitCleanup(next,selected.has('ruins')?null:site);
 if(selected.has('day'))await archiveSessionNotes(NS);
 if(selected.has('archives'))for(const j of archiveJournals())await j.delete();
 return true;
}
async function performCleanup(act,ruinId,choose=chooseResetSections){
 requireCleanupReady();
 switch(act){
  case 'clearHistory':return clearHistory();
  case 'clearFinds':return clearHistory(true);
  case 'removeRuin':return ruinId?removeRuins(ruinId):false;
  case 'clearRuins':return removeRuins();
  case 'clearRecovered':return clearConditions(true);
  case 'clearConditions':return clearConditions();
  case 'resetDay':return resetDay();
  case 'resetExpedition':return resetExpedition(await choose());
 }
 return false;
}
async function ruinStatus(title,name,details=''){
 await chat(`<div style="border:1px solid #aaa79e;border-radius:4px;overflow:hidden;margin:4px 0;text-align:center"><div style="background:#dedacf;color:#39362d;border-bottom:1px solid #aaa79e;padding:4px 6px;font-weight:bold;font-size:13px;line-height:1.3">${esc(title.toUpperCase())}</div><div style="padding:6px;font-size:13px;line-height:1.4;overflow-wrap:anywhere"><div style="font-weight:bold">${esc(name)}</div>${details}</div></div>`);
}
async function clearSite(){
 if(!site)return;
 const name=site.name;await activateSite(null);record({kind:'ruin',title:name+' — Cleared'});await saveExpedition();
 await ruinStatus('Ruin Cleared',name);
}
function selectedDiscreet(root,list){const raw=root.querySelector('#dis')?.value??'',mode=root.querySelector('#stationPC')?.value|| (raw.trim()!==''?'manual':'auto');list??=eligibleDiscreet();if(mode==='manual')return {name:'GM Override',v:raw.trim()===''?NaN:Number(raw)};if(mode==='auto')return list[0];return list.find(p=>p.key===mode);}
async function run(root,act,pool){
 if(act==='find'||act==='direct'||act==='loot'||String(act).startsWith('loot')||typeof pool==='string'&&Object.hasOwn(DATA,pool))return withManualDiscovery(()=>runAction(root,act,pool));
 return runAction(root,act,pool);
}
async function runAction(root,act,pool){
 historySourceContext=act==='daily'||act==='master'?'Travel':act==='orient'?'Orientation': ['search','searchActors','searchDay','stationary'].includes(act)?'Exploration': ['advanceDay','completeDay','conditionDay'].includes(act)?'Daily Resolution':act==='direct'||act==='loot'||String(act).startsWith('loot')||typeof pool==='string'&&Object.hasOwn(DATA,pool)?'Manual Draw':['conditionNew','corruptionManage','stigmaEditSave'].includes(act)?'Condition configuration':'Manual Adjustment';

 const val=id=>root.querySelector('#'+id).value, num=id=>Number(val(id)), reg=val('reg'),hab=val('hab'), hk=['forest','water'].includes(hab)?reg+' '+hab:hab;
 const regional=(k,region=reg)=>k+' / '+region;
 const siteContext=async()=>{if(!site)return {region:reg,habitat:hab};if(!['Bright','Wild','Dark'].includes(site.region)||!['forest','water','Mountain','Underworld'].includes(site.habitat)){site.region=reg;site.habitat=hab;await saveSite();await note('Legacy ruin: recorded current region and habitat for subsequent excavation.');}return {region:site.region,habitat:site.habitat};};
 // Validate the same inputs before announcing a new full travel day.
 const validateOrientation=()=>{
   if(!num('bush')||val('orientationMode')!=='auto')return;
   if(!Number.isInteger(num('vig'))||num('vig')<1||num('vig')>20)throw Error('Enter a whole Guide Vigilant score from 1 to 20.');if(!Number.isInteger(num('mod')) || val('mod').trim()==='')throw Error('Select a valid Orientation modifier.');
 };
 const startTravelDay=async(recorded,dailyEventsOnly)=>{
   const location=reg+' Davokar · '+titleCase(hab);
   let detail='Daily Events Only · Baseline';
   if(!dailyEventsOnly||recorded){
     const guideKey=val('guide'),level=num('bush');
     const guide=guideKey==='auto'?root.querySelector('#guide').dataset?.autoName:guideKey==='manual'?'Manual Guide':partyActors().find(a=>pcKey(a)===guideKey)?.name;
     detail=level>0&&guide?`Guide: ${guide} · Bushcraft ${['None','I','II','III'][level]??level}`:'No Eligible Guide';
     if(recorded)detail+=' · Recorded Orientation';
   }
   const req=requiredBushcraft(reg,hab,val('req')),level=num('bush'),roman=['None','I','II','III'];
   const bush=level?' · Required '+(roman[req]??req)+' · '+(level>=req?'Qualified':'Underqualified'):'';
   await chat(compactCard("Travel Start","☀ START OF TRAVEL DAY — "+(expedition.dayCounts.travel+1),'<div>Expedition Day '+currentDay()+' · '+esc(location)+'</div><div>'+esc(detail)+(level?' · Vigilant '+num('vig'):'')+esc(bush)+'</div>',{color:"#465c40",always:startDeathWarnings()}));await deathDayCue();
 };
 const orient=async()=>{progress('Resolving Orientation…');validateOrientation();const b=num('bush'),req=requiredBushcraft(reg,hab,val('req')),short=Math.max(0,req-b),pen=bushcraftPenalty(req,b),target=num('vig')+num('mod')-pen,autoName=val('guide')==='auto'?root.querySelector('#guide').dataset?.autoName:'';if(!b){const search=await orientationBanner(true,'Master Daily Events','No eligible guide — no Orientation die rolled.');if(newCardLayout())await cueOnce('orientationFailure');return {fail:true,key:'Master Daily Events',search};}const mode=val('orientationMode');if(mode!=='auto'){const fail=mode==='fail',key=fail||short?'Master Daily Events':mode==='great'?'Orientation Success 5+':'Orientation Success';const search=await orientationBanner(fail,key,`Orientation (GM manual override${autoName?' — '+autoName:''}): ${fail?'failure':mode==='great'?'pass by 5+':'pass (0–4)'}; ${key}${short&&!fail?' (underqualified guide)':''}. No Orientation die rolled.`);await cueOnce(fail?"orientationFailure":"orientationSuccess");return {fail,key,search};}const r=await roll('1d20'),margin=target-r.total,fail=margin<0,key=fail||short?'Master Daily Events':margin>=5?'Orientation Success 5+':'Orientation Success';const search=await orientationBanner(fail,key,`Orientation${autoName?' — '+autoName:''}: ${r.total} vs ${target} (Vigilant ${num('vig')}, GM modifier ${num('mod')>=0?'+':''}${num('mod')}, Bushcraft penalty ${pen}); margin ${margin}; ${fail?'failure':key}`,r);await cueOnce(fail?"orientationFailure":"orientationSuccess");return {fail,key,search,roll:r.total,target};};
 const ruin=async(context='',search=null,reportSkip=true)=>{if(site?.remaining>0&&prefs.confirmReplacement){const ok=await confirmAction('Replace Tracked Ruin?',`<p><b>${esc(site.name)}</b> has ${site.remaining} finds remaining. Discover a new ruin and switch the active site? Its existing progress will be saved in Expedition.</p>`);if(!ok){if(reportSkip)await note('Ruin discovery skipped — existing tracked ruin retained.');return null;}}const result=await draw('Ruins',{context,search,beforeShow:async x=>{const next={name:titleCase(x.n),cardId:x.cardId,cap:x.cap,remaining:null,day:0,sparse:false,region:reg,habitat:hab};const r=await initializeSite(next);await activateSite(next);const capHTML=plainRolls(x.html).replace(/(<strong[^>]*>Maximum finds — GM only<\/strong>[\s\S]*?<div style="font-weight:bold;font-size:14px;">)[\s\S]*?(<\/div>)/i,(_,before,after)=>before+esc(String(site.total))+after);return {html:`<p style="margin:6px 0 0"><b>Maximum Finds: ${site.total} | Remaining: ${site.remaining}</b></p>`,roll:r,cardHtml:capHTML};}});if(site&&prefs.autoSwitch){prefs.tab='Excavation';await savePrefs();}return result;};
 const corruption=async(count,region=reg)=>{
   chain.labels.push('One corruption zone · '+count+' danger'+(count===1?'':'s'));
   await draw(regional('Corrupted Nature Forms',region));
   const seen=new Set();let vir=false;
   for(let i=0;i<count;i++){
    const x=await draw('Corrupted Nature dangers',{exclude:x=>seen.has(x.l)||(vir&&x.family==='Virulent Corruption'),beforeShow:async d=>{
      if(d.family==='Materialization')chain.waves++;if(d.l===8)chain.conditionalWave=true;
      const name=({8:'Intruder',11:'Blight-Born Human',12:'Blight-Born Human',13:'Blight-Born Elk',14:'Blight-Born Elk',15:'Intruder',16:'Intruder',17:'Blight-Born Aboar',18:'Blight-Born Aboar',19:'Scorner',20:'Primal Blight Beast'})[d.l];
      if(!name)return null;
      const table='<table><tr><th>Enemy</th><th>Exp.</th><th>Vet.</th></tr><tr><td>'+name+'</td><td>—</td><td>—</td></tr></table>';
      const linked=game.modules.get(NS).api.linkEncounterActors(table).match(/<td>(.*?)<\/td>/)?.[1]??name;
      const editor=foundry.applications.ux.TextEditor?.implementation??globalThis.TextEditor;
      return {html:'<p>Creature profile · '+await editor.enrichHTML(linked,{async:true})+'</p>'};
    }});
    seen.add(x.l);if(x.family==='Virulent Corruption')vir=true;
   }
 };
 let zone=false;
 const encounterSuggestion=async(scene,key)=>{
   if(key==='Vengeful Terrain')return {suggestedRegion:reg};
   if(!/^(?:(?:Bright|Wild|Dark) (?:forest|water)|Mountain|Underworld|Settlements & Outposts)$/.test(key)||/roll twice|^no encounter$/i.test(scene.n))return null;
   const r=await roll('1d4'),waterRegion=/^(Bright|Wild|Dark) water$/.exec(key)?.[1],rolls=[r],hints=[];
   const scenarioParts=scene.html.split(/<(?:div|strong)\b[^>]*>\s*(?:Scenario [1-4]|[1-4]\.\s*Scene)\s*<\/(?:div|strong)>/i);
   const selectedText=(scenarioParts[r.total]??'').split(/<h3\b[^>]*>Game Master Guidance/i)[0];
   const social=/merchant|travell?er|trader|negotiat|parley|bargain|friendly|healer|patrol|conversation|watch inspection|retinue/i.test(scene.n+' '+selectedText)&&!/abomination|undead|corrupted nature|vengeful/i.test(scene.n);
   if(prefs.disposition&&social){const d=await roll('1d4');rolls.push(d);hints.push('<b>Optional Disposition:</b> '+['Hostile','Wary','Neutral','Friendly'][d.total-1]+' (1d4 = '+d.total+'). Use only if compatible with the chosen scene; explicit threats take precedence.');}
   return {scenario:r.total,roll:rolls,waterRegion,html:hints.length?`<div style="font-size:11px;margin:4px 0;padding:5px;border:1px solid #aaa79e">${hints.join('<hr>')}</div>`:''};
 };
 const vengeful=async(search=null)=>draw('Vengeful Terrain',{search,beforeShow:async()=>({suggestedRegion:reg})});
 const terrain=async()=>grouped(async()=>{
   const key=regional('Special Terrain');let trigger=null;
   const x=await draw(key,{beforeShow:async(result,r)=>{
     if(!/^Vengeful Terrain$/i.test(result.n))return null;
     trigger=await triggerSummary(key,result,r,'Special Terrain · '+reg+' Davokar');return {defer:true};
   }});
   if(trigger)await vengeful(trigger);
   if(/corrupted nature/i.test(x.n)){zone=true;await corruption(/severely/i.test(x.n)?5:/slightly/i.test(x.n)?1:3);}
   return x;
 });
 const habitat=async(required,context,search=null,location={region:reg,habitat:hab})=>{
   const {region,habitat:localHab}=location, key=['forest','water'].includes(localHab)?region+' '+localHab:localHab;
   const rows=DATA[key],min=rows[0].l;
   if(!required){
     const standalone=context==='Encounter Check',chance=prefs.occurrence[key]??occurrenceDefaults[key];
     const check=await roll(standalone?'1d100':'1d'+rows.at(-1).u);
     if(standalone?check.total>chance:check.total<min){await chat((search?.html??'')+compactCard("Encounter","ENCOUNTER CHECK — CLEAR",esc(context)+' · '+esc(region+' '+localHab)+(standalone?' · '+check.total+' vs '+chance+'%':'')+' · No encounter occurred.',{color:'#596b40'}),[search?.roll,check].flat().filter(Boolean));return null;}
     search={html:(search?.html??'')+'<div>Encounter triggered · '+esc(context)+(standalone?' · '+check.total+' vs '+chance+'%':'')+'</div>',roll:[search?.roll,check].flat().filter(Boolean)};
   }
   // Roll one suggestion per actual scene, whether raw or required, and attach that die
   // to the same message as the habitat roll. A roll-twice wrapper is not a scene.
   const suggest=scene=>encounterSuggestion(scene,key);
   const sceneDraw=opts=>grouped(async()=>{
    const sc=await draw(key,opts);
    if(/corrupted nature/i.test(sc.n)&&!zone){zone=true;await corruption(region==='Bright'?1:region==='Wild'?3:5,region);}
    return sc;
   });
   const x=await sceneDraw({min,context,search,beforeShow:suggest});let scenes=[x];
   if(/roll twice/i.test(x.n)){
     scenes=[];const seen=new Set();
     for(let i=0;i<2;i++){const next=await sceneDraw({min:rows[0].l,exclude:r=>/roll twice/i.test(r.n)||seen.has(r.l),context:'Additional compatible scene',search:search?.enemyCue||search?.stationaryCue?{enemyCue:search.enemyCue,stationaryCue:search.stationaryCue}:null,beforeShow:suggest});seen.add(next.l);scenes.push(next);}
   }
   return x;
 };
 const misfortune=async(search=null)=>grouped(async()=>{
   const key=regional('Misfortunes'),triggers=new Map();
   const autoCard=async(x,r,prior=null,detail='')=>{
     if(x.n==='Lair of Evil'){
       triggers.set(x.l,await triggerSummary(key,x,r,'Misfortune · '+reg+' Davokar'+detail,prior));return {defer:true};
     }
     return x.n==='From Bad to Worse'?{cardHtml:plainRolls(x.html),html:'<p><b>Explicit follow-up rolled automatically; see the results below.</b></p>'}:null;
   };
   const first=await draw(key,{search,beforeShow:(x,r)=>autoCard(x,r,search)});
   const results=[first];
   if(first.n==='From Bad to Worse'){
     const seen=new Set([first.l]);
     for(let i=0;i<2;i++){const context='From Bad to Worse — additional misfortune '+(i+1)+' of 2';const x=await draw(key,{exclude:r=>r.n==='From Bad to Worse'||seen.has(r.l),context,beforeShow:(x,r)=>autoCard(x,r,null,' · '+context)});seen.add(x.l);results.push(x);}
   }
   for(const x of results)if(x.n==='Lair of Evil'){
     // An explicit extra raw scene. Separate from the later master-driven encounter.
     const previousZone=zone;zone=false;await habitat(false,'Lair of Evil — additional raw habitat check',triggers.get(x.l));zone=previousZone;
   }
   return first;
 },search&&newCardLayout()?group=>orientationMisfortuneCard(group,reg,expedition.dayCounts.travel+1):null);
 const requireStationaryTarget=()=>{const best=Object.hasOwn(root,'stationarySnapshot')?root.stationarySnapshot:selectedDiscreet(root),target=best?.v;if(!Number.isInteger(target)||target<1||target>20)throw Error('No valid Discreet target. Set a searching PC’s Discreet or enter a manual override.');return best;};
 const stationary=async(tester=null)=>{const manual=tester===null;if(!site)throw Error('Generate a ruin first.');const location=await siteContext(),best=tester??requireStationaryTarget(),target=best.v,r=await roll('1d20'),pass=r.total<=target;const banner=compactCard("Stationary Discreet","STATIONARY DISCREET TEST — "+(pass?"SUCCESS":"FAILURE"),(manual?'Manual':'Automatic')+' · '+esc(best.name??"GM target")+' · '+r.total+' vs '+target,{color:pass?'#596b40':'#865025',always:pass?'':'<b style="color:#8a511f">Encounter triggered.</b>'});if(pass)await chat(banner,r);else {await cueOnce('stationaryFailure');await habitat(true,manual?'Manual Stationary Discreet Test':'Automatic Stationary Discreet Test',{html:banner,roll:r,stationaryCue:true},location);}return !pass;};
 const startSearchDay=async({participants=null,manualSuccesses=null}={})=>{
   progress('Resolving Site Search Day…');
   const day=(site.day??0)+1;
   // Validate the required target before announcing a day that cannot proceed.
   const tester=day>=2&&!prefs.skipStationary?requireStationaryTarget():null;
   const party=participants!==null?`${participants} ${participants===1?'PC':'PCs'} searching`:`${manualSuccesses} successful Vigilant ${manualSuccesses===1?'test':'tests'} entered`;
   const test=tester?'<div style="color:#704522">Stationary Discreet: '+esc(tester.name??'Manual')+' · '+tester.v+'</div>':day>=2&&prefs.skipStationary?'<div>Stationary Discreet: Skipped</div>':'';
   await chat(compactCard("Search Start","◆ START OF SITE SEARCH DAY — "+day,'<div><a data-ac-card="'+esc(ruinEntry(site)?.cardId??'')+'">'+esc(titleCase(site.name))+'</a> · Expedition Day '+currentDay()+' · Search Day '+(expedition.dayCounts.exploration+1)+'</div><div>'+esc(site.region+' Davokar · '+titleCase(site.habitat))+' · '+esc(party)+'</div>'+test,{badge:findLeft(site.remaining),color:"#73543b",always:startDeathWarnings()}));await deathDayCue();
   const stationaryFailed=tester?await stationary(tester):false;
   site.day=day;
   await saveSite();
   return stationaryFailed;
 };
 const sparsePass=async()=>{if(!site?.sparse)return {pass:true,html:'',roll:null};const r=await roll('1d2'),pass=r.total===1;return {pass,html:secondaryResult('Sparse Treasure',pass,'1d2: '+r.total+' · 50% (1 passes)'),roll:r};};
 const debris=async(name='',search=null,region=reg,findRoll=null)=>{const a=await roll('1d10');const x=await game.modules.get(NS).api.getCardForConsole('Debris:salvage');x.html=x.html.replace('[[/roll 1d10]]',esc(a.total));await show('Debris',x,findRoll??a,null,`${region} Davokar${name?' • Discovered by '+name:''}`,search,findRoll?{roll:a}:null);};
 const find=async(name='',search=null,region=reg)=>{
   const r=await roll('1d20'),v=r.total,[d,c,m]=region==='Bright'?[5,15,19]:region==='Wild'?[4,13,18]:[2,11,18],k=v<=d?'Debris':v<=c?'Curiosities':v<=m?'Mystical Treasures':'Artifacts';
   if(searchDiscovery)searchDiscovery.counts[k]=(searchDiscovery.counts[k]??0)+1;
   if(k==='Debris'){await debris(name,search,region,r);
   }else await draw(k,{context:`${region} Davokar • Find type ${v}${name?' • Discovered by '+name:''}`,search:{...search,roll:[...(Array.isArray(search?.roll)?search.roll:search?.roll?[search.roll]:[]),r]}});
 };
 const validateQuantityFormula=f=>{const m=f.match(/^(\d*)d(\d+)(?:[+-]\d+)?$/i);if(m&&(Number(m[1]||1)<1||Number(m[1]||1)>100||Number(m[2])<1||Number(m[2])>10000))throw Error('Use 1–100 dice, with 1–10,000 sides each.');};
 const quantityHeader=(i,n,f,r)=>({html:n===1?'':`<p style="margin:3px 0;font-weight:bold">${i+1} of ${n}${r?' ('+esc(f)+' = '+n+')':''}</p>`,roll:i===0?r:null});
 // Batch separators are distinct from day bookends. Single results need
 // no separate message; the quantity die remains attached to their card.
 const batchBanner=async(title,n,f,r,detail='')=>{
   if(n===1)return false;
   if(manualDiscovery&&n>1)manualDiscovery.grouped=true;
   await chat(`<div style="border:1px solid #8798a6;border-radius:4px;overflow:hidden;margin:4px 0;text-align:center"><div style="background:#596d7b;color:#fff;padding:5px;font-weight:bold;letter-spacing:.5px">◆ ${esc(title)} ◆</div>${detail?`<p style="margin:6px 0 2px;font-weight:bold">${esc(detail)}</p>`:''}<p style="margin:6px 0;font-weight:bold">Quantity: ${n}${r?' ('+esc(f)+')':''}${n===0?' — No Results':''}</p></div>`+(manualDiscovery?.grouped?'<div data-sym-recovery-aggregate="'+esc(manualDiscovery.scope)+'"></div>':""),r);
   return true;
 };
 const lootPools={lootCuriosities:'Curiosities',lootMystical:'Mystical Treasures',lootArtifacts:'Artifacts',lootBooks:'Books',lootDebris:'Debris'};
 if(act==='loot')act=val('lootType');
 if(act==='lootRandom'||Object.hasOwn(lootPools,act)){
   const f=val('lootQty').trim().replace(/\s+/g,'');
   if(!/^(?:\d+|\d*d\d+(?:[+-]\d+)?)$/i.test(f))throw Error('Enter a whole number or a dice formula such as 1d4+1.');
   validateQuantityFormula(f);const fixed=/^\d+$/.test(f),r=fixed?null:await roll(f),n=fixed?Number(f):r.total;
   if(!Number.isInteger(n)||n<0||n>100)throw Error('Find quantity must be between 0 and 100.');
   const k=lootPools[act], label=k??'Random Finds';
   const hasBanner=await batchBanner('GENERATING '+label.toUpperCase(),n,f,r);
   for(let i=0;i<n;i++){const search=quantityHeader(i,n,f,r);if(hasBanner)search.roll=null;if(k==='Debris')await debris('',search);else if(k)await draw(k,{search});else await find('',search);}
   return;
 }
 const directDraw=async k=>{
   const f=val('directQty').trim().replace(/\s+/g,'');
   if(!/^(?:\d+|\d*d\d+(?:[+-]\d+)?)$/i.test(f))throw Error('Enter a whole number or dice formula such as 1d4+1.');
   validateQuantityFormula(f);const fixed=/^\d+$/.test(f),r=fixed?null:await roll(f),n=fixed?Number(f):r.total;
   if(!Number.isInteger(n)||n<0||n>100)throw Error('Direct table quantity must be between 0 and 100.');
   const hasBanner=await batchBanner('DIRECT TABLE DRAW',n,f,r,titleCase(k));
   for(let i=0;i<n;i++){
     const search=quantityHeader(i,n,f,r);if(hasBanner)search.roll=null;
     if(k==='Ruins'){
       if(!await ruin('',search,false)){
         await note('Ruin discovery skipped — existing tracked ruin retained'+(n>1?`; ${i} of ${n} results drawn.`:'.'),search.roll);
         break;
       }
     }else await draw(k,{search,beforeShow:scene=>encounterSuggestion(scene,k)});
   }
 };
 if(act==='deathPrepare'||act==='stigmaReveal'||act==='deathHeal'||act==='deathTest'||act==='conditionNew'||act==='healthChange'||act==='sceneEnd'||act==='corruptionApply'||act==='externalCorruption'||act==='stigmaAssign'||act==='stigmaHeal'||act==='stigmaDelete'||act==='conditionApplyNow'||act==='corruptionManage'||act==='stigmaEditSave'||act==='transformationSelect'||act==='undoAbomination'){await runHealthAction(act,pool);return;}
 if(['conditionLink','conditionUnlink','conditionRecover','conditionRemove'].includes(act)){
   await changeConditionSheet(act,pool);return;
 }
 if(act==='conditionDay'){
   const c=expedition.conditions.find(c=>c.id===pool);if(prefs.autoConditions&&(!c?.actorUuid||partyActors().some(a=>a.uuid===c.actorUuid)))throw Error('Disable automatic condition resolution before advancing an individual condition.');
   await resolveCondition(expedition.conditions.find(c=>c.id===pool));return;
 }
 if(pool)return directDraw(pool);
 if(expedition.pendingDay&&['daily','master','searchDay','search','searchActors','advanceDay','orient'].includes(act))throw Error('Complete the pending expedition day before starting another.');
 if(act==='searchDay')act=prefs.method==='manual'?'search':'searchActors';
 switch(act){
 case 'advanceDay':{
   if(prefs.confirmDowntime&&!await confirmAction('Advance downtime day?','<p>Resolve daily effects and advance expedition time once?</p>'))break;await completeExpeditionDay('downtime');break;
 }
 case 'completeDay':{if(!expedition.pendingDay)throw Error('No pending day.');await completeExpeditionDay(expedition.pendingDay.kind);break;}
 case 'daily':
 case 'master':{
   let o=currentOrientation(root);
   if(act==='daily'&&!o)validateOrientation();
   await startTravelDay(o,act==='master');
   if(act==='daily'&&!o){
     if(pending){pending=null;await savePending();}
     const result=await orient();
     if(result.fail)await misfortune(result.search);
     o={signature:orientationSignature(root),key:result.key,fail:result.fail,roll:result.roll??null,target:result.target??null};
     pending=o;await savePending();
   }
   const key=o?.key??'Master Daily Events';
   let x,encounter,enemies,all,ruinSkipped=false,ruinFound=false,terrainFound=false;const events=[];
   if(newCardLayout()){
     let flags={};
     await grouped(async()=>{
       x=await draw(regional(key),{beforeShow:async x=>({cardHtml:plainRolls(x.html),html:/^No events$/i.test(x.n)?'':'<small>Follow-ups resolved below.</small>'})});
       flags=dailyFlags(x.n);({encounter,enemies}=flags);
       if(flags.ruins){ruinFound=!!await ruin('',null,false);ruinSkipped=!ruinFound;}
       if(flags.terrain){await terrain();terrainFound=true;}
       if(encounter||enemies)await habitat(true,encounter&&enemies?'Encounter + Enemies':x.n,{enemyCue:enemies});
     },group=>combinedDailyCard(group,{region:reg,day:expedition.dayCounts.travel+1,flags}));
     pending=null;await savePending();
   }else{
   const dailyResult=async()=>{
   const x=await draw(regional(key),{beforeShow:async x=>({cardHtml:plainRolls(x.html),html:/^No events$/i.test(x.n)?'':'<small>Follow-ups resolved below.</small>'})});
   if(/terrain/i.test(x.n)&&!/ruins|encounter|enemies|all four/i.test(x.n))await terrain();
   return x;
   };
   x=await grouped(dailyResult);
   // Consume the saved orientation after a successful daily-event draw, before resolving follow-ups.
   // This prevents duplicating the same result if a later follow-up reports an error.
   pending=null;await savePending();
   all=/all four/i.test(x.n);
   encounter=all||/encounter/i.test(x.n);enemies=all||/enemies/i.test(x.n);
   if(all||/ruins/i.test(x.n)){ruinFound=!!await ruin('',null,false);ruinSkipped=!ruinFound;}
   if(all||/terrain/i.test(x.n)){if(all||/ruins|encounter|enemies/i.test(x.n))await terrain();terrainFound=true;}
   if(encounter||enemies)await habitat(true,all?'Encounter + Enemies':x.n,{enemyCue:enemies});
   }
   // Count completed daily-event categories, not individual follow-up cards.
   // Encounter and Enemies remain distinct flags even when sharing a scene.
   if(encounter)events.push('Encounter');
   if(enemies)events.push('Enemies');
   if(ruinFound)events.push('Ruin');
   if(terrainFound)events.push('Special Terrain');
   if(!prefs.manualDayCompletion)await advanceDailyEffects();
   await chat(compactCard("Travel End",(prefs.manualDayCompletion?'TRAVEL EVENTS — DAY ':'☾ END OF TRAVEL DAY — ')+(expedition.dayCounts.travel+1),'<div>Expedition Day '+currentDay()+'</div><div>Orientation: '+(o?(o.fail?'Failure':'Success'):'Not rolled')+'</div>'+(o?.fail?'<div style="color:#89501f;font-weight:bold">⚠ Misfortune</div>':'')+'<div>'+esc(events.length?events.join(' · '):'No daily events')+'</div>',{color:"#594d38",always:(ruinSkipped?'<div>Ruin discovery skipped.</div>':'')+riskWarnings()+(prefs.manualDayCompletion?'':dailyWarnings())+ (prefs.manualDayCompletion?'<div>Awaiting day completion</div>':dayRevealAction())}));record({kind:'travel',title:events.length?events.join(' · '):'No Daily Events'});await finishGeneratedDay('travel');break;
 }
 case 'orient':{
   if(currentOrientation(root)){await note('Orientation already recorded. Continue Travel Day or clear the recorded result to roll again.');break;}
   const o=await orient();if(o.fail)await misfortune(o.search);
   pending={signature:orientationSignature(root),key:o.key,fail:o.fail,roll:o.roll??null,target:o.target??null};await savePending();break;
 }
 case 'resetOrient':pending=null;await savePending();break;
 case 'clearRuin':{
   if(!site)break;
   if((site.remaining===0?prefs.confirmExhausted:prefs.confirmActive)&&!await confirmAction('Clear Tracked Ruin?',`<p>Clear <b>${esc(site.name)}</b> as the active ruin? Its excavation progress will be saved in Expedition. ${site.remaining} finds remain. Previously awarded items and chat cards will not be removed.</p>`))break;
   await clearSite();break;
 }
 case 'vengeful':await vengeful();break;
 case 'mis':await misfortune();break;
 case 'habitat':await habitat(false,'Encounter Check');break;
 case 'scene':await habitat(true,'Generated Encounter');break;
 case 'terrain':await terrain();break;
 case 'ruin':await ruin();break;
 case 'addFinds':{if(!site)throw Error('Generate a ruin first.');const n=num('addFinds');if(n===0)return;if(!Number.isSafeInteger(n)||Math.abs(n)>10000||site.remaining+n<0)throw Error('Enter a whole number. Remaining finds cannot be negative.');if(n<0&&!await confirmAction('Reduce Maximum Finds?', '<p>Reduce the active ruin by '+(-n)+' finds? Recovered items are unchanged.</p>'))return;site.remaining+=n;if(site.total!=null)site.total+=n;await saveSite();root.querySelector('#addFinds').value='0';await ruinStatus('Finds Adjusted',site.name,esc(findLeft(site.remaining)));break;}
 case 'cap':{if(!site)throw Error('Generate a ruin first.');const recovered=site.recovered??(site.total!=null?site.total-site.remaining:null);const raw=val('newCap').trim(),input=raw===''?NaN:Number(raw);if(!Number.isSafeInteger(input)||input<(recovered??0))throw Error(`Enter a whole-number cap of at least ${recovered??0}.`);if(recovered===null){site.remaining=input;}else{site.total=input;site.recovered=recovered;site.remaining=input-recovered;}await saveSite();await ruinStatus('Maximum Finds Updated',site.name,`<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin-top:5px">${[['Maximum',site.total??'Unknown'],['Recovered',site.recovered??'Unknown'],['Remaining',site.remaining]].map(([label,value])=>`<div><div style="font-size:11px">${label}</div><b${label==='Remaining'?` style="color:${site.remaining===0?'#842e2e':'#285b3b'}"`:''}>${esc(value)}</b></div>`).join('')}</div>`);break;}
 case 'refreshParty':{await persistPCs(root);for(const a of partyActors()){const v=vigilant(a),d=attribute(a,'discreet');pcPrefs[pcKey(a)]={...pcPrefs[pcKey(a)],...(v!==null?{v}:{}),...(d!==null?{d}:{})};}root.querySelector('#partyRows').innerHTML=partyRows();const guide=root.querySelector('#guide');const wanted=guide.value;guide.innerHTML=partySelect();if([...guide.options].some(o=>o.value===wanted))guide.value=wanted;else{guide.value='manual';changeGuide(root);prefs.guide='manual';}const snapshot={...pcPrefs};try{localStorage.setItem(pcStorageKey,JSON.stringify(snapshot));}catch(err){console.warn(err);}pcSave=pcSave.catch(()=>{}).then(()=>savePCSnapshot(snapshot));await pcSave;break;}
 case 'searchActors':
 case 'search':{if(!site||site.remaining===null)throw Error('Generate a ruin first.');if(site.remaining===0)throw Error('Site exhausted.');const location=await siteContext();let successes=0,findsRecovered=0,stationaryFailed=false;searchDiscovery={rare:false,concealed:false,counts:{},tests:[],testRolls:[]};try{if(act==='searchActors'){const rows=[...root.querySelectorAll('[data-search-actor]')].map(el=>({name:el.cells[0].textContent,actorUuid:el.dataset?.searchActor?decodeURIComponent(el.dataset.searchActor):null,mode:el.querySelector('.search-mode').value,v:el.querySelector('.search-vig').value})).filter(x=>x.mode!=='skip');if(!rows.length)throw Error('No participating characters. Refresh party or use manual success count.');for(const x of rows)if(x.mode==='auto'&&(!x.v||!Number.isInteger(Number(x.v))||Number(x.v)<1||Number(x.v)>20))throw Error('Enter a valid Vigilant score for '+x.name);stationaryFailed=await startSearchDay({participants:rows.length});const failures=[],failureRolls=[];for(const x of rows){const r=x.mode==='auto'?await roll('1d20'):null;const pass=r?r.total<=Number(x.v):x.mode==='pass';if(pass)successes++;const result=`${x.name} · ${r?`${r.total} vs ${x.v}`:'Manual'}`;if(newCardLayout()){searchDiscovery.tests.push('<div>'+esc(result)+' · <b>'+(pass?'Passed':'Failed')+'</b></div>');if(r)searchDiscovery.testRolls.push(r);}let banner=`<div style="background:${pass?'#285b3b':'#842e2e'};color:#fff;padding:4px;border-radius:3px;font-size:12px"><b>Vigilant Test — ${pass?'Success':'Failure'}</b> · ${esc(result)}</div>`;if(!pass){failures.push((x.actorUuid?'<a data-ac-actor="'+esc(x.actorUuid)+'" title="Open Character Sheet: '+esc(x.name)+'" style="text-decoration:underline">'+esc(x.name)+'</a>':esc(x.name))+'<span style="margin-left:auto;white-space:nowrap">'+esc(r?r.total+' vs '+x.v:'Manual')+'</span>');if(r)failureRolls.push(r);}if(pass){if(site.remaining>0){const sparse=await sparsePass();banner+=sparse.html;if(!sparse.pass){if(newCardLayout()){searchDiscovery.tests.push('<div>'+esc(x.name)+' · Sparse Treasure — No find recovered</div>');if(sparse.roll)searchDiscovery.testRolls.push(sparse.roll);}else await chat(banner+'<div>No find recovered.</div>',[r,sparse.roll].filter(Boolean));continue;}await find(x.name,{html:banner,roll:[r,sparse.roll].filter(Boolean),actorUuid:x.actorUuid},location.region);site.remaining--;findsRecovered++;if(site.recovered!=null)site.recovered++;await saveSite();}else await chat(`${banner}<p>No find — site exhausted.</p>`,r);}}if(failures.length&&!newCardLayout())await chat(compactCard("Failed Searches","FAILED VIGILANT TESTS ("+failures.length+")",failures.map(f=>'<div style="display:flex;justify-content:space-between;gap:3px;border-bottom:1px solid #bca6a2;padding:2px 0">'+f+'</div>').join(''),{color:'#842e2e'}),failureRolls.length?failureRolls:undefined);}else{const count=num('success'),participants=participatingPCs();if(val('success').trim()===''||!Number.isInteger(count)||count<0||count>participants)throw Error('Enter a whole number of successful PC searches from 0 to '+participants+'.');successes=count;stationaryFailed=await startSearchDay({manualSuccesses:count});if(newCardLayout())searchDiscovery.tests.push('<div>GM entered '+count+' successful searches of '+participants+'</div>');for(let i=0;i<successes&&site.remaining>0;i++){const sparse=await sparsePass(),banner='<div style="background:#315a40;color:white;padding:4px;border-radius:3px"><b>Vigilant Test — Success</b> · Manual</div>'+sparse.html;if(!sparse.pass){if(newCardLayout()){searchDiscovery.tests.push('<div>Sparse Treasure — No find recovered</div>');if(sparse.roll)searchDiscovery.testRolls.push(sparse.roll);}else await chat(banner+'<div>No find recovered.</div>',sparse.roll);continue;}await find('',{html:banner,roll:sparse.roll},location.region);site.remaining--;findsRecovered++;if(site.recovered!=null)site.recovered++;await saveSite();}}site.lastFinds=findsRecovered;expedition.searchCue={day:expedition.elapsedDays,count:findsRecovered,rare:searchDiscovery.rare,concealed:searchDiscovery.concealed,counts:searchDiscovery.counts};await saveSite();if(newCardLayout())await chat(compactCard("Search Day Results","Search Day Results",'<div>'+esc(site.name)+' · Search Day '+site.day+'</div><div style="display:flex;justify-content:space-between;gap:4px"><span>Maximum: '+esc(site.total??'—')+'</span><b>Found: '+findsRecovered+'</b><span>Left: '+site.remaining+'</span></div>'+cardSection("Search Day Results","Search Rolls","Search Rolls · "+successes+" passed",searchDiscovery.tests.join(''))+(operation?.id&&findsRecovered?'<div data-sym-recovery-aggregate="'+esc(operation.id)+'"></div>':''),{color:"#594631"}),searchDiscovery.testRolls,true);if(!prefs.manualDayCompletion)await advanceDailyEffects();await chat(compactCard("Search End",(prefs.manualDayCompletion?"SITE SEARCH EVENTS — DAY ":"END OF SITE SEARCH DAY — ")+site.day,'<div><a data-ac-card="'+esc(ruinEntry(site)?.cardId??'')+'">'+esc(titleCase(site.name))+'</a> · Expedition Day '+currentDay()+' · Search Day '+(expedition.dayCounts.exploration+1)+'</div><div>'+successes+' successful Vigilant '+(successes===1?'test':'tests')+' · '+findsRecovered+' '+(findsRecovered===1?'find':'finds')+' recovered · '+findLeft(site.remaining)+'</div>'+Object.entries(searchDiscovery.counts).map(([k,n])=>'<div><b>'+n+' '+esc(n===1?({'Curiosities':'Curiosity','Artifacts':'Artifact','Mystical Treasures':'Mystical Treasure'}[k]??k):k)+'</b></div>').join(''),{color:'#305540',always:(stationaryFailed?'<div style="color:#89501f;font-weight:bold">⚠ Stationary Discreet failed · Encounter triggered.</div>':'')+riskWarnings()+(prefs.manualDayCompletion?'':dailyWarnings())+(prefs.manualDayCompletion?'<div>Awaiting day completion</div>':dayRevealAction())}));record({kind:'search',title:site.name+' — Ruin Search Day '+site.day+' · '+findsRecovered+' Finds Recovered'});await finishGeneratedDay('exploration');}finally{searchDiscovery=null;}break;}
 case 'stationary':await stationary();break;
 case 'find':await find();break;
 case 'direct':await directDraw(val('pool'));break;
 }
}
// Recovery stores the original inputs, dice, confirmations and chat delivery markers.
// Re-execution uses the recorded tape, not newly rolled outcomes. Existing state
// is not overwritten while replaying the completed prefix.
const recoveryVersion='1.1.26';
const compatibleRecoveryVersions=new Set([recoveryVersion]);
function snapshotRoot(root){
 const fields={};for(const el of root.querySelectorAll('input[id],select[id]'))fields[el.id]={value:el.value,checked:el.checked,dataset:{...el.dataset}};
 const rows=Array.from(root.querySelectorAll('[data-search-actor]')).map(el=>({name:el.cells[0].textContent,actorUuid:el.dataset?.searchActor?decodeURIComponent(el.dataset.searchActor):null,v:el.querySelector('.search-vig').value,mode:el.querySelector('.search-mode').value}));
 return {fields,rows,partySizeSnapshot:partyActors().length||5,stationarySnapshot:selectedDiscreet(root)??null};
}
function restoreRoot(s){return {partySizeSnapshot:s.partySizeSnapshot,stationarySnapshot:s.stationarySnapshot,querySelector:k=>s.fields[k.slice(1)]??{value:'',dataset:{}},querySelectorAll:k=>k==='[data-search-actor]'?s.rows.map(row=>({dataset:{searchActor:row.actorUuid},cells:[{textContent:row.name}],querySelector:q=>({value:q==='.search-mode'?row.mode:row.v})})):[]};}
const recoverable=new Set(['deathPrepare','stigmaReveal','deathHeal','deathTest','daily','master','orient','searchDay','search','searchActors','advanceDay','conditionDay','conditionLink','conditionUnlink','conditionRecover','conditionRemove','completeDay','conditionNew','healthChange','sceneEnd','corruptionApply','externalCorruption','stigmaAssign','stigmaHeal','stigmaDelete','conditionApplyNow','corruptionManage','stigmaEditSave','transformationSelect','undoAbomination']);
async function runRecoverable(root,act,pool){
 if(act==='conditionLink'){
   const c=expedition.conditions.find(c=>c.id===pool?.id),a=actorByUUID(pool?.actorUuid);
   if(!activeCondition(c)||c.sheetLink||!supportsConditionSheet(a,c.type,c.attribute))throw Error('Choose a supported world Actor for an active condition.');
   if(c.toughnessDamage?.apply&&c.toughnessDamage.actorUuid!==a.uuid)throw Error('Toughness and attribute loss must refer to the same Actor.');
   if(a.system.attributes[sheetAttribute(c.type,c.attribute)].total!==c.initial)throw Error('Restore the Actor’s original condition score ('+c.initial+') before linking, to prevent double application.');
 }
 if(act!=='resume'&&!recoverable.has(act))return run(root,act,pool);
 if(act==='resume'){
   if(!interrupted)throw Error('No interrupted operation.');
   if(!compatibleRecoveryVersions.has(interrupted.version))throw Error('Recovery was recorded by another release. Discard recovery to retain current progress.');
   if(!interrupted.initial||!interrupted.root)throw Error('Recovery starting snapshot missing. Discard recovery to retain saved progress.');
   operation=clone(interrupted);site=clone(operation.initial.site);pending=clone(operation.initial.pending);expedition=migrateExpedition(clone(operation.initial.expedition));delete expedition.favorites;prefs=clone(operation.initial.prefs);
 }else{
   if(interrupted)throw Error('Resume or discard the interrupted operation first.');
   operation={id:id(),version:recoveryVersion,cardLayout:2,act,pool:pool??null,root:snapshotRoot(root),initial:{site:clone(site),pending:clone(pending),expedition:clone(expedition),prefs:clone(prefs)},events:[]};
 }
 cursor=0;replayLimit=operation.events.length;
 const dayBatch=(["daily","master","search","searchActors","searchDay"].includes(operation.act)&&!prefs.manualDayCompletion||["advanceDay","completeDay"].includes(operation.act))&&beginDaySoundBatch();
 try{
   if(!await saveOperationBase())await saveOperation();progress(act==='resume'?'Resuming recorded operation…':'Starting operation…');
   await run(restoreRoot(operation.root),operation.act,operation.pool);
   if(cursor!==operation.events.length)throw Error('Recovery did not consume the entire recorded sequence.');
   replayLimit=0;await saveSite();await savePending();await savePrefs();
   await clearOperation();
 }catch(err){
   interrupted=operation.events.length?clone(operation):null;if(!interrupted)await clearOperation();site=game.user.getFlag(NS,'symbaroumAdventureSite')??null;pending=game.user.getFlag(NS,orientationKey)??null;expedition=migrateExpedition(parseFlag(expeditionKey,operation.initial.expedition));delete expedition.favorites;prefs=loadPrefs(game.user.getFlag(NS,settingsKey)??operation.initial.prefs);
   throw err;
 }finally{if(dayBatch)await endDaySoundBatch();operation=null;cursor=0;replayLimit=0;}
 await archiveHistory();
}
async function openGuidePage(cardId){
 const p=await game.modules.get(NS).api.pageFor(cardId);if(!p)throw Error('Journal page is unavailable.');
 if(p.parent?.sheet)p.parent.sheet.render(true,{pageId:p.id});else p.sheet?.render(true);
}
async function queueConditionLoss(c,loss){
 if(!conditionLossChoices(c).includes(loss))throw Error('Choose a valid manual attribute loss for an active disease.');
 c.pendingLoss=loss;record({kind:'condition',source:'Condition configuration',title:c.name+' — manual loss queued',detail:{actorUuid:c.actorUuid,summary:'Next day loss '+loss}});await saveExpedition();
}
async function clearConditionLoss(c){
 if(!c||c.pendingLoss===undefined)return;
 delete c.pendingLoss;record({kind:'condition',source:'Condition configuration',title:c.name+' — automatic roll restored',detail:{actorUuid:c.actorUuid,summary:'Cleared queued manual loss'}});await saveExpedition();
}
// Shared time and health state. Display counters may be reset; elapsedDays is
// monotonic so recurring effects and expiry cannot be replayed by counter edits.
async function advanceDailyEffects(){
 dailyNotices=[];
 const priorSource=historySourceContext;inDailyEffects=true;historySourceContext='Daily Resolution';const corruptionGroup=[];
 try{
   await expireStigmas(expedition.elapsedDays+1);
   await advanceConditions();
   for(const c of expedition.recurringCorruption){
     if(c.paused||!eligibleCondition(c.actorUuid)||!partyActors().some(a=>a.uuid===c.actorUuid))continue;
     const h=healthState(c.actorUuid);if(totalOf(h)===null||thresholdOf(h)===null||(h.mode==='sheet'&&!supportsCorruptionSheet(actorByUUID(c.actorUuid)))){c.paused=true;await note(healthName(c.actorUuid)+' — recurring corruption paused; review health source or missing values.');record({kind:'corruption',title:healthName(c.actorUuid)+' — recurring corruption paused',detail:{actorUuid:c.actorUuid,summary:'Review health source or missing values'}});continue;}
     progress('Resolving daily corruption · '+healthName(c.actorUuid)+'…');await resolveCorruption({...c,mode:h.mode,source:'Daily Resolution'},c.id+':day:'+String(expedition.elapsedDays+1),newCardLayout()?corruptionGroup:null);
   }
   if(corruptionGroup.length){const rows=corruptionGroup.filter(x=>x.visible);const m=rows.length?await chat(compactCard('Party Corruption Results','Party Corruption Results',rows.map(x=>cardSection('Party Corruption Results',x.event.detail.actorUuid,x.event.title,x.html)).join(''),{color:'#504358'}),rows.flatMap(x=>x.dice),true):null;for(const r of corruptionGroup)record({...r.event,messageId:r.visible?m?.id??null:null});await saveExpedition(true);}
 }finally{inDailyEffects=false;historySourceContext=priorSource;}
}
async function playDayDiscovery(kind){const cue=expedition.searchCue;if(kind!=='exploration'||!cue||cue.day!==expedition.elapsedDays||cue.played)return;cue.played=true;await saveExpedition(true);const key=discoveryCue(cue.count,cue.rare);if(key)await playEvent(key,{gmOnly:cue.concealed});}
async function incrementDay(kind){
 if(!['travel','exploration','downtime'].includes(kind)||!Number.isSafeInteger(expedition.day+1)||!Number.isSafeInteger(expedition.elapsedDays+1))throw Error('Invalid day count.');
 await playDayDiscovery(kind);
 expedition.dayCounts[kind]++;expedition.dayCounts.consecutive=kind==='downtime'?expedition.dayCounts.consecutive+1:0;
 expedition.elapsedDays++;expedition.day++;expedition.pendingDay=null;pending=null;
 await savePending();await saveExpedition();
 const receipt="day-advance:"+expedition.elapsedDays;const played=operation?.soundReceipts?.includes(receipt);if(operation&&!played){(operation.soundReceipts??=[]).push(receipt);await saveOperation();}await endDaySoundBatch(played?null:dayAdvanceCue(kind),{source:NS});
}
async function finishGeneratedDay(kind){
 if(prefs.manualDayCompletion){await playDayDiscovery(kind);expedition.pendingDay={kind,day:currentDay()};pending=null;await savePending();await saveExpedition();return;}
 await incrementDay(kind);
}
async function completeExpeditionDay(kind){
 if(kind==='downtime')await chat(compactCard("Downtime Start","START OF DOWNTIME DAY — "+(expedition.dayCounts.downtime+1),'<div>Expedition Day '+currentDay()+' · Daily condition resolution</div>',{always:startDeathWarnings()}),null,true);if(kind==='downtime')await deathDayCue();
 const start=expedition.history.length;await advanceDailyEffects();
 const changes=dailyNotices;
 if(kind==='downtime'){record({kind:'downtime',title:'Downtime — Conditions Resolved'});await chat(compactCard("Downtime","END OF DOWNTIME DAY — "+(expedition.dayCounts.downtime+1),'<div>Expedition Day '+currentDay()+' · Consecutive: '+(expedition.dayCounts.consecutive+1)+'</div>'+cardSection("Downtime","Changes",changes.length?changes.length+' changes':'No condition or corruption changes',changes.map(e=>'<div>'+esc(e.actorName??'')+' · '+esc(e.detail?.summary??e.title)+'</div>').join(''))+(!changes.length?'<div>No condition or corruption changes.</div>':''),{color:"#66845a",always:riskWarnings()+dayRevealAction()}),null,true);}
 if(expedition.pendingDay)await chat(compactCard(kind==='travel'?"Travel End":"Search End","DAY "+currentDay()+" COMPLETE",esc(titleCase(kind))+' · '+dailyNotices.length+' daily changes',{always:riskWarnings()+dailyWarnings()+dayRevealAction()}));
 await incrementDay(kind);
}

const whole=(n,min=0,max=10000)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const effectiveResolute=a=>{const attr=a?.system?.attributes?.resolute;const r=attr?.total??attr?.value;return whole(r,1,100)?r:null;};
const sheetHealth=a=>{
 const t=a?.system?.health?.toughness,c=a?.system?.health?.corruption,r=effectiveResolute(a);
 return {res:r,tough:whole(t?.value)?t.value:null,max:whole(t?.max,1)?t.max:null,temp:whole(c?.temporary)?c.temporary:null,perm:whole(c?.permanent)?c.permanent:null};
};
const supportsCorruptionSheet=a=>game.system?.id==='symbaroum'&&validConditionActor(a)&&a.isOwner!==false&&typeof a.update==='function'&&sheetHealth(a).temp!==null&&sheetHealth(a).perm!==null;
const thresholdOf=h=>Number.isInteger(h.res)&&h.res>0?Math.ceil(h.res/2):null;
const totalOf=h=>h.temp===null||h.perm===null||h.temp===undefined||h.perm===undefined?null:h.temp+h.perm;
function hasUnresolvedPenalty(uuid){return expedition.conditions.some(c=>c.actorUuid===uuid&&c.status!=='Recovered'&&c.attributeEnabled!==false&&c.initial!=null&&c.initial!==c.score);}
function localConditionLoss(uuid,key,unifiedOnly=true){return expedition.conditions.filter(c=>c.actorUuid===uuid&&!c.sheetLink&&(!unifiedOnly||c.unified)&&c.status!=='Recovered'&&String(c.attribute).toLowerCase()===key&&Number.isFinite(c.initial)&&Number.isFinite(c.score)).reduce((sum,c)=>sum+Math.max(0,c.initial-c.score),0);}
function effectiveLocalAttribute(uuid,key,base){return Math.max(0,base-localConditionLoss(uuid,key));}
function rawAttribute(a,k){const v=a?.system?.attributes?.[k]?.total??a?.system?.attributes?.[k]?.value;return Number.isSafeInteger(v)&&v>=0&&v<=100?v:null;}
function currentAttribute(a,k){const h=expedition.health[a?.uuid];if(h?.mode==='console'&&Number.isInteger(h.attributeBase?.[k]))return effectiveLocalAttribute(a.uuid,k,h.attributeBase[k]);if(k==='resolute'&&h?.mode==='console'&&Number.isInteger(h.res))return h.res;return rawAttribute(a,k)??attribute(a??{},k);}
function healthState(uuid,store=false){
 const a=actorByUUID(uuid),base=sheetHealth(a),saved=expedition.health[uuid];
 const legacy=expedition.conditions.filter(c=>c.actorUuid===uuid&&activeCondition(c));const mode=saved?.mode??(supportsCorruptionSheet(a)&&(legacy.length?legacy.some(c=>c.sheetLink||c.toughnessDamage?.apply):prefs.defaultHealthMode!=='console')?'sheet':'console');
 const h={...base,...saved,mode};
 if(mode==='sheet'){for(const k of ['res','temp','perm','tough','max'])if(base[k]!==null)h[k]=base[k];}
 const keys=['accurate','cunning','discreet','persuasive','quick','resolute','strong','vigilant'];
 const initial=Object.fromEntries(keys.map(k=>[k,k==='resolute'&&Number.isInteger(h.res)?h.res:rawAttribute(a,k)]));
 if(mode==='console'){h.attributeBase={...initial,...saved?.attributeBase};h.attributes=Object.fromEntries(keys.map(k=>[k,Number.isInteger(h.attributeBase[k])?effectiveLocalAttribute(uuid,k,h.attributeBase[k]):null]));h.res=h.attributes.resolute??h.res;}
 else h.attributes=Object.fromEntries(keys.map(k=>[k,rawAttribute(a,k)]));
 if(store)expedition.health[uuid]=h;
 return h;
}
const dyingActors=()=>partyActors().filter(a=>healthState(a.uuid).tough===0&&!['Dead','Absent','Abomination'].includes(statusOf(a.uuid))&&!expedition.deathTests[a.uuid]?.healingPending);
const startDeathWarnings=()=>dyingActors().map(a=>'<div style="display:flex;align-items:center;gap:4px;color:#a32222"><b style="flex:1">'+esc(a.name)+' — Dying</b><button type="button" style="width:auto" data-ac-death-open="'+esc(a.uuid)+'">Death Test</button></div>').join('');
async function deathDayCue(){const actors=dyingActors();if(!actors.length||expedition.deathReminderDay===expedition.elapsedDays)return;expedition.deathReminderDay=expedition.elapsedDays;if(newCardLayout()&&actors.length>1)await chat(partyDeathCardHTML(actors.map(a=>({name:a.name,uuid:a.uuid,...(expedition.deathTests[a.uuid]??{})})),currentDay()),null,true);await saveExpedition(true);void playEvent('deathRequired',{gmOnly:true});}
const dailyWarnings=()=>dailyNotices.filter(e=>e.kind!=='condition'||e.detail?.failed||e.detail?.status==='Recovered'||e.detail?.attribute?.loss>0||e.detail?.toughness?.amount>0).map(e=>'<div style="font-size:11px;color:#89501f">'+esc(e.title??e.kind)+' · '+esc(e.detail?.summary??'')+'</div>').join('');
const riskWarnings=()=>partyActors().filter(validConditionActor).map(a=>{const h=healthState(a.uuid),n=totalOf(h),t=thresholdOf(h);const death=statusOf(a.uuid)==='Dead'?'Dead':h.tough===0?(expedition.deathTests[a.uuid]?.healingPending?'Recovery Roll Pending':'Dying'):null;const warning=n!==null&&t!==null?(n>=h.res?'Abomination':n===h.res-1?'Abomination risk':n>=t?'Corruption threshold':n===t-1?'Corruption risk':null):null;return (warning||death)?'<div style="color:'+(death||n>=h.res-1?'#9b2222':'#92541e')+';font-weight:bold;font-size:11px">⚠ '+esc(a.name)+' · '+esc([warning?warning+' '+n+'/'+h.res:null,death].filter(Boolean).join(' · '))+'</div>':'';}).join('');
const regionArt=(region,habitat)=>{const key=['forest','water'].includes(habitat)?region+' '+habitat:habitat;return DATA[key]?.find(x=>x.img)?.img??'';};
const healthName=uuid=>actorByUUID(uuid)?.name??expedition.health[uuid]?.name??uuid;
function safePortrait(a){return a?.img&&!/^(?!https?:)[a-z][a-z0-9+.-]*:/i.test(a.img)&&!a.img.startsWith('//')&&!/[.](webm|mp4|ogv)(?:[?#]|$)/i.test(a.img)?a.img:'icons/svg/mystery-man.svg';}
const healthHeader=uuid=>{const a=actorByUUID(uuid);return '<div style="display:flex;gap:7px;align-items:center">'+portraitMarkup(a,true)+'<div><b>'+esc(healthName(uuid))+'</b><br><small>Expedition Day '+currentDay()+'</small></div></div>';};
const randomLibrary=async list=>{if(!list.length)return null;const r=await roll('1d'+list.length);return list[Math.min(list.length-1,Math.max(0,r.total-1))];};
const stigmaButton=(label,act,uuid,key,extra='')=>'<button type="button" '+(['deathRoll','deathManual','deathSend'].includes(act)?'data-tooltip-html="'+esc(DEATH_TEST_TOOLTIP_HTML)+'"':'title="'+esc(actionTip(act,label))+'"')+' data-act="'+esc(act)+'" data-id="'+esc(uuid)+'" '+extra+'>'+esc(label)+'</button>';
function healthBars(h){
 const t=thresholdOf(h),total=totalOf(h),base=h.res||1;
 const pct=(v,max)=>Math.max(0,Math.min(100,(v??0)/(max||1)*100));
 const perm=pct(h.perm,base),temp=Math.min(100-perm,pct(h.temp,base));
 const danger=total!==null&&t!==null&&total>=h.res;
 const color=danger?'#ff2424':total!==null&&t!==null&&total>=t?'#db7b19':total!==null&&t!==null?'#39834a':'#777';
 const thresholdPct=t===null?50:pct(t,base),labelPct=Math.min(82,Math.max(18,thresholdPct));
 return '<div class="ac-health-stat" aria-label="Toughness"><div class="ac-track"><span style="width:'+pct(h.tough,h.max)+'%;background:#66845a"></span></div><b>'+esc(h.tough??'—')+'/'+esc(h.max??'—')+'</b></div>'+
 '<div class="ac-health-stat" aria-label="Corruption"><div class="ac-threshold-label"><span style="left:'+labelPct+'%;color:'+color+'">Threshold '+esc(t??'—')+'</span></div><span></span><div class="ac-track"><span style="width:'+perm+'%;background:#795779"></span><span style="width:'+temp+'%;background:#c99a4a"></span><span class="ac-threshold" style="left:'+thresholdPct+'%;color:'+color+'"></span></div><b style="color:'+(danger?'#ff2424':total!==null&&t!==null&&total>=t?'#db7b19':'inherit')+'">'+esc(total??'—')+'/'+esc(h.res??'—')+'</b><div class="ac-breakdown"><span title="Temporary Corruption"><i class="ac-swatch temp"></i>'+esc(h.temp??'—')+'</span><span title="Permanent Corruption"><i class="ac-swatch perm"></i>'+esc(h.perm??'—')+'</span></div></div>';
}
const activeStigmas=uuid=>expedition.stigmas.filter(s=>!s.healed&&(!uuid||s.actorUuid===uuid));
function healthListHTML(){
 return partyActors().filter(validConditionActor).map(a=>{
 const h=healthState(a.uuid),marks=activeStigmas(a.uuid),stigmaInfo=marks.map(s=>libraryEntry(s.catalogId)?.title+' — '+(s.permanent?'Permanent':Math.max(0,s.expires-expedition.elapsedDays)+' days')).join('\n');
 const status=statusOf(a.uuid),linked=h.mode==='sheet',modeLabel=linked?'Sheet Linked':'Console Only',statusIcon=status==='Dead'?'<i class="fas fa-skull" style="color:#842e2e" title="Dead" aria-label="Dead"></i>':status==='Abomination'?'<i class="fas fa-exclamation-triangle" style="color:#ff2424" title="Abomination (persistent status)" aria-label="Abomination"></i>':status==='Active'?'':'<i class="fas fa-pause-circle" title="'+esc(status)+'" aria-label="'+esc(status)+'"></i>';
 return '<div class="ac-health-card ac-selectable'+selectedClass(selectedHealth,a.uuid)+'"'+selectRow('selectHealth',a.uuid,a.name)+'><div class="ac-health-person">'+actorThumb(a)+'<div class="ac-health-name"><b>'+esc(a.name)+'</b><div class="ac-health-symbols"><i class="fas '+(linked?'fa-link':'fa-unlink')+'" title="'+modeLabel+'" aria-label="'+modeLabel+'"></i>'+statusIcon+(marks.length?'<button type="button" class="ac-stigma-icon" data-act="showStigmas" data-id="'+esc(a.uuid)+'" title="'+esc(stigmaInfo)+'" aria-label="Active Stigmas"><i class="fas fa-exclamation-triangle"></i> '+marks.length+'</button>':'')+'</div></div></div>'+healthBars(h)+'</div>';
 }).join('')||'<p>Add party members in GM Tools.</p>';
}
const deathSelected=new Set(),deathModifiers=new Map();
const activeDeathOwner=uuid=>Array.from(game.users??[]).some(u=>!u.isGM&&u.active&&actorByUUID(uuid)?.testUserPermission?.(u,"OWNER"));
function sheetIcon(uuid){const linked=healthState(uuid).mode==='sheet';return '<i class="fas '+(linked?'fa-link':'fa-unlink')+'" title="'+(linked?'Sheet Linked':'Console Only')+'" aria-label="'+(linked?'Sheet Linked':'Console Only')+'"></i>';};
const deathSkulls=n=>Array.from({length:3},(_,i)=>'<i class="fa-solid fa-skull" style="color:'+(i<n?'#a32222':'#aaa99e')+'"></i>').join(' ');
function deathTestsHTML(){
 const rows=partyActors().filter(a=>!['Absent','Abomination'].includes(statusOf(a.uuid))).filter(a=>healthState(a.uuid).tough===0||deathSelected.has(a.uuid)||expedition.deathTests[a.uuid]?.dead||expedition.deathTests[a.uuid]?.pending).map(a=>{
 const h=healthState(a.uuid),d=expedition.deathTests[a.uuid]??{failures:0},failures=Math.max(0,Math.min(3,h.mode==='sheet'&&Number.isFinite(Number(a.system?.nbrOfFailedDeathRoll))?Number(a.system.nbrOfFailedDeathRoll):d.failures??0)),uuid=esc(a.uuid);
 const pending=d.pending||(!d.dead&&failures>=3),owner=activeDeathOwner(a.uuid);
 const buttons=d.dead?stigmaButton('Reverse Death','deathReverse',a.uuid):pending?stigmaButton('Confirm Death','deathConfirm',a.uuid):d.healingPending?stigmaButton('Roll 1d4','deathHeal',a.uuid):stigmaButton('GM Roll','deathRoll',a.uuid)+stigmaButton('PC Roll','deathSend',a.uuid,null,owner&&h.tough!==null?'':'disabled title="Requires an active player owner and valid Toughness"');
 return '<div class="ac-death-grid" data-death-row="'+uuid+'"><div class="ac-death-person">'+actorThumb(a)+'<b title="'+esc(a.name)+'">'+esc(a.name)+'</b>'+sheetIcon(a.uuid)+'</div><div class="ac-skulls" title="'+failures+'/3 failures">'+deathSkulls(failures)+'</div><div class="ac-death-mod"><button type="button" data-act="deathModMinus" data-id="'+uuid+'">−</button><input type="number" min="-20" max="20" data-death-mod="'+uuid+'" aria-label="Death Test Modifier" value="'+(deathModifiers.get(a.uuid)??d.modifier??0)+'"><button type="button" data-act="deathModPlus" data-id="'+uuid+'">+</button></div><div class="ac-death-actions">'+buttons+'</div><button class="ac-icon" type="button" data-act="deathReset" data-id="'+uuid+'" title="Reset Death Tests; Toughness unchanged"><i class="fas fa-rotate-left"></i></button></div>';
 }).join('');
 return rows?'<div class="ac-death-grid ac-death-head"><span>Character</span><span>Failures</span><span>Modifier</span><span>Roll</span><span></span></div>'+rows:'<small>No dying PCs. Select a character to initiate a Death Test.</small>';
}

async function syncDeathCount(uuid,n){const a=actorByUUID(uuid);if(healthState(uuid).mode==='sheet'&&Number.isFinite(Number(a?.system?.nbrOfFailedDeathRoll))&&a.update)await a.update({'system.nbrOfFailedDeathRoll':n},{adventureConsole:true});}
function healthSharedHTML(){const a=partyActors().find(a=>a.uuid===selectedHealth);const u=a?.uuid??'',dis=a?'':'disabled';return '<small>'+esc(a?'Selected: '+a.name:'Select a PC above')+'</small><div class="ac-health-actions">'+stigmaButton('Edit Stats','healthForm',u,null,dis)+stigmaButton("Clear PC's Corruption",'clearTemp',u,null,dis)+stigmaButton('Clear Party Corruption','sceneEnd','',null)+(a&&statusOf(u)==='Abomination'?stigmaButton('Undo Abomination Transformation','undoAbomination',u):'')+'</div>';}
function stigmasHTML(){return groupRecords('stigmas',activeStigmas(),s=>{
 const e=libraryEntry(s.catalogId);if(!e)return '<p>Missing stigma entry '+esc(s.catalogId)+'</p>';
 const duration=s.permanent?(s.override?'Manual recovery':'Until permanent corruption falls below threshold'):Math.max(0,s.expires-expedition.elapsedDays)+' day(s) remaining';
 return '<div class="ac-stigma-row ac-selectable'+selectedClass(editingStigma,s.id)+'"'+selectRow('stigmaEdit',s.id,healthName(s.actorUuid)+' — '+e.title)+'><div class="ac-row">'+stigmaLink(e,true)+'<b>'+stigmaLink(e)+'</b>'+journalIcon(e)+'<small class="ac-stigma-duration">'+esc(s.permanent?'Permanent':'Temporary')+' · Expedition Day '+esc(s.day)+' · '+esc(duration)+'</small><button type="button" class="ac-icon" data-act="stigmaDelete" data-id="'+esc(s.id)+'" title="Remove Stigma" aria-label="Remove Stigma"><i class="fas fa-trash-can"></i></button></div></div>';
 })||'<p>No active stigmas.</p>';}
function recurringHTML(){return groupRecords('corruption',expedition.recurringCorruption,c=>'<div class="ac-notice ac-selectable'+selectedClass(editingCorruption,c.id)+'"'+selectRow('corEdit',c.id,healthName(c.actorUuid)+' — '+c.type)+'><div class="ac-row">'+'<div class="grow"><b>'+esc(titleCase(c.type))+' Corruption</b><small style="display:block">'+esc(c.direction==='add'?'+':'−')+esc(c.formula)+' / day · '+esc(c.test==='none'?'No test':'Resolute '+(c.mod>=0?'+':'')+c.mod+' · '+c.test)+(c.paused?' · Paused':' · Active')+'</small></div></div></div>')||'<p>No recurring corruption effects.</p>';}
function journalIcon(e){return '<button type="button" class="ac-icon ac-inline-journal" data-card="'+esc(e.cardId)+'" title="Open Journal Entry" aria-label="Open Journal Entry"><i class="fas fa-book-open"></i></button>'; }
function journalLink(e){return cardThumb(e.cardId,e.img,true);}
async function expireStigmas(elapsed,onlyUuid=null,before=null){
 for(const s of activeStigmas(onlyUuid)){
   if(statusOf(s.actorUuid)==='Abomination')continue;
   const h=healthState(s.actorUuid),t=thresholdOf(h);
   const expired=s.permanent?!s.override&&t!==null&&h.perm!==null&&h.perm<t:elapsed>=s.expires;
   if(expired)await removeStigma(s,true,s.permanent?'Automatic recovery — permanent corruption below threshold':'Automatic recovery — duration elapsed',before,h);
 }
}
async function removeStigma(s,heal,source,before=null,after=null){
 const e=libraryEntry(s.catalogId);if(!e)return;
 await deleteStigma(actorByUUID(s.actorUuid),s.id);
 if(s.revealed)await notifyActor(s.actorUuid,(s.permanent?'Permanent':'Temporary')+' Stigma '+(heal?'Healed':'Removed'),e.title);
 if(heal)s.healed=true;else expedition.stigmas=expedition.stigmas.filter(x=>x.id!==s.id);
 const title=healthName(s.actorUuid)+' — '+e.title+' '+(heal?'healed':'deleted');
 if(heal){const h=after??healthState(s.actorUuid),type=s.permanent?'Permanent':'Temporary',values=before&&after?'<p>Temporary '+esc(before.temp??'—')+' → '+esc(after.temp??'—')+' · Permanent '+esc(before.perm??'—')+' → '+esc(after.perm??'—')+'</p>':'<p>Temporary '+esc(h.temp??'—')+' · Permanent '+esc(h.perm??'—')+'</p>';const message=await chat('<div style="border:1px solid #315d43;padding:5px"><div style="background:#315d43;color:white;padding:5px;text-align:center;font-weight:bold">'+type.toUpperCase()+' STIGMA HEALED</div>'+healthHeader(s.actorUuid)+'<div style="display:flex;align-items:center;gap:6px">'+journalLink(e)+'<b>'+esc(e.title)+'</b></div>'+values+'<small>Threshold '+esc(thresholdOf(h)??'—')+' · '+esc(source)+'</small></div>',null,true);record({kind:'stigma',title,cardId:e.cardId,messageId:message?.id,detail:{actorUuid:s.actorUuid,summary:type+' · '+source,before,after:h}});}
 else {const message=await chat(compactCard('Stigma','STIGMA REMOVED',esc(healthName(s.actorUuid))+' · '+esc(e.title),{color:'#705239',always:esc(source)}),null,true);record({kind:'stigma',title,cardId:e.cardId,messageId:message?.id,detail:{actorUuid:s.actorUuid,summary:source}});}
 await saveExpedition(true);await cueOnce('stigmaRemoved',{actor:actorByUUID(s.actorUuid),forceGM:!s.revealed},s.id);
}
function stigmaCardHTML(s,e,reveal=false,gmControls=false){const action=gmControls?'<button type="button" data-ac-stigma-reveal="'+esc(s.id)+'" style="float:right;width:22px;min-width:22px;padding:0" title="'+(s.revealed?'Stigma Revealed to Player':'Reveal Stigma to Player')+'" '+(s.revealed?'disabled':'')+'><i class="fas fa-'+(s.revealed?'eye':'eye-slash')+'"></i></button>':s.revealed?'<span data-ac-stigma-status style="float:right" title="Stigma Revealed to Player"><i class="fas fa-eye"></i></span>':'';return healthHeader(s.actorUuid)+'<div style="background:#8e5b25;color:white;padding:5px"><b>'+ (reveal?'STIGMA REVEALED':'STIGMA ACQUIRED')+'</b>'+action+'</div><div style="display:flex;gap:6px"><img src="'+esc(e.img)+'" style="width:28px;height:28px;object-fit:cover"><div><b>'+(gmControls?stigmaLink(e):esc(e.title))+'</b><br><small>'+esc(s.permanent?'Permanent':'Temporary')+'</small><br>'+esc(e.flavor)+'</div></div>';}
async function stigmaAcquisitionCard(s,e,reveal=false){const actor=actorByUUID(s.actorUuid);if(s.revealed){const owners=Array.from(game.users??[]).filter(u=>!u.isGM&&(u.character?.id===actor?.id||actor?.testUserPermission?.(u,'OWNER'))).map(u=>u.id);return chat(stigmaCardHTML(s,e,reveal,false),null,false,[...new Set([...ChatMessage.getWhisperRecipients("GM").map(u=>u.id),...owners])]);}return chat(stigmaCardHTML(s,e,false,true),null,false);}
async function refreshStigmaCardIcons(s){for(const m of Array.from(game.messages??[])){if(!m.author?.isGM||!m.content?.includes('data-ac-stigma-reveal="'+esc(s.id)+'"'))continue;const content=m.content.replace(/<button[^>]*data-ac-stigma-reveal="[^"]*"[^>]*>[^]*?<\/button>/g,'<span style="float:right" title="Stigma Revealed to Player"><i class="fas fa-eye"></i></span>');if(content!==m.content)await m.update({content});}}
async function assignStigma(config){
 const e=libraryEntry(config.catalogId);if(!e||e.kind!=='stigma')throw Error('Choose a valid stigma.');
 if(!actorByUUID(config.actorUuid))throw Error('Character unavailable.');
 if(activeStigmas(config.actorUuid).some(x=>x.catalogId===e.id))return;
 if(config.suggestion&&expedition.stigmas.some(x=>x.suggestion===config.suggestion))return;
 if(config.suggestion){const sug=expedition.stigmaSuggestions?.[config.suggestion];if(!sug||sug.actorUuid!==config.actorUuid)throw Error('Suggestion no longer available.');}
 const days=config.permanent?null:Math.max(1,Math.min(365,Number(config.days)||1));
 const key=operation?operation.id+':stigma:'+cursor:id();
 const entry={id:key,actorUuid:config.actorUuid,catalogId:e.id,permanent:!!config.permanent,override:!!config.override,day:currentDay(),expires:days===null?null:expedition.elapsedDays+(inDailyEffects?1:0)+days,notes:config.notes??'',revealed:config.revealed??prefs.autoRevealStigmas,suggestion:config.suggestion??null};
 if(!expedition.stigmas.some(s=>s.id===key))expedition.stigmas.push(entry);
 if(entry.revealed)await embedStigma(actorByUUID(entry.actorUuid),e,entry.id,entry);
 let linkedMessage=null;
 if(config.suggestion){
   const sug=expedition.stigmaSuggestions[config.suggestion],m=game.messages?.get?.(sug?.messageId);
   if(m?.update){
     if(newCardLayout()&&m.author?.isGM&&m.whisper?.length&&Array.from(m.whisper).every(id=>Array.from(game.users??[]).some(u=>u.id===id&&u.isGM))){
       const marker='data-ac-linked-stigma="'+esc(entry.id)+'"';
       if(!m.content.includes(marker))await m.update({content:m.content.replace(/<button[^>]+data-ac-stigma(?:-choice)?=[^>]+>[\s\S]*?<\/button>/g,'')+'<div '+marker+'>'+stigmaCardHTML(entry,e,false,true)+'</div>'});
       linkedMessage=m;
     }else await m.update({content:m.content.replace(/<button[^>]+data-ac-stigma(?:-choice)?=[^>]+>[\s\S]*?<\/button>/g,'')+'<div><b>Stigma Assigned:</b> '+esc(e.title)+'</div>'});
   }
   delete expedition.stigmaSuggestions[config.suggestion];
 }
 const detail={actorUuid:entry.actorUuid,summary:(entry.permanent?'Permanent':days+' day(s)')+(entry.notes?' · '+entry.notes:'')}; 
 let message=linkedMessage;
 if(linkedMessage){
   const actor=actorByUUID(entry.actorUuid),owners=entry.revealed?Array.from(game.users??[]).filter(u=>!u.isGM&&(u.character?.id===actor?.id||actor?.testUserPermission?.(u,'OWNER'))).map(u=>u.id):[];
   if(owners.length)await chat(stigmaCardHTML(entry,e,false,false),null,false,owners);
 }else message=await stigmaAcquisitionCard(entry,e,false);
 record({kind:'stigma',title:healthName(entry.actorUuid)+' — '+e.title+' assigned',cardId:e.cardId,messageId:message?.id,detail});await saveExpedition(true);await cueOnce('stigmaAcquired',{actor:actorByUUID(entry.actorUuid),forceGM:!entry.revealed},entry.id);
}
// Absolute writes + durable receipt prevent relative changes from applying twice.
async function writeHealth(uuid,before,after,key,fields){
 const a=actorByUUID(uuid),h=healthState(uuid,true);
 if(after.mode==='sheet'){
   const changes={};
   if(fields.includes('tough')){if(!supportsToughnessSheet(a))throw Error('Toughness data unsupported; use Console Only.');changes[toughnessPath]=after.tough;}
   for(const f of ['temp','perm'])if(fields.includes(f)){
     if(!supportsCorruptionSheet(a))throw Error('Corruption data unsupported; use Console Only.');
     changes['system.health.corruption.'+(f==='temp'?'temporary':'permanent')]=after[f];
   }
   if(Object.keys(changes).length){
    const receiptName='healthReceipt'+String(game.user.id).replace(/[^A-Za-z0-9]/g,'');
    const marker=(operation?.id??'external')+':'+key;
    await sheetStep('health-write:'+key,async()=>{
      const receipt=a.getFlag?.(NS,receiptName)??a.flags?.[NS]?.[receiptName];
      if(receipt?.key===marker)return receipt.result;
      changes['flags.'+NS+'.'+receiptName]={key:marker,result:true};
      await a.update(changes,{adventureConsole:true});
      const read=sheetHealth(a);
      for(const f of fields)if(read[f]!==after[f])throw Error('Sheet value did not match intended '+f+'; review Actor before resuming.');
      return true;
    });
   }
 }
 expedition.health[uuid]={...h,...after,name:healthName(uuid),observed:{temp:after.temp,perm:after.perm,res:after.res}};
}
async function thresholdCard(uuid,before,after,rolls,consequence,reason,external=false,source=historySourceContext){
 const t=thresholdOf(after),oldTotal=totalOf(before),total=totalOf(after);
 if(t===null||total===null)return false;
 const oldThreshold=thresholdOf(before),oldRes=before.res;
 const abom=total>=after.res&&!before.transformed&&(oldTotal===null||oldRes===null||oldTotal<oldRes||before.res!==after.res);
 const crossed=total>=t&&(oldTotal===null||oldThreshold===null||oldTotal<oldThreshold);
 const permanent=after.perm>=t&&(before.perm===null||oldThreshold===null||before.perm<oldThreshold);
 if(before.transformed)return false;
 if(!abom&&!crossed&&!permanent){const nearAbom=total===after.res-1&&oldTotal!==total,nearThreshold=total===t-1&&oldTotal!==total;if(nearAbom||nearThreshold){await chat('<div style="color:'+(nearAbom?'#9b2222':'#92541e')+';font-weight:bold">⚠ '+esc(healthName(uuid))+' · '+(nearAbom?'Abomination risk':'Corruption risk')+' '+total+'/'+after.res+'</div>',rolls);return true;}return false;}
 let e,config,autoAssign=false;
 const h=expedition.health[uuid];
 if(abom){e=prefs.transformationMode==='manual'?null:await randomLibrary(transformationLibrary);h.transformation={catalogId:e?.id??null,accepted:false,previousStatus:statusOf(uuid),previousCorruption:{temp:before.temp,perm:before.perm}};h.transformed=true;expedition.partyStatus[uuid]='Abomination';}
 else {
   const marked=activeStigmas(uuid).some(s=>permanent?s.permanent:true);
   const existing=Object.values(expedition.stigmaSuggestions??{}).some(s=>s.actorUuid===uuid&&s.permanent===permanent);
   if(!marked&&!existing){const pool=stigmaLibrary.filter(x=>!prefs.stigmaCollection||prefs.stigmaCollection==='All'||x.origin===prefs.stigmaCollection);e=prefs.stigmaAssignment==='manual'?null:await randomLibrary(pool);if(e||prefs.stigmaAssignment==='manual'){const suggestion=(operation?.id??id())+':'+uuid+':'+(permanent?'perm':'temp')+':'+cursor;config={actorUuid:uuid,catalogId:e?.id??null,permanent,suggestion};(expedition.stigmaSuggestions??={})[suggestion]=config;if(e&&prefs.stigmaAssignment==='auto'){if(newCardLayout())autoAssign=true;else{await assignStigma({...config,days:1});config=null;}}}}
 }
 const bg=abom?'#a40909':'#92541e',fg=abom?'#ff5656':'#9d5421';
 const art=e?'<div style="display:flex;align-items:start;gap:8px;border-top:1px solid #b79c86;padding-top:6px">'+journalLink(e)+'<div><b>'+stigmaLink(e)+'</b>'+(config?.catalogId?' <button type="button" title="Assign This Stigma" data-ac-stigma="'+esc(config.suggestion)+'" style="width:22px;min-width:22px;padding:0"><i class="fas fa-user-plus"></i></button>':'')+'<br><small>'+esc(e.origin)+' · '+(abom?'Transformation':'Stigma suggestion')+'</small><br>'+esc(e.flavor)+'<br><small>GM: '+esc(e.guidance)+'</small></div></div>':'';
 const controls=config&&!config.catalogId?'<p><button data-ac-stigma-choice="'+esc(config.suggestion)+'">Choose Stigma</button></p>':config?'<p><button data-ac-stigma-choice="'+esc(config.suggestion)+'">Choose Another</button></p>':'';
 const html='<div style="border:2px solid '+bg+';border-radius:4px;background:'+(abom?'#2e1010;color:#fceaea':'#f0e9d9;color:#30291f')+';padding:6px"><div style="background:'+bg+';color:white;font-weight:bold;text-align:center;padding:8px">'+(abom?'ABOMINATION THRESHOLD REACHED':'CORRUPTION THRESHOLD REACHED')+'</div>'+healthHeader(uuid)+'<small>'+esc(reason)+' · Resolute '+after.res+'</small><p>Temporary '+esc(before.temp??'—')+' → '+after.temp+'<br>Permanent '+esc(before.perm??'—')+' → '+after.perm+(consequence?' (+ '+consequence+' threshold consequence)':'')+'</p><p style="font-size:16px;color:'+fg+';font-weight:bold">TOTAL '+esc(oldTotal??'—')+' → '+total+'/'+after.res+' · Threshold '+t+'</p>'+(abom?'<section data-ac-transform-detail="'+esc(uuid)+'">'+art+'<p><button data-ac-transform="'+esc(uuid)+'">Choose / Reroll Transformation</button></p></section>':art)+controls+(external?'<p><b>GM review:</b> Values were synchronized or changed outside normal corruption resolution. Verify any required permanent corruption; the console does not add it again automatically.</p>':'')+(abom?'<div style="background:#a40909;color:white;padding:6px;font-weight:bold">IMMEDIATE GM INTERVENTION REQUIRED — character becomes an NPC; no automatic Actor conversion.</div>':'')+'</div>';
 const msg=await chat(html,rolls.length?rolls:undefined,true);if(config){config.messageId=msg?.id;}await notifyActor(uuid,abom?'Abomination Threshold Reached':'Corruption Threshold Reached','Total '+oldTotal+' → '+total+'/'+after.res+'; temporary '+after.temp+', permanent '+after.perm+'.'+(config&&!autoAssign?' Stigma assignment awaiting GM approval.':''),abom?'#842e2e':'#865025');if(abom&&h.transformation)h.transformation.messageId=msg?.id;
 record({kind:'corruption',source,title:healthName(uuid)+' — '+(abom?'Abomination threshold':'Corruption threshold'),cardId:e?.cardId,messageId:msg?.id,detail:{actorUuid:uuid,before,after,summary:reason+' · '+changeText(before,after)+' · Total '+oldTotal+' → '+total+' / '+after.res+(consequence?' · Threshold +'+consequence+' Permanent':''),consequence,rolls:rolls.map(r=>({formula:r.formula,total:r.total})),external}});
 void playEvent(abom?"abomination":"corruptionThreshold",{actor:actorByUUID(uuid)});
 if(autoAssign&&config)await assignStigma({...config,days:1});
 return true;
}
function corruptionConfig(raw){
 const a=actorByUUID(raw.actorUuid);if(!a||!partyActors().some(x=>x.uuid===a.uuid))throw Error('Choose a party member.');
 if(!['temporary','permanent'].includes(raw.type)||!['add','subtract'].includes(raw.direction)||!['none','pass','fail'].includes(raw.test)||!Number.isInteger(raw.mod)||Math.abs(raw.mod)>20)throw Error('Invalid corruption configuration.');
 const d=parseToughnessDamage(null,raw.formula);
 return {...raw,...d,apply:undefined,mode:raw.mode};
}
async function resolveCorruption(raw,key,group=null){
 const c=corruptionConfig(raw),uuid=c.actorUuid;
 if(['Abomination','Dead'].includes(statusOf(uuid)))throw Error('This character requires GM adjudication before further corruption.');
 const before=await sheetRead('health-before:'+key,()=>healthState(uuid));
 if(before.temp===null||before.perm===null||thresholdOf(before)===null)throw Error('Set valid character corruption and a positive Resolute first; adjudicate zero Resolute before resolving corruption.');
 if(c.mode==='sheet'&&!supportsCorruptionSheet(actorByUUID(uuid)))throw Error('Sheet corruption values unavailable.');
 // Do not silently overwrite when switching ownership of differing values.
 if(c.mode&&c.mode!==before.mode)throw Error('Use Edit Character Stats first to change the source of truth.');
 const dice=[];let testPassed=null,amount=0;
 if(c.test!=='none'){const r=await roll('1d20');dice.push(r);testPassed=r.total<=Math.max(0,Math.min(20,before.res+c.mod));}
 const applies=c.test==='none'||(c.test==='pass'?testPassed:!testPassed);
 if(applies){const f=parseToughnessDamage(null,c.formula);if(f.mode==='roll'){const r=await roll(f.formula);dice.push(r);amount=Math.max(0,r.total);}else amount=Number(f.formula);}
 const after={...before},field=c.type==='temporary'?'temp':'perm';after[field]=Math.max(0,before[field]+(c.direction==='add'?amount:-amount));
 let consequence=0;const t=thresholdOf(after);
 if(c.direction==='add'&&amount>0&&totalOf(after)>=t&&!before.transformed&&raw.applyThreshold!==false){const r=await roll('1d4');dice.push(r);consequence=r.total;after.perm+=consequence;}
 await writeHealth(uuid,before,after,key,['temp','perm']);
 const source=raw.source??(inDailyEffects?'Daily Resolution':'One-Time'),reason=c.notes||'Corruption management';
 const warned=await thresholdCard(uuid,before,after,dice,consequence,reason,false,source);
 if(!warned){const visible=!inDailyEffects||prefs.dailyChat==='all'||amount>0||testPassed===false;const html=healthHeader(uuid)+'<b>'+esc(c.type)+' Corruption</b> · '+esc(reason)+'<br>'+esc(c.test==='none'?'No test':(testPassed?'Passed':'Failed')+' Resolute '+(before.res+c.mod)+' (rolled '+dice[0].total+')')+' · '+esc(c.formula)+'<br>Temp '+before.temp+' → '+after.temp+' · Perm '+before.perm+' → '+after.perm;const event={kind:'corruption',source,title:healthName(uuid)+' — '+c.type+' corruption',detail:{actorUuid:uuid,before,after,summary:reason+' · '+changeText(before,after)+' · '+(c.test==='none'?'No test':(testPassed?'Passed':'Failed')+' Resolute '+(before.res+c.mod)+' (roll '+dice[0].total+')'),consequence,rolls:dice.map(r=>({formula:r.formula,total:r.total})),testPassed,amount,actual:Math.abs(after[field]-before[field])}};if(group)group.push({event,html,dice,visible});else{const msg=visible?await chat(html,dice.length?dice:undefined,true):null;record({...event,messageId:msg?.id});}}
 if(after.perm<thresholdOf(after))for(const [k,v] of Object.entries(expedition.stigmaSuggestions??{}))if(v.actorUuid===uuid&&v.permanent)delete expedition.stigmaSuggestions[k];
 await expireStigmas(expedition.elapsedDays,uuid,before);await saveExpedition(true);
}
async function runHealthAction(act,config){
 if(act==='deathPrepare'){const uuid=config.uuid,a=actorByUUID(uuid),h=await sheetRead('death-prepare:'+uuid,()=>healthState(uuid));if(!a||!partyActors().some(x=>x.uuid===uuid)||['Absent','Dead','Abomination'].includes(statusOf(uuid))||!Array.from(game.users??[]).some(u=>!u.isGM&&u.active&&a.testUserPermission?.(u,'OWNER')))throw Error('Character is not eligible for a player Death Test.');const prior=expedition.deathTests[uuid]??{};if(prior.dead||prior.pending||prior.healingPending||prior.requestPending)throw Error('Resolve the pending result first.');if(h.tough!==config.expected||!(h.tough>0))throw Error('Toughness changed; review before retrying.');await writeHealth(uuid,h,{...h,tough:0},'death-prepare:'+uuid,['tough']);await saveExpedition(true);return;}
 if(act==='stigmaReveal'){const s=activeStigmas().find(x=>x.id===config.id);if(!s||s.revealed)return;const e=libraryEntry(s.catalogId),actor=actorByUUID(s.actorUuid);if(!e||!actor)throw Error('Stigma or actor unavailable.');await embedStigma(actor,e,s.id,s);s.revealed=true;await saveExpedition(true);await stigmaAcquisitionCard(s,e,true);await refreshStigmaCardIcons(s);await cueOnce('stigmaAcquired',{actor,excludeGM:true});return;}

 if(act==='deathTest'){const uuid=config.uuid;if(config.manual!=null&&(!Number.isInteger(config.manual)||config.manual<1||config.manual>20))throw Error('Enter a d20 result from 1–20.');if(!Number.isInteger(Number(config.mod??0))||Math.abs(Number(config.mod??0))>20)throw Error('Enter a modifier between -20 and +20.');if(['Absent','Dead','Abomination'].includes(statusOf(uuid)))throw Error('PC is not eligible for Death Tests.');let before=await sheetRead('death-before:'+uuid,()=>healthState(uuid));if(before.tough!==0){if(!config.initiate&&config.manual==null)throw Error('Death Tests require zero Toughness.');const zero={...before,tough:0};await writeHealth(uuid,before,zero,'death-zero:'+uuid,['tough']);before=zero;}let d=expedition.deathTests[uuid]??{failures:0};if(d.recovered||d.closed)d={failures:0};if(!d.episode)d=newDeathEpisode(d,operation?.id??id(),deathRollMode()==='player',config.mod??0);const actor=actorByUUID(uuid);if(before.mode==='sheet'&&Number.isInteger(actor?.system?.nbrOfFailedDeathRoll)){d.failures=await sheetRead('death-count:'+uuid,()=>Math.max(0,Math.min(3,actor.system.nbrOfFailedDeathRoll)));d.pending=d.failures>=3;}const mod=Number(config.mod??0);if(!Number.isInteger(mod)||Math.abs(mod)>20)throw Error('Enter a modifier between -20 and +20.');if(d.dead||d.pending||d.healingPending||d.failures>=3)throw Error('Resolve the pending death or recovery result first.');const r=config.manual==null?await roll('1d20'):null,n=r?r.total:config.manual;if(!Number.isInteger(n)||n<1||n>20)throw Error('Enter a d20 result from 1–20.');let outcome='Still dying',dice=r?[r]:[];
 if(n===1){outcome='Death test passed — healing pending';d.failures=0;d.pending=false;d.dead=false;d.healingPending=true;d.playerRolls=true;}

 else if(n===20){d.failures=3;d.pending=true;outcome='Death — GM confirmation required';}else if(Math.max(2,Math.min(19,n+mod))>=11){d.failures=Math.min(3,d.failures+1);outcome=d.failures>=3?'Death — GM confirmation required':d.failures+'/3 failures';if(d.failures>=3)d.pending=true;}
 d.requestPending=false;await syncDeathCount(uuid,d.failures);d.modifier=mod;d.revision=(d.revision??0)+1;(d.rolls??=[]).push({n,mod,outcome,userId:config.userId??game.user.id});expedition.deathTests[uuid]=d;record({kind:'health',title:healthName(uuid)+' — Death Test',detail:{actorUuid:uuid,summary:'Death Test '+n+' '+(mod>=0?'+':'')+mod+' · '+outcome}});await saveExpedition();const already=Array.from(game.messages??[]).some(m=>m.author?.isGM&&m.getFlag(NS,'deathTestCard')?.episode===d.episode&&m.getFlag(NS,'deathTestCard')?.revision>=d.revision);await upsertDeathCard(actor,{...d,freshCard:!config.userId&&!config.requested},healthState(uuid).tough);if(!already){const cue=deathCue(d,outcome);if(cue)void playEvent(cue,{actor,userId:config.userId});if(d.pending)ui.notifications.warn(healthName(uuid)+' — Death Pending. GM confirmation required.');}return;}

 if(act==='deathHeal'){const uuid=config.uuid,d=expedition.deathTests[uuid];if(!d?.healingPending)throw Error('Recovery roll is no longer pending.');const before=await sheetRead('heal-before:'+uuid,()=>healthState(uuid));if(before.tough!==0)throw Error('Toughness already restored.');const healing=await roll('1d4'),after={...before,tough:Math.min(before.max,healing.total)};await writeHealth(uuid,before,after,'death-heal:'+uuid,['tough']);d.healingPending=false;d.recovered=true;d.healing=after.tough;d.failures=0;d.revision++;deathSelected.delete(uuid);expedition.partyStatus[uuid]='Active';await syncDeathCount(uuid,0);record({kind:'health',title:healthName(uuid)+' — Recovered',detail:{actorUuid:uuid,summary:'1d4 = '+healing.total+' · Toughness '+after.tough}});await saveExpedition();await upsertDeathCard(actorByUUID(uuid),d,after.tough);void playEvent('deathSuccess',{actor:actorByUUID(uuid),userId:config.userId});return;}
 if(act==='transformationSelect'){const uuid=config.actorUuid,h=expedition.health[uuid],t=h?.transformation;if(!t||!h.transformed)throw Error('Transformation unavailable.');const e=config.choice==='random'?await randomLibrary(transformationLibrary):libraryEntry(config.choice);if(!e||e.kind!=='transformation')throw Error('Choose a valid transformation.');const before=t.catalogId;t.catalogId=e.id;t.accepted=true;const m=game.messages?.get?.(t.messageId);if(m?.update){const art='<section data-ac-transform-detail="'+esc(uuid)+'"><div style="display:flex;gap:8px">'+journalLink(e)+'<div><b>'+stigmaLink(e)+'</b><br>'+esc(e.flavor)+'<br><small>GM: '+esc(e.guidance)+'</small></div></div><p><button data-ac-transform="'+esc(uuid)+'">Choose / Reroll Transformation</button></p></section>';await m.update({content:m.content.replace(/<section data-ac-transform-detail="[^"]+">[\s\S]*?<\/section>/,art)});}record({kind:'corruption',source:'Manual Adjustment',title:healthName(uuid)+' — transformation selected',cardId:e.cardId,messageId:t.messageId,detail:{actorUuid:uuid,before,after:e.id,summary:e.title}});await saveExpedition(true);return;}

 if(act==='corruptionManage'){
   const live=expedition.recurringCorruption.find(x=>x.id===config.id);
   if(config.action){if(!live)return;const before=clone(live);if(config.action==='corPause')live.paused=!live.paused;else if(config.action==='corRemove')expedition.recurringCorruption=expedition.recurringCorruption.filter(x=>x.id!==live.id);record({kind:'corruption',source:'Condition configuration',title:healthName(live.actorUuid)+' — recurring corruption '+(config.action==='corRemove'?'removed':live.paused?'paused':'resumed'),detail:{actorUuid:live.actorUuid,before,after:config.action==='corRemove'?null:clone(live),summary:'Recurring '+live.type+' '+live.direction+' '+live.formula+' / day'}});await saveExpedition(true);return;}
   const c=corruptionConfig(config),h=healthState(c.actorUuid,true);c.mode=h.mode;
   if(config.editing&&!live)throw Error('Recurring corruption rule no longer exists.');
   if(config.editing||config.timing!=='now'){const next={...c,id:config.id,paused:live?.paused??false};delete next.editing;delete next.timing;delete next.source;
     if(live)expedition.recurringCorruption[expedition.recurringCorruption.indexOf(live)]=next;else expedition.recurringCorruption.push(next);
     record({kind:'corruption',source:'Condition configuration',title:healthName(c.actorUuid)+' — recurring corruption '+(live?'edited':'added'),detail:{actorUuid:c.actorUuid,before:live?clone(live):null,after:next,summary:(c.direction==='add'?'+':'−')+c.formula+' '+c.type+' / day · '+(c.test==='none'?'No test':'Resolute '+c.mod+' '+c.test)}});await saveExpedition(true);
   }
   if(!config.editing&&config.timing!=='daily')await resolveCorruption({...c,source:config.timing==='both'?'On Assignment':'One-Time'},'assignment:'+config.id);
   return;
 }
 if(act==='stigmaEditSave'){const s=activeStigmas().find(x=>x.id===config.id);if(!s||s.actorUuid!==config.actorUuid)throw Error('Select an active stigma.');const e=libraryEntry(config.catalogId);if(!e||e.kind!=='stigma')throw Error('Choose a stigma.');const before=clone(s),days=Math.max(1,Math.min(365,Number(config.days)||1));
   const previousDays=s.permanent?null:Math.max(1,s.expires-expedition.elapsedDays);const changed=!!config.permanent!==s.permanent||!!config.override!==!!s.override||(config.override&&!config.permanent&&days!==previousDays);
   Object.assign(s,{catalogId:e.id,permanent:!!config.permanent,override:!!config.override,notes:config.notes??'',revealed:!!config.revealed});
   if(before.catalogId!==s.catalogId||before.revealed&&!s.revealed)await deleteStigma(actorByUUID(s.actorUuid),s.id);if(s.revealed)await embedStigma(actorByUUID(s.actorUuid),e,s.id,s);if(s.revealed&&!before.revealed){await stigmaAcquisitionCard(s,e,true);await refreshStigmaCardIcons(s);}if(changed)s.expires=s.permanent?null:expedition.elapsedDays+(s.override?days:1);
   record({kind:'stigma',source:'Condition configuration',title:healthName(s.actorUuid)+' — stigma edited',cardId:e.cardId,detail:{actorUuid:s.actorUuid,before,after:clone(s),summary:e.title+' · '+(s.permanent?'Permanent':Math.max(0,s.expires-expedition.elapsedDays)+' days remaining')}});await saveExpedition(true);return;
 }

 if(act==='stigmaAssign')return assignStigma(config);
 if(act==='stigmaHeal'||act==='stigmaDelete'){const s=activeStigmas().find(s=>s.id===config);if(s)await removeStigma(s,act==='stigmaHeal',act==='stigmaHeal'?'GM healed':'GM removed');return;}
 if(act==='conditionNew'){
   const c=clone(config.c),uuid=c.actorUuid;
   if(config.exposure==='test'){
      const a=actorByUUID(uuid),target=await sheetRead('exposure:'+uuid,()=>currentAttribute(a,c.type==='Spite Sickness'?'cunning':'strong'));
      if(target===null)throw Error('No valid exposure target.');
      const r=await roll('1d20'),passed=r.total<=target;
      const message=await chat(healthHeader(uuid)+'<b>INFECTION EXPOSURE — '+(passed?'RESISTED':'INFECTED')+'</b><br>'+esc(c.type)+' · '+r.total+' vs '+target,r,true);
      record({kind:'condition',title:healthName(uuid)+' — Infection '+(passed?'resisted':'established'),messageId:message?.id,detail:{actorUuid:uuid,summary:'Exposure '+r.total+' vs '+target}});
      if(passed){await saveExpedition(true);return;}
   }
   if(c.unified){const h=healthState(uuid,true);if(h.mode==='console'&&c.attributeEnabled&&!Number.isInteger(h.attributeBase?.[String(c.attribute).toLowerCase()]))throw Error('Set the affected attribute in Edit Character Stats first.');}
   if(!expedition.conditions.some(x=>x.id===c.id))expedition.conditions.push(c);
   if(c.revealed)await notifyActor(uuid,'Condition Acquired',c.type,'#865025');
   await saveExpedition(true);await cueOnce('conditionAcquired',{actor:actorByUUID(uuid),forceGM:!c.revealed},c.id);
   record({kind:'condition',source:'Condition configuration',title:c.name+' — '+c.type+' assigned',detail:{actorUuid:uuid,summary:config.timing==='daily'?'Recurring condition added':config.timing==='both'?'Apply now and track daily':'One-Time',conditionId:c.id,after:clone(c)}});
   if(config.timing!=='daily'){if(config.timing==='now')c.oneTime=true;await resolveCondition(c,null,null,config.timing==='now'?'One-Time':'On Assignment');}
   await saveExpedition(true);return;
 }
 if(act==='conditionApplyNow'){const c=expedition.conditions.find(c=>c.id===config.id);if(c){await resolveCondition(c,null,null,'Manual Adjustment');if(config.oneTime){c.oneTime=true;await saveExpedition(true);}}return;}
 if(act==='corruptionApply')return resolveCorruption(config,'corruption:'+cursor);
 if(act==='undoAbomination'){
   const uuid=config.actorUuid,before=await sheetRead('undo-abomination:'+uuid,()=>healthState(uuid));
   if(statusOf(uuid)!=='Abomination')throw Error('This character is not an Abomination.');
   const snapshot=before.transformation?.previousCorruption;if(config.restore&&(!snapshot||!whole(snapshot.temp)||!whole(snapshot.perm)))throw Error('No saved pre-transformation corruption values.');const after={...before,...(config.restore?snapshot:{}),transformed:false,transformation:null};
   if(totalOf(after)===null||thresholdOf(after)===null||totalOf(after)>=after.res)throw Error('Lower total corruption below Resolute before undoing the transformation.');
   await writeHealth(uuid,before,after,'undo-abomination:'+uuid,config.restore?['temp','perm']:[]);
   expedition.partyStatus[uuid]=['Active','Recovering','Absent','Incapacitated'].includes(before.transformation?.previousStatus)?before.transformation.previousStatus:(['Active','Recovering','Absent','Incapacitated'].includes(config.status)?config.status:'Active');
   const msg=await chat(healthHeader(uuid)+'<b>ABOMINATION TRANSFORMATION — GM CORRECTION</b><p>'+esc(changeText(before,after))+'</p><p>Previous transformation status cleared. No Actor conversion or expedition time change.</p>',null,true);
   record({kind:'corruption',source:'Manual Adjustment',title:healthName(uuid)+' — Abomination Transformation Undone',messageId:msg?.id,detail:{actorUuid:uuid,before,after,summary:changeText(before,after)}});
   await saveExpedition(true);return;
 }
 if(act==='sceneEnd'){
  for(const uuid of config.uuids){const before=await sheetRead('scene-before:'+uuid,()=>healthState(uuid));if(before.temp===null||!before.temp||statusOf(uuid)==='Abomination')continue;const after={...before,temp:0};await writeHealth(uuid,before,after,'scene:'+uuid,['temp']);record({kind:'corruption',source:'End of Scene',title:healthName(uuid)+' — Scene End',detail:{actorUuid:uuid,before,after,summary:changeText(before,after)}});}
  await note('End of scene — selected temporary corruption cleared. No expedition time advanced.');await saveExpedition(true);return;
 }
 if(act==='externalCorruption'){
   const uuid=config.actorUuid,before=config.before,after=config.after;expedition.health[uuid]={...healthState(uuid),...after,mode:'sheet',observed:{temp:after.temp,perm:after.perm,res:after.res}};
   const effect=config.identification;const reason=effect?'Witchsight identification':'External sheet change';
   const warned=await thresholdCard(uuid,before,after,[],effect?.consequence??0,reason,!effect,effect?'Identification':undefined);if(!warned)record({kind:'corruption',title:healthName(uuid)+' — '+reason,detail:{actorUuid:uuid,summary:changeText(before,after),before,after}});
   if(effect)(expedition.identificationCorruptionReceipts??={})[effect.id]=true;
   // Preserve the current sheet values if the GM reviews a historic cost later.
   if(effect){const current=sheetHealth(actorByUUID(uuid));expedition.health[uuid]={...expedition.health[uuid],...current,observed:{temp:current.temp,perm:current.perm,res:current.res}};}
   await expireStigmas(expedition.elapsedDays,uuid,before);await saveExpedition(true);return;
 }
 if(act==='healthChange'){
   const uuid=config.actorUuid,before=await sheetRead('health-adjust-before:'+uuid,()=>healthState(uuid));let after={...before};
   if(config.values){
     after={...after,...config.values};
     if(!whole(after.tough)||!whole(after.max,1)||after.tough>after.max||!whole(after.temp)||!whole(after.perm)||!whole(after.res,1,100))throw Error('Enter valid health, corruption and Resolute scores.');
     const active=expedition.conditions.filter(c=>c.actorUuid===uuid&&activeCondition(c));
     const switching=after.mode!==before.mode;
     if(switching&&hasUnresolvedPenalty(uuid))throw Error('Recover or remove active attribute penalties before switching tracking mode; this prevents applying or losing a penalty twice.');
     if(after.mode==='console'&&config.values.attributes){const base={};for(const [k,v] of Object.entries(config.values.attributes)){if(!whole(v,0,100))throw Error('Enter valid values for all eight attributes.');base[k]=v+localConditionLoss(uuid,k,false);}after.attributeBase=base;after.res=config.values.attributes.resolute;}
     if(config.values.attributes){for(const c of active){if(c.sheetLink&&after.mode==='console'){await syncSheetEffect(c,0,'mode-switch',true);delete c.sheetLink;delete c.sheetWarning;}if(after.mode==='sheet'&&c.attributeEnabled!==false&&c.initial!=null){if(!c.sheetLink&&c.initial!==c.score)throw Error('Recover legacy unlinked disease penalties before adopting sheet values.');c.sheetLink??=makeSheetLink(actorByUUID(uuid),c);}c.unified=true;if(c.toughnessDamage){c.toughnessDamage.apply=after.mode==='sheet';if(c.toughnessDamage.apply)c.toughnessDamage.actorUuid=uuid;else delete c.toughnessDamage.actorUuid;}}}
     for(const c of expedition.recurringCorruption)if(c.actorUuid===uuid)c.mode=after.mode;
   }
   else {const f=parseToughnessDamage(null,config.formula);const dice=f.mode==='roll'?[await roll(f.formula)]:[];const amount=f.mode==='fixed'?Number(f.formula):dice[0].total;if(before.tough===null||before.max===null)throw Error('Enter Toughness and maximum first.');after.tough=Math.max(0,Math.min(before.max,before.tough+(config.direction==='heal'?amount:-amount)));config={...config,dice};}
   if(!whole(after.tough)||!whole(after.max,1)||after.tough>after.max||(config.values&&(!whole(after.temp)||!whole(after.perm)||!whole(after.res,1,100))))throw Error('Enter valid health, corruption and Resolute scores.');
   const fields=config.values?(after.mode==='sheet'&&!config.adopt?['temp','perm','tough']:[]):['tough'];
   await writeHealth(uuid,before,after,'adjust:'+uuid+':'+cursor,fields);
   if(after.tough>0&&before.tough===0&&!expedition.deathTests[uuid]?.dead){const prior=expedition.deathTests[uuid];if(prior?.episode)await upsertDeathCard(actorByUUID(uuid),{...prior,recovered:true,pending:false,failures:0,revision:(prior.revision??0)+1},after.tough);delete expedition.deathTests[uuid];deathSelected.delete(uuid);await syncDeathCount(uuid,0);if(expedition.partyStatus[uuid]==='Incapacitated')expedition.partyStatus[uuid]='Active';}
   const warned=config.values?await thresholdCard(uuid,before,after,[],0,'GM health synchronization — review any rule consequences',true):false;
   const message=warned?null:await chat(healthHeader(uuid)+'<b>Health Updated</b><br>Toughness '+esc(before.tough??'—')+' → '+after.tough+'/'+after.max+(config.values?'<br>Corruption '+esc(totalOf(before)??'—')+' → '+totalOf(after):''),config.dice?.length?config.dice:undefined,true);
   if(before.mode!==after.mode){const label=m=>m==='sheet'?'Sheet Linked':'Console Only',msg=await chat(healthHeader(uuid)+'<b>TRACKING MODE CHANGED</b><br>'+label(before.mode)+' → '+label(after.mode)+'<br>Toughness '+esc(before.tough)+' → '+esc(after.tough)+' · '+esc(changeText(before,after)),null,true);record({kind:'health',source:'Manual Adjustment',title:healthName(uuid)+' — Tracking Mode Changed',messageId:msg?.id,detail:{actorUuid:uuid,before,after,summary:label(before.mode)+' → '+label(after.mode)}});}
   const changedAttrs=Object.keys(after.attributes??{}).filter(k=>before.attributes?.[k]!==after.attributes[k]).map(k=>titleCase(k)+' '+(before.attributes?.[k]??'—')+' → '+after.attributes[k]);
   if(!warned&&(before.temp!==after.temp||before.perm!==after.perm))record({kind:'corruption',source:'Manual Adjustment',title:healthName(uuid)+' — Corruption adjusted',messageId:message?.id,detail:{actorUuid:uuid,before,after,summary:changeText(before,after)}});
   if(before.tough!==after.tough||before.max!==after.max||before.mode!==after.mode||changedAttrs.length)record({kind:'health',source:'Manual Adjustment',title:healthName(uuid)+' — Health Updated',messageId:message?.id,detail:{actorUuid:uuid,before,after,summary:['Toughness '+before.tough+' → '+after.tough,...changedAttrs,before.mode!==after.mode?'Tracking '+before.mode+' → '+after.mode:''].filter(Boolean).join(' · ')}});await expireStigmas(expedition.elapsedDays,uuid,before);await saveExpedition(true);if(!config.values&&after.tough>before.tough)await cueOnce('toughnessRecovered',{actor:actorByUUID(uuid)});
 }
}

async function advanceConditions(){
 if(!prefs.autoConditions||!expedition.conditions.some(activeCondition))return;
 const eligible=await sheetRead('condition-party',()=>partyActors().filter(a=>eligibleCondition(a.uuid)).map(a=>a.uuid)),group=[];
 const work=expedition.conditions.filter(c=>activeCondition(c)&&!c.oneTime&&!c.paused&&(!c.actorUuid||eligible.includes(c.actorUuid)));let index=0;
 for(const c of work){
   rememberConditionActor(c);
   if(c.actorUuid&&!eligible.includes(c.actorUuid))continue;
   progress('Resolving conditions · '+(++index)+'/'+work.length+' · '+c.name+'…',index/work.length);
   await resolveCondition(c,null,group);
 }
 if(group.length){const shown=group.filter(g=>g.visible),dice=shown.flatMap(g=>g.rolls);const message=shown.length?await chat(newCardLayout()?dailyConditionCard(shown,currentDay(),uuid=>healthName(uuid)):'<b>Daily Condition Resolution</b>'+shown.map(g=>g.html).join(''),dice.length?dice:undefined,true):null;for(const g of group)record({...g.event,messageId:g.visible?message?.id??null:null});await saveExpedition(true);for(const [key,field] of [["conditionProgressed","progressed"],["conditionRecovered","recovered"]]){const rows=group.filter(g=>g[field]),visible=rows.filter(g=>g.revealed),hidden=rows.some(g=>!g.revealed);if(rows.length)await cueOnce(key,{actors:visible.map(g=>actorByUUID(g.actorUuid)),forceGM:!visible.length,includeGM:hidden},field==="recovered"?"batch-recovery":"batch-progression");}}
}
// Actor changes are part of the replay tape. Apply absolute condition-owned
// effects, not relative decrements, so a retry cannot double the penalty.
async function sheetStep(key,work){
 if(!operation)return work();
 const old=nextEvent('conditionSheet',key),index=cursor;
 if(old?.done){cursor++;return clone(old.result);}
 if(!old){operation.events.push({type:'conditionSheet',key,done:false});await saveOperation();}
 const result=await work();
 Object.assign(operation.events[index],{done:true,result:clone(result)});
 await saveOperation();cursor++;return result;
}
async function sheetRead(key,work){
 if(!operation)return work();
 const old=nextEvent('conditionSheet',key);
 if(old?.done){cursor++;return clone(old.result);}
 if(old)throw Error('Invalid condition snapshot; resolve the recorded operation.');
 const result=await work();
 await commitEvent({type:'conditionSheet',key,done:true,result:clone(result)});
 return result;
}
function conditionEffectId(c){
 const input=game.user.id+':'+c.id;
 const hash=seed=>{let h=seed>>>0;for(const ch of input){h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;}return h.toString(16).padStart(8,'0');};
 return hash(2166136261)+hash(2246822519);
}
function sheetEffects(a,c){
 return Array.from(a.effects??[]).filter(e=>{
   const f=e.getFlag?.(NS,'conditionEffect')??e.flags?.[NS]?.conditionEffect;
   return f?.owner===game.user.id&&f?.condition===c.id;
 });
}
function makeSheetLink(a,c){
 if(!supportsConditionSheet(a,c.type,c.attribute))throw Error('Choose a supported Symbaroum world Actor for sheet updates.');
 return {actorUuid:a.uuid,actorName:a.name,owner:game.user.id};
}
function linkedActor(c){return c.sheetLink?.owner===game.user.id?actorByUUID(c.sheetLink.actorUuid):null;}
async function sheetSnapshot(c){
 return sheetRead(c.id+':day:'+c.day+':input',async()=>{
   const a=linkedActor(c);
   if(!supportsConditionSheet(a,c.type,c.attribute))return {target:c.score,warning:'Linked Actor unavailable; no sheet update.'};
   return {target:a.system.attributes[sheetAttribute(c.type,c.attribute)].total,warning:''};
 });
}
async function syncSheetEffect(c,loss,step,unlink=false){
 return sheetStep(c.id+':'+step,async()=>{
   const a=linkedActor(c);
   if(!a){return {warning:unlink?'Actor unavailable; no effect could be removed.':'Linked Actor unavailable; no sheet update.'};}
   if(!supportsConditionSheet(a,c.type,c.attribute))throw Error('Linked Actor no longer supports safe sheet updates. Review its Adventure Console effect in Foundry.');
   const existing=sheetEffects(a,c);
   if(existing.length>1)throw Error('Multiple Adventure Console effects found for this condition. Correct the duplicates before resuming.');
   const effect=existing[0],attr=sheetAttribute(c.type,c.attribute),key='system.attributes.'+attr+'.temporaryMod';
   const before=a.system.attributes[attr].total;
   const priorLoss=effect&&!effect.disabled?-(Number(effect.changes?.find(x=>x.key===key)?.value)||0):0;
   const changes=[additiveEffectChange(key,-loss)];
   if(loss===0){
     if(effect)await a.deleteEmbeddedDocuments('ActiveEffect',[effect.id]);
   }else if(effect){
     const same=!effect.disabled&&effect.changes?.length===1&&sameAdditiveEffectChange(effect.changes[0],changes[0]);
     if(!same)await a.updateEmbeddedDocuments('ActiveEffect',[{_id:effect.id,disabled:false,changes}]);
   }else{
     await a.createEmbeddedDocuments('ActiveEffect',[{_id:conditionEffectId(c),name:'Adventure Console — '+c.type,img:'icons/svg/poison.svg',disabled:false,transfer:false,changes,flags:{[NS]:{conditionEffect:{owner:game.user.id,condition:c.id}}}}],{keepId:true});
   }
   const after=a.system.attributes[attr].total;
   const own=sheetEffects(a,c);
   if((loss===0&&own.length)||(loss>0&&own.length!==1))throw Error('Condition effect was not saved. Resume Operation to retry safely.');
   return {before,after,actor:a.name,loss,warning:after!==before+priorLoss-loss?'Managed effect saved; actual '+c.attribute+' '+before+' → '+after+' differs from the expected change. Check other Actor modifiers.':''};
 });
}
async function reconcileDiscardedSheetSteps(){
 if(!interrupted?.events?.some(e=>e.type==='conditionSheet'))return;
 const saved=new Map(expedition.conditions.map(c=>[c.id,c]));
 const ids=new Set([...(interrupted.initial?.expedition?.conditions??[]).map(c=>c.id),...saved.keys()]);
 for(const c of saved.values())if(c.sheetLink){
   const result=await syncSheetEffect(c,Math.max(0,c.initial-c.score),'discard');
   if(result.warning&&actorByUUID(c.sheetLink.actorUuid))throw Error(result.warning);
 }
 for(const a of game.actors??[]){
   for(const e of Array.from(a.effects??[])){
     const flag=e.getFlag?.(NS,'conditionEffect')??e.flags?.[NS]?.conditionEffect;
     if(flag?.owner!==game.user.id||!ids.has(flag.condition))continue;
     const c=saved.get(flag.condition);
     if(c?.sheetLink?.actorUuid!==a.uuid)await a.deleteEmbeddedDocuments('ActiveEffect',[e.id]);
   }
 }
}
async function changeConditionSheet(act,pool){
 const c=expedition.conditions.find(c=>c.id===(typeof pool==='string'?pool:pool?.id));
 if(!c)throw Error('Condition record no longer exists.');const wasRecovered=c.status==='Recovered';const actor=actorByUUID(c.actorUuid),key=String(c.attribute).toLowerCase(),beforeAttr=actor?currentAttribute(actor,key):c.score;
 if(act==='conditionLink'){
   if(!activeCondition(c)||c.sheetLink)throw Error('This condition cannot be linked.');
   const a=actorByUUID(pool.actorUuid);
   const link=await sheetRead(c.id+':link-input',async()=>{
     const result=makeSheetLink(a,c);
     // Require an unadjusted baseline for a previously tracked condition.
     const total=a.system.attributes[sheetAttribute(c.type,c.attribute)].total;
     if(total!==c.initial)throw Error("The linked Actor must have the original score ("+c.initial+"). Remove any manually applied disease loss first, or keep tracking only.");
     return result;
   });
   c.sheetLink=link;c.actorUuid=link.actorUuid;c.name=link.actorName;
   const result=await syncSheetEffect(c,Math.max(0,c.initial-c.score),'link');
   c.sheetWarning=result.warning||'';
 }else{
   if(act==='conditionUnlink'&&!c.sheetLink)return;
   if(c.sheetLink){
     c.actorUuid=c.sheetLink.actorUuid;
     const result=await syncSheetEffect(c,0,act,true);
     if(result.warning)await note(c.name+' — '+result.warning);
     delete c.sheetLink;delete c.sheetWarning;
     if(act==='conditionRecover')c.score=c.initial;
   }
   if(act==='conditionRecover'){c.status='Recovered';if(c.unified&&Number.isInteger(c.initial))c.score=c.initial;delete c.pendingLoss;}
   if(act==='conditionRemove')expedition.conditions=expedition.conditions.filter(x=>x.id!==c.id);if(c.revealed&&['conditionRecover','conditionRemove'].includes(act))await notifyActor(c.actorUuid,act==='conditionRecover'?'Condition Recovered':'Condition Removed',c.type);const afterAttr=actor?currentAttribute(actor,key):c.score;record({kind:'condition',source:'Condition configuration',title:c.name+' — '+act,detail:{actorUuid:c.actorUuid,status:c.status,summary:act+' · '+c.attribute+' '+beforeAttr+' → '+afterAttr}});
 }
 await saveExpedition(true);if(act==='conditionRecover'&&!wasRecovered)await cueOnce('conditionRecovered',{actor:actorByUUID(c.actorUuid),forceGM:!c.revealed},c.id);
}
// Record the intended wound and its receipt in the same Actor update. If the
// server applied the update but its response was lost, resume reads the receipt
// instead of taking a new relative decrement. Unlike disease effects, wounds
// are actual damage and are never healed by recovery, unlink or discard.
async function resolveToughnessDamage(c,wasActive,failed){
 const config=c.toughnessDamage;if(!config||!wasActive||(config.trigger==='fail'&&!failed))return null;
 const d=parseToughnessDamage(config.mode,config.formula,config.apply,config.actorUuid);
 if(!d)return null;
 const die=d.mode==='roll'?await roll(d.formula):null;
 const amount=Math.max(0,die?die.total:Number(d.formula));
 if(!Number.isSafeInteger(amount)||amount>1000)throw Error('Invalid Toughness damage result.');
 if(!d.apply){const uuid=c.actorUuid,h=uuid?healthState(uuid,true):null;const base=c.toughnessCurrent??h?.tough??null;const before=h?.mode==='console'?(h.tough??base):base,after=before==null?null:Math.max(0,before-amount);if(h&&h.mode==='console')expedition.health[uuid]={...h,tough:after};c.toughnessCurrent=after;c.lastToughness=before==null?amount:before-after;c.totalToughness=(c.totalToughness??0)+c.lastToughness;return {formula:d.formula,amount,die,applied:false,before,after,max:c.toughnessMax,actual:c.lastToughness};}
 const result=await sheetStep(c.id+':toughness:'+c.day,async()=>{
   const a=actorByUUID(d.actorUuid);
   if(!supportsToughnessSheet(a))return {applied:false,warning:'Linked Toughness Actor unavailable; no damage applied.'};
   const receiptName='toughnessReceipt'+String(game.user.id).replace(/[^A-Za-z0-9]/g,'');
   const key=operation?operation.id+':'+c.id+':'+c.day:null;
   const receipt=a.getFlag?.(NS,receiptName)??a.flags?.[NS]?.[receiptName];
   if(key&&receipt?.key===key)return receipt.result;
   const t=a.system.health.toughness,before=t.value,after=Math.max(0,before-amount);
   const result={applied:true,before,after,max:t.max,actual:before-after};
   if(before!==after||key){
     const change={[toughnessPath]:after};
     if(key)change['flags.'+NS+'.'+receiptName]={key,result};
     await a.update(change);
     if(a.system.health.toughness.value!==after)throw Error('Toughness update did not match the expected result. Review the Actor before resuming.');
   }
   return result;
 });
 if(result.applied){c.toughnessCurrent=result.after;c.toughnessMax=result.max;c.lastToughness=result.actual;c.totalToughness=(c.totalToughness??0)+result.actual;if(result.after===0)c.status='GM Adjudication';}
 return {...result,formula:d.formula,amount,die};
}
function conditionChatBody(c,{before,target,rolls,lost,unavoidable,mode,sheetText,notice,damage}){
 const divider='border-top:1px solid #b6a88b;padding-top:2px;margin-top:2px;font-size:12px;';
 const line=(left,right)=>`<div style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:2px 8px;margin:2px 0;"><span>${left}</span><span>${right}</span></div>`;
 const tag=(label,good)=>`<b style="color:${good?'#285b3b':'#983333'};background:${good?'#e5eee2':'#f3e1dc'};border-radius:2px;padding:1px 3px;">${label}</b>`;
 let content='';
 if(mode==='automatic'){
   content=`<div style="${divider}"><b>${esc(c.testAttribute&&c.testAttribute!=='None'?c.testAttribute:c.attribute)} Test · Target ${target}</b>${rolls.map((r,i)=>line('Roll '+(i+1)+': '+esc(r.total),tag(r.total<=target?'✓ Success':'✗ Failure',r.total<=target))).join('')}${unavoidable?'<small>Unavoidable Loss: '+unavoidable+'</small>':''}</div>`;
 }else if(mode==='manual'){
   content=`<div style="${divider}"><b>Manual Outcome</b><div>GM-entered loss: ${lost}</div><small>No tests rolled.${unavoidable?' Includes unavoidable loss of '+unavoidable+'.':''}</small></div>`;
 }else if(mode==='recovery'){
   content=`<div style="${divider}"><b>Recovery</b><div>Restore ${c.score-before} attribute point${c.score-before===1?'':'s'}.</div></div>`;
 }else{
   content=`<div style="${divider}">${esc(notice)}</div>`;
 }
 if(before!=null&&(mode==='automatic'||mode==='manual'||mode==='recovery'||c.attributeLoss)){
   const delta=c.score-before;
   const result=mode==='recovery'?tag('Restored '+Math.max(0,delta),true):delta<0?tag('Loss '+(-delta),false):' <b>Loss 0</b>';
   content+=`<div style="${divider}">${line('<b>'+esc(c.attribute)+': '+before+' → '+c.score+' / '+c.initial+'</b>',result)}${mode!=='recovery'&&lost!==-delta?'<small>Calculated loss: '+lost+' (limited by remaining attribute).</small>':''}</div>`;
 }
 if(damage){
   content+=`<div style="${divider}"><b>Daily Toughness Damage</b>${line(damage.die?'Roll: '+esc(damage.formula):'Fixed Damage',tag(esc(damage.amount),false))}${damage.applied?line('<b>Toughness: '+damage.before+' → '+damage.after+' / '+damage.max+'</b>',tag('−'+damage.actual,false))+'<small>Character sheet updated.'+(damage.after===0?' Toughness is zero; GM adjudication required.':'')+'</small>':(damage.before!=null?line('Toughness (tracked): '+damage.before+' → '+damage.after,tag('−'+damage.actual,false)):'')+'<small>'+esc(damage.warning||(damage.before!=null?'Console-only Toughness updated.':'No Toughness value available.'))+'</small>'}</div>`;
 }
 content+=`<div style="margin-top:3px;">Status: <b>${c.status==='GM Adjudication'?tag(esc(c.status),false):c.status==='Recovered'?tag(esc(c.status),true):esc(c.status)}</b></div><div style="margin-top:5px;"><small>${esc(sheetText)}</small></div>`;
 return content;
}
async function resolveCondition(c,manualLoss=null,group=null,source=inDailyEffects?'Daily Resolution':'Manual Adjustment'){
 if(!activeCondition(c))return;
 const priorStatus=c.status,actor=rememberConditionActor(c),wasActive=c.status==='Active',priorHealth=c.unified&&c.actorUuid?healthState(c.actorUuid):null;
 const chosen=manualLoss??c.pendingLoss??null,manual=chosen!==null&&conditionLossChoices(c).includes(chosen);
 const before=c.score,attrKey=String(c.attribute).toLowerCase(),effectiveBefore=c.unified&&actor?currentAttribute(actor,attrKey):before;
 const snapshot=c.sheetLink?await sheetSnapshot(c):null;
 let target=snapshot?Math.max(0,snapshot.target):c.unified&&actor?currentAttribute(actor,attrKey)??c.score:c.score;
 if(!conditionDisease(c.type)&&c.testAttribute&&c.testAttribute!=='None')target=await sheetRead(c.id+':test:'+c.day,()=>Math.max(0,Math.min(20,(currentAttribute(actor,c.testAttribute.toLowerCase())??c.score??0)+(c.testModifier??0))));
 c.day=(c.day??0)+1;
 delete c.pendingLoss;
 const rolls=[];let lost=0,unavoidable=0,mode='tracked',notice='',failed=false,attributeDie=null;
 if(c.status==='Recovering'){
   c.score=Math.min(c.initial,c.score+1);if(c.score===c.initial)c.status='Recovered';
   mode='recovery';
 }else{
   const severity=c.type==='Spite Sickness'?'Moderate Disease':c.type;
   if(conditionLossChoices(c).length&&Number.isInteger(c.score)&&c.score>0&&target>0){
     const tests=severity==='Moderate Disease'?2:1;unavoidable=severity==='Strong Disease'?1:0;
     mode=manual?'manual':'automatic';
     lost=unavoidable;if(manual)lost=chosen;else for(let i=0;i<tests;i++){const r=await roll('1d20');rolls.push(r);if(r.total>target)lost++;}
     failed=lost>unavoidable;c.score=Math.max(0,c.score-(snapshot?Math.min(lost,target):lost));
     if(severity==='Strong Disease')c.good=lost===1?(c.good??0)+1:0;else if(lost===0)c.good=(c.good??0)+1;
     if(c.score>0&&c.good>=(severity==='Weak Disease'?1:2))c.status=c.score===c.initial?'Recovered':'Recovering';
     if(c.score===0)c.status='GM Adjudication';
   }else if(!conditionDisease(c.type)&&(c.testAttribute&&c.testAttribute!=='None'||c.attributeLoss)){
     if(c.testAttribute&&c.testAttribute!=='None'){const r=await roll('1d20');rolls.push(r);failed=r.total>target;mode='automatic';}
     if(c.attributeLoss&&(c.attributeLoss.trigger==='daily'||failed)){const d=c.attributeLoss;attributeDie=d.mode==='roll'?await roll(d.formula):null;lost=Math.max(0,attributeDie?attributeDie.total:Number(d.formula));c.score=Math.max(0,c.score-lost);if(c.score===0)c.status='GM Adjudication';}
   }else{
     if(c.score===0||conditionDisease(c.type)&&target===0)c.status='GM Adjudication';
     notice=conditionDisease(c.type)&&(target===0||c.score===0)?'Effective or tracked attribute is zero. No tests rolled.':'GM-tracked day advanced; apply the condition effects manually.';
   }
 }
 let sheetText='No Actor attributes changed.';
 if(c.sheetLink){
   const result=await syncSheetEffect(c,Math.max(0,c.initial-c.score),'day:'+c.day);
   c.sheetWarning=result.warning||'';
   if(result.warning)sheetText=result.warning;
   else{
     if(result.after<=0&&c.status!=='Recovered')c.status='GM Adjudication';
     if(c.status==='Recovered'&&result.loss===0){delete c.sheetLink;delete c.sheetWarning;}
     sheetText='Character sheet '+(result.before===result.after?'synchronized':'updated')+' · '+c.attribute+' '+result.before+' → '+result.after+' · Condition modifier '+(result.loss?'−'+result.loss:'0')+(c.status==='GM Adjudication'?' · GM Adjudication':'');
   }
 }
 const damage=await resolveToughnessDamage(c,wasActive,failed);
 if(priorHealth){const next=healthState(c.actorUuid,true);if(priorHealth.res!==next.res){await thresholdCard(c.actorUuid,priorHealth,next,[],0,'Resolute changed during condition resolution',false,source);await expireStigmas(expedition.elapsedDays,c.actorUuid,priorHealth);}}
 if(damage?.applied&&sheetText==='No Actor attributes changed.')sheetText='No condition attribute modifier applied.';
 const chatRolls=[...rolls,...(attributeDie?[attributeDie]:[]),...(damage?.die?[damage.die]:[])];
 // The completed chat marker and resulting condition state share one User update.
 // On recovery the saved initial expedition and original roll log reproduce this day.
 const html=`<div class="ac-condition-result" style="border:1px solid #aa8a5c;padding:4px">${await conditionChatHeader(c,actor)}${conditionChatBody(c,{before,target,rolls,lost,unavoidable,mode,sheetText,notice,damage})}<details><summary>Details</summary><small>UUID: ${esc(c.actorUuid??'Unknown')} · Attribute loss total: ${before==null?'—':Math.max(0,c.initial-c.score)} · Toughness damage total: ${c.totalToughness??0}${attributeDie?' · Attribute roll '+esc(attributeDie.formula)+' = '+attributeDie.total:''}</small></details></div>`;
 const effectiveAfter=c.unified&&actor?currentAttribute(actor,attrKey):c.score;const detail={actorUuid:c.actorUuid??null,conditionId:c.id,conditionDay:c.day,status:c.status,testAttribute:c.testAttribute??c.attribute,target,rolls:rolls.map(r=>r.total),failed,attribute:{name:c.attribute,before:effectiveBefore,after:effectiveAfter,conditionBefore:before,conditionAfter:c.score,loss:effectiveBefore==null?null:effectiveBefore-effectiveAfter,formula:c.attributeLoss?.formula??null,roll:attributeDie?.total??null},toughness:damage?{...damage,die:damage.die?.total??null}:null,sheetText,totalToughness:c.totalToughness??0,summary:`${mode==='automatic'?(failed?'Failed':'Passed')+' ('+rolls.map(r=>r.total).join(', ')+' vs '+target+')':mode} · ${before==null?'':c.attribute+' '+effectiveBefore+' → '+effectiveAfter} ${damage?' · Toughness '+(damage.before??'—')+' → '+(damage.after??'—')+' (−'+damage.amount+')':''}`};
 const event={kind:'condition',source,title:c.name+' — '+c.type,detail};
 const recovered=c.status==='Recovered',progressed=conditionProgressed({before,after:c.score,priorStatus,status:c.status,damage:damage?.actual});
 if(c.revealed&&(prefs.dailyChat==='all'||failed||lost>0||effectiveBefore!==effectiveAfter||damage||c.status==='Recovered'||c.status==='GM Adjudication'))await notifyActor(c.actorUuid,c.status==='Recovered'?'Condition Recovered':failed?'Condition Test — Failure':'Condition Update',c.type+' · '+detail.summary,failed?'#842e2e':'#315a40');
 if(group){group.push({html,rolls:chatRolls,event,recovered,progressed,revealed:c.revealed,actorUuid:c.actorUuid,visible:prefs.dailyChat==='all'||failed||lost>0||effectiveBefore!==effectiveAfter||!!damage||c.status==='Recovered'||c.status==='GM Adjudication'});return;}
 const message=await chat(html,chatRolls.length?chatRolls:undefined,true);
 record({...event,messageId:message?.id??null});await saveExpedition(true);if(recovered)await cueOnce('conditionRecovered',{actor,forceGM:!c.revealed},c.id+':'+c.day);
}
if(!interrupted&&game.system?.id==='symbaroum'){let changed=false;for(const a of partyActors()){const result=reconcileDeathRecord(expedition,a,healthState(a.uuid).mode);if(result.clearNative)await syncDeathCount(a.uuid,0);changed||=result.changed;}if(changed)await saveExpedition();}
await archiveHistory();
let windowMemory,dayHook,activeHook;
const adventureDialog=new (legacyDialogClass())({
 title:'Symbaroum Adventure Console',
 content,
 buttons:{},
 close:html=>{
   activeChatAction=null;activeExclusionEdit=null;activeDayAction=null;windowMemory?.dispose();if(dayHook!=null)Hooks.off?.('symbaroumDayBusyChanged',dayHook);if(activeHook!=null)Hooks.off?.('symbaroumActiveEncounterChanged',activeHook);if(integrationHook!==null){Hooks.off?.("symbaroumIntegrationChanged",integrationHook);integrationHook=null;}if(actorUpdateHook!==null&&globalThis.Hooks?.off){Hooks.off('updateActor',actorUpdateHook);actorUpdateHook=null;}
   if(activeDialog===adventureDialog)activeDialog=undefined;
   // Wait for the saved UI state before a hotbar reopen can read it.
   const task=(async()=>{
     const root=html?.[0]??html;
     if(!root?.querySelector?.('#vig')||interrupted||busy)return;
     readPrefs(root);
     await Promise.all([persistGuide(root),persistSections(root),persistPCs(root),savePrefs()]);
   })().catch(error=>{console.error('Adventure Console preference save failed',error);ui.notifications.warn('Could not save all Adventure Console preferences.');});
   const pendingClose=task.finally(()=>{if(closePending===pendingClose)closePending=null;});
   closePending=pendingClose;
   return pendingClose;
 },
 render:html=>{
   const root=html?.[0]??html;
   windowMemory??=rememberWindow(root,NS,adventureDialog);bindSessionNotes(root,NS,{scope:()=>NS,day:currentDay,help:()=>openGuidePage('GM User Guide:Session-Notes')});
   root.querySelector('#activeEncounterIndicator')?.addEventListener('click',e=>{if(e.target.closest('[data-sym-active-encounter]'))void encounterModule()?.api?.openActiveEncounter?.();});
   bindPendingActions(root,NS,{help:()=>openGuidePage("GM User Guide:Pending-Actions")});bindCardSettings(root);bindItemSettings(root,NS);bindCurrencySettings(root,NS);bindSoundSettings(root);bindArtwork(root);standardizeActionIcons(root);const gmPanel=root.querySelector('[data-panel="GM Tools"]');for(const key of ['expedition','roster','automaticExclusions','itemsAdmin','ruinSettings','encounterSettings','conditionSettings','corruptionSettings','deathSettings','encounterIntegration','displaySettings','soundSettings','actorAudit','maintenance','documentation']){const section=gmPanel?.querySelector('details[data-section="'+key+'"]');if(section)gmPanel.append(section);}bindDisplaySettings(root,NS,{reset:async()=>{sectionState={};for(const el of root.querySelectorAll('[data-panel="GM Tools"] details[data-section],[data-section="pending"]'))el.open=false;await game.user.setFlag(NS,'symbaroumAdventureSections',{});prefs.tab='Travel';resetCardDisplay(NS);await savePrefs();windowMemory?.reset();refresh();}});root.querySelector('#recoveryRollMode')?.addEventListener('change',async e=>{await game.settings.set(NS,'recoveryRollMode',e.target.value);renderedLists.delete('deathTestList');refresh();});bindIdentityTools(root);bindStigmaLinks(root);
   const $=id=>root.querySelector('#'+id), status=$('status');
   for(const id of ['lootQty','directQty','addFinds','success','corAmount','corMod','stigmaDays','condLoss','condMod','condToughNow','condToughMax','expDay','expSearch','expDowntime','expConsecutive','scaleSize']){const input=$(id);if(!input||input.parentElement.classList.contains('ac-steps'))continue;const wrap=document.createElement('span');wrap.className='ac-steps';input.replaceWith(wrap);for(const delta of [-1,1]){const b=document.createElement('button');b.type='button';b.textContent=delta<0?'−':'+';b.title=(delta<0?'Decrease ':'Increase ')+(id==='success'?'successful Vigilant tests':root.querySelector('label[for='+id+']')?.textContent.trim()||id);b.setAttribute('aria-label',b.title);b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(input.disabled||busy||interrupted||!/^[-+]?\d+$/.test(input.value.trim()))return;const min=input.min!==''?Number(input.min):['lootQty','directQty','addFinds','corAmount','condLoss'].includes(id)?0:-10000,max=input.max!==''?Number(input.max):10000;input.value=String(Math.max(min,Math.min(max,Number(input.value)+delta)));input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));});if(delta<0)wrap.append(b,input);else wrap.append(b);}}
progress=(text,fraction=null)=>{status.classList.remove('ac-error');status.textContent=text;if(Number.isFinite(fraction)){status.dataset.progress='1';status.style.setProperty('--ac-progress',Math.round(fraction*100)+'%');}else delete status.dataset.progress;};
   let editParty=false;
   const resizeToContent=()=>windowMemory?.onTab(prefs.tab);
   const report=err=>{console.error(err);status.classList.add('ac-error');status.textContent=err?.message??String(err);ui.notifications.error(status.textContent);};
   const on= (node,event,fn)=>node.addEventListener(event,(e)=>{try{Promise.resolve(fn(e)).catch(report);}catch(err){report(err);}});
   for(const el of root.querySelectorAll('[data-occurrence]'))on(el,'change',async()=>{if(busy||interrupted){el.value=prefs.occurrence[el.dataset.occurrence];return;}const n=Number(el.value);if(el.value===''||!Number.isInteger(n)||n<0||n>100){el.value=prefs.occurrence[el.dataset.occurrence];throw Error('Enter a whole chance from 0 to 100.');}prefs.occurrence[el.dataset.occurrence]=n;await savePrefs();});
   for(const b of root.querySelectorAll('[data-occ-step]'))on(b,'click',()=>{if(busy||interrupted)return;const el=b.parentElement.querySelector('input');el.value=Math.max(0,Math.min(100,Number(el.value)+Number(b.dataset.occStep)));el.dispatchEvent(new Event('change',{bubbles:true}));});
   on($('occurrenceDefaults'),'click',async()=>{if(busy||interrupted)return;prefs.occurrence={...occurrenceDefaults};for(const el of root.querySelectorAll('[data-occurrence]'))el.value=prefs.occurrence[el.dataset.occurrence];await savePrefs();});
   on($('healthLegend'),'toggle',async()=>{prefs.healthLegend=$('healthLegend').open;await savePrefs();resizeToContent();});
   const reqLevel=()=>requiredBushcraft($('reg').value,$('hab').value,$('req').value);
   const setTab=()=>{for(const el of root.querySelectorAll('[data-panel]'))el.hidden=el.dataset.panel!==prefs.tab;for(const b of root.querySelectorAll('[data-tab]'))b.setAttribute('aria-selected',String(b.dataset.tab===prefs.tab));resizeToContent();};
   const setSearchMode=()=>{for(const b of root.querySelectorAll('[data-method]'))b.setAttribute('aria-pressed',String(b.dataset.method===prefs.method));$('manualFields').hidden=prefs.method!=='manual';$('partyFields').hidden=prefs.method==='manual';};
   const refreshStation=()=>{
     const list=eligibleDiscreet(),best=list[0],sel=$('stationPC'),wanted=sel.value||prefs.stationPC;
     sel.innerHTML=opt([['auto',best?`Automatic — ${best.name} (${best.v})`:'Automatic — No Eligible PC'],...list.map(p=>[p.key,`${p.name} (${p.v})`]),['manual','Manual Target']],wanted);
     if(![...sel.options].some(o=>o.value===wanted))sel.value='auto';
     prefs.stationPC=sel.value;$('manualDiscField').hidden=sel.value!=='manual';
     const p=selectedDiscreet(root,list);$('stationPortrait').innerHTML=p?.key?actorThumb(actorByUUID(decodeURIComponent(p.key))):'';const target=p?.v,valid=Number.isInteger(target)&&target>=1&&target<=20;
     $('stationPreview').textContent=valid?`Success Chance: ${target*5}%`:'No Valid Discreet Target';
     $('stationAutomaticStatus').textContent=prefs.skipStationary?'Automatic tests disabled. Manual tests remain available.':'Automatic checks from Day 2 onward.';
     $('summary-station').textContent=valid?`${p.name} · Discreet ${target} · ${target*5}%`:'No Eligible Target';
     $('success').max=participatingPCs();
     $('summary-party').textContent=`${Array.from(root.querySelectorAll('.search-mode')).filter(e=>e.value!=='skip').length} Participating • ${prefs.method==='manual'?'Enter Successes':'Roll PC Tests'}`;
   };
   const refreshTarget=()=>{
     // Keep the automatic option's text synchronized without changing its
     // stable value or a deliberately chosen GM override.
     const automaticRequirement=$('req').querySelector('option[value="0"]');
     if(automaticRequirement)automaticRequirement.textContent=requiredBushcraftLabel($('reg').value,$('hab').value);

     const b=Number($('bush').value),req=reqLevel(),short=Math.max(0,req-b),pen=bushcraftPenalty(req,b),v=Number($('vig').value),m=Number($('mod').value),target=v+m-pen,mode=$('orientationMode').value;
     const valid=Number.isInteger(v)&&v>=1&&v<=20;const success=b&&valid?Math.max(0,Math.min(100,target*5)):0,bonus=b&&valid&&!short?Math.max(0,Math.min(100,(target-5)*5)):0;
     const box=$('orientationTarget');box.classList.toggle('warn',!b||!!short||!valid);
     box.innerHTML=`${$('guide').value==='auto'?'<small><b>Automatic Guide: '+esc($('guide').dataset.autoName||'No Eligible PC')+'</b></small>':''}<div class="ac-compact"><b>Target: ${b&&valid?target:'—'}</b><b>Success Chance: ${success}%</b></div><small>${!b?'No Eligible Guide — Automatic Misfortune':!valid?'Enter a Vigilant Score from 1 to 20':short?`Underqualified Guide • −${pen} • No Navigation Benefit`:`Required ${['','I','II','III'][req]} • Qualified Guide • ${bonus}% Chance of Pass by 5+`}${mode!=='auto'?' • Manual Result':''}</small>`;
     const guide=$('guide').value==='auto'?($('guide').dataset.autoName||'No Eligible PC')+' (Automatic)':$('guide').selectedOptions[0]?.textContent??'Manual Guide';
     $('summary-orientation').textContent=`${guide} • Target ${b&&valid?target:'—'} • ${mode==='auto'?'Auto':mode==='great'?'Pass 5+':titleCase(mode)}`;
     $('summary-location').textContent=`${$('reg').selectedOptions[0]?.textContent} · ${$('hab').selectedOptions[0]?.textContent} · ${partyActors().length} PCs`;
     const p=currentOrientation(root),status=$('summary-orientation'),header=status.closest('summary');
     header.classList.toggle('ac-orient-pass',!!p&&!p.fail);
     header.classList.toggle('ac-orient-great',!!p&&!p.fail&&p.key==='Orientation Success 5+');
     header.classList.toggle('ac-orient-fail',!!p&&p.fail);
     if(p){const label=p.fail?'Failed':p.key==='Orientation Success 5+'?'Passed by 5+':'Passed';status.textContent=label+(Number.isFinite(p.roll)&&Number.isFinite(p.target)?' · '+p.roll+' vs '+p.target:'');status.title=p.fail?'Recorded failure; misfortune already generated.':'Recorded orientation.';status.insertAdjacentHTML('afterbegin',`<i class="fas fa-${p.fail?'circle-xmark':'circle-check'}" aria-hidden="true"></i> `);}else status.removeAttribute('title');
     root.querySelector('[data-act="daily"]').textContent='Resolve Travel Day '+(expedition.dayCounts.travel+1);
     root.querySelector('[data-act="resetOrient"]').hidden=!p;

   };
   const updateFindPreview=()=>{const n=Number($('addFinds').value),ok=site&&Number.isSafeInteger(n)&&site.remaining+n>=0;const el=$('addFindsPreview');el.textContent=ok&&n===0?'No Change':ok?'New: '+(site.recovered??'?')+'/'+(site.total==null?'?':site.total+n)+' recovered · '+findLeft(site.remaining+n):site?'Cannot reduce below recovered finds':'';el.style.color=n===0?'inherit':n<0?'#842e2e':'#285b3b';};
   $('addFinds').addEventListener('input',updateFindPreview);
   const refreshRuin=()=>{
     const s=site,exhausted=s?.remaining===0,cap=s?.total??s?.remaining??0;
     $('excavationBadge').hidden=!s;
     $('excavationBadge').textContent=s?String(s.remaining??'—'):'';
     $('excavationBadge').classList.toggle('exhausted',exhausted);
     $('travelRuin').innerHTML=ruinCard(s,true);
     $('summary-ruin').textContent=s?findLeft(s.remaining):'No Ruin Tracked';
     $('ruinProgress').style.width=s&&cap?Math.max(0,Math.min(100,s.remaining/cap*100))+'%':'0%';
     $('ruinProgress').style.background=exhausted?'#842e2e':'#a58a50';
     $('ruinDetails').textContent=s?ruinSummary(s):'No Ruin Tracked';
     const field=$('newCap');$('addFinds').disabled=!s;updateFindPreview();field.value=s?.total??s?.remaining??'';field.min=s?.recovered??0;field.disabled=!s;
     $('sparse').checked=!!s?.sparse;$('sparse').disabled=!s;
     for(const el of root.querySelectorAll('#success,#stationPC,#dis,#autoStationary'))el.disabled=!s;
     const search=root.querySelector('[data-act="searchDay"]');search.title=!s?'Select or discover a ruin before resolving searches.':actionTip('searchDay','Resolve search day');search.textContent=!s?'No Ruin Tracked':exhausted?'Finds Exhausted':'Resolve Site Search Day '+((s.day??0)+1);
   };
   const updateTools=()=>{
     const mode=$('scaleMode').value;
     $('scalePartyField').hidden=mode!=='party';$('scaleSize').disabled=mode!=='party';
     $('scaleCustomField').hidden=mode!=='custom';$('scaleMultiplier').disabled=mode!=='custom';
     const scaling=mode==='off'?null:game.modules.get(NS).api.scalingConfig(prefs,mode==='party'?partyActors().length:5);
     $('scalePartyPreview').textContent=mode==='party'?(scaling?.label??'Original quantities only.') : '';$('scalePreview').hidden=mode==='party';$('scalePreview').textContent=scaling?scaling.label:mode==='custom'?'Enter a multiplier from 0.1 to 10. Invalid values produce no scaling.':'Original quantities only.';
     const k=$('lootType'),label=k.selectedOptions[0]?.textContent??'Treasure';
     root.querySelector('[data-act="loot"]').textContent='Generate '+label;
     $('summary-treasure').textContent=label+' • '+$('lootQty').value;
     $('summary-direct').textContent=($('pool').selectedOptions[0]?.textContent??'No Matching Table')+' • '+$('directQty').value;
   };
   const updateDisabled=()=>{if($('condApplySheet'))$('condApplySheet').disabled=busy||!!interrupted;for(const el of root.querySelectorAll('input,select'))if(interrupted)el.disabled=true;
     for(const b of root.querySelectorAll('button[data-act],input[data-condition-sheet]')){
       const act=b.dataset.act;
       if(act&&!b.title)b.title=actionTip(act,b.textContent.trim());
       b.disabled=(act==='deathSend'&&(!activeDeathOwner(b.dataset.id)||healthState(b.dataset.id).tough==null))||(dayActs.has(act)&&dayBusy())||(act==='encounterConsole'&&!encounterAvailable())||(['healthForm','toughnessForm','clearTemp'].includes(act)&&!b.dataset.id)||busy||!!interrupted&&!['resume','discard'].includes(act)||!!expedition.pendingDay&&['daily','master','searchDay','advanceDay','orient','setDay','resetDay'].includes(act)||(['cap','addFinds','stationary','clearRuin'].includes(act)&&!site)||(act==='stigmaSave'&&(!$('stigmaPC').value||!libraryEntry($('stigmaChoice').value)))||(act==='clearTemp'&&statusOf(b.dataset.id)==='Abomination')||(act==='searchDay'&&(!site||site.remaining===0))||(act==='historyPrev'&&historyPage<=0)||(act==='historyNext'&&(historyPage+1)*20>=filterHistory().length)||(['historyArchives','clearArchives'].includes(act)&&!archivedCount())||(act==='clearHistory'&&!expedition.history.length)||(act==='clearFinds'&&!expedition.history.some(isFindRecord))||(act==='clearRuins'&&!expedition.ruins.length)||(act==='clearRecovered'&&!expedition.conditions.some(c=>c.status==='Recovered'))||(act==='clearConditions'&&!expedition.conditions.length)||(act==='resetDay'&&!expedition.day)||(act==='completeDay'&&!expedition.pendingDay)||(act==='conditionManual'&&b.closest('.ac-condition-manual')?.querySelector('select')?.value==='auto')||(act==='direct'&&!$('pool').value)||(act==='resetOrient'&&!currentOrientation(root))||(act==='undoRuin'&&(!expedition.undo||expedition.undo.after!==expedition.activeRuin||expedition.undo.snapshot!==JSON.stringify(site)));
       unavailableReason(b,act==='deathSend'&&!activeDeathOwner(b.dataset.id)?'Requires an active player owner.':act==='deathSend'&&healthState(b.dataset.id).tough==null?'Set valid Toughness first.':dayActs.has(act)&&dayBusy()?'Day resolution in progress.':interrupted?'Resolve the interrupted operation first.':expedition.pendingDay&&dayActs.has(act)?'Complete the pending day first.':act==='searchDay'&&!site?'Select a tracked ruin before searching.':act==='searchDay'&&site?.remaining===0?'No finds remain at this site.':null);
     }
     for(const b of root.querySelectorAll('button[data-tab],button[data-ui],button[data-method]')){
       if(!b.title)b.title=b.dataset.tab?'Open the '+b.textContent.trim()+' tab.':b.dataset.method?'Use '+b.textContent.trim()+' for the next ruin search.':b.dataset.ui==='editParty'?'Show or hide the search party settings.':b.dataset.ui==='goExcavation'?'Open Exploration for the tracked ruin.':'Change the visible console sections.';
       b.disabled=busy||!!interrupted;
     }
   };
   const renderedLists=new Map(),previewCache=new Map();let previewActorStamp=null;
   const refreshList=(id,renderer)=>{
     const el=$(id),section=el.closest('details[data-section]'),panel=el.closest('[data-panel]');
     if(panel?.dataset.panel!==prefs.tab||!section?.open)return;
     const html=renderer();
     if(renderedLists.get(id)!==html){el.innerHTML=html;renderedLists.set(id,html);}
   };
   const refreshQuickPreferences=()=>{
     root.classList.remove('compact-mode');
     $('expeditionDayTop').textContent='Expedition Day '+currentDay();root.querySelector('[data-act="advanceDay"]').textContent='Advance to Downtime Day '+(expedition.dayCounts.downtime+1);
     $('dayCountsTop').textContent=dayCountText();
     $('pendingDayBox').hidden=!expedition.pendingDay;
     $('pendingDayLabel').textContent=expedition.pendingDay?'Expedition Day '+currentDay()+' · '+titleCase(expedition.pendingDay.kind)+' in progress.':'';
     $('dayCounts').textContent=dayCountText();
     const guideKey=$('guide').value;for(const el of root.querySelectorAll('[data-guide-marker]'))el.hidden=el.dataset.guideMarker!==(guideKey==='auto'?$('guide').dataset.autoKey:guideKey);const uuid=guideKey==='auto'?decodeURIComponent($('guide').dataset.autoKey??''):guideKey==='manual'?'':decodeURIComponent(guideKey);$('guidePortrait').innerHTML=uuid?actorThumb(actorByUUID(uuid)):'';
   };
   const listRenderers={roster:['rosterList',rosterHTML],ruin:['ruinHistoryList',ruinsHTML],conditions:['conditionList',conditionsHTML],partyHealth:['partyHealthList',healthListHTML],deathTests:['deathTestList',deathTestsHTML],corruption:['recurringList',recurringHTML],stigmas:['stigmaList',stigmasHTML],history:['historyList',resultHTML]};
   const refreshExpedition=()=>{
     historyPage=Math.max(0,Math.min(historyPage,Math.ceil(filterHistory().length/20)-1));
     $('autoConditionsNote').textContent=prefs.autoConditions?'Resolved after completed travel, search and downtime days.':expedition.conditions.some(activeCondition)?'Automatic progression paused; existing effects remain. Select a condition and use Apply Now.':'To apply immediately, choose Apply Immediately under On Assignment.';
     refreshQuickPreferences();for(const [key,value] of Object.entries({expDay:expedition.dayCounts.travel,expSearch:expedition.dayCounts.exploration,expDowntime:expedition.dayCounts.downtime,expConsecutive:expedition.dayCounts.consecutive})){if(document.activeElement!==$(key))$(key).value=String(value);}
     const party=partyActors(),count=party.length;const exclusions=expedition.autoExclusions??[];$('exclusionCount').textContent=exclusions.length+' Excluded';$('exclusionTags').innerHTML=exclusions.map(n=>'<div class="ac-row ac-exclusion-row"><span class="grow">'+esc(n)+'</span><button type="button" class="fixed" data-act="exclusionRemove" data-id="'+esc(n)+'" title="Remove automatic exclusion" aria-label="Remove '+esc(n)+'">×</button></div>').join('');
     for(const key of ['corPC','historyActor','stigmaPC','deathPC']){const el=$(key),prior=el.value;const choices=[['',key==='historyActor'?'All Characters':'Choose Character…'],...party.filter(a=>key!=='deathPC'||!['Dead','Absent','Abomination'].includes(statusOf(a.uuid))).map(a=>[a.uuid,a.name])];const h=opt(choices,prior);if(renderedLists.get(key)!==h){el.innerHTML=h;renderedLists.set(key,h);}}
     $('historyEnabled').checked=expedition.historyEnabled;
     $('summary-stigmas').textContent=activeStigmas().length+' Active';$('summary-corruption').textContent=expedition.recurringCorruption.length+' Tracked';
     $('summary-partyHealth').textContent=count+' PCs';$('summary-deathTests').textContent=party.filter(a=>healthState(a.uuid).tough===0&&!['Dead','Absent','Abomination'].includes(statusOf(a.uuid))).length+' Dying';
     const sel=$('condName'),prior=sel.value,names=actorOptions(party.filter(validConditionActor),prior);if(renderedLists.get('partyNames')!==names){sel.innerHTML=names;renderedLists.set('partyNames',names);if(prior&&sel.value!==prior)loadConditionScore();}
     $('rosterMode').textContent=expedition.roster===null?'Automatic Party · '+count+' PCs':'Saved Party · '+count+' Available PCs'+(expedition.roster.length!==count?' · Some saved Actors unavailable (select their scene tokens or edit roster)':'');
     for(const args of Object.values(listRenderers))refreshList(...args);
     const sources=[...new Set([...expedition.history,...(historyIncludeArchives?archivedRecords():[])].map(historySourceOf))].sort();$('historySource').innerHTML=opt([['','All Sources'],...sources.map(x=>[x,x])],historySource);
     $('healthShared').innerHTML=healthSharedHTML();$('conditionShared').innerHTML=selectedConditionActions();refreshCorForm();refreshStigmaForm();
     $('summary-actorAudit').textContent=game.modules.get(NS).api.actorAuditStatus?.()??'Not Yet Scanned';$('summary-actorAudit').classList.toggle('positive',/^(?:Validated|All Linked|Complete)$/i.test($('summary-actorAudit').textContent));
     if($('summary-encounterIntegration')){const summary=$('summary-encounterIntegration'),status=encounterStatus();summary.textContent=status;summary.classList.toggle('positive',status==='Integrated');summary.classList.toggle('warning',status==='Not Connected');}const indicator=$('integrationIndicator');if(indicator){indicator.title=encounterStatus()+' — '+encounterTip;indicator.setAttribute('aria-label',encounterStatus());indicator.querySelector('i').className='fas '+(encounterStatus()==='Integrated'?'fa-link':'fa-unlink');}
     $('summary-documentation').textContent=installedVersion(NS);$('summary-expedition').textContent='Expedition Day '+currentDay();$('summary-roster').textContent=count+' PCs';$('summary-ruin').textContent=site?site.name+' · '+findLeft(site.remaining):expedition.ruins.length+' Saved';$('summary-conditions').textContent=expedition.conditions.filter(c=>c.status!=='Recovered').length+' Tracked';
     $('summary-history').textContent=expedition.history.length+' Active · '+archivedCount()+' Archived';$('historyStats').textContent='Active: '+expedition.history.length+' · Archived: '+archivedCount()+' · Total: '+(expedition.history.length+archivedCount())+' · Page '+(historyPage+1)+(archiveWarning?' · '+archiveWarning:'');
     $('recoveryBox').hidden=!interrupted;$('recoverySummary').textContent=interrupted?titleCase(interrupted.act)+' · '+interrupted.events.length+' Recorded Steps. Resume uses original inputs and rolls; discard retains completed progress.':'';
   };
   root.addEventListener('toggle',e=>{if(e.target.dataset?.pcGroup&&e.target.isConnected){groupState.set(e.target.dataset.pcGroup,e.target.open);game.user.setFlag(NS,'conditionGroupStates',Object.fromEntries(groupState)).catch(report);}},true);
   root.addEventListener('change',e=>{if(e.target.dataset?.deathMod){const n=Number(e.target.value);if(Number.isInteger(n)&&Math.abs(n)<=20)deathModifiers.set(e.target.dataset.deathMod,n);}});
   const refreshActive=()=>{const el=$('activeEncounterIndicator');if(!el)return;const info=encounterStatus()==='Integrated'?encounterModule()?.api?.getActiveEncounter?.():null;el.innerHTML=activeEncounterHTML(info);el.hidden=!info;};
   const refresh=()=>{refreshActive();refreshSessionNotes();syncAutomaticGuide(root);setTab();setSearchMode();refreshRuin();if(prefs.tab==='Excavation')refreshStation();if(prefs.tab==='Travel')refreshTarget();if(['Travel','GM Tools'].includes(prefs.tab))updateTools();refreshExpedition();updateDisabled();resizeToContent();};
   // Update visible controls before waiting for persistence; don't rebuild hidden lists.
   const persistInputs=async()=>{syncAutomaticGuide(root);readPrefs(root);const guideWrite=persistGuide(root),pcWrite=persistPCs(root),orientationWrite=invalidateOrientation(root);refreshStation();refreshTarget();updateTools();refreshQuickPreferences();$('autoConditionsNote').textContent=prefs.autoConditions?'Resolved after completed travel, search and downtime days.':expedition.conditions.some(activeCondition)?'Automatic progression paused; existing effects remain. Select a condition and use Apply Now.':'To apply immediately, choose Apply Immediately under On Assignment.';refreshList(...listRenderers.conditions);updateDisabled();resizeToContent();await Promise.all([guideWrite,pcWrite,orientationWrite,savePrefs()]);};
   for(const el of root.querySelectorAll('details[data-section]'))on(el,'toggle',async()=>{if(el.open&&listRenderers[el.dataset.section]){refreshList(...listRenderers[el.dataset.section]);updateDisabled();}resizeToContent();await persistSections(root);});
   on($('guide'),'change',async()=>{
     changeGuide(root);
     await persistInputs();
   });
   for(const id of [...prefTextIds.filter(id=>id!=='guide'),'vig','autoStationary',...prefCheckIds]){
     const el=$(id);if(!el)continue;
     on(el,'change',persistInputs);
     if(['vig','dis','success'].includes(id))on(el,'input',()=>{persistPCs(root);refreshStation();refreshTarget();});
   }
   on($('partyRows'),'change',()=>{persistPCs(root);refreshStation();updateDisabled();});
   let rosterTimer;
   const refreshRosterSearch=()=>{$('rosterResults').innerHTML=rosterSearchHTML($('rosterSearch').value);};
   const changeRoster=async(act,uuid)=>{
     if(act==='autoRoster'){const assigned=Array.from(game.users).filter(u=>!u.isGM&&u.character).map(u=>u.character.id);if(!await confirmAction('Use Automatic Party?',previewHTML(rosterPreview(game.actors,assigned,expedition.autoExclusions??[],partyActors().map(a=>a.uuid)),esc)))return;expedition.roster=null;}
     else{const set=new Set(expedition.roster??partyActors().map(a=>a.uuid));if(act==='rosterAdd'){if(!actorByUUID(uuid))throw Error('Actor unavailable');set.add(uuid);if(!expedition.health[uuid])healthState(uuid,true);}else set.delete(uuid);expedition.roster=[...set];}
     await saveExpedition();renderedLists.delete('rosterList');$('partyRows').innerHTML=partyRows();const guide=$('guide'),prior=guide.value;guide.innerHTML=partySelect();guide.value=[...guide.options].some(o=>o.value===prior)?prior:'auto';changeGuide(root);readPrefs(root);await invalidateOrientation(root);refreshRosterSearch();
   };
   for(const key of ['historyQuery','historyKind','historyActor','historySource','historyIncludeArchives'])on($(key),key==='historyQuery'?'input':'change',()=>{historyQuery=$('historyQuery').value;historyKind=$('historyKind').value;historyActor=$('historyActor').value;historySource=$('historySource').value;historyIncludeArchives=$('historyIncludeArchives').checked;historyPage=0;refreshExpedition();});
   on($('historyEnabled'),'change',async()=>{
      if(busy||interrupted){$('historyEnabled').checked=expedition.historyEnabled;return;}
      if(!$('historyEnabled').checked){if(!await confirmAction('Disable Expedition History?','<p>Delete all active and archived history? Chat messages, awards, health, conditions and recovery checkpoints remain. Export first if desired.</p>')){$('historyEnabled').checked=true;return;}for(const j of archiveJournals())await j.delete();expedition.history=[];expedition.archivedCount=0;expedition.historyEnabled=false;}else expedition.historyEnabled=true;await saveExpedition();refresh();
   });
   on($('rosterList'),'change',async e=>{const uuid=e.target?.dataset?.partyStatus;if(!uuid||busy||interrupted)return;if(statusOf(uuid)==='Dead'){e.target.value='Dead';ui.notifications.warn('Use Reverse Death for a GM correction.');return;}if(statusOf(uuid)==='Abomination'){e.target.value='Abomination';ui.notifications.warn('Use Undo Abomination Transformation in Party Health Overview for a GM correction.');return;}const v=e.target.value;if(!['Active','Recovering','Absent','Incapacitated','Abomination'].includes(v))return;expedition.partyStatus[uuid]=v;await saveExpedition();$('partyRows').innerHTML=partyRows();$('guide').innerHTML=partySelect();changeGuide(root);await invalidateOrientation(root);refresh();});
   on($('rosterSearch'),'input',()=>{clearTimeout(rosterTimer);rosterTimer=setTimeout(()=>{if(root.isConnected)refreshRosterSearch();},250);});
   on($('rosterSearch'),'dragover',e=>e.preventDefault());
   on($('rosterSearch'),'drop',async e=>{e.preventDefault();e.stopPropagation();if(busy||interrupted)return;try{const data=JSON.parse(e.dataTransfer.getData('text/plain'));const actor=await droppedWorldActor(data,game.actors,fromUuid);busy=true;try{await changeRoster('rosterAdd',actor.uuid);}finally{busy=false;refresh();}}catch(err){report(err);}});
   
   integrationHook=Hooks.on?.("symbaroumIntegrationChanged",()=>{refreshSoundControls();refresh();});
   dayHook=Hooks.on?.('symbaroumDayBusyChanged',()=>updateDisabled());activeHook=Hooks.on?.('symbaroumActiveEncounterChanged',refreshActive);
   activeExclusionEdit=async(name,remove)=>{if(busy||interrupted||operation)throw Error('Wait for the current Adventure Console operation.');busy=true;try{expedition.autoExclusions=exclusionEdit(expedition.autoExclusions,name,remove);await saveExpedition();renderedLists.delete('rosterList');$('partyRows').innerHTML=partyRows();$('guide').innerHTML=partySelect();changeGuide(root);await invalidateOrientation(root);return expedition.autoExclusions;}finally{busy=false;refresh();}};
   on($('exclusionName'),'dragover',e=>e.preventDefault());
   on($('exclusionName'),'drop',async e=>{e.preventDefault();e.stopPropagation();if(busy||interrupted)return;const actor=await droppedWorldActor(JSON.parse(e.dataTransfer.getData('text/plain')),game.actors,fromUuid);await editAutomaticExclusion(actor.name);$('exclusionName').value='';});
   on($('exclusionName'),'keydown',async e=>{if(e.key!=='Enter')return;e.preventDefault();await editAutomaticExclusion(e.target.value);e.target.value='';});
   on($('rosterSearch'),'keydown',async e=>{if(e.key!=='Enter')return;e.preventDefault();if(busy||interrupted)return;const matches=rosterMatches(game.actors,e.target.value,partyActors().map(a=>a.uuid),canvas?.scene?.tokens?.contents??[]);const exact=matches.filter(a=>[a.name.toLowerCase(),a.uuid.toLowerCase()].includes(e.target.value.trim().toLowerCase()));const choices=exact.length?exact:matches;if(choices.length===1){busy=true;try{await changeRoster('rosterAdd',choices[0].uuid);}finally{busy=false;refresh();}}});
   const setConditionMode=(typeChanged=false)=>{
     const type=$('condType').value,disease=conditionDisease(type),a=actorByUUID($('condName').value);
     if(disease){$('condAttr').value=type==='Spite Sickness'?'Cunning':'Strong';$('condTest').value=$('condAttr').value;$('condAffectsAttr').checked=true;}
     else if(typeChanged){$('condAffectsAttr').checked=false;$('condTest').value='None';}
     $('condAffectsAttr').disabled=disease||!!editingCondition;
     $('condAttr').disabled=disease||!!editingCondition;$('condTest').disabled=disease;$('condMod').disabled=disease;
     $('condLossField').hidden=disease;$('condLossTriggerField').hidden=disease;
     $('condAttrFields').hidden=!$('condAffectsAttr').checked;$('condToughFields').hidden=!$('condAffectsTough').checked;
     const score=a?currentAttribute(a,$('condAttr').value.toLowerCase()):null;
     if(!editingCondition)$('condScore').value=score??'';$('condName').disabled=!!editingCondition;$('condType').disabled=!!editingCondition;$('condPortrait').innerHTML=a?actorThumb(a)+sheetIcon(a.uuid):'';
     const h=a?healthState(a.uuid):null;$('condToughNow').value=h?.tough??'';$('condToughMax').value=h?.max??'';$('condApplySheet').checked=h?.mode==='sheet';$('condTracking').textContent=h?(h.mode==='sheet'?'Sheet Linked':'Console Only'):'Choose a character';$('conditionEditingLabel').textContent=editingCondition?'Editing — '+(a?.name??'Character'):'';$('conditionEditingLabel').hidden=!editingCondition;const timing=$('condTiming').value,labels=timing==='now'?['Failed Test','Always']:timing==='both'?['Each Failed Test','Every Resolution']:['Failed Daily Test','Every Active Day'];for(const key of ['condLossTrigger','condToughTrigger']){for(const o of $(key).options)o.textContent=o.value==='fail'?labels[0]:labels[1];}
     root.querySelector('[data-act="cancelConditionEdit"]').hidden=!editingCondition;
     root.querySelector('[data-act="addCondition"]').textContent=editingCondition?'Save Changes':'Add Condition';$('condTiming').disabled=!!editingCondition;$('condExposure').disabled=!!editingCondition;
     root.querySelector('[data-act="addCondition"]').disabled=busy||!!interrupted||!a||!!editingCondition&&!activeCondition(expedition.conditions.find(c=>c.id===editingCondition));
   };
   const loadConditionScore=()=>setConditionMode();
   for(const key of ['condName','condAttr','condAffectsAttr','condAffectsTough','condApplySheet','condTiming'])on($(key),'change',loadConditionScore);
   on($('condType'),'change',()=>setConditionMode(true));
   
   const resetConditionForm=()=>{editingCondition=null;$('condName').disabled=false;$('condType').disabled=false;$('condNotes').value='';$('condReveal').checked=prefs.autoRevealConditions;$('condAffectsTough').checked=false;$('condName').value='';$('condType').value='Weak Disease';$('condTiming').value='daily';$('condExposure').value='established';$('condMod').value='0';$('condLoss').value='1';$('condToughLoss').value='1d4';$('condLossTrigger').value='fail';$('condToughTrigger').value='daily';setConditionMode(true);};
   const chooseSheet=c=>Promise.resolve(c.actorUuid||null);
   loadConditionScore();
   on($('sparse'),'change',async()=>{if(site){site.sparse=$('sparse').checked;await saveSite();}});

   const refreshCorForm=()=>{const a=actorByUUID($('corPC').value),c=expedition.recurringCorruption.find(x=>x.id===editingCorruption);if(editingCorruption&&!c)editingCorruption=null;$('corPortrait').innerHTML=a?actorThumb(a)+sheetIcon(a.uuid):'';$('corTracking').textContent=a?(healthState(a.uuid).mode==='sheet'?'Sheet Linked':'Console Only'):'Choose a character';$('corMod').disabled=$('corTest').value==='none';$('corTiming').disabled=!!c;$('corPC').disabled=!!c;$('corEditingLabel').textContent=c?'Editing — '+healthName(c.actorUuid):'';$('corEditingLabel').hidden=!c;root.querySelector('[data-act="corApply"]').textContent=c?'Save Changes':'Apply / Schedule Corruption';root.querySelector('[data-act="corCancel"]').hidden=!c;$('corShared').innerHTML=c?'<div class="ac-health-actions">'+stigmaButton('Apply Now','corRun',c.id)+stigmaButton(c.paused?'Resume':'Pause','corPause',c.id)+stigmaButton('Remove','corRemove',c.id)+'</div>':'';};
   const resetCorForm=()=>{editingCorruption=null;$('corPC').value='';$('corType').value='temporary';$('corDirection').value='add';$('corAmount').value='1d4';$('corTest').value='none';$('corMod').value='0';$('corNotes').value='';$('corTiming').value='now';refreshCorForm();};
   const editCorForm=id=>{const c=expedition.recurringCorruption.find(x=>x.id===id);if(!c)return;editingCorruption=id;$('corPC').value=c.actorUuid;$('corType').value=c.type;$('corDirection').value=c.direction;$('corAmount').value=c.formula;$('corTiming').value='daily';$('corTest').value=c.test;$('corMod').value=c.mod;$('corNotes').value=c.notes??'';refreshCorForm();};
   for(const k of ['corPC','corTest'])on($(k),'change',refreshCorForm);
   const stigmaChoices=()=>stigmaLibrary.filter(e=>!$('stigmaOrigin').value||e.origin===$('stigmaOrigin').value);let pendingStigmaSuggestion=null;
   const filterStigma=()=>{const choices=stigmaChoices(),prior=$('stigmaChoice').value;$('stigmaChoice').innerHTML=opt([['','Choose Stigma…'],...choices.map(e=>[e.id,e.title])],prior);$('stigmaSearch').value=choices.find(e=>e.id===prior)?.title??'';$('stigmaOptions').innerHTML=choices.map(e=>'<option value="'+esc(e.title)+'"></option>').join('');refreshStigmaForm();};
   const refreshStigmaForm=()=>{const a=actorByUUID($('stigmaPC').value),s=activeStigmas().find(x=>x.id===editingStigma);if(editingStigma&&!s){editingStigma=null;$('stigmaPC').value='';}const e=libraryEntry($('stigmaChoice').value),perm=$('stigmaDuration').value==='permanent',override=$('stigmaOverride').checked;$('stigmaPortrait').innerHTML=a?actorThumb(a)+sheetIcon(a.uuid):'';$('stigmaDaysLabel').hidden=perm||!override;$('stigmaRecovery').textContent=perm?(override?'Manual recovery only':'Heals below permanent corruption threshold'):'Automatic recovery after '+(override?$('stigmaDays').value:'1')+' elapsed expedition day(s)';$('stigmaPreview').innerHTML=e?'<div class="ac-row">'+stigmaLink(e,true)+'<div class="grow"><b>'+stigmaLink(e)+'</b> '+journalIcon(e)+'<br><small>'+esc(e.description)+'</small></div></div>':'';bindStigmaLinks(root);$('stigmaEditingLabel').textContent=s?'Editing — '+healthName(s.actorUuid):'';$('stigmaEditingLabel').hidden=!s;$('stigmaPC').disabled=!!s;root.querySelector('[data-act="stigmaSave"]').textContent=s?'Save Changes':'Assign Stigma';root.querySelector('[data-act="stigmaSave"]').disabled=busy||!!interrupted||!a||!e;root.querySelector('[data-act="stigmaCancel"]').hidden=!s&&!pendingStigmaSuggestion;$('stigmaShared').innerHTML=s?'<div class="ac-grid">'+stigmaButton('Heal','stigmaHeal',s.id)+stigmaButton('Delete','stigmaDelete',s.id)+'</div>':'';};
   const resetStigmaForm=()=>{editingStigma=null;pendingStigmaSuggestion=null;$('stigmaPC').value='';$('stigmaOrigin').value=prefs.stigmaCollection??'';$('stigmaSearch').value='';$('stigmaDuration').value='temporary';$('stigmaOverride').checked=false;$('stigmaReveal').checked=prefs.autoRevealStigmas;$('stigmaDays').value='1';$('stigmaNotes').value='';filterStigma();};
   const editStigmaForm=id=>{const s=activeStigmas().find(x=>x.id===id);if(!s)return;editingStigma=id;$('stigmaPC').value=s.actorUuid;$('stigmaOrigin').value='';$('stigmaSearch').value='';filterStigma();$('stigmaChoice').value=s.catalogId;$('stigmaSearch').value=libraryEntry(s.catalogId)?.title??'';$('stigmaReveal').checked=!!s.revealed;$('stigmaDuration').value=s.permanent?'permanent':'temporary';$('stigmaOverride').checked=!!s.override;$('stigmaDays').value=s.permanent?'1':Math.max(1,s.expires-expedition.elapsedDays);$('stigmaNotes').value=s.notes??'';refreshStigmaForm();};
   const readStigmaForm=()=>({actorUuid:$('stigmaPC').value,catalogId:$('stigmaChoice').value,permanent:$('stigmaDuration').value==='permanent',override:$('stigmaOverride').checked,days:$('stigmaOverride').checked?Number($('stigmaDays').value):1,notes:$('stigmaNotes').value,revealed:$('stigmaReveal').checked,suggestion:pendingStigmaSuggestion});
   for(const k of ['stigmaPC','stigmaChoice','stigmaDuration','stigmaOverride','stigmaDays'])on($(k),'change',refreshStigmaForm);on($('stigmaOrigin'),'change',filterStigma);on($('stigmaSearch'),'input',()=>{const e=stigmaChoices().find(e=>e.title.toLowerCase()===$('stigmaSearch').value.trim().toLowerCase());$('stigmaChoice').value=e?.id??'';refreshStigmaForm();});filterStigma();
   function promptDialog(title,content,read,render=null){
     return new Promise(resolve=>{let settled=false;const finish=v=>{if(!settled){settled=true;resolve(v);}};new (legacyDialogClass())({title,content:'<div class="ac-v39-dialog"><style>.ac-v39-dialog{display:grid;gap:8px}.ac-v39-dialog label{display:flex!important;flex-direction:column;gap:3px;min-width:0;margin:0}.ac-v39-dialog input:not([type=checkbox]),.ac-v39-dialog select{width:100%;height:30px;min-width:0}.ac-v39-dialog .v-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.ac-v39-dialog [hidden]{display:none!important}.ac-v39-dialog .v-check{display:flex;flex-direction:row!important;align-items:center;gap:7px}</style>'+content+'</div>',buttons:{cancel:{label:'Cancel',callback:()=>finish(null)},ok:{label:'Apply',callback:html=>{try{finish(read(html?.[0]??html));}catch(err){report(err);finish(null);}}}},default:'cancel',render:render?html=>render(html?.[0]??html):undefined,close:()=>finish(null)},{width:560,height:'auto',resizable:true}).render(true);});
   }
   async function chooseStigma(uuid=null,suggestion=null,chosenId=null){
     const sug=suggestion?expedition.stigmaSuggestions?.[suggestion]:null;
     const content='<label>Character<select id="vPC">'+opt([['','Choose Character…'],...partyActors().map(a=>[a.uuid,a.name])],uuid??sug?.actorUuid??'')+'</select></label><label>Collection<select id="vOrigin">'+opt([['','All'],['Published','Published'],['Homebrew','Homebrew']],prefs.stigmaCollection==='All'?'':prefs.stigmaCollection)+'</select></label><label>Search<input id="vSearch" type="search"></label><label>Stigma<select id="vStigma">'+opt(stigmaLibrary.map(e=>[e.id,e.title]),sug?.catalogId??chosenId??'')+'</select></label><button id="vRandom" type="button">Random Stigma</button><div id="vPreview"></div><label>Duration<select id="vDuration">'+opt([['','Temporary'],['permanent','Permanent']],sug?.permanent?'permanent':'')+'</select></label><label class="v-check"><input id="vOverride" type="checkbox">Override Default Recovery</label><label id="vDaysLabel">Duration (days)<input id="vDays" type="number" value="1" min="1" max="365"></label><p id="vRecovery"></p><label>Notes<input id="vNotes"></label>';
     return promptDialog('Assign Stigma',content,r=>({actorUuid:r.querySelector('#vPC').value,catalogId:r.querySelector('#vStigma').value,permanent:r.querySelector('#vDuration').value==='permanent',override:r.querySelector('#vOverride').checked,days:r.querySelector('#vOverride').checked?Number(r.querySelector('#vDays').value):1,notes:r.querySelector('#vNotes').value,suggestion}),r=>{
       const q=id=>r.querySelector('#'+id),options=()=>stigmaLibrary.filter(e=>(!q('vOrigin').value||e.origin===q('vOrigin').value)&&e.title.toLowerCase().includes(q('vSearch').value.toLowerCase()));
       const preview=()=>{const e=libraryEntry(q('vStigma').value);q('vPreview').innerHTML=e?'<div style="display:flex;gap:7px"><img src="'+esc(e.img)+'" width="56"><div><b>'+esc(e.title)+'</b><br>'+esc(e.description)+'</div></div>':'';const perm=q('vDuration').value==='permanent';q('vDaysLabel').hidden=perm||!q('vOverride').checked;q('vRecovery').textContent=perm?(q('vOverride').checked?'Manual healing only':'Heals when permanent corruption drops below threshold'):'Automatic recovery after '+(q('vOverride').checked?q('vDays').value:'1')+' elapsed expedition day(s)';};
       const filter=()=>{const prior=q('vStigma').value;q('vStigma').innerHTML=opt(options().map(e=>[e.id,e.title]),prior);preview();};
       for(const id of ['vOrigin','vSearch'])q(id).addEventListener(id==='vSearch'?'input':'change',filter);
       for(const id of ['vStigma','vDuration','vOverride','vDays'])q(id).addEventListener('change',preview);
       q('vRandom').addEventListener('click',()=>{const list=options();if(list.length)q('vStigma').value=list[Math.floor(Math.random()*list.length)].id;preview();});preview();
     });
   }
   async function chooseHealth(uuid,quick=false){
     const h=healthState(uuid),a=actorByUUID(uuid);
     if(quick)return promptDialog('Adjust Toughness — '+healthName(uuid),'<label>Change<select id="vDir"><option value="heal">Heal</option><option value="damage">Damage</option></select></label><label>Amount or dice<input id="vAmount" value="1d4"></label><p>Current '+esc(h.tough??'—')+'/'+esc(h.max??'—')+' · '+(h.mode==='sheet'?'Sheet linked':'Console only')+'</p>',r=>({actorUuid:uuid,direction:r.querySelector('#vDir').value,formula:r.querySelector('#vAmount').value}));
     const supported=supportsCorruptionSheet(a)&&supportsToughnessSheet(a);
     const keys=['accurate','cunning','discreet','persuasive','quick','resolute','strong','vigilant'];
     const field=(k,l,v)=>'<label>'+l+'<input id="v'+k+'" type="number" min="0" value="'+esc(v??'')+'"></label>';
     const content='<p>Choose one tracking source for this character. Sheet mode reads attributes and maximum Toughness from the sheet. Recover active attribute penalties before switching modes.</p><label>Mode<select id="vMode">'+opt([['console','Console Only'],...(supported?[['sheet','Sheet Linked — Adopt Sheet'],['push','Sheet Linked — Write Toughness & Corruption to Sheet']]:[])],h.mode)+'</select></label><b>Attributes</b><div class="v-grid">'+keys.map(k=>field(k,titleCase(k),h.attributes[k])).join('')+'</div><b>Health and corruption</b><div class="v-grid">'+[['tough','Current Toughness'],['max','Maximum Toughness'],['temp','Temporary Corruption'],['perm','Permanent Corruption']].map(([k,l])=>field(k,l,h[k])).join('')+'</div>';
     return promptDialog('Edit Character Stats — '+healthName(uuid),content,r=>{const q=k=>r.querySelector('#v'+k),mode=q('Mode').value,vals=Object.fromEntries(['tough','max','temp','perm'].map(k=>[k,q(k).value===''?null:Number(q(k).value)])),attributes=Object.fromEntries(keys.map(k=>[k,q(k).value===''?null:Number(q(k).value)]));return {actorUuid:uuid,adopt:mode==='sheet',values:{...(mode==='sheet'?sheetHealth(a):mode==='push'?{...vals,res:sheetHealth(a).res,max:sheetHealth(a).max}:{...vals,res:attributes.resolute}),attributes:mode==='console'?attributes:Object.fromEntries(keys.map(k=>[k,rawAttribute(a,k)])),mode:mode==='console'?'console':'sheet'}};},r=>{const q=k=>r.querySelector('#v'+k),all=[...keys,'tough','max','temp','perm'],draft=Object.fromEntries(all.map(k=>[k,q(k).value]));let previous=q('Mode').value;const update=()=>{const mode=q('Mode').value;for(const k of keys){q(k).readOnly=mode!=='console';q(k).value=mode==='console'?draft[k]:rawAttribute(a,k)??'';}for(const k of ['tough','max','temp','perm']){q(k).readOnly=mode==='sheet'||(mode==='push'&&k==='max');q(k).value=q(k).readOnly?sheetHealth(a)[k]??'':draft[k];}previous=mode;};q('Mode').addEventListener('change',()=>{for(const k of all)if(!q(k).readOnly&&previous!=='sheet')draft[k]=q(k).value;update();});update();});

   }
   const runUiHealth=async(act,config)=>{if(!config||busy||interrupted)return;busy=true;operationInProgress=true;updateDisabled();try{await runRecoverable(root,act,config);await archiveHistory();status.textContent='';}finally{busy=false;operationInProgress=false;refresh();}};
   const resetDeath=async(uuid,reverse=false)=>{if(busy||interrupted)return;const prior=expedition.deathTests[uuid]??{failures:0};if(prior.dead&&!reverse){ui.notifications.warn('Use Reverse Death to correct a confirmed death.');return;}if(!await confirmAction(reverse?'Reverse Confirmed Death?':'Reset Death Tests?','<p>'+esc(healthName(uuid))+' · '+deathSkulls(prior.failures??0)+' → '+deathSkulls(0)+'</p><p>Toughness stays unchanged.</p>'))return;busy=true;try{delete expedition.deathTests[uuid];deathSelected.delete(uuid);await syncDeathCount(uuid,0);if(expedition.partyStatus[uuid]==='Dead')expedition.partyStatus[uuid]='Active';record({kind:'health',title:healthName(uuid)+' — '+(reverse?'Death reversed':'Death tests reset'),detail:{actorUuid:uuid}});await saveExpedition();await deleteDeathCards(uuid);}finally{busy=false;refresh();}};
   const sendDeathCard=async(uuid,modifier)=>{if(busy||interrupted)return;if(!activeDeathOwner(uuid))throw Error('An active player owner is required.');if(!partyActors().some(a=>a.uuid===uuid)||['Absent','Dead','Abomination'].includes(statusOf(uuid))||healthState(uuid).tough!==0)throw Error('Player Death Tests require an eligible party character at zero Toughness.');if(!Number.isInteger(modifier)||Math.abs(modifier)>20)throw Error('Enter a modifier from −20 to +20.');busy=true;try{let d=expedition.deathTests[uuid]??{failures:0};if(d.recovered||d.closed)d={failures:0};if(!d.episode)d=newDeathEpisode(d,id(),true,modifier);if(d.dead||d.requestPending||d.healingPending||d.pending)throw Error('Resolve the pending result first.');d.playerRolls=true;d.requestPending=true;d.modifier=modifier;d.revision=(d.revision??0)+1;expedition.deathTests[uuid]=d;await saveExpedition();await upsertDeathCard(actorByUUID(uuid),{...d,freshCard:true},0);void playEvent('deathRequested',{actor:actorByUUID(uuid)});}finally{busy=false;refresh();}};
   const confirmDeath=async(uuid)=>{if(busy||interrupted)return;const prior=expedition.deathTests[uuid]??{failures:0};if(prior.dead||!(prior.pending||healthState(uuid).mode==='sheet'&&Number(actorByUUID(uuid)?.system?.nbrOfFailedDeathRoll)>=3))return;busy=true;try{const notify=await promptDialog('Confirm Character Death','<p>'+esc(healthName(uuid))+' will be marked Dead. Inventory and history are preserved.</p><label class="v-check"><input id="deathNotify" type="checkbox" checked>Notify Player</label>',r=>({notify:r.querySelector('#deathNotify').checked}));if(!notify)return;const d=prior.episode?prior:newDeathEpisode(prior,id(),false,prior.modifier??0);d.dead=true;d.pending=false;d.requestPending=false;d.notifyPlayer=notify.notify;d.failures=3;d.revision=(d.revision??0)+1;d.playerRolls=!!d.playerRolls||notify.notify;expedition.deathTests[uuid]=d;expedition.partyStatus[uuid]='Dead';await syncDeathCount(uuid,3);record({kind:'health',title:healthName(uuid)+' — Death confirmed',detail:{actorUuid:uuid}});await saveExpedition();await upsertDeathCard(actorByUUID(uuid),d,0);void playEvent('deathFatal',{actor:actorByUUID(uuid)});}finally{busy=false;refresh();}};
   const openStigmaEditor=config=>{if(busy||interrupted)return;resetStigmaForm();$('stigmaEditor').hidden=false;pendingStigmaSuggestion=config.suggestion??null;$('stigmaPC').value=config.actorUuid;$('stigmaOrigin').value='';filterStigma();$('stigmaChoice').value=config.catalogId??'';$('stigmaSearch').value=libraryEntry(config.catalogId)?.title??'';$('stigmaDuration').value=config.permanent?'permanent':'temporary';prefs.tab='Expedition';const section=root.querySelector('details[data-section="stigmas"]');section.open=true;refresh();activeDialog?.bringToTop?.();section.scrollIntoView?.({block:'start'});savePrefs();};
   // Chat controls remain actionable after console close/reopen; suggestions are
   // persisted and can only be accepted once.
   activeChatAction=async data=>{
      if(data.pendingDayOpen){activeDialog?.bringToTop?.();root.querySelector('#pendingDayBox')?.scrollIntoView?.({block:'nearest'});return;}
      if(data.deathOpen){prefs.tab='Expedition';deathSelected.add(data.deathOpen);root.querySelector('details[data-section="deathTests"]').open=true;refresh();root.querySelector('[data-death-row="'+CSS.escape(data.deathOpen)+'"]')?.scrollIntoView({block:'nearest'});return;}
      if(data.deathCardAction){const {uuid,episode,revision,userId}=data,d=expedition.deathTests[uuid],actor=actorByUUID(uuid);if(busy||interrupted)throw Error('Finish or recover the current operation first.');if(!actor||!partyActors().some(a=>a.uuid===uuid)||d?.episode!==episode||d.revision!==revision)throw Error('This Death Test card is no longer current.');if(userId&&(!d.playerRolls||!actor.testUserPermission(game.users.get(userId),'OWNER')))throw Error('Player roll unavailable.');if(data.deathCardAction==='reminder'){if(userId||(!d.requestPending&&!d.healingPending))throw Error('No outstanding player test.');const msg=await upsertDeathCard(actor,d,0);return {deathMessageId:msg?.id};}if(data.deathCardAction==='cancel'){if(userId||!d.requestPending)throw Error('No outstanding test to cancel.');busy=true;try{if(!await confirmAction('Cancel Outstanding Death Test?','<p>Cancel this roll request? Existing death-test failures and Toughness stay unchanged.</p>'))return;d.requestPending=false;d.revision++;record({kind:'health',title:healthName(uuid)+' — Death Test Request Cancelled',detail:{actorUuid:uuid}});await saveExpedition();await upsertDeathCard(actor,d,0);return;}finally{busy=false;refresh();}}if(data.deathCardAction==='reset'||data.deathCardAction==='reverse'){if(userId)throw Error('GM only.');return resetDeath(uuid,data.deathCardAction==='reverse');}if(data.deathCardAction==='confirm'){if(userId)throw Error('GM confirmation required.');return confirmDeath(uuid);}if(data.deathCardAction==='heal'){await runUiHealth('deathHeal',{uuid,userId});refresh();return true;}if(deathStatus(d)!=='Dying'||healthState(uuid).tough!==0)throw Error('Character is not eligible for another Death Test.');const mod=Number(d.modifier??0);if(!Number.isInteger(mod)||Math.abs(mod)>20)throw Error('Invalid modifier.');await runUiHealth('deathTest',{uuid,mod,manual:null,initiate:false,userId,requested:true});deathModifiers.set(uuid,mod);renderedLists.delete('deathTestList');refresh();return true;}
      if(data.identificationCorruption){
        const effect=data.identificationCorruption,uuid=effect.actorUuid;
        if(busy||interrupted||!partyActors().some(a=>a.uuid===uuid))return false;
        if(expedition.identificationCorruptionReceipts?.[effect.id])return true;
        const actor=actorByUUID(uuid),h=healthState(uuid),v=sheetHealth(actor);
        if(h.mode!=='sheet'||v.temp===null||v.perm===null||v.res===null){ui.notifications.warn('Corruption was applied to the character sheet. Link this character and adopt sheet values before reviewing.');return false;}
        await runUiHealth('externalCorruption',{actorUuid:uuid,before:{...h,...effect.before},after:{...v,...effect.after},identification:effect});
        return !!expedition.identificationCorruptionReceipts?.[effect.id];
      }
      if(data.card)return openGuidePage(data.card);
      if(data.stigmaReveal){if(busy||interrupted)return;await runUiHealth('stigmaReveal',{id:data.stigmaReveal});return;}
      if(data.stigmaAssign){if(busy||interrupted)return;openStigmaEditor({actorUuid:'',catalogId:data.stigmaAssign});return;}
      if(data.stigmaDrop){if(!partyActors().some(a=>a.uuid===data.stigmaDrop.actorUuid))throw Error('Add the character to the party roster first.');openStigmaEditor({...data.stigmaDrop});return;}
      if(data.conditionDrop){const {actorUuid,type}=data.conditionDrop;if(busy||interrupted)throw Error('Finish the current operation first.');if(!partyActors().some(a=>a.uuid===actorUuid))throw Error('Add the character to the party roster first.');resetConditionForm();$('conditionEditor').hidden=false;$('condName').value=actorUuid;$('condType').value=['Weak Disease','Moderate Disease','Strong Disease','Spite Sickness','Glint Infestation','Spite Infestation','Other'].includes(type)?type:'Other';setConditionMode(true);prefs.tab='Expedition';const section=root.querySelector('details[data-section="conditions"]');section.open=true;refresh();activeDialog?.bringToTop?.();section.scrollIntoView?.({block:'start'});await savePrefs();return;}
      if(data.transform){const uuid=data.transform,h=expedition.health[uuid];if(!h?.transformed||!h.transformation)return;const chosen=await promptDialog('Choose Transformation — '+healthName(uuid),'<label>Transformation<select id="vTransform">'+opt([['random','Reroll Random Transformation'],...transformationLibrary.map(e=>[e.id,e.title])],h.transformation.catalogId??'random')+'</select></label>',r=>r.querySelector('#vTransform').value);if(chosen)await runUiHealth('transformationSelect',{actorUuid:uuid,choice:chosen});return;}
      const sug=expedition.stigmaSuggestions?.[data.suggestion];
      if(!sug){ui.notifications.info?.('Stigma suggestion already assigned or unavailable.');return;}
      openStigmaEditor({...sug,catalogId:data.choose?null:sug.catalogId});
   };
   async function observeExternalActor(actor){
     if(!root.isConnected||busy||interrupted||operationInProgress||!partyActors().some(a=>a.uuid===actor.uuid))return;
     const h=healthState(actor.uuid),v=sheetHealth(actor);if(h.mode!=='sheet')return;
     const priorDeath=expedition.deathTests[actor.uuid];const result=reconcileDeathRecord(expedition,actor,h.mode);if(result.clearNative)await syncDeathCount(actor.uuid,0);if(result.changed){if(v.tough>0)deathSelected.delete(actor.uuid);await saveExpedition();if(priorDeath?.episode)await upsertDeathCard(actor,expedition.deathTests[actor.uuid]??{...priorDeath,recovered:true,pending:false,failures:0,revision:(priorDeath.revision??0)+1},v.tough);}
     if(v.temp===null||v.perm===null||v.res===null){refresh();return;}
     const last=expedition.health[actor.uuid]?.observed;
     if(!last){expedition.health[actor.uuid]={...h,observed:{temp:v.temp,perm:v.perm,res:v.res}};await saveExpedition();refresh();return;}
     if(last.temp!==v.temp||last.perm!==v.perm||last.res!==v.res)await runUiHealth('externalCorruption',{actorUuid:actor.uuid,before:{...h,...last},after:v});
     else {refreshList(...listRenderers.partyHealth);refreshList(...listRenderers.deathTests);if(v.tough===0&&!expedition.deathTests[actor.uuid]){expedition.deathTests[actor.uuid]={failures:0};await saveExpedition();await note(healthName(actor.uuid)+' — Dying: Death Tests Required');}}
   }
   if(globalThis.Hooks?.on){actorUpdateHook=Hooks.on('updateActor',(a,changes,options)=>{if(!options?.adventureConsole)observeExternalActor(a).catch(report);});}

   const clickCore=async (e,ticket)=>{
     if(e.target.closest?.('[data-stigma-item],summary:not([data-select-act])')&&!e.target.closest?.('button'))return;let b=e.target.closest?.('button,input[data-condition-sheet],a[data-card]');if(!b){const row=e.target.closest?.('[data-select-act]');if(!row||!root.contains(row))return;b={dataset:{act:row.dataset.selectAct,id:row.dataset.selectId},disabled:false};}else if(!root.contains(b))return;
     if(!b.dataset.tab&&!b.dataset.ui&&!b.dataset.method&&!b.dataset.act&&!b.dataset.help&&!b.dataset.card&&!b.dataset.chat)return;
     e.preventDefault();if(b.dataset.act==='rosterOpen'){e.stopPropagation();actorByUUID(b.dataset.id)?.sheet?.render(true);return;}if(busy||operationInProgress||(b.disabled&&!(dayActs.has(b.dataset.act)&&dayTicketValid(ticket))))return;
     if(b.dataset.help){e.stopPropagation();await openGuidePage('GM User Guide:'+b.dataset.help);return;}if(b.dataset.card){e.preventDefault();e.stopPropagation();await openGuidePage(b.dataset.card);return;}if(b.dataset.chat){const m=game.messages?.get?.(b.dataset.chat);if(!m){ui.notifications.warn('Original chat message no longer exists. Open Journal instead.');return;}new (legacyDialogClass())({title:'Recorded GM Chat Result',content:m.content,buttons:{close:{label:'Close'}}},{width:400,resizable:true}).render(true);return;}
     if(b.dataset.ui==='compact'){if(interrupted)return;prefs.compact=!prefs.compact;$('compact').checked=prefs.compact;refresh();await savePrefs();return;}
     if(b.dataset.tab){prefs.tab=b.dataset.tab;refresh();await savePrefs();return;}
     if(b.dataset.method){if(interrupted)return;prefs.method=b.dataset.method;editParty=false;await savePrefs();setSearchMode();refreshStation();resizeToContent();return;}
     if(b.dataset.ui==='expand'||b.dataset.ui==='collapse'){
       const open=b.dataset.ui==='expand';expandPending(NS,open);for(const el of root.querySelectorAll('details[data-section]'))if(el.dataset.section==='location'||el.closest('[data-panel]')?.dataset.panel===prefs.tab)el.open=open;if(open){refreshExpedition();updateDisabled();}resizeToContent();await persistSections(root);return;
     }
     if(b.dataset.ui==='editParty'){editParty=!editParty;setSearchMode();resizeToContent();return;}
     if(b.dataset.ui==='goExcavation'){prefs.tab='Excavation';refresh();await savePrefs();return;}
     if(!b.dataset.act)return;
     const act=b.dataset.act;
     if(act==='integrationSettings'){root.querySelector('[data-tab="GM Tools"]')?.click();const section=root.querySelector('[data-section="encounterIntegration"]');if(section){section.open=true;section.scrollIntoView({block:'nearest'});}return;}
     if(act==='deathAdd'){const uuid=$('deathPC').value;if(uuid&&!['Absent','Abomination','Dead'].includes(statusOf(uuid))){deathSelected.add(uuid);renderedLists.delete('deathTestList');refresh();}return;}
     if(['deathModMinus','deathModPlus'].includes(act)){const uuid=b.dataset.id,input=b.closest('[data-death-row]').querySelector('[data-death-mod]'),mod=Math.max(-20,Math.min(20,(Number(input.value)||0)+(act==='deathModMinus'?-1:1)));input.value=mod;deathModifiers.set(uuid,mod);return;}
     if(['deathRoll','deathHeal','deathReset','deathConfirm','deathReverse','deathSend'].includes(act)){if(interrupted)return;const uuid=b.dataset.id,prior=expedition.deathTests[uuid]??{failures:0},h=healthState(uuid);
       if(act==='deathReset'||act==='deathReverse'){await resetDeath(uuid,act==='deathReverse');return;}
       if(act==='deathConfirm'){await confirmDeath(uuid);return;}if(act==='deathHeal'){await runUiHealth('deathHeal',{uuid});refresh();return;}
       const el=b.closest('[data-death-row]').querySelector('[data-death-mod]'),mod=Number(el?.value??0);if(!Number.isInteger(mod)||Math.abs(mod)>20){ui.notifications.warn('Enter a modifier from −20 to +20.');return;}
       if(act==='deathSend'&&!activeDeathOwner(uuid)){ui.notifications.warn('An active player owner is required.');return;}const initiate=h.tough>0;if(h.tough==null){ui.notifications.warn('Set valid Toughness first.');return;}
       if(initiate&&!await confirmAction('Death Test — '+healthName(uuid), '<p>Current Toughness: '+h.tough+'. Set to 0 and '+(act==='deathSend'?'request a player death test':'roll the death test')+'?</p>'))return;
       if(act==='deathSend'){if(!activeDeathOwner(uuid))throw Error('An active player owner is required.');if(!partyActors().some(a=>a.uuid===uuid)||['Absent','Dead','Abomination'].includes(statusOf(uuid)))throw Error('Player Death Tests require an eligible party character.');if(initiate){await runUiHealth('deathPrepare',{uuid,expected:h.tough,mod});if(healthState(uuid).tough!==0)return;}await sendDeathCard(uuid,mod);return;}
       const input={manual:null};
       await runUiHealth('deathTest',{uuid,...input,mod,initiate,requested:!!prior.requestPending});deathModifiers.set(uuid,mod);renderedLists.delete('deathTestList');refresh();return;
     }
     if(act==='manageParty'){prefs.tab='GM Tools';root.querySelector('details[data-section="roster"]').open=true;refresh();await savePrefs();root.querySelector('details[data-section="roster"]').scrollIntoView?.({block:'start'});return;}
     if(act==='discard'){
       if(await confirmAction('Discard Recovery?', '<p>Keep completed cards and saved progress? Unresolved steps will be abandoned; no awards are reversed. Linked attribute effects will be reconciled with the last saved condition records. Toughness damage already applied is not reversed.</p>')){try{await reconcileDiscardedSheetSteps();await clearOperation();for(const el of root.querySelectorAll('input,select'))el.disabled=false;refresh();}catch(err){report(err);}}return;
     }
     if(interrupted&&act!=='resume')return;
     if(act==='showStigmas'){const section=root.querySelector('details[data-section="stigmas"]');section.open=true;section.scrollIntoView?.({block:'nearest'});refresh();return;}
     if(act==='selectHealth'){selectedHealth=b.dataset.id;refresh();return;}
     if(act==='newCondition'){resetConditionForm();$('conditionEditor').hidden=false;refresh();return;}
     if(act==='stigmaNew'||act==='stigmaCancel'){resetStigmaForm();$('stigmaEditor').hidden=act==='stigmaCancel';refresh();return;}
     if(act==='stigmaEdit'){editStigmaForm(b.dataset.id);$('stigmaEditor').hidden=false;refresh();return;}
     if(act==='stigmaRandom'){const choices=stigmaChoices();if(choices.length){const e=choices[Math.floor(Math.random()*choices.length)];$('stigmaChoice').value=e.id;$('stigmaSearch').value=e.title;}refreshStigmaForm();return;}
     if(act==='encounterConsole'){if(encounterAvailable())await encounterModule().api.open();else ui.notifications.warn('Enable Encounter Console and reload the world first.');return;}
     if(act==='repairContent'){await game.modules.get(NS).api.install();return;}
     if(act==='contentUpdates'||act==='validateContent'){await game.modules.get(NS).api.reviewContent(act==='validateContent');return;}
     if(act==='awardCurrency'||act==='removeCurrency'){await recovery.awardCurrency(NS,act==='removeCurrency'?'remove':'award');return;}
     if(act==='itemDistribution'||act==='itemRecoveryHistory'){const {recovery}=await import('./recovery.mjs');await (act==='itemDistribution'?recovery.chooseMode():recovery.openLedger(NS));return;}
     if(act==='actorAudit'){await game.modules.get(NS).api.openActorAudit?.(()=>{$('summary-actorAudit').textContent=game.modules.get(NS).api.actorAuditStatus();});return;}
     if(act==='stigmaSave'){const config=readStigmaForm();await runUiHealth(editingStigma?'stigmaEditSave':'stigmaAssign',{...config,id:editingStigma});resetStigmaForm();$('stigmaEditor').hidden=true;refresh();return;}
     if(act==='corNew'||act==='corCancel'){resetCorForm();$('corEditor').hidden=act==='corCancel';refresh();return;}
     if(act==='corEdit'){editCorForm(b.dataset.id);$('corEditor').hidden=false;refresh();return;}
     if(act==='conditionPause'){const c=expedition.conditions.find(x=>x.id===b.dataset.id);if(c){c.paused=!c.paused;record({kind:'condition',source:'Condition configuration',title:c.name+' — '+c.type+(c.paused?' paused':' resumed'),detail:{actorUuid:c.actorUuid,summary:c.paused?'Paused':'Resumed'}});await saveExpedition();refresh();}return;}
     if(act==='conditionApplySelected'){await runUiHealth('conditionApplyNow',{id:b.dataset.id});return;}
     if(act==='healthForm'||act==='toughnessForm'){const config=await chooseHealth(b.dataset.id,act==='toughnessForm');if(!config)return;const before=healthState(b.dataset.id),after=config.values;
       if(after&&before.mode!==after.mode){if(hasUnresolvedPenalty(b.dataset.id))throw Error('Recover or remove outstanding attribute penalties before switching tracking modes.');const rows=[...ATTRS.map(k=>[k,before.attributes?.[k.toLowerCase()],after.attributes?.[k.toLowerCase()]]),['Toughness',before.tough+'/'+before.max,after.tough+'/'+after.max],['Temporary Corruption',before.temp,after.temp],['Permanent Corruption',before.perm,after.perm],['Threshold',thresholdOf(before),thresholdOf(after)]].filter(([,a,b])=>a!==b);
         const warning=totalOf(after)>=after.res?' <b>ABOMINATION THRESHOLD REACHED — GM adjudication required.</b>':totalOf(after)>=thresholdOf(after)?' <b>Corruption Threshold reached — review stigma and rule consequences.</b>':'';
         const mode=after.mode==='console'?'Console Only':config.adopt?'Sheet Linked — Adopt Sheet':'Sheet Linked — Write Toughness & Corruption to Sheet';
         if(!await confirmAction('Switch to '+mode+' — '+healthName(b.dataset.id)+'?', '<p>Review values before switching. Attributes and maximum Toughness remain sheet-controlled when linked.</p><table><tr><th>Stat</th><th>Current</th><th>After switch</th></tr>'+rows.map(([k,a,b])=>'<tr><td>'+esc(k)+'</td><td>'+esc(a??'—')+'</td><td>'+esc(b??'—')+'</td></tr>').join('')+'</table><p>Existing conditions and stigmas remain tracked, subject to recovery rules.'+warning+'</p>'))return;
       }await runUiHealth('healthChange',config);return;}
     if(act==='stigmaHeal'||act==='stigmaDelete'){if(await confirmAction(act==='stigmaHeal'?'Heal stigma?':'Delete stigma?','<p>Corruption is not changed.</p>'))await runUiHealth(act,b.dataset.id);return;}
     if(act==='undoAbomination'){
       const h=healthState(b.dataset.id),snap=h.transformation?.previousCorruption,canRestore=snap&&whole(snap.temp)&&whole(snap.perm)&&snap.temp+snap.perm<h.res;
       const restore=canRestore&&await confirmAction('Restore pre-transformation corruption?','<p>'+esc(changeText(h,snap))+'</p><p>Yes restores recorded values; No retains current values for the correction.</p>');
       if(!restore&&(totalOf(h)===null||totalOf(h)>=h.res)){ui.notifications.warn('Lower total corruption below Resolute first, or restore the recorded values.');return;}
       const previous=h.transformation?.previousStatus, choices=['Active','Recovering','Absent','Incapacitated'];const status=choices.includes(previous)?previous:await promptDialog('Restore Party Status — '+healthName(b.dataset.id),'<p>No previous status was recorded. Choose the correct status.</p><label>Party Status<select id="undoStatus">'+simple(choices,'Active')+'</select></label>',r=>r.querySelector('#undoStatus').value);if(!status)return;
       if(await confirmAction('Undo Abomination Transformation?','<p>GM correction for '+esc(healthName(b.dataset.id))+'; return to '+esc(status)+' status. This does not reverse manual Actor changes.</p>'))await runUiHealth('undoAbomination',{actorUuid:b.dataset.id,restore:!!restore,status});
       return;
     }
     if(act==='clearTemp'||act==='sceneEnd'){if(act==='clearTemp'&&statusOf(b.dataset.id)==='Abomination')return;const uuids=act==='clearTemp'?[b.dataset.id]:partyActors().map(a=>a.uuid);if(!prefs.confirmTemp||await confirmAction(act==='sceneEnd'?'Clear Party Temporary Corruption?':'Clear Temporary Corruption — '+healthName(b.dataset.id)+'?',act==='sceneEnd'?'<p>Clear temporary corruption for all eligible party members? Abominations are excluded. Permanent corruption, stigma durations and expedition day will remain unchanged.</p>':'<p>Clear '+esc(healthName(b.dataset.id))+'’s temporary corruption? Permanent corruption, stigma durations and expedition day will remain unchanged.</p>'))await runUiHealth('sceneEnd',{uuids});return;}
     if(act==='corApply'){
       const config=corruptionConfig({actorUuid:$('corPC').value,type:$('corType').value,direction:$('corDirection').value,formula:$('corAmount').value,test:$('corTest').value,mod:Number($('corMod').value),notes:$('corNotes').value,mode:healthState($('corPC').value).mode});
       await runUiHealth('corruptionManage',{...config,id:editingCorruption??id(),editing:!!editingCorruption,timing:$('corTiming').value});resetCorForm();$('corEditor').hidden=true;refresh();return;
     }
     if(act==='corRun'){const c=expedition.recurringCorruption.find(x=>x.id===b.dataset.id);if(c)await runUiHealth('corruptionApply',{...c,source:'Manual Adjustment'});return;}
     if(act==='corPause'||act==='corRemove'){const c=expedition.recurringCorruption.find(x=>x.id===b.dataset.id);if(c&&(act==='corPause'||await confirmAction('Remove recurring corruption?','<p>Existing corruption is not changed.</p>'))){await runUiHealth('corruptionManage',{id:c.id,action:act});if(act==='corRemove')resetCorForm();refresh();}return;}


     if(act==='userManual'){await openGuidePage('GM User Guide:01');return;}
     if(['daily','master','searchDay','search','searchActors','advanceDay','completeDay'].includes(act)){
       if(!await guardDay(NS,{ignore:act==='completeDay'?['symbaroum-adventure-console:complete-day']:[]}))return;
       if(busy||operationInProgress)return;
     }
     if(act==='addFinds'&&Number($('addFinds').value)===0)return;
     busy=true;operationInProgress=true;
     // Freeze form inputs during asynchronous operations; capture values before disabling controls.
     if(!cleanupActions.has(act)){syncAutomaticGuide(root);readPrefs(root);}const fields=[...root.querySelectorAll('input,select')].filter(x=>!x.disabled);
     fields.forEach(x=>x.disabled=true);updateDisabled();progress(cleanupActions.has(act)?'Awaiting confirmation…':'Rolling…');
     try{
       if(cleanupActions.has(act)){
         const oldRoster=expedition.roster;
         const changed=await performCleanup(act,b.dataset.id);
         if(changed&&oldRoster!==expedition.roster){
           renderedLists.delete('rosterList');$('partyRows').innerHTML=partyRows();$('guide').innerHTML=partySelect();
           if(!$('guide').value)$('guide').value='auto';
           changeGuide(root);readPrefs(root);await invalidateOrientation(root);await savePrefs();
         }
         status.textContent='';
         return;
       }
       if(act!=='resume')await Promise.all([persistGuide(root),persistPCs(root),savePrefs(),invalidateOrientation(root)]);
       if(act==='setDay'){
         if(expedition.pendingDay)throw Error('Complete pending day first.');
         const counts={travel:Number($('expDay').value),exploration:Number($('expSearch').value),downtime:Number($('expDowntime').value),consecutive:Number($('expConsecutive').value)};
         if(Object.values(counts).some(v=>!Number.isSafeInteger(v)||v<0)||counts.consecutive>counts.downtime||!Number.isSafeInteger(counts.travel+counts.exploration+counts.downtime))throw Error('Use nonnegative whole numbers; consecutive downtime cannot exceed cumulative downtime.');
         expedition.dayCounts=counts;expedition.day=counts.travel+counts.exploration+counts.downtime;pending=null;await savePending();await saveExpedition();
       }
       else if(act==='exportHistory'){const save=foundry.utils?.saveDataToFile??globalThis.saveDataToFile;if(!save)throw Error('Foundry download helper unavailable.');save(JSON.stringify({...expedition,history:completeHistory()},null,2),'application/json','symbaroum-expedition.json');}
       else if(act==='historyPrev'||act==='historyNext'){historyPage=Math.max(0,Math.min(Math.ceil(filterHistory().length/20)-1,historyPage+(act==='historyNext'?1:-1)));}
       else if(act==='historyArchives'){const list=archiveJournals();if(!list.length)ui.notifications.info('No archived history.');else list.at(-1).sheet.render(true);}
       else if(act==='clearArchives'){requireCleanupReady();if(await confirmAction('Delete archived history?','<p>Permanently delete all your Adventure Console history archive journals? Export first.</p>')){for(const j of archiveJournals())await j.delete();expedition.archivedCount=0;await saveExpedition();}}
       else if(['exclusionAdd','exclusionRemove'].includes(act)){expedition.autoExclusions=exclusionEdit(expedition.autoExclusions,act==='exclusionAdd'?$('exclusionName').value:b.dataset.id,act==='exclusionRemove');$('exclusionName').value='';await saveExpedition();renderedLists.delete('rosterList');$('partyRows').innerHTML=partyRows();$('guide').innerHTML=partySelect();changeGuide(root);await invalidateOrientation(root);refresh();}else if(['rosterAdd','rosterRemove','autoRoster'].includes(act))await changeRoster(act,b.dataset.id);
       else if(act==='rosterCopy'){await navigator.clipboard.writeText(b.dataset.id);ui.notifications.info('Actor UUID copied.');}
       else if(act==='rosterOpen')collectActors().find(a=>a.uuid===b.dataset.id)?.sheet?.render(true);
       else if(act==='selectRuin'){const r=expedition.ruins.find(r=>r.id===b.dataset.id);if(r&&(!site||!prefs.confirmReplacement||site.remaining===0||await confirmAction('Switch Active Ruin?','<p>Keep the current ruin and its progress in Expedition and activate the selected site?</p>')))await activateSite(r.site,r.id);}
       else if(act==='undoRuin'){if(await confirmAction('Restore Previous Ruin?','<p>Restore the previous active ruin. Existing awards and all saved sites remain unchanged.</p>'))await undoRuin();}
       else if(act==='editCondition'){
         const c=expedition.conditions.find(c=>c.id===b.dataset.id);if(!c)throw Error('Condition unavailable.');
         if(!partyActors().some(a=>a.uuid===c.actorUuid))throw Error('Return this character to the roster before editing.');
         $('conditionEditor').hidden=false;editingCondition=c.id;$('condName').value=c.actorUuid;$('condType').value=c.type;$('condAttr').value=c.attribute||'Strong';$('condScore').value=c.score??'';$('condNotes').value=c.notes??'';$('condReveal').checked=!!c.revealed;
         $('condTest').value=c.testAttribute??(conditionDisease(c.type)?c.attribute:'None');$('condMod').value=c.testModifier??0;$('condAffectsAttr').checked=c.attributeEnabled??conditionDisease(c.type);$('condLoss').value=c.attributeLoss?.formula??'1';$('condLossTrigger').value=c.attributeLoss?.trigger??'fail';
         $('condAffectsTough').checked=!!c.toughnessDamage;$('condToughLoss').value=c.toughnessDamage?.formula??'1d4';$('condToughTrigger').value=c.toughnessDamage?.trigger??'daily';$('condApplySheet').checked=!!(c.sheetLink||c.toughnessDamage?.apply);setConditionMode();$('condName').disabled=true;$('condType').disabled=true;
       }
       else if(act==='cancelConditionEdit'){resetConditionForm();$('conditionEditor').hidden=true;}
       else if(act==='addCondition'){
         const a=actorByUUID($('condName').value),type=$('condType').value,disease=conditionDisease(type);
         if(!a||!partyActors().some(x=>x.uuid===a.uuid))throw Error('Choose a party member.');
         const live=editingCondition?expedition.conditions.find(c=>c.id===editingCondition):null;
         const attr=$('condAttr').value,enabled=disease||$('condAffectsAttr').checked,test=$('condTest').value,modifier=Number($('condMod').value);
         const score=live?live.score:enabled?Number($('condScore').value):null,apply=healthState(a.uuid).mode==='sheet';
         if(enabled&&(!Number.isInteger(score)||score<0||score>20||(!live&&!$('condScore').value.trim())))throw Error('Choose a valid attribute score.');
         if(!Number.isInteger(modifier)||Math.abs(modifier)>20)throw Error('Invalid test modifier.');
         const attributeLoss=enabled&&!disease?{...parseToughnessDamage(null,$('condLoss').value),trigger:$('condLossTrigger').value}:null;
         const toughnessDamage=$('condAffectsTough').checked?{...parseToughnessDamage(null,$('condToughLoss').value,apply,a.uuid),trigger:$('condToughTrigger').value}:null;
         if((attributeLoss?.trigger==='fail'||toughnessDamage?.trigger==='fail')&&test==='None')throw Error('Select a test attribute for Failed Test.');
         if(toughnessDamage&&apply&&!supportsToughnessSheet(a))throw Error('Actor does not support Toughness sheet updates.');
         const c=live?clone(live):{id:id(),name:a.name,actorUuid:a.uuid,type,attribute:attr,score,initial:score,day:0,good:0,status:'Active'};
         if(live&&!activeCondition(live))throw Error('Recovered conditions cannot be edited. Add a new condition instead.');
         if(live&&!!live.sheetLink!==!!(apply&&enabled)&&live.initial!==live.score){
           if(live.sheetLink&&!apply){await runRecoverable(root,'conditionUnlink',live.id);delete c.sheetLink;}
           else{await runRecoverable(root,'conditionLink',{id:live.id,actorUuid:a.uuid});c.sheetLink=expedition.conditions.find(x=>x.id===live.id)?.sheetLink;}
         }
         Object.assign(c,{unified:true,attributeEnabled:enabled,testAttribute:test,testModifier:disease?0:modifier,attributeLoss,notes:$('condNotes').value,revealed:$('condReveal').checked,toughnessDamage});
         if(apply&&enabled){if(!supportsConditionSheet(a,c.type,c.attribute))throw Error('Actor does not support safe attribute sheet updates.');c.sheetLink??=makeSheetLink(a,c);}else delete c.sheetLink;
         if(toughnessDamage){c.toughnessCurrent??=healthState(a.uuid).tough;c.toughnessMax??=healthState(a.uuid).max;}
         if(live){if(c.revealed&&!live.revealed)await notifyActor(c.actorUuid,'Condition Revealed',c.type,'#865025');expedition.conditions[expedition.conditions.findIndex(x=>x.id===live.id)]=c;record({kind:'condition',source:'Condition configuration',title:c.name+' — '+c.type+' edited',detail:{actorUuid:c.actorUuid,before:clone(live),after:clone(c),summary:'Condition configuration updated'}});await saveExpedition();}else await runRecoverable(root,'conditionNew',{c,timing:$('condTiming').value,exposure:$('condExposure').value});
         resetConditionForm();$('conditionEditor').hidden=true;
       }
       else if(act==='conditionDay')await runRecoverable(root,act,b.dataset.id);
       else if(act==='conditionManual'){const c=expedition.conditions.find(c=>c.id===b.dataset.id);const value=Array.from(root.querySelectorAll('[data-condition-loss]')).find(e=>e.dataset.conditionLoss===b.dataset.id)?.value;await queueConditionLoss(c,value==='auto'||value==null||value===''?NaN:Number(value));}
       else if(act==='conditionClearLoss')await clearConditionLoss(expedition.conditions.find(c=>c.id===b.dataset.id));
       else if(act==='conditionLink'||act==='conditionUnlink'||act==='conditionRecover'||act==='conditionRemove'){
         const c=expedition.conditions.find(c=>c.id===b.dataset.id);
         if(c){
           if(act==='conditionLink'){const actorUuid=await chooseSheet(c);if(actorUuid)await runRecoverable(root,act,{id:c.id,actorUuid});}
           else if(await confirmAction(act==='conditionUnlink'?'Stop Updating Character Sheet?':act==='conditionRecover'?'Mark Recovered?':'Remove Condition?',c.sheetLink?'<p>Remove only this condition’s Adventure Console effect, restoring its applied modifier immediately. Unrelated effects and base attributes are preserved.'+(act==='conditionUnlink'?' Tracking will continue without changing the sheet.':'')+'</p>':'<p>This changes the expedition record only, not the Actor sheet.</p>'))await runRecoverable(root,act,c.id);
         }
       }
       else {await runRecoverable(root,act,b.dataset.pool);if(act==='resume'&&!interrupted){for(const id of prefTextIds){if($(id)&&prefs[id]!=null)$(id).value=prefs[id];}for(const id of prefCheckIds){if($(id))$(id).checked=!!prefs[id];}$('autoStationary').checked=!prefs.skipStationary;$('partyRows').innerHTML=partyRows();$('guide').innerHTML=partySelect();}}
       await archiveHistory();await savePrefs();status.textContent='';
     }catch(err){report(err);}
     finally{
       busy=false;operationInProgress=false;fields.forEach(x=>{x.disabled=false;});if(act==='resume'&&!interrupted)for(const el of root.querySelectorAll('input,select'))el.disabled=false;
       if(root.isConnected){if(act==='conditionLink'||act==='conditionUnlink')renderedLists.delete('conditionList');refresh();if(editingCondition&&!expedition.conditions.some(x=>x.id===editingCondition))resetConditionForm();if(editingCondition){$('condName').disabled=true;$('condType').disabled=true;}setConditionMode();}
     }
   };
   const click=async e=>{const b=e.target.closest?.('button[data-act]');if(b&&dayActs.has(b.dataset.act)){if(b.disabled||busy||operationInProgress||dayBusy())return;return withDayLock(NS,{day:currentDay(),elapsed:expedition.elapsedDays},ticket=>clickCore(e,ticket));}return clickCore(e);};
   activeDayAction=async(expected,ticket)=>{if(!dayTicketValid(ticket)||busy||interrupted||expedition.pendingDay||currentDay()!==expected.day||expedition.elapsedDays!==expected.elapsed)return false;const b=root.querySelector('[data-act="advanceDay"]');await clickCore({target:b,preventDefault(){},stopPropagation(){}},ticket);return currentDay()!==expected.day||!!expedition.pendingDay;};
   on(root,'click',click);on(root,'keydown',e=>{if(['Enter',' '].includes(e.key)&&e.target?.matches?.('[data-select-act]')){e.preventDefault();return click(e);}});
   on(root,'change',e=>{if(e.target?.matches?.('select[data-condition-loss]'))updateDisabled();});
   // Initial option values are restored before the first refresh; old PC and guide flags remain authoritative.
   if(!Array.from($('guide').options).some(o=>o.value===prefs.guide)){
     $('guide').value='manual';changeGuide(root);prefs.guide='manual';savePrefs().catch(report);
   }
   refreshStation();refreshTarget();updateTools();refresh();
   if(!interrupted)Promise.resolve().then(async()=>{for(const a of partyActors())await observeExternalActor(a);}).catch(report);
 }
},{width:620,height:'auto',resizable:true});activeDialog=adventureDialog;adventureDialog.render(true);

} catch (err) { activeDialog=undefined; console.error("Symbaroum Adventure Console startup failed", err); ui.notifications.error("Adventure Console startup failed: " + (err?.message ?? String(err))); } finally { launching=false; }

}

