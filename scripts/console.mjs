let activeDialog;
let launching=false,closing=false,closePending=null;
let operationInProgress=false;
// The existing hotbar launcher doubles as a toggle. Installation work is
// unnecessary while a console is open, opening, closing or saving.
export const hasConsoleSession=()=>!!(activeDialog||launching||closing||closePending||operationInProgress);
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
// Symbaroum GM Adventure Console — Foundry v13 module
try {
if (!game.user.isGM) return ui.notifications.warn('GM only.');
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
delete expedition.favorites; // Retire legacy table pins without touching other expedition data.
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
const operationPayload=()=>{const {id,version,act,pool,events}=operation;return JSON.stringify({id,version,act,pool,events});};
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
function record(event){expedition.history.push({day:expedition.day+(operation&&prefs.countDays&&['daily','master','advanceDay'].includes(operation.act)?1:0),time:new Date().toISOString(),...event});}
// Archive only outside a recoverable operation, after all state is committed.
const HISTORY_LIMIT=100,HISTORY_BATCH=50;
let historyPage=0,archiveWarning='';
const archiveJournals=()=>Array.from(game.journal??[]).filter(j=>j.getFlag?.(NS,'historyArchive')?.owner===game.user.id);
const archivedRecords=()=>archiveJournals().flatMap(j=>Array.from(j.pages??[]).flatMap(p=>p.getFlag?.(NS,'historyBatch')?.records??[]));
const archivedCount=()=>Number(expedition.archivedCount??0);
async function archiveHistory(){
 if(operation||interrupted||expedition.history.length<=HISTORY_LIMIT||!globalThis.JournalEntry?.create||!game.journal)return;
 try{
   expedition.archiveId??=id();expedition.historySequence??=0;
   for(const e of expedition.history)if(!e.archiveKey)e.archiveKey=expedition.archiveId+':'+(++expedition.historySequence);
   await writeExpedition(expedition);
   let journal=archiveJournals().find(j=>j.getFlag(NS,'historyArchive').expedition===expedition.archiveId);
   if(!journal){
     let folder=Array.from(game.folders??[]).find(f=>f.type==='JournalEntry'&&f.getFlag?.(NS,'historyArchiveFolder')===true);
     if(!folder&&globalThis.Folder?.create)folder=await Folder.create({name:'Adventure Console — Expedition History Archives',type:'JournalEntry',flags:{[NS]:{historyArchiveFolder:true}}});
     journal=await JournalEntry.create({name:'Expedition History — '+new Date().toISOString().slice(0,10)+' — '+expedition.archiveId.slice(0,8),folder:folder?.id??null,ownership:{default:0},flags:{[NS]:{historyArchive:{owner:game.user.id,expedition:expedition.archiveId}}}});
   }
   while(expedition.history.length>HISTORY_LIMIT){
     const records=clone(expedition.history.slice(0,HISTORY_BATCH)),key=records[0].archiveKey;
     let page=Array.from(journal.pages??[]).find(p=>p.getFlag?.(NS,'historyBatch')?.key===key);
     if(!page){
       const html='<h2>Expedition history</h2>'+records.map(e=>'<p><b>Day '+esc(e.day)+' — '+esc(e.title??e.kind)+'</b><br>'+esc(e.time??'')+'<br>'+esc(e.detail?.summary??JSON.stringify({pool:e.pool,roll:e.total}))+'</p>').join('');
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
const chat=async (html,r,recordedResult=false)=>{
 const payload={content:html,whisper:ChatMessage.getWhisperRecipients('GM').map(u=>u.id),speaker:ChatMessage.getSpeaker(),...(r?{rolls:Array.isArray(r)?r:[r]}:{})};
 if(!operation)return ChatMessage.create(payload);
 // Write an intent before posting; a surviving flagged message resolves an uncertain delivery.
 const index=cursor,old=nextEvent('chat','message');
 if(old?.done){cursor++;return {id:old.messageId};}
 const marker=operation.id+':'+index;
 if(!old){operation.events.push({type:'chat',key:'message',done:false});await saveOperation();}
 const existing=old?Array.from(game.messages??[]).find(m=>m.getFlag?.(NS,'operationStep')===marker):undefined;
 const message=existing??await ChatMessage.create({...payload,flags:{[NS]:{operationStep:marker}}});
 Object.assign(operation.events[index],{done:true,messageId:message?.id??null});if(!recordedResult)await saveOperation();cursor++;return message;
};
const note=async(s,r)=>chat(`<p><b>${esc(s)}</b></p>`,r);
const orientationBanner=async(fail,key,detail,r)=>{const great=!fail&&key==='Orientation Success 5+',label=fail?'FAILURE':great?'SUCCESS BY 5+':'SUCCESS',bg=fail?'#842e2e':'#285b3b';const html=`<div style="border:1px solid ${bg};border-radius:4px;overflow:hidden;margin:4px 0"><div style="background:${bg};color:#fff;padding:10px 6px;text-align:center;font-weight:bold;font-size:18px;line-height:1.3">ORIENTATION — ${label}</div><div style="padding:7px"><p>${esc(detail)}</p><p><b>${fail?'Misfortune triggered.':key==='Master Daily Events'?'No Misfortune; baseline events.':'No Misfortune; navigation benefits apply.'}</b></p></div></div>`;if(fail)return {html,roll:r};await chat(html,r);return null;};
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
   return open+style.replace(/;?$/,';')+'background-color:#f5eac9;border:2px solid #99762f;'+rest.replace(/>\s*$/, ' data-ac-suggested-scenario="'+n+'">')+label.replace(/<\/(?:div|strong)>$/i,m=>badge+m);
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
async function show(k,x,r,t,context='',search=null,extra=null){
 const p=await page(k,x);
 // Use distinct native UUID links for the source journal and the physical Item.
 const editor=foundry.applications.ux.TextEditor?.implementation ?? globalThis.TextEditor;
 const enrich=editor.enrichHTML.bind(editor);
 const journalMarkup=`@UUID[${p.uuid}]{${esc(x.n.replace(/[{}]/g,''))}}`;
 const api=game.modules.get(NS).api;
 const itemMarkup=api.getItemLinkForCard(x.cardId);
 const originalHTML=pairedRolls(extra?.cardHtml??x.html);
 const scaled=extra?.scaling?api.decorateEncounterScaling(originalHTML,extra.scaling):{html:originalHTML,count:0};
 const sourceHTML=api.linkEncounterActors(scaled.html);
 const placement=extra?.scenario?decorateSuggestedScenario(sourceHTML,extra.scenario,journalMarkup,extra.waterRegion):extra?.suggestedRegion?decorateSuggestedRegion(sourceHTML,extra.suggestedRegion,journalMarkup):api.placeItemLinkInHeader(sourceHTML,itemMarkup,journalMarkup);
 // In standard find cards both links are inside the colored header. If a
 // custom card has a different layout, keep the two links above the card.
 let [link,itemLink,body]=await Promise.all([placement.placed?'':enrich(journalMarkup,{async:true}),placement.placed||!itemMarkup?'':enrich(itemMarkup,{async:true}),enrich(placement.html,{async:true})]);
 // Collapse the entire card body under its existing header, in chat only.
 const template=document.createElement('template');
 template.innerHTML=body;
 const card=template.content.firstElementChild;
 const header=card?.firstElementChild;
 if(header && /background(?:-color)?\s*:/i.test(header.getAttribute('style')||'') && header.nextSibling){
   const details=document.createElement('details');
   const summary=document.createElement('summary');
   summary.style.cssText='display:block;cursor:pointer;list-style:none;padding:0;margin:0';
   const hint=document.createElement('div');
   hint.textContent='▸ Click header to expand / collapse';
   hint.style.cssText='font-size:10px;font-weight:normal;margin-top:5px;color:inherit';
   header.append(hint);
   card.insertBefore(details,header);
   summary.append(header);
   details.append(summary);
   while(details.nextSibling) details.append(details.nextSibling);
   body=template.innerHTML;
 }
 const titleTemplate=document.createElement('template');
 titleTemplate.innerHTML=link;
 for(const a of titleTemplate.content.querySelectorAll('a')){
   a.style.setProperty('font-size','14px','important');
   a.style.setProperty('white-space','normal','important');
   a.style.setProperty('overflow-wrap','anywhere');
   a.style.setProperty('font-weight','bold');
 }
 const title=placement.placed?'':`<div style="font-size:14px;line-height:1.3;font-weight:bold;margin:3px 0;overflow-wrap:anywhere;white-space:normal">${titleTemplate.innerHTML}</div>`;
 const message=await chat(`<div>${search?.html??''}${title}${itemLink}<p>${esc(k)} • ${r.total}${context?' • '+esc(context):''}</p>${placement.fallback??''}${body}${scaled.count?'<p style="font-size:11px"><b>Optional House Rule — Party Scaling:</b> '+esc(extra.scaling.label)+'. Green quantities are suggestions; click original dice once to roll and scale. Unique and conditional groups stay unchanged.</p>':''}${extra?.html??''}</div>`,[search?.roll,r,extra?.roll].flat().filter(Boolean),true);
 record({kind:'result',pool:k,title:x.n,cardId:x.cardId,total:r.total,messageId:message?.id??null,context});await saveExpedition(true);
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
 const x=rows.find(x=>x.l<=r.total&&x.u>=r.total);if(!x||exclude(x))continue;
 // The evaluated workbook roll is authoritative. Do not call t.roll again:
 // Foundry may re-evaluate or filter results, particularly for conditional ranges.
 // The native table is retained as a reference; no existing table is modified.
 const nativeMatch=Array.from(t.results ?? []).some(y=>Number(y.range?.[0])===x.l && Number(y.range?.[1])===x.u);
 if(!nativeMatch) console.warn('Adventure Console: stored table range differs from workbook; using workbook result.',t.name,x.l,x.u);
 let extra=beforeShow?await beforeShow(x,r,t):null;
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
const sortActors=actors=>actors.sort((a,b)=>a.name.localeCompare(b.name));
const partyActors=(actors=null)=>{
 if(expedition.roster!==null&&actors===null&&typeof game.actors?.get==='function'){const controlled=new Map((canvas?.tokens?.controlled??[]).map(t=>[t.actor?.uuid,t.actor]));return sortActors(expedition.roster.map(uuid=>uuid.startsWith('Actor.')?game.actors.get(uuid.slice(6)):controlled.get(uuid)).filter(Boolean));}
 actors??=collectActors();if(expedition.roster!==null){const saved=new Set(expedition.roster);return sortActors(actors.filter(a=>saved.has(a.uuid)));}
 const controlled=new Set((canvas?.tokens?.controlled??[]).map(t=>t.actor?.uuid));
 const assigned=new Set(Array.from(game.users).filter(u=>!u.isGM&&u.character?.id).map(u=>u.character.id));
 return sortActors(actors.filter(a=>a.hasPlayerOwner||assigned.has(a.id)||controlled.has(a.uuid)));
};
const attribute=(a,key)=>{const s=a.system??{};for(const v of [s.attributes?.[key]?.value,s.attributes?.[key]?.total,s.attributes?.[key],s.attribute?.[key]?.value,s[key]?.value,s[key]]){if((typeof v==='number'||typeof v==='string')&&String(v).trim()&&Number.isFinite(Number(v))&&Number(v)>=1&&Number(v)<=20)return Number(v);}return null;};
const vigilant=a=>attribute(a,'vigilant');
const eligibleDiscreet=()=>partyActors().map(a=>{const saved=pcPrefs[pcKey(a)];return {key:pcKey(a),name:a.name,v:Number(saved?.d??attribute(a,'discreet')),mode:saved?.mode??(vigilant(a)===null?'skip':'auto')};}).filter(a=>a.mode!=='skip'&&Number.isInteger(a.v)&&a.v>=1&&a.v<=20).sort((a,b)=>b.v-a.v);
const bestDiscreet=()=>eligibleDiscreet()[0];
const pcStorageKey=`symbaroumAdventureLocalPCPrefsV1:${game.world.id}:${game.user.id}`;
const pcKey=a=>encodeURIComponent(a.uuid).replace(/\./g,'%2E');
let pcLocal={};try{pcLocal=JSON.parse(localStorage.getItem(pcStorageKey)||'{}');}catch(err){console.warn(err);}
let pcPrefs={...(game.user.getFlag(NS,'symbaroumAdventurePCPrefsV1')||{}),...pcLocal};
function savePCSnapshot(snapshot){return game.user.setFlag(NS,'symbaroumAdventurePCPrefsV1',snapshot);}

let pcSave=Promise.resolve();
function persistPCs(root){const next={...pcPrefs};for(const el of root.querySelectorAll('[data-search-actor]')){const raw=el.querySelector('.search-vig').value;const v=Number(raw);const mode=el.querySelector('.search-mode').value;const key=el.dataset.searchActor;const dr=el.querySelector('.search-dis').value,d=Number(dr);next[key]={d:dr===''?'':Number.isInteger(d)&&d>=1&&d<=20?d:(next[key]?.d??''),v:raw===''?'':Number.isInteger(v)&&v>=1&&v<=20?v:(next[key]?.v??''),mode};}if(JSON.stringify(next)===JSON.stringify(pcPrefs))return pcSave;pcPrefs=next;const snapshot={...next};try{localStorage.setItem(pcStorageKey,JSON.stringify(snapshot));}catch(err){console.warn(err);}pcSave=pcSave.catch(()=>{}).then(()=>savePCSnapshot(snapshot)).catch(err=>{console.error(err);ui.notifications.warn('Could not save PC excavation preferences.');});return pcSave;}
const partyRows=()=>partyActors().map(a=>{const saved=pcPrefs[pcKey(a)];const v=saved?.v??vigilant(a),d=saved?.d??attribute(a,'discreet');const mode=saved?.mode??(v===null?'skip':'auto');return `<tr data-search-actor="${esc(pcKey(a))}"><td>${esc(a.name)}</td><td><input class="search-vig" type="number" min="1" max="20" value="${esc(String(v??''))}" placeholder="Enter" style="width:65px"></td><td><input class="search-dis" type="number" min="1" max="20" value="${esc(String(d??''))}" placeholder="Enter" style="width:65px"></td><td><select class="search-mode">${[['auto','Auto Roll'],['pass','Manual Pass'],['fail','Manual Fail'],['skip','Not Searching']].map(([k,label])=>`<option value="${k}" ${mode===k?'selected':''}>${label}</option>`).join('')}</select></td></tr>`;}).join('');
let sectionState={...(game.user.getFlag(NS,'symbaroumAdventureSections')||{})};
delete sectionState.prob; // Removed reference-only panel.
let sectionSave=Promise.resolve();
function sectionOpen(key,defaultOpen){return (sectionState[key]??defaultOpen)?'open':'';}
function persistSections(root){const next={...sectionState};for(const el of root.querySelectorAll('details[data-section]'))next[el.dataset.section]=el.open;if(JSON.stringify(next)===JSON.stringify(sectionState))return sectionSave;sectionState=next;const snapshot={...next};sectionSave=sectionSave.catch(()=>{}).then(()=>game.user.setFlag(NS,'symbaroumAdventureSections',snapshot)).catch(err=>{console.error(err);ui.notifications.warn('Could not save section states.');});return sectionSave;}
/* Adventure Console markup: raw keys remain immutable; only labels are title-cased. */
const titleCase=s=>String(s).split(/(\s+|\/|&)/).map((w,i,a)=>/^\s+$|^[\/&]$/.test(w)?w:((i>0&&i<a.length-1&&/^(a|an|and|as|at|by|for|in|of|on|or|the|to|with)$/i.test(w))?w.toLowerCase():w.replace(/(^|[-–—])([a-z])/g,(_,p,c)=>p+c.toUpperCase()))).join('');
const settingsKey='symbaroumAdventurePreferencesV1',orientationKey='symbaroumAdventureOrientationV1';
const defaults={tab:'Travel',reg:'Bright',hab:'forest',guide:'manual',bush:'1',req:'0',mod:'0',orientationMode:'auto',method:'actors',stationPC:'auto',dis:'',skipStationary:false,lootType:'lootRandom',lootQty:'1',pool:'Books',directQty:'1',filter:'',success:'1',confirmActive:true,confirmExhausted:false,confirmReplacement:true,autoSwitch:false,compact:false,scaleMode:'off',scaleMultiplier:'1',disposition:false,countDays:true,autoConditions:true,conditionSheetDefault:false,scaleSize:''};
const loadPrefs=saved=>{const p={...defaults,...saved};if(!saved?.scaleMode)p.scaleMode=saved?.scaleEncounters?'party':'off';delete p.scaleEncounters;return p;};
let prefs=loadPrefs(game.user.getFlag(NS,settingsKey));
// The two encounter actions are independent; ignore the obsolete checkbox preference.
delete prefs.guarantee;
// Exhausted ruins stay tracked even if an older GM enabled automatic clearing.
delete prefs.autoClear;
if(!['Travel','Excavation','Expedition','GM Tools'].includes(prefs.tab))prefs.tab='Travel';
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
const btn=(act,name,tip='',cls='')=>`<button type="button" data-act="${act}" class="${cls}" title="${esc(tip)}">${esc(name)}</button>`;
const helpPages={location:'01',orientation:'02',actions:'04',ruin:'05',party:'05',station:'05b',treasure:'06',direct:'06',options:'06',expedition:'07',roster:'06',ruinHistory:'07',conditions:'07',history:'07',recent:'06'};
const section=(id,label,body,open=true,summary='')=>`<details class="ac-section" data-section="${id}" ${sectionOpen(id,open)}><summary><span>${esc(label)}</span><span class="ac-summary" id="summary-${id}">${summary}</span><button type="button" class="ac-help" data-help="${helpPages[id]??'01'}" title="Open GM User Guide" aria-label="Help: ${esc(label)}">?</button></summary><div class="ac-body">${body}</div></details>`;
const partySelect=()=>opt([['auto','Automatic — Best Guide'],['manual','Manual Guide'],...partyActors().map(a=>[pcKey(a),a.name])],prefs.guide);
const requiredBushcraft=(reg,hab,req)=>Number(req)||(hab==='Underworld'?3:reg==='Bright'?1:reg==='Wild'?2:3);
const requiredBushcraftLabel=(reg,hab)=>`${['','I','II','III'][requiredBushcraft(reg,hab,0)]} (${hab==='Underworld'?'Underworld':reg+' Davokar'}) — Automatic`;

const bushcraftPenalty=(required,actual)=>Math.max(0,required-actual)===1?3:required-actual>=2?5:0;
function bestOrientationGuide(root){
 const get=id=>root.querySelector('#'+id)?.value??'',req=requiredBushcraft(get('reg'),get('hab'),get('req')),mod=Number(get('mod'));
 return partyActors().map(a=>{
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
const actorThumb=a=>'<img loading="lazy" src="'+esc(a.img||'icons/svg/mystery-man.svg')+'" alt="" style="width:36px;height:36px;object-fit:cover;flex:none">';
const rosterHTML=()=>partyActors().map(a=>'<div class="ac-row">'+actorThumb(a)+'<div class="grow"><b>'+esc(a.name)+'</b><small style="display:block;overflow-wrap:anywhere">'+esc(a.uuid)+'</small></div><button type="button" class="fixed" data-act="rosterOpen" data-id="'+esc(a.uuid)+'">Sheet</button><button type="button" class="fixed" data-act="rosterCopy" data-id="'+esc(a.uuid)+'" title="Copy UUID">UUID</button><button type="button" class="fixed" data-act="rosterRemove" data-id="'+esc(a.uuid)+'">Remove</button></div>').join('')||'<p>No party members. Search to add an Actor.</p>';
const rosterSearchHTML=q=>{q=String(q??'').trim().toLowerCase();if(!q)return '';const actors=collectActors(),selected=new Set(partyActors(actors).map(a=>a.uuid));return sortActors(actors.filter(a=>!selected.has(a.uuid)&&((a.name+' '+a.uuid).toLowerCase().includes(q)))).slice(0,10).map(a=>'<div class="ac-row">'+actorThumb(a)+'<div class="grow"><b>'+esc(a.name)+'</b><small style="display:block;overflow-wrap:anywhere">'+esc(a.folder?.name??'World Actors')+' · '+esc(a.uuid)+'</small></div><button type="button" class="fixed" data-act="rosterAdd" data-id="'+esc(a.uuid)+'">Add</button></div>').join('')||'<p>No matching Actors.</p>';};
const findFamily=/^(Curiosities|Mystical Treasures|Artifacts|Books|Debris|Monster Trophies)(?:$|[ :])/;
const isFindRecord=e=>e.kind==='result'&&(findFamily.test(e.pool??'')||findFamily.test(e.cardId??''));
const ruinsHTML=()=>expedition.ruins.slice().reverse().map(r=>`<div class="ac-row ac-saved-ruin"><div class="grow"><b>${esc(r.site.name)}</b><div class="ac-summary-text ${r.site.remaining===0?'ac-exhausted-text':'ac-remaining-text'}">Day ${r.site.day??0} · ${r.site.remaining===0?'Finds Exhausted':esc(r.site.remaining)+'/'+esc(r.site.total??'?')+' Finds Remaining'}</div></div><div class="ac-saved-ruin-actions">${r.id===expedition.activeRuin?'<b>Active</b>':`<button type="button" class="fixed" data-act="selectRuin" data-id="${esc(r.id)}">Activate</button>`}<button type="button" data-act="removeRuin" data-id="${esc(r.id)}" class="ac-remove-icon ac-destructive" title="Remove Ruin" aria-label="Remove Ruin"><i class="fas fa-trash-can" aria-hidden="true"></i></button></div></div>`).join('')||'<p>No discovered ruins.</p>';
const resultHTML=(recent=false)=>{const list=expedition.history.filter(e=>!recent||e.kind==='result'&&(isFindRecord(e)||/forest|water|Mountain|Underworld|Settlements|Ruins|Vengeful Terrain/i.test(e.pool))).reverse().slice(recent?0:historyPage*20,recent?12:(historyPage+1)*20);return list.map(e=>`<div class="ac-row"><div class="grow"><b>${esc(e.title??e.kind)}</b><div class="ac-summary-text">Day ${e.day} · ${esc(e.pool??e.kind)}${e.total==null?'':' · Roll '+e.total}</div>${e.detail?'<small>'+esc(e.detail.summary??'')+'</small>':''}</div>${e.cardId?`<button type="button" class="fixed" data-card="${esc(e.cardId)}" title="Open journal card">Journal</button>`:''}${e.messageId?`<button type="button" class="fixed" data-chat="${esc(e.messageId)}" title="View original chat result">Chat</button>`:''}</div>`).join('')||'<p>No recorded results.</p>';};
const activeCondition=c=>!!c&&['Active','Recovering'].includes(c.status);
const conditionDisease=type=>['Weak Disease','Moderate Disease','Strong Disease','Spite Sickness'].includes(type);
const sheetAttribute=(type,attr='Strong')=>type==='Spite Sickness'?'cunning':conditionDisease(type)?'strong':String(attr).toLowerCase();
// World Actor UUIDs resolve directly through Foundry's Collection; test/legacy arrays
// still work without materializing a copy of the entire world Actor list.
const actorByUUID=uuid=>{
 if(!/^Actor\.[A-Za-z0-9]+$/.test(uuid??''))return null;
 if(typeof game.actors?.get==='function'){const a=game.actors.get(uuid.slice(6));return a?.uuid===uuid?a:null;}
 for(const a of game.actors??[])if(a.uuid===uuid)return a;
 return null;
};
// Only the verified Symbaroum world Actor schema is writable.
const supportsConditionSheet=(a,type,attr)=>!!(game.system?.id==='symbaroum'&&a&&/^Actor\.[^.]+$/.test(a.uuid??'')&&a.isOwner!==false&&Number.isFinite(a.system?.attributes?.[sheetAttribute(type,attr)]?.temporaryMod)&&Number.isInteger(a.system?.attributes?.[sheetAttribute(type,attr)]?.total)&&a.effects&&typeof a.createEmbeddedDocuments==='function'&&typeof a.updateEmbeddedDocuments==='function'&&typeof a.deleteEmbeddedDocuments==='function');
const actorOptions=(actors,value='')=>opt([['','Choose Character Sheet…'],...actors.map(a=>[a.uuid,a.name+' (UUID: '+a.uuid+')'])],value);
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
 return `<div style="display:flex;align-items:center;gap:7px;margin-bottom:5px;"><img src="${esc(img)}" alt="${esc(name)}"${hover} style="width:40px;height:40px;object-fit:cover;flex:0 0 40px;border:1px solid #aa8a5c;border-radius:3px;"><div style="min-width:0;overflow-wrap:anywhere;"><b><span${hover}>${label}</span> — ${esc(c.type)} · Day ${c.day}</b></div></div>`;
}
const conditionLossChoices=c=>c?.status==='Active'?(c.type==='Strong Disease'?[1,2]:c.type==='Weak Disease'?[0,1]:['Moderate Disease','Spite Sickness'].includes(c.type)?[0,1,2]:[]):[];
const conditionsHTML=()=>{const partyIds=new Set(partyActors().map(a=>a.uuid));return expedition.conditions.map(c=>{
 const active=activeCondition(c);
 const losses=conditionLossChoices(c),allowManual=losses.length>0;
 const pendingLoss=losses.includes(c.pendingLoss)?c.pendingLoss:null;
 const id=esc(c.id),name=esc(c.name);
 return `<div class="ac-notice ac-condition-card">
 <b class="ac-condition-name">${name} — ${esc(c.type)}</b>
 <div class="ac-summary-text">Day ${c.day} · ${esc(c.attribute||'GM tracked')}${c.score==null?'':' '+c.score+' / '+c.initial} · ${c.status}${c.actorUuid&&!partyIds.has(c.actorUuid)?' · Not in party (automatic progression paused)':''}</div>
 ${c.sheetLink?`<small class="ac-summary-text">${esc(c.sheetWarning||'Linked Actor: '+c.sheetLink.actorName+' · '+c.attribute+' −'+Math.max(0,c.initial-c.score))}</small>`:''}
 ${c.notes?`<small class="ac-condition-notes">${esc(c.notes)}</small>`:''}
 ${c.toughnessDamage?`<div class="ac-summary-text"><b>Daily Toughness Damage:</b> ${toughnessSummary(c)} · Toughness ${esc((c.toughnessDamage.apply?actorByUUID(c.actorUuid)?.system?.health?.toughness?.value:c.toughnessCurrent)??c.toughnessCurrent??'—')} / ${esc((c.toughnessDamage.apply?actorByUUID(c.actorUuid)?.system?.health?.toughness?.max:c.toughnessMax)??c.toughnessMax??'—')} · Last damage ${esc(c.lastToughness??'—')} · Total damage ${esc(c.totalToughness??0)}</div>`:''}
 ${c.status==='Active'?`<button type="button" data-act="editCondition" data-id="${id}">Edit Condition</button>`:''}
 <div class="ac-condition-actions">
 ${active?`${prefs.autoConditions&&(!c.actorUuid||partyIds.has(c.actorUuid))?'':`<button type="button" data-act="conditionDay" data-id="${id}" title="Advance this condition by one day and resolve its progression without advancing the expedition day.">Advance Day</button>`}
 ${allowManual?`<div class="ac-condition-manual" role="group" aria-label="Manual daily loss for ${name}"><select data-condition-loss="${id}" aria-label="Next Day Outcome" title="Automatic Roll is the default. Choose a manual loss and click Queue Loss to save it for the next day."><option value="auto"${pendingLoss===null?' selected':''}>Automatic Roll</option>${losses.map(n=>`<option value="${n}"${n===pendingLoss?' selected':''}>Manual Loss: ${n}</option>`).join('')}</select><button type="button" data-act="conditionManual" data-id="${id}" title="Save this loss for the next day without advancing time">Queue Loss</button></div>${pendingLoss===null?'':`<span class="ac-summary-text"><b>Next Day: Loss ${pendingLoss}</b></span><button type="button" data-act="conditionClearLoss" data-id="${id}" title="Discard the saved override and roll normally">Restore Automatic Roll</button>`}`:''}
 <button type="button" data-act="conditionRecover" data-id="${id}">Mark Recovered</button>`:''}
 <button type="button" data-act="conditionRemove" data-id="${id}">Remove</button>
 </div></div>`;
}).join('')||'<p>No tracked conditions.</p>';};
const caps=()=>site?.total??site?.remaining??'';
// The Travel and Excavation panels share the same status but have separate actions.
const ruinCard=(s,travel=false)=>{
 if(!s)return '';
 const exhausted=s.remaining===0;
 return `<div class="ac-ruin-card ${exhausted?'exhausted':''}"><i class="fas fa-landmark" aria-hidden="true"></i><div class="ac-ruin-text"><div class="ruin-name">${esc(s.name)} — <span class="status">${exhausted?'Finds Exhausted':'Finds Remain'}</span></div><div class="ac-summary-text">${esc(s.region??'Unknown Region')} Davokar • ${esc(titleCase(s.habitat??'Unknown Habitat'))} • Day ${s.day??0} • ${s.remaining}/${s.total??'?'} Finds Remaining</div></div><div class="ac-ruin-actions">${travel?`<button type="button" data-ui="goExcavation" title="Open Excavation">Excavate</button>`:''}<button type="button" data-act="clearRuin" class="ac-icon" title="Clear Ruin" aria-label="Clear Ruin"><i class="fas fa-trash-can"></i></button></div></div>`;
};
const ATTRS=['Accurate','Cunning','Discreet','Persuasive','Quick','Resolute','Strong','Vigilant'];
const conditionForm=()=>`<div class="ac-grid"><label>Character<select id="condName">${actorOptions(partyActors().filter(validConditionActor))}</select><span id="condPortrait"></span></label><label>Condition<select id="condType">${opt([['Weak Disease','Weak Disease'],['Moderate Disease','Moderate Disease'],['Strong Disease','Strong Disease'],['Spite Sickness','Spite Sickness'],['Glint Infestation','Glint Infestation'],['Spite Infestation','Spite Infestation'],['Other','Other / GM Tracked']],'Weak Disease')}</select></label><div class="ac-span ac-grid"><label>Test Attribute<select id="condTest">${simple(['None',...ATTRS],'Strong')}</select></label><label>Test Modifier<input id="condMod" type="number" value="0" min="-20" max="20"></label></div><div class="ac-span ac-notice"><label><input type="checkbox" id="condAffectsAttr" checked>Affects Attribute</label><div id="condAttrFields" class="ac-grid"><label>Affected Attribute<select id="condAttr">${simple(ATTRS,'Strong')}</select></label><label>Current Attribute Score<input id="condScore" type="number" min="0" max="20"></label><label id="condLossField">Attribute Loss<input id="condLoss" value="1" placeholder="1 or 1d4"></label><label id="condLossTriggerField">Apply Loss On<select id="condLossTrigger">${opt([['fail','Failed Test'],['daily','Every Active Day']],'fail')}</select></label></div></div><div class="ac-span ac-notice"><label><input type="checkbox" id="condAffectsTough">Affects Toughness</label><div id="condToughFields" class="ac-grid" hidden><label>Current Toughness<input id="condToughNow" type="number" readonly></label><label>Maximum Toughness<input id="condToughMax" type="number" readonly></label><label>Toughness Loss<input id="condToughLoss" value="1d4" placeholder="2 or 1d4"></label><label>Apply Loss On<select id="condToughTrigger">${opt([['daily','Every Active Day'],['fail','Failed Test']],'daily')}</select></label></div></div><label class="ac-span">Notes / Treatment / Deadline<input id="condNotes"></label></div><label><input id="condApplySheet" type="checkbox" ${checked(prefs.conditionSheetDefault)}>Apply to Character Sheet</label>${btn('addCondition','Add Condition')}${btn('cancelConditionEdit','Cancel Edit')}`;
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
.ac #conditionList{display:grid;gap:6px;min-width:0;max-width:100%}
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
</style>
<div class="ac-header"><span id="expeditionDayTop" class="grow" style="margin-right:auto"></span><button type="button" data-ui="compact" class="ac-icon" title="Toggle Compact Mode" aria-label="Toggle Compact Mode"><i class="fas fa-compress"></i></button><button type="button" data-ui="expand" class="ac-icon" title="Expand All" aria-label="Expand All"><i class="fas fa-angles-down"></i></button><button type="button" data-ui="collapse" class="ac-icon" title="Collapse All" aria-label="Collapse All"><i class="fas fa-angles-up"></i></button></div>
<nav class="ac-tabs" role="tablist" aria-label="Adventure Console">
${['Travel','Excavation','Expedition','GM Tools'].map(t=>`<button type="button" data-tab="${t}" role="tab" aria-selected="${prefs.tab===t}">${t}${t==='Excavation'?'<span id="excavationBadge" class="ac-badge" hidden></span>':''}</button>`).join('')}
</nav>
${section('location','Region and Habitat',`<div class="ac-grid">${sel('reg',[['Bright','Bright Davokar'],['Wild','Wild Davokar'],['Dark','Dark Davokar']],prefs.reg)}${sel('hab',[['forest','Forest'],['water','Water'],['Mountain','Mountain'],['Underworld','Underworld']],prefs.hab)}</div>`,true)}
<div data-panel="Travel" class="ac-panel" ${prefs.tab==='Travel'?'':'hidden'}>
${section('orientation','Orientation Test',`<div class="ac-grid">
${field('guide','Guide',`<select id="guide">${partySelect()}</select>`)}
${field('vig','Vigilant',inp('vig',prefs.guide==='manual'?prefs.manualVig:guideVigilant,'type="number" min="1" max="20"'))}
${field('bush','Bushcraft',sel('bush',[['0','None / Ineligible'],['1','I'],['2','II'],['3','III']],prefs.guide==='manual'?prefs.manualBush:prefs.bush))}
${field('req','Required Bushcraft',sel('req',[['0',requiredBushcraftLabel(prefs.reg,prefs.hab)],['1','I — GM Override'],['2','II — GM Override'],['3','III — GM Override']],prefs.req))}
<div class="ac-span">${field('mod','Orientation Modifier',sel('mod',[['3','+3 — Excellent Maps'],['2','+2 — Familiar Territory'],['0','0 — Normal Conditions'],['-2','−2 — Heavy Rain'],['-3','−3 — Dense Fog'],['-5','−5 — Extremely Difficult Conditions']],prefs.mod))}</div>
<div class="ac-span">${field('orientationMode','Orientation Resolution',sel('orientationMode',[['auto','Automatic — Roll 1d20'],['pass','Manual — Pass'],['great','Manual — Pass by 5+'],['fail','Manual — Fail']],prefs.orientationMode))}</div>
</div><div id="orientationTarget" class="ac-notice" aria-live="polite"></div>${btn('resetOrient','Clear Recorded Orientation','Clear the pending result and choose a new Orientation test.','ac-reset')}`,false)}
<div id="orientationStatus" class="ac-notice" hidden></div>
${btn('daily','Run Full Travel Day','Resolve Orientation (or reuse recorded result), misfortune if required, then Daily Events and all follow-ups.','ac-primary')}
<div class="ac-grid" style="margin-top:4px">${btn('orient','Orientation Only','Record Orientation and resolve any triggered misfortune once.')}${btn('master','Daily Events Only','Use the recorded Orientation benefit or baseline; resolve all follow-ups without rerolling Orientation.')}</div>
<div id="travelRuin"></div><div id="encounterPreview" class="ac-summary-text"></div>
${section('actions','Standalone Actions',`<div class="ac-grid">${btn('habitat','Check for Encounter','Roll the habitat normally, allowing No Encounter; suggest a scenario for each resulting encounter.')}${btn('scene','Generate Encounter','Guarantee an encounter by excluding No Encounter.')}${btn('ruin','Generate Ruin','Track a new ruin and initialize maximum finds.')}${btn('terrain','Generate Special Terrain','Roll regional terrain and all required follow-ups.')}${btn('mis','Generate Misfortune','Roll regional misfortune and explicit follow-ups.')}${btn('vengeful','Generate Vengeful Terrain','Generate the elemental manifestation and highlight the selected region.')}</div>`,true)}
</div>
<div data-panel="Excavation" class="ac-panel" ${prefs.tab==='Excavation'?'':'hidden'}>
<div id="excavationRuin"></div>
${section('ruin','Ruin Details',`<div class="ac-bar"><div id="ruinProgress"></div></div><div id="ruinDetails" class="ac-summary-text"></div><label for="newCap">Maximum Site Finds</label><div class="ac-row">${inp('newCap',caps(),'type="number" min="0" step="1" class="grow"')}${btn('cap','Adjust Maximum Finds','Set the site total (remaining for a legacy site) while preserving recovered finds.','fixed')}</div>`,false)}
${section('party','Search Party',`<div class="ac-row ac-mode"><button type="button" data-method="actors" aria-pressed="${prefs.method==='actors'}">Roll PC Tests</button><button type="button" data-method="manual" aria-pressed="${prefs.method==='manual'}">Enter Successes</button></div><div id="manualFields" ${prefs.method==='manual'?'':'hidden'}>${field('success','Successful Vigilant Tests',inp('success',prefs.success,'type="number" min="0" max="30" step="1"'))}<button type="button" data-ui="editParty" style="width:100%;margin-top:3px">Edit Participating PCs</button></div><div id="partyFields" ${prefs.method==='manual'?'hidden':''}><table class="ac-party"><thead><tr><th>PC</th><th>Vig.</th><th>Disc.</th><th>Resolution</th></tr></thead><tbody id="partyRows">${partyRows()}</tbody></table>${btn('refreshParty','Refresh Party and Scores','Read current player characters and selected tokens from Foundry.').replace('<button','<button style="width:100%"')}</div><label><input id="sparse" type="checkbox" ${checked(site?.sparse)}>Sparse with Treasure</label>`,true)}
${section('station','Stationary Discreet Test',`<select id="stationPC"></select><div id="manualDiscField" hidden>${field('dis','Discreet Target',inp('dis',prefs.dis,'type="number" min="1" max="20" placeholder="1–20"'))}</div><div class="ac-compact"><span id="stationPreview"></span></div>${btn('stationary','Manual Stationary Discreet Test','Run an additional test without advancing the search day. A failure triggers an Encounter Check (which can return No Encounter).')}`,true)}
<div class="ac-search-day-options" style="margin:6px 0"><label><input id="autoStationary" type="checkbox" ${checked(!prefs.skipStationary)}>Automatically Roll Stationary Discreet Tests</label><small id="stationAutomaticStatus" style="display:block;padding-left:20px">${prefs.skipStationary?'Automatic tests disabled. Manual tests remain available.':'Automatic checks from Day 2 onward.'}</small></div>
${btn('searchDay','Resolve Search Day','Resolve the configured search method and automatic stationary check if enabled, then advance the tracked excavation day.','ac-primary')}
</div>
<div data-panel="Expedition" class="ac-panel" ${prefs.tab==='Expedition'?'':'hidden'}>
${section('expedition','Expedition Day',`<div class="ac-grid">${field('expDay','Completed Travel Days',inp('expDay',expedition.day,'type="number" min="0" step="1"'))}${btn('setDay','Set Day Count','Does not change excavation days or roll events.')}</div><label><input id="countDays" type="checkbox" ${checked(prefs.countDays)}>Count Completed Travel Days Automatically</label><div class="ac-row ac-inline-buttons">${btn('advanceDay','Advance Day Manually')}${btn('resetDay','Reset Day Count','Reset only the completed travel-day count.','ac-destructive')}</div>`,true)}
${section('ruinHistory','Discovered Ruins',`<div id="ruinHistoryList"></div><div class="ac-row ac-inline-buttons ac-history-actions">${btn('undoRuin','Undo Last Clear or Switch','Restore previous active site without reversing awards.')}${btn('clearRuins','Clear All Ruins','Permanently remove every saved ruin, including the active ruin.','ac-destructive')}</div>`,true)}
${section('conditions','Diseases and Infestations',`<label><input id="autoConditions" type="checkbox" ${checked(prefs.autoConditions)}>Automatically Resolve Conditions Each Day</label><small id="autoConditionsNote"></small><div id="conditionList">${conditionsHTML()}</div><button type="button" data-tab="GM Tools">Manage Party Roster</button>${conditionForm()}<div class="ac-row ac-inline-buttons ac-history-actions">${btn('clearRecovered','Clear Recovered','Remove only recovered conditions.','ac-destructive')}${btn('clearConditions','Clear All Conditions','Remove all tracked conditions without changing Actor sheets.','ac-destructive')}</div>`,false)}
${section('history','Expedition History',`<div class="ac-row ac-inline-buttons ac-history-actions">${btn('exportHistory','Export Expedition Record','Download your saved expedition before clearing history.')}${btn('clearFinds','Clear Finds History','Remove recorded finds only, preserving other activity and excavation progress.','ac-destructive')}${btn('clearHistory','Clear All History','Clear all recorded history and Recent Results after confirmation.','ac-destructive')}</div><div id="historyStats"></div><div id="historyList"></div><div class="ac-row">${btn('historyPrev','Previous')}${btn('historyNext','Next')}${btn('historyArchives','View Archives')}${btn('clearArchives','Clear Archives','Permanently remove archived history after confirmation.','ac-destructive')}</div><small>20 entries per page. Older entries are archived automatically in GM-only journals. Export includes active and archived records.</small>`,false)}
</div>
<div data-panel="GM Tools" class="ac-panel" ${prefs.tab==='GM Tools'?'':'hidden'}>
${section('roster','Party Roster',`<div id="rosterMode" class="ac-summary-text"></div><label>Find and Add Character<input id="rosterSearch" type="search" placeholder="Actor name or UUID"></label><div id="rosterDrop" class="ac-notice">Drop a world Actor here to add to the party</div><div id="rosterResults"></div><div id="rosterList"></div>${btn('autoRoster','Use Automatic Party')}`,false)}
${section('treasure','Treasure Generation',`<div class="ac-grid">${field('lootType','Find Type',sel('lootType',[['lootRandom','Random Finds'],['lootCuriosities','Curiosities'],['lootMystical','Mystical Treasures'],['lootArtifacts','Artifacts'],['lootBooks','Books'],['lootDebris','Debris']],prefs.lootType))}${field('lootQty','Quantity or Dice Formula',inp('lootQty',prefs.lootQty,'type="text"'))}</div>${btn('loot','Generate Treasure','Standalone draws do not alter the tracked ruin.','ac-primary')}`,true)}
${section('direct','Direct Tables',`<input id="poolFilter" type="search" value="${esc(prefs.filter)}" placeholder="Search Tables" aria-label="Search Tables"><div class="ac-grid" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr)">${field('pool','Roll Table',`<select id="pool">${poolOptions(prefs.filter)}</select>`)}${field('directQty','Quantity',inp('directQty',prefs.directQty,'type="text"'))}</div>${btn('direct','Draw Selected Table','Draw directly, without procedural follow-ups except for tracked ruins.','ac-primary')}`,true)}
${section('recent','Recent Results',`<div id="recentList"></div>`,false)}
${section('options','Options',`<div class="ac-ops" style="display:grid"><b>Ruin Management</b>
${[['confirmActive','Confirm Clearing a Ruin with Finds Remaining'],['confirmExhausted','Confirm Clearing a Ruin with Finds Exhausted'],['confirmReplacement','Confirm Replacing a Ruin with Finds Remaining'],['autoSwitch','Automatically Switch to Excavation When a Ruin Is Discovered'],['compact','Compact Mode'],['disposition','Suggest Disposition for Suitable Encounters']].map(([k,l])=>`<label><input type="checkbox" id="${k}" ${checked(prefs[k])}>${l}</label>`).join('')}${field('scaleMode','Encounter Scaling (Optional House Rule)',sel('scaleMode',[['off','Disabled'],['party','Scale by Party Size'],['custom','Custom Multiplier']],prefs.scaleMode))}<div id="scalePartyField">${field('scaleSize','Party Size Override (1–30)',inp('scaleSize',prefs.scaleSize,'type="number" min="1" max="30" placeholder="Use Saved Party"'))}</div><div id="scaleCustomField">${field('scaleMultiplier','Custom Multiplier (0.1–10)',inp('scaleMultiplier',prefs.scaleMultiplier,'type="number" min="0.1" max="10" step="any"'))}</div><small id="scalePreview"></small><b>Diseases and Infestations</b><label><input id="conditionSheetDefault" type="checkbox" ${checked(prefs.conditionSheetDefault)}>Apply Conditions to Character Sheets by Default</label><small>New eligible conditions only; override individually. Existing conditions are not changed.</small></div><div class="ac-row ac-inline-buttons ac-history-actions">${btn('resetExpedition','Reset Expedition','Choose which saved expedition records to reset. No installed documents or awards are deleted.','ac-destructive')}</div>`,false)}
</div><div id="recoveryBox" class="ac-notice warn" hidden><b>Interrupted Operation</b><p id="recoverySummary"></p><div class="ac-row ac-inline-buttons">${btn('resume','Resume Operation')}${btn('discard','Discard Recovery')}</div></div><p id="status" role="status" aria-live="polite"></p></div>`;
const prefTextIds=['reg','hab','guide','bush','req','mod','orientationMode','stationPC','dis','lootType','lootQty','pool','directQty','success','scaleMode','scaleSize','scaleMultiplier'];
const prefCheckIds=['confirmActive','confirmExhausted','confirmReplacement','autoSwitch','compact','disposition','countDays','autoConditions','conditionSheetDefault'];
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
 const value=!!await foundry.applications.api.DialogV2.confirm({window:{title},content,rejectClose:false});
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
 if(!await confirmAction(title,`<p>Permanently clear <b>${count} recorded ${count===1?'entry':'entries'}</b> from active Expedition History and Recent Results? Archived history is not changed.</p><p>Export Expedition Record first if you want an archive. ${findsOnly?'Other activity records, ':''}travel days, party roster, saved ruins and remaining finds, and tracked conditions will not change.</p>${cleanupPreserves}`))return false;
 await commitCleanup({...expedition,history:findsOnly?expedition.history.filter(e=>!isFindRecord(e)):[]});
 return true;
}
async function removeRuins(ruinId=null){
 requireCleanupReady();
 const removed=ruinId===null?expedition.ruins:expedition.ruins.filter(r=>r.id===ruinId);
 if(!removed.length)return false;
 const all=ruinId===null,ids=new Set(removed.map(r=>r.id)),active=ids.has(expedition.activeRuin);
 if(!await confirmAction(all?'Clear All Ruins?':'Remove Ruin?',`<p>Permanently remove ${all?`<b>${removed.length} saved ruin records</b>`:'<b>'+esc(removed[0].site.name)+'</b>'}? Associated excavation progress cannot be restored by Undo.${active?' This also removes the active ruin from Excavation.':''}</p><p>Expedition History, other records and past finds are preserved. Export first if you want an archive.</p>${cleanupPreserves}`))return false;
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
 if(!await confirmAction('Reset Day Count?',`<p>Reset completed travel days from <b>${expedition.day}</b> to zero? Saved ruins, excavation days and historical entries will not change.</p>`))return false;
 await commitCleanup({...expedition,day:0});
 return true;
}
const resetSections=[['day','Travel Day Count'],['ruins','Saved Ruins (including the active ruin)'],['history','Expedition History (including Recent Results)'],['conditions','Diseases and Infestations'],['roster','Party Roster (restore automatic party)']];
function resetCount(key){return key==='day'?expedition.day:key==='roster'?(expedition.roster===null?'Automatic':expedition.roster.length+' saved PCs'):expedition[key].length;}
function bindResetSelection(html){
 const root=html?.[0]??html;
 const master=root?.querySelector('input[name="ac-reset-all"]');
 if(!master)return;
 const choices=Array.from(root.querySelectorAll('input[name="ac-reset-section"]'));
 const sync=()=>{
   const count=choices.filter(el=>el.checked).length;
   master.checked=choices.length>0&&count===choices.length;
   master.indeterminate=count>0&&count<choices.length;
 };
 master.addEventListener('change',()=>{for(const el of choices)el.checked=master.checked;sync();});
 for(const el of choices)el.addEventListener('change',sync);
 sync();
}
function chooseResetSections(){
 return new Promise(resolve=>{
   const dialog=new Dialog({title:'Reset Expedition',content:`<p>Select only the expedition records you want to reset. Nothing is selected by default.</p><label style="display:flex;align-items:center;gap:6px;font-weight:bold;border-bottom:1px solid #888;padding-bottom:7px;margin-bottom:7px"><input type="checkbox" name="ac-reset-all"><span>Select All</span></label><div style="display:grid;gap:7px">${resetSections.map(([key,label])=>`<label style="display:flex;align-items:flex-start;gap:6px"><input type="checkbox" name="ac-reset-section" value="${key}"><span>${esc(label)} — ${esc(resetCount(key))}</span></label>`).join('')}</div><p>Export Expedition Record first to keep an archive.</p>${cleanupPreserves}`,buttons:{cancel:{label:'Cancel',callback:()=>resolve(null)},next:{label:'Continue',callback:html=>resolve(Array.from((html?.[0]??html).querySelectorAll('input[name="ac-reset-section"]:checked')).map(el=>el.value))}},default:'cancel',render:bindResetSelection,close:()=>resolve(null)},{width:440});
   dialog.render(true);
 });
}
async function resetExpedition(keys){
 requireCleanupReady();
 const selected=new Set(Array.isArray(keys)?keys:[]);
 const chosen=resetSections.filter(([key])=>selected.has(key));
 if(!chosen.length)return false;
 if(selected.has('conditions')&&expedition.conditions.some(c=>c.sheetLink))throw Error('Uncheck Apply to Character Sheet for linked conditions before resetting condition records.');
 if(!await confirmAction('Reset Selected Expedition Records?',`<p>The following records will be reset:</p><ul>${chosen.map(([key,label])=>'<li>'+esc(label)+' — '+esc(resetCount(key))+'</li>').join('')}</ul><p>Unselected records, the module settings and per-character overrides will be preserved. Clear the recorded Orientation separately if starting a new day.</p>${cleanupPreserves}`))return false;
 const next={...expedition};
 if(selected.has('day'))next.day=0;
 if(selected.has('ruins')){next.ruins=[];next.activeRuin=null;next.undo=null;}
 if(selected.has('history'))next.history=[];
 if(selected.has('conditions'))next.conditions=[];
 if(selected.has('roster'))next.roster=null;
 await commitCleanup(next,selected.has('ruins')?null:site);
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
   await chat(`<div style="border-top:3px double #806444;border-bottom:3px double #806444;padding:8px 4px;margin:4px 0;text-align:center"><div style="background:#594d38;color:#fff;padding:5px;font-weight:bold;letter-spacing:1px">◆ START OF TRAVEL DAY ◆</div><p style="margin:8px 0 4px;font-weight:bold">${esc(location)}</p><p style="margin:4px 0">${esc(detail)}</p></div>`);
 };
 const orient=async()=>{progress('Resolving Orientation…');validateOrientation();const b=num('bush'),req=requiredBushcraft(reg,hab,val('req')),short=Math.max(0,req-b),pen=bushcraftPenalty(req,b),target=num('vig')+num('mod')-pen,autoName=val('guide')==='auto'?root.querySelector('#guide').dataset?.autoName:'';if(!b){const search=await orientationBanner(true,'Master Daily Events','No eligible guide — no Orientation die rolled.');return {fail:true,key:'Master Daily Events',search};}const mode=val('orientationMode');if(mode!=='auto'){const fail=mode==='fail',key=fail||short?'Master Daily Events':mode==='great'?'Orientation Success 5+':'Orientation Success';const search=await orientationBanner(fail,key,`Orientation (GM manual override${autoName?' — '+autoName:''}): ${fail?'failure':mode==='great'?'pass by 5+':'pass (0–4)'}; ${key}${short&&!fail?' (underqualified guide)':''}. No Orientation die rolled.`);return {fail,key,search};}const r=await roll('1d20'),margin=target-r.total,fail=margin<0,key=fail||short?'Master Daily Events':margin>=5?'Orientation Success 5+':'Orientation Success';const search=await orientationBanner(fail,key,`Orientation${autoName?' — '+autoName:''}: ${r.total} vs ${target} (Vigilant ${num('vig')}, GM modifier ${num('mod')>=0?'+':''}${num('mod')}, Bushcraft penalty ${pen}); margin ${margin}; ${fail?'failure':key}`,r);return {fail,key,search};};
 const ruin=async(context='',search=null,reportSkip=true)=>{if(site?.remaining>0&&prefs.confirmReplacement){const ok=await confirmAction('Replace Tracked Ruin?',`<p><b>${esc(site.name)}</b> has ${site.remaining} finds remaining. Discover a new ruin and switch the active site? Its existing progress will be saved in Expedition.</p>`);if(!ok){if(reportSkip)await note('Ruin discovery skipped — existing tracked ruin retained.');return null;}}const result=await draw('Ruins',{context,search,beforeShow:async x=>{const next={name:x.n,cap:x.cap,remaining:null,day:0,sparse:false,region:reg,habitat:hab};const r=await initializeSite(next);await activateSite(next);const capHTML=plainRolls(x.html).replace(/(<strong[^>]*>Maximum finds — GM only<\/strong>[\s\S]*?<div style="font-weight:bold;font-size:14px;">)[\s\S]*?(<\/div>)/i,(_,before,after)=>before+esc(String(site.total))+after);return {html:`<p style="margin:6px 0 0"><b>Maximum Finds: ${site.total} | Remaining: ${site.remaining}</b></p>`,roll:r,cardHtml:capHTML};}});if(site&&prefs.autoSwitch){prefs.tab='Excavation';await savePrefs();}return result;};
 const corruption=async (count,region=reg)=>{await draw(regional('Corrupted Nature Forms',region));const seen=new Set();let vir=false;for(let i=0;i<count;i++){const x=await draw('Corrupted Nature dangers',{exclude:x=>seen.has(x.l)||(vir&&x.family==='Virulent Corruption')});seen.add(x.l);if(x.family==='Virulent Corruption')vir=true;}await note('One corruption zone; stagger creature waves by 1d6+5 turns, weakest first.');};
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
 const terrain=async()=>{
   const key=regional('Special Terrain');let trigger=null;
   const x=await draw(key,{beforeShow:async(result,r)=>{
     if(!/^Vengeful Terrain$/i.test(result.n))return null;
     trigger=await triggerSummary(key,result,r,'Special Terrain · '+reg+' Davokar');return {defer:true};
   }});
   if(trigger)await vengeful(trigger);
   if(/corrupted nature/i.test(x.n)){zone=true;await corruption(/severely/i.test(x.n)?5:/slightly/i.test(x.n)?1:3);}
   return x;
 };
 const habitat=async(required,context,search=null,location={region:reg,habitat:hab})=>{
   const {region,habitat:localHab}=location, key=['forest','water'].includes(localHab)?region+' '+localHab:localHab;
   const rows=DATA[key],min=required?rows[0].u+1:undefined;
   // Roll one suggestion per actual scene, whether raw or required, and attach that die
   // to the same message as the habitat roll. A roll-twice wrapper is not a scene.
   const suggest=scene=>encounterSuggestion(scene,key);
   const x=await draw(key,{min,context,search,beforeShow:suggest});let scenes=[x];
   if(/roll twice/i.test(x.n)){
     scenes=[];const seen=new Set();
     for(let i=0;i<2;i++){const next=await draw(key,{min:rows[0].u+1,exclude:r=>/roll twice/i.test(r.n)||seen.has(r.l),context:'Additional compatible scene',beforeShow:suggest});seen.add(next.l);scenes.push(next);}
   }
   for(const sc of scenes){
     if(/corrupted nature/i.test(sc.n)&&!zone){zone=true;await corruption(region==='Bright'?1:region==='Wild'?3:5,region);}
   }
   return x;
 };
 const misfortune=async(search=null)=>{
   const key=regional('Misfortunes'),triggers=new Map();
   const autoCard=async(x,r,prior=null,detail='')=>{
     if(x.n==='Lair of Evil'){
       triggers.set(x.l,await triggerSummary(key,x,r,'Misfortune · '+reg+' Davokar'+detail,prior));return {defer:true};
     }
     return x.n==='From Bad to Worse'?{cardHtml:plainRolls(x.html),html:'<p><b>Explicit follow-up rolled automatically; see the following cards.</b></p>'}:null;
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
 };
 const requireStationaryTarget=()=>{const best=Object.hasOwn(root,'stationarySnapshot')?root.stationarySnapshot:selectedDiscreet(root),target=best?.v;if(!Number.isInteger(target)||target<1||target>20)throw Error('No valid Discreet target. Set a searching PC’s Discreet or enter a manual override.');return best;};
 const stationary=async(tester=null)=>{const manual=tester===null,heading=manual?'MANUAL STATIONARY DISCREET':'STATIONARY DISCREET';if(!site)throw Error('Generate a ruin first.');const location=await siteContext(),best=tester??requireStationaryTarget(),target=best.v;const r=await roll('1d20'),pass=r.total<=target;const detail=esc(`${best?.name?best.name+' — ':''}${r.total} vs ${target}`);const banner=pass?`<div style="background:#285b3b;color:white;padding:8px;border-radius:4px;font-weight:bold"><div>${heading} — SUCCESS</div><div style="margin-top:4px;font-weight:normal">${detail}</div></div>`:`<div style="background:#704522;color:#fff;border:1px solid #a77943;border-left:5px solid #d6a65e;padding:8px;border-radius:4px;margin-bottom:6px"><div style="font-weight:bold;letter-spacing:.5px">⚠ ${heading} — FAILURE</div><div style="margin-top:4px">${detail}</div><div style="font-size:11px;margin-top:4px">Habitat encounter check triggered</div></div>`;if(pass)await chat(banner,r);else await habitat(false,manual?'Manual Stationary Discreet Test':'Automatic Stationary Discreet Test',{html:banner,roll:r},location);return !pass;};
 const startSearchDay=async({participants=null,manualSuccesses=null}={})=>{
   progress('Resolving Search Day…');
   const day=(site.day??0)+1;
   // Validate the required target before announcing a day that cannot proceed.
   const tester=day>=2&&!prefs.skipStationary?requireStationaryTarget():null;
   const party=participants!==null?`${participants} ${participants===1?'PC':'PCs'} searching`:`${manualSuccesses} successful Vigilant ${manualSuccesses===1?'test':'tests'} entered`;
   await chat(`<div style="border-top:3px double #806444;border-bottom:3px double #806444;padding:8px 4px;margin:4px 0;text-align:center"><div style="background:#594d38;color:#fff;padding:5px;font-weight:bold;letter-spacing:1px">◆ START OF SEARCH DAY ${day} ◆</div><p style="margin:8px 0 4px;font-weight:bold">${esc(site.name)}</p><p style="margin:4px 0;font-weight:bold">${site.remaining} ${site.remaining===1?'find':'finds'} remaining · ${party}</p>${tester?'<p style="margin:4px 0;color:#704522">Stationary Discreet test required.</p>':day>=2&&prefs.skipStationary?'<p style="margin:4px 0">Automatic Stationary Discreet test skipped (GM preference).</p>':''}</div>`);
   const stationaryFailed=tester?await stationary(tester):false;
   site.day=day;
   await saveSite();
   return stationaryFailed;
 };
 const sparsePass=async()=>!site?.sparse||(await roll('1d2')).total===1;
 const debris=async(name='',search=null,region=reg,findRoll=null)=>{const a=await roll('1d10');const x=await game.modules.get(NS).api.getCardForConsole('Debris:salvage');x.html=x.html.replace('[[/roll 1d10]]',esc(a.total));await show('Debris',x,findRoll??a,null,`${region} Davokar${name?' • Discovered by '+name:''}`,search,findRoll?{roll:a}:null);};
 const find=async(name='',search=null,region=reg)=>{
   const r=await roll('1d20'),v=r.total,[d,c,m]=region==='Bright'?[5,15,19]:region==='Wild'?[4,13,18]:[2,11,18],k=v<=d?'Debris':v<=c?'Curiosities':v<=m?'Mystical Treasures':'Artifacts';
   if(k==='Debris'){await debris(name,search,region,r);
   }else await draw(k,{context:`${region} Davokar • Find type ${v}${name?' • Discovered by '+name:''}`,search:{...search,roll:[...(Array.isArray(search?.roll)?search.roll:search?.roll?[search.roll]:[]),r]}});
 };
 const validateQuantityFormula=f=>{const m=f.match(/^(\d*)d(\d+)(?:[+-]\d+)?$/i);if(m&&(Number(m[1]||1)<1||Number(m[1]||1)>100||Number(m[2])<1||Number(m[2])>10000))throw Error('Use 1–100 dice, with 1–10,000 sides each.');};
 const quantityHeader=(i,n,f,r)=>({html:`<p style="margin:3px 0;font-weight:bold">${i+1} of ${n}${r?' ('+esc(f)+' = '+n+')':''}</p>`,roll:i===0?r:null});
 // Batch separators are distinct from day bookends. Single results need
 // no separate message; the quantity die remains attached to their card.
 const batchBanner=async(title,n,f,r,detail='')=>{
   if(n===1)return false;
   await chat(`<div style="border:1px solid #8798a6;border-radius:4px;overflow:hidden;margin:4px 0;text-align:center"><div style="background:#596d7b;color:#fff;padding:5px;font-weight:bold;letter-spacing:.5px">◆ ${esc(title)} ◆</div>${detail?`<p style="margin:6px 0 2px;font-weight:bold">${esc(detail)}</p>`:''}<p style="margin:6px 0;font-weight:bold">Quantity: ${n}${r?' ('+esc(f)+')':''}${n===0?' — No Results':''}</p></div>`,r);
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
 if(['conditionLink','conditionUnlink','conditionRecover','conditionRemove'].includes(act)){
   await changeConditionSheet(act,pool);return;
 }
 if(act==='conditionDay'){
   const c=expedition.conditions.find(c=>c.id===pool);if(prefs.autoConditions&&(!c?.actorUuid||partyActors().some(a=>a.uuid===c.actorUuid)))throw Error('Disable automatic condition resolution before advancing an individual condition.');
   await resolveCondition(expedition.conditions.find(c=>c.id===pool));return;
 }
 if(pool)return directDraw(pool);
 if(act==='searchDay')act=prefs.method==='manual'?'search':'searchActors';
 switch(act){
 case 'advanceDay':{
   if(!Number.isSafeInteger(expedition.day+1))throw Error('Travel day count is too large.');
   await advanceConditions();expedition.day++;await saveExpedition();break;
 }
 case 'daily':
 case 'master':{
   let o=currentOrientation(root);
   if(act==='daily'&&!o)validateOrientation();
   await startTravelDay(o,act==='master');
   if(act==='daily'&&!o){
     if(pending){pending=null;await savePending();}
     const result=await orient();
     if(result.fail)await misfortune(result.search);
     o={signature:orientationSignature(root),key:result.key,fail:result.fail};
     pending=o;await savePending();
   }
   const key=o?.key??'Master Daily Events';
   const x=await draw(regional(key),{beforeShow:async x=>({cardHtml:plainRolls(x.html),html:/^No events$/i.test(x.n)?'':'<p><b>Applicable follow-ups resolved automatically below.</b></p>'})});
   // Consume the saved orientation after a successful daily-event draw, before resolving follow-ups.
   // This prevents duplicating the same result if a later follow-up reports an error.
   pending=null;await savePending();
   const all=/all four/i.test(x.n);
   const encounter=all||/encounter/i.test(x.n),enemies=all||/enemies/i.test(x.n);
   const events=[];let ruinSkipped=false,ruinFound=false,terrainFound=false;
   if(all||/ruins/i.test(x.n)){ruinFound=!!await ruin('',null,false);ruinSkipped=!ruinFound;}
   if(all||/terrain/i.test(x.n)){await terrain();terrainFound=true;}
   if(encounter||enemies)await habitat(true,all?'Encounter + Enemies':x.n);
   // Count completed daily-event categories, not individual follow-up cards.
   // Encounter and Enemies remain distinct flags even when sharing a scene.
   if(encounter)events.push('Encounter');
   if(enemies)events.push('Enemies');
   if(ruinFound)events.push('Ruin');
   if(terrainFound)events.push('Special Terrain');
   await advanceConditions();
   await chat(`<div style="border-top:3px double #806444;border-bottom:3px double #806444;padding:8px 4px;margin:4px 0;text-align:center"><div style="background:#594d38;color:#fff;padding:5px;font-weight:bold;letter-spacing:1px">◆ END OF TRAVEL DAY ◆</div><p style="margin:8px 0 4px;font-weight:bold">${events.length?`${events.length} Daily Event ${events.length===1?'Category':'Categories'} Generated`:'No Daily Events Generated'}</p>${events.length?`<p style="margin:4px 0">${esc(events.join(' · '))}</p>`:''}${ruinSkipped?'<p style="margin:4px 0;color:#704522">Ruin discovery skipped — existing site retained.</p>':''}</div>`);record({kind:'travel',title:events.length?events.join(' · '):'No Daily Events'});if(prefs.countDays)expedition.day++;await saveExpedition();break;
 }
 case 'orient':{
   if(currentOrientation(root)){await note('Orientation already recorded. Continue Travel Day or clear the recorded result to roll again.');break;}
   const o=await orient();if(o.fail)await misfortune(o.search);
   pending={signature:orientationSignature(root),key:o.key,fail:o.fail};await savePending();break;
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
 case 'cap':{if(!site)throw Error('Generate a ruin first.');const recovered=site.recovered??(site.total!=null?site.total-site.remaining:null);const raw=val('newCap').trim(),input=raw===''?NaN:Number(raw);if(!Number.isSafeInteger(input)||input<(recovered??0))throw Error(`Enter a whole-number cap of at least ${recovered??0}.`);if(recovered===null){site.remaining=input;}else{site.total=input;site.recovered=recovered;site.remaining=input-recovered;}await saveSite();await ruinStatus('Maximum Finds Updated',site.name,`<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin-top:5px">${[['Maximum',site.total??'Unknown'],['Recovered',site.recovered??'Unknown'],['Remaining',site.remaining]].map(([label,value])=>`<div><div style="font-size:11px">${label}</div><b${label==='Remaining'?` style="color:${site.remaining===0?'#842e2e':'#285b3b'}"`:''}>${esc(value)}</b></div>`).join('')}</div>`);break;}
 case 'refreshParty':{await persistPCs(root);for(const a of partyActors()){const v=vigilant(a),d=attribute(a,'discreet');pcPrefs[pcKey(a)]={...pcPrefs[pcKey(a)],...(v!==null?{v}:{}),...(d!==null?{d}:{})};}root.querySelector('#partyRows').innerHTML=partyRows();const guide=root.querySelector('#guide');const wanted=guide.value;guide.innerHTML=partySelect();if([...guide.options].some(o=>o.value===wanted))guide.value=wanted;else{guide.value='manual';changeGuide(root);prefs.guide='manual';}const snapshot={...pcPrefs};try{localStorage.setItem(pcStorageKey,JSON.stringify(snapshot));}catch(err){console.warn(err);}pcSave=pcSave.catch(()=>{}).then(()=>savePCSnapshot(snapshot));await pcSave;break;}
 case 'searchActors':
 case 'search':{if(!site||site.remaining===null)throw Error('Generate a ruin first.');if(site.remaining===0)throw Error('Site exhausted.');const location=await siteContext();let successes=0,findsRecovered=0,stationaryFailed=false;if(act==='searchActors'){const rows=[...root.querySelectorAll('[data-search-actor]')].map(el=>({name:el.cells[0].textContent,mode:el.querySelector('.search-mode').value,v:el.querySelector('.search-vig').value})).filter(x=>x.mode!=='skip');if(!rows.length)throw Error('No participating characters. Refresh party or use manual success count.');for(const x of rows)if(x.mode==='auto'&&(!x.v||!Number.isInteger(Number(x.v))||Number(x.v)<1||Number(x.v)>20))throw Error('Enter a valid Vigilant score for '+x.name);stationaryFailed=await startSearchDay({participants:rows.length});const failures=[],failureRolls=[];for(const x of rows){const r=x.mode==='auto'?await roll('1d20'):null;const pass=r?r.total<=Number(x.v):x.mode==='pass';if(pass)successes++;const result=`${x.name}: ${r?`${r.total} vs Vigilant ${x.v}`:'Manual result'} — ${pass?'SUCCESS':'FAILURE'}`;const banner=`<div style="background:${pass?'#285b3b':'#842e2e'};color:#fff;padding:8px;border-radius:4px;font-weight:bold;margin-bottom:6px">${esc(result)}</div>`;if(!pass){failures.push(esc(result));if(r)failureRolls.push(r);}if(pass){if(site.remaining>0){if(!await sparsePass()){await chat(`${banner}<p>Sparse with Treasure — no find.</p>`,r);continue;}await find(x.name,{html:banner,roll:r},location.region);site.remaining--;findsRecovered++;if(site.recovered!=null)site.recovered++;await saveSite();}else await chat(`${banner}<p>No find — site exhausted.</p>`,r);}}if(failures.length)await chat(`<div style="background:#842e2e;color:#fff;padding:8px;border-radius:4px;font-weight:bold"><div style="margin-bottom:6px">FAILED SEARCHES (${failures.length})</div>${failures.map((f,i)=>`<div style="${i?'border-top:1px solid rgba(255,255,255,.35);padding-top:5px;margin-top:5px':''}">${f}</div>`).join('')}</div>`,failureRolls.length?failureRolls:undefined);}else{const count=num('success');if(val('success').trim()===''||!Number.isInteger(count)||count<0||count>30)throw Error('Enter a whole number of successful PC searches from 0 to 30.');successes=count;stationaryFailed=await startSearchDay({manualSuccesses:count});for(let i=0;i<successes&&site.remaining>0;i++){if(!await sparsePass()){await note('Sparse with Treasure — no find.');continue;}await find('',null,location.region);site.remaining--;findsRecovered++;if(site.recovered!=null)site.recovered++;await saveSite();}}await advanceConditions();await chat(`<div style="border-top:3px double #806444;border-bottom:3px double #806444;padding:8px 4px;margin:4px 0;text-align:center"><div style="background:#594d38;color:#fff;padding:5px;font-weight:bold;letter-spacing:1px">◆ END OF SEARCH DAY ${site.day} ◆</div><p style="margin:8px 0 4px;font-weight:bold">${successes} Successful Vigilant ${successes===1?"Test":"Tests"}</p><p style="margin:4px 0;font-weight:bold">${findsRecovered} ${findsRecovered===1?"Find":"Finds"} Recovered</p>${stationaryFailed?'<p style="margin:4px 0;font-weight:bold;color:#704522">⚠ Stationary Discreet check failed.</p>':''}<p style="margin:4px 0;font-weight:bold">${esc(site.name)}: ${site.remaining} finds remaining.</p></div>`);record({kind:'search',title:site.name+' — Search Day '+site.day+' · '+findsRecovered+' Finds Recovered'});await saveExpedition();break;}
 case 'stationary':await stationary();break;
 case 'find':await find();break;
 case 'direct':await directDraw(val('pool'));break;
 }
}
// Recovery stores the original inputs, dice, confirmations and chat delivery markers.
// Re-execution uses the recorded tape, not newly rolled outcomes. Existing state
// is not overwritten while replaying the completed prefix.
const recoveryVersion='1.1.20';
const compatibleRecoveryVersions=new Set([recoveryVersion]);
function snapshotRoot(root){
 const fields={};for(const el of root.querySelectorAll('input[id],select[id]'))fields[el.id]={value:el.value,checked:el.checked,dataset:{...el.dataset}};
 const rows=Array.from(root.querySelectorAll('[data-search-actor]')).map(el=>({name:el.cells[0].textContent,v:el.querySelector('.search-vig').value,mode:el.querySelector('.search-mode').value}));
 return {fields,rows,partySizeSnapshot:partyActors().length||5,stationarySnapshot:selectedDiscreet(root)??null};
}
function restoreRoot(s){return {partySizeSnapshot:s.partySizeSnapshot,stationarySnapshot:s.stationarySnapshot,querySelector:k=>s.fields[k.slice(1)]??{value:'',dataset:{}},querySelectorAll:k=>k==='[data-search-actor]'?s.rows.map(row=>({cells:[{textContent:row.name}],querySelector:q=>({value:q==='.search-mode'?row.mode:row.v})})):[]};}
const recoverable=new Set(['daily','master','orient','searchDay','search','searchActors','advanceDay','conditionDay','conditionLink','conditionUnlink','conditionRecover','conditionRemove']);
async function runRecoverable(root,act,pool){
 if(act==='conditionLink'){
   const c=expedition.conditions.find(c=>c.id===pool?.id),a=actorByUUID(pool?.actorUuid);
   if(!activeCondition(c)||c.sheetLink||!supportsConditionSheet(a,c.type,c.attribute))throw Error('Choose a supported world Actor for an active condition.');
   if(c.toughnessDamage?.apply&&c.toughnessDamage.actorUuid!==a.uuid)throw Error('Toughness and attribute loss must refer to the same Actor.');
   if(a.system.attributes[sheetAttribute(c.type,c.attribute)].total!==c.initial)throw Error('Restore the Actor’s original condition score ('+c.initial+') before linking, to prevent double application.');
 }
 if(act!=='resume'&&(!recoverable.has(act)||(act==='advanceDay'&&(!prefs.autoConditions||!expedition.conditions.some(activeCondition)))))return run(root,act,pool);
 if(act==='resume'){
   if(!interrupted)throw Error('No interrupted operation.');
   if(!compatibleRecoveryVersions.has(interrupted.version))throw Error('Recovery was recorded by another release. Discard recovery to retain current progress.');
   if(!interrupted.initial||!interrupted.root)throw Error('Recovery starting snapshot missing. Discard recovery to retain saved progress.');
   operation=clone(interrupted);site=clone(operation.initial.site);pending=clone(operation.initial.pending);expedition=clone(operation.initial.expedition);delete expedition.favorites;prefs=clone(operation.initial.prefs);
 }else{
   if(interrupted)throw Error('Resume or discard the interrupted operation first.');
   operation={id:id(),version:recoveryVersion,act,pool:pool??null,root:snapshotRoot(root),initial:{site:clone(site),pending:clone(pending),expedition:clone(expedition),prefs:clone(prefs)},events:[]};
 }
 cursor=0;replayLimit=operation.events.length;
 try{
   if(!await saveOperationBase())await saveOperation();progress(act==='resume'?'Resuming recorded operation…':'Starting operation…');
   await run(restoreRoot(operation.root),operation.act,operation.pool);
   if(cursor!==operation.events.length)throw Error('Recovery did not consume the entire recorded sequence.');
   replayLimit=0;await saveSite();await savePending();await savePrefs();
   await clearOperation();
 }catch(err){
   interrupted=operation.events.length?clone(operation):null;if(!interrupted)await clearOperation();site=game.user.getFlag(NS,'symbaroumAdventureSite')??null;pending=game.user.getFlag(NS,orientationKey)??null;expedition=parseFlag(expeditionKey,operation.initial.expedition);delete expedition.favorites;prefs=loadPrefs(game.user.getFlag(NS,settingsKey)??operation.initial.prefs);
   throw err;
 }finally{operation=null;cursor=0;replayLimit=0;}
 await archiveHistory();
}
async function openGuidePage(cardId){
 const p=await game.modules.get(NS).api.pageFor(cardId);if(!p)throw Error('Journal page is unavailable.');
 if(p.parent?.sheet)p.parent.sheet.render(true,{pageId:p.id});else p.sheet?.render(true);
}
async function queueConditionLoss(c,loss){
 if(!conditionLossChoices(c).includes(loss))throw Error('Choose a valid manual attribute loss for an active disease.');
 c.pendingLoss=loss;await saveExpedition();
}
async function clearConditionLoss(c){
 if(!c||c.pendingLoss===undefined)return;
 delete c.pendingLoss;await saveExpedition();
}
async function advanceConditions(){
 if(!prefs.autoConditions||!expedition.conditions.some(activeCondition))return;
 const eligible=await sheetRead('condition-party',()=>partyActors().map(a=>a.uuid)),group=[];
 for(const c of expedition.conditions)if(activeCondition(c)){
   rememberConditionActor(c);
   if(c.actorUuid&&!eligible.includes(c.actorUuid))continue;
   progress('Advancing '+c.name+' — '+c.type+'…');
   await resolveCondition(c,null,group);
 }
 if(group.length){const dice=group.flatMap(g=>g.rolls);const message=await chat('<b>Daily Condition Resolution</b>'+group.map(g=>g.html).join(''),dice.length?dice:undefined,true);for(const g of group)record({...g.event,messageId:message?.id??null});await saveExpedition(true);}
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
   const changes=[{key,mode:globalThis.CONST?.ACTIVE_EFFECT_MODES?.ADD??2,value:String(-loss),priority:20}];
   if(loss===0){
     if(effect)await a.deleteEmbeddedDocuments('ActiveEffect',[effect.id]);
   }else if(effect){
     const same=!effect.disabled&&effect.changes?.length===1&&effect.changes[0].key===key&&effect.changes[0].mode===changes[0].mode&&Number(effect.changes[0].value)===-loss;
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
 if(!c)throw Error('Condition record no longer exists.');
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
   if(act==='conditionRecover'){c.status='Recovered';delete c.pendingLoss;}
   record({kind:'condition',title:c.name+' — '+act,detail:{actorUuid:c.actorUuid,status:c.status,summary:act}});
   if(act==='conditionRemove')expedition.conditions=expedition.conditions.filter(x=>x.id!==c.id);
 }
 await saveExpedition(true);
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
 if(!d.apply){const before=c.toughnessCurrent??null,after=before==null?null:Math.max(0,before-amount);c.toughnessCurrent=after;c.lastToughness=before==null?amount:before-after;c.totalToughness=(c.totalToughness??0)+c.lastToughness;return {formula:d.formula,amount,die,applied:false,before,after,max:c.toughnessMax,actual:c.lastToughness};}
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
   content+=`<div style="${divider}"><b>Daily Toughness Damage</b>${line(damage.die?'Roll: '+esc(damage.formula):'Fixed Damage',tag(esc(damage.amount),false))}${damage.applied?line('<b>Toughness: '+damage.before+' → '+damage.after+' / '+damage.max+'</b>',tag('−'+damage.actual,false))+'<small>Character sheet updated.'+(damage.after===0?' Toughness is zero; GM adjudication required.':'')+'</small>':(damage.before!=null?line('Toughness (tracked): '+damage.before+' → '+damage.after,tag('−'+damage.actual,false)):'')+'<small>'+esc(damage.warning||'Chat only — no Toughness changed.')+'</small>'}</div>`;
 }
 content+=`<div style="margin-top:3px;">Status: <b>${c.status==='GM Adjudication'?tag(esc(c.status),false):c.status==='Recovered'?tag(esc(c.status),true):esc(c.status)}</b></div><div style="margin-top:5px;"><small>${esc(sheetText)}</small></div>`;
 return content;
}
async function resolveCondition(c,manualLoss=null,group=null){
 if(!activeCondition(c))return;
 const actor=rememberConditionActor(c),wasActive=c.status==='Active';
 const chosen=manualLoss??c.pendingLoss??null,manual=chosen!==null&&conditionLossChoices(c).includes(chosen);
 const before=c.score;
 const snapshot=c.sheetLink?await sheetSnapshot(c):null;
 let target=snapshot?Math.max(0,snapshot.target):c.score;
 if(!conditionDisease(c.type)&&c.testAttribute&&c.testAttribute!=='None')target=await sheetRead(c.id+':test:'+c.day,()=>Math.max(0,Math.min(20,(actor?.system?.attributes?.[c.testAttribute.toLowerCase()]?.total??attribute(actor??{},c.testAttribute.toLowerCase())??c.score??0)+(c.testModifier??0))));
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
 if(damage?.applied&&sheetText==='No Actor attributes changed.')sheetText='No condition attribute modifier applied.';
 const chatRolls=[...rolls,...(attributeDie?[attributeDie]:[]),...(damage?.die?[damage.die]:[])];
 // The completed chat marker and resulting condition state share one User update.
 // On recovery the saved initial expedition and original roll log reproduce this day.
 const html=`<div class="ac-condition-result" style="border:1px solid #aa8a5c;padding:4px">${await conditionChatHeader(c,actor)}${conditionChatBody(c,{before,target,rolls,lost,unavoidable,mode,sheetText,notice,damage})}<details><summary>Details</summary><small>UUID: ${esc(c.actorUuid??'Unknown')} · Attribute loss total: ${before==null?'—':Math.max(0,c.initial-c.score)} · Toughness damage total: ${c.totalToughness??0}${attributeDie?' · Attribute roll '+esc(attributeDie.formula)+' = '+attributeDie.total:''}</small></details></div>`;
 const detail={actorUuid:c.actorUuid??null,conditionId:c.id,conditionDay:c.day,status:c.status,testAttribute:c.testAttribute??c.attribute,target,rolls:rolls.map(r=>r.total),failed,attribute:{name:c.attribute,before,after:c.score,loss:before==null?null:before-c.score,formula:c.attributeLoss?.formula??null,roll:attributeDie?.total??null},toughness:damage?{...damage,die:damage.die?.total??null}:null,sheetText,totalToughness:c.totalToughness??0,summary:`${mode==='automatic'?(failed?'Failed':'Passed')+' ('+rolls.map(r=>r.total).join(', ')+' vs '+target+')':mode} · ${before==null?'':c.attribute+' '+before+' → '+c.score} ${damage?' · Toughness '+(damage.before??'—')+' → '+(damage.after??'—')+' (−'+damage.amount+')':''}`};
 const event={kind:'condition',title:c.name+' — '+c.type,detail};
 if(group){group.push({html,rolls:chatRolls,event});return;}
 const message=await chat(html,chatRolls.length?chatRolls:undefined,true);
 record({...event,messageId:message?.id??null});await saveExpedition(true);
}
await archiveHistory();
const adventureDialog=new Dialog({
 title:'Symbaroum — Adventure Console',
 content,
 buttons:{close:{label:'Close'}},
 close:html=>{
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
   const $=id=>root.querySelector('#'+id), status=$('status');progress=text=>{status.textContent=text;};
   let resizeFrame=0,editParty=false;
   const resizeToContent=()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{
     if(!root.isConnected)return;
     const win=root.closest('.window-app');if(!win)return;
     adventureDialog.setPosition({height:'auto'});
     const rect=win.getBoundingClientRect(),max=Math.max(160,window.innerHeight-24),height=Math.min(max,rect.height);
     adventureDialog.setPosition({height:height>0?height:'auto',top:Math.max(0,Math.min(rect.top,window.innerHeight-height-8))});
   });};
   const report=err=>{console.error(err);status.textContent=err?.message??String(err);ui.notifications.error(status.textContent);};
   const on= (node,event,fn)=>node.addEventListener(event,(e)=>{try{Promise.resolve(fn(e)).catch(report);}catch(err){report(err);}});
   const reqLevel=()=>requiredBushcraft($('reg').value,$('hab').value,$('req').value);
   const setTab=()=>{for(const el of root.querySelectorAll('[data-panel]'))el.hidden=el.dataset.panel!==prefs.tab;for(const b of root.querySelectorAll('[data-tab]'))b.setAttribute('aria-selected',String(b.dataset.tab===prefs.tab));resizeToContent();};
   const setSearchMode=()=>{for(const b of root.querySelectorAll('[data-method]'))b.setAttribute('aria-pressed',String(b.dataset.method===prefs.method));$('manualFields').hidden=prefs.method!=='manual';$('partyFields').hidden=prefs.method==='manual'&&!editParty;};
   const refreshStation=()=>{
     const list=eligibleDiscreet(),best=list[0],sel=$('stationPC'),wanted=sel.value||prefs.stationPC;
     sel.innerHTML=opt([['auto',best?`Automatic — ${best.name} (${best.v})`:'Automatic — No Eligible PC'],...list.map(p=>[p.key,`${p.name} (${p.v})`]),['manual','Manual Target']],wanted);
     if(![...sel.options].some(o=>o.value===wanted))sel.value='auto';
     prefs.stationPC=sel.value;$('manualDiscField').hidden=sel.value!=='manual';
     const p=selectedDiscreet(root,list),target=p?.v,valid=Number.isInteger(target)&&target>=1&&target<=20;
     $('stationPreview').textContent=valid?`Success Chance: ${target*5}%`:'No Valid Discreet Target';
     $('stationAutomaticStatus').textContent=prefs.skipStationary?'Automatic tests disabled. Manual tests remain available.':'Automatic checks from Day 2 onward.';
     $('summary-station').textContent=valid?`${p.name} • Discreet ${target}`:'No Eligible Target';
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
     $('summary-location').textContent=`${$('reg').selectedOptions[0]?.textContent} • ${$('hab').selectedOptions[0]?.textContent}`;
     const p=currentOrientation(root),pendingStatus=$('orientationStatus');
     pendingStatus.hidden=!p;
     if(p){pendingStatus.classList.toggle('warn',p.fail);pendingStatus.textContent=`Orientation Completed — ${p.fail?'Failure · Misfortune Generated':p.key==='Orientation Success 5+'?'Pass by 5+':p.key==='Master Daily Events'?'Pass • Baseline Events':'Pass'}`;}
     root.querySelector('[data-act="daily"]').textContent=p?'Continue Travel Day':'Run Full Travel Day';
     root.querySelector('[data-act="resetOrient"]').hidden=!p;

   };
   const refreshRuin=()=>{
     const s=site,exhausted=s?.remaining===0,cap=s?.total??s?.remaining??0;
     $('excavationBadge').hidden=!s;
     $('excavationBadge').textContent=s?String(s.remaining??'—'):'';
     $('excavationBadge').classList.toggle('exhausted',exhausted);
     $('travelRuin').innerHTML=ruinCard(s,true);
     $('excavationRuin').innerHTML=s?ruinCard(s):'<div class="ac-notice">No Ruin Tracked — Generate a Ruin to Begin.</div>';
     $('summary-ruin').textContent=s?`${s.remaining}/${s.total??'?'} Remaining`:'No Ruin Tracked';
     $('ruinProgress').style.width=s&&cap?Math.max(0,Math.min(100,s.remaining/cap*100))+'%':'0%';
     $('ruinProgress').style.background=exhausted?'#842e2e':'#a58a50';
     $('ruinDetails').textContent=s?`Day ${s.day??0} • Maximum ${s.total??'Unknown'} • Recovered ${s.recovered??'Unknown'}`:'No Ruin Tracked';
     const field=$('newCap');field.value=s?.total??s?.remaining??'';field.min=s?.recovered??0;field.disabled=!s;
     $('sparse').checked=!!s?.sparse;$('sparse').disabled=!s;
     const search=root.querySelector('[data-act="searchDay"]');search.textContent=!s?'No Ruin Tracked':exhausted?'Finds Exhausted':`Resolve Search Day ${(s.day??0)+1}`;
   };
   const updateTools=()=>{
     const mode=$('scaleMode').value;
     $('scalePartyField').hidden=mode!=='party';$('scaleSize').disabled=mode!=='party';
     $('scaleCustomField').hidden=mode!=='custom';$('scaleMultiplier').disabled=mode!=='custom';
     const scaling=mode==='off'?null:game.modules.get(NS).api.scalingConfig(prefs,mode==='party'?partyActors().length:5);
     $('scalePreview').textContent=scaling?scaling.label:mode==='custom'?'Enter a multiplier from 0.1 to 10. Invalid values produce no scaling.':'Original quantities only.';
     const k=$('lootType'),label=k.selectedOptions[0]?.textContent??'Treasure';
     root.querySelector('[data-act="loot"]').textContent='Generate '+label;
     $('summary-treasure').textContent=label+' • '+$('lootQty').value;
     $('summary-direct').textContent=($('pool').selectedOptions[0]?.textContent??'No Matching Table')+' • '+$('directQty').value;
   };
   const updateDisabled=()=>{if($('condApplySheet'))$('condApplySheet').disabled=busy||!!interrupted;for(const el of root.querySelectorAll('input,select'))if(interrupted)el.disabled=true;
     for(const b of root.querySelectorAll('button[data-act],input[data-condition-sheet]')){
       const act=b.dataset.act;
       b.disabled=busy||!!interrupted&&!['resume','discard'].includes(act)||(['cap','stationary','clearRuin'].includes(act)&&!site)||(act==='searchDay'&&(!site||site.remaining===0))||(act==='clearHistory'&&!expedition.history.length)||(act==='clearFinds'&&!expedition.history.some(isFindRecord))||(act==='clearRuins'&&!expedition.ruins.length)||(act==='clearRecovered'&&!expedition.conditions.some(c=>c.status==='Recovered'))||(act==='clearConditions'&&!expedition.conditions.length)||(act==='resetDay'&&!expedition.day)||(act==='conditionManual'&&b.closest('.ac-condition-manual')?.querySelector('select')?.value==='auto')||(act==='direct'&&!$('pool').value)||(act==='resetOrient'&&!currentOrientation(root))||(act==='undoRuin'&&(!expedition.undo||expedition.undo.after!==expedition.activeRuin||expedition.undo.snapshot!==JSON.stringify(site)));
     }
     if(busy)for(const b of root.querySelectorAll('button[data-tab],button[data-ui],button[data-method]'))b.disabled=true;
     else for(const b of root.querySelectorAll('button[data-tab],button[data-ui],button[data-method]')){b.disabled=false;}
   };
   const renderedLists=new Map(),previewCache=new Map();let previewActorStamp=null;
   const refreshList=(id,renderer)=>{
     const el=$(id),section=el.closest('details[data-section]'),panel=el.closest('[data-panel]');
     if(panel?.dataset.panel!==prefs.tab||!section?.open)return;
     const html=renderer();
     if(renderedLists.get(id)!==html){el.innerHTML=html;renderedLists.set(id,html);}
   };
   const refreshQuickPreferences=()=>{
     root.classList.toggle('compact-mode',!!prefs.compact);
     $('expeditionDayTop').textContent=prefs.countDays?'Travel Days: '+expedition.day:'Travel Days: '+expedition.day+' (Manual)';
     if(prefs.tab!=='Travel')return;
     const habitat=['forest','water'].includes($('hab').value)?$('reg').value+' '+$('hab').value:$('hab').value;
     const api=game.modules.get(NS).api;
     const stamp=api.getEncounterActorRevision?.()??JSON.stringify(Array.from(game.actors).map(a=>[a.uuid,a.name]));
     if(stamp!==previewActorStamp){previewCache.clear();previewActorStamp=stamp;}
     if(!previewCache.has(habitat)){
       const scenes=(DATA[habitat]??[]).filter(x=>!/no encounter|roll twice/i.test(x.n));
       const matched=game.modules.get(NS).api.countEncounterActorMatches(scenes,game.actors);
       previewCache.set(habitat,matched+' of '+scenes.length+' habitat results have matching world Actor links.');
     }
     $('encounterPreview').textContent=previewCache.get(habitat);
   };
   const listRenderers={roster:['rosterList',rosterHTML],ruinHistory:['ruinHistoryList',ruinsHTML],conditions:['conditionList',conditionsHTML],history:['historyList',resultHTML],recent:['recentList',()=>resultHTML(true)]};
   const refreshExpedition=()=>{
     historyPage=Math.max(0,Math.min(historyPage,Math.ceil(expedition.history.length/20)-1));
     $('autoConditionsNote').textContent=prefs.autoConditions?'Advance after completed travel days, search days and manually advanced days.':'Use Advance Day on individual conditions.';
     refreshQuickPreferences();$('expDay').value=String(expedition.day);
     const party=partyActors(),count=party.length;
     const sel=$('condName'),prior=sel.value,names=actorOptions(party.filter(validConditionActor),prior);if(renderedLists.get('partyNames')!==names){sel.innerHTML=names;renderedLists.set('partyNames',names);if(prior&&sel.value!==prior)loadConditionScore();}
     $('rosterMode').textContent=expedition.roster===null?'Automatic Party · '+count+' PCs':'Saved Party · '+count+' Available PCs'+(expedition.roster.length!==count?' · Some saved Actors unavailable (select their scene tokens or edit roster)':'');
     for(const args of Object.values(listRenderers))refreshList(...args);
     $('summary-expedition').textContent='Day '+expedition.day;$('summary-roster').textContent=count+' PCs';$('summary-ruinHistory').textContent=expedition.ruins.length+' Saved';$('summary-conditions').textContent=expedition.conditions.filter(c=>c.status!=='Recovered').length+' Tracked';
     $('summary-history').textContent=expedition.history.length+' Active · '+archivedCount()+' Archived';$('historyStats').textContent='Active: '+expedition.history.length+' · Archived: '+archivedCount()+' · Total: '+(expedition.history.length+archivedCount())+' · Page '+(historyPage+1)+(archiveWarning?' · '+archiveWarning:'');$('summary-recent').textContent='Last 12';
     $('recoveryBox').hidden=!interrupted;$('recoverySummary').textContent=interrupted?titleCase(interrupted.act)+' · '+interrupted.events.length+' Recorded Steps. Resume uses original inputs and rolls; discard retains completed progress.':'';
   };
   const refresh=()=>{syncAutomaticGuide(root);setTab();setSearchMode();refreshRuin();if(prefs.tab==='Excavation')refreshStation();if(prefs.tab==='Travel')refreshTarget();if(prefs.tab==='GM Tools')updateTools();refreshExpedition();updateDisabled();resizeToContent();};
   // Update visible controls before waiting for persistence; don't rebuild hidden lists.
   const persistInputs=async()=>{syncAutomaticGuide(root);readPrefs(root);const guideWrite=persistGuide(root),pcWrite=persistPCs(root),orientationWrite=invalidateOrientation(root);refreshStation();refreshTarget();updateTools();refreshQuickPreferences();$('autoConditionsNote').textContent=prefs.autoConditions?'Advance after completed travel days, search days and manually advanced days.':'Use Advance Day on individual conditions.';refreshList(...listRenderers.conditions);updateDisabled();resizeToContent();await Promise.all([guideWrite,pcWrite,orientationWrite,savePrefs()]);};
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
   on($('poolFilter'),'input',()=>{
     const before=$('pool').value;prefs.filter=$('poolFilter').value;
     $('pool').innerHTML=poolOptions(prefs.filter);
     if([...$('pool').options].some(o=>o.value===before))$('pool').value=before;
     if($('pool').value)prefs.pool=$('pool').value;
     updateTools();refreshQuickPreferences();updateDisabled();
   });
   // A search is local until the input is committed, the dialog closes, or an action runs.
   on($('poolFilter'),'change',()=>savePrefs());
   on($('partyRows'),'change',()=>{persistPCs(root);refreshStation();updateDisabled();});
   let rosterTimer;
   const refreshRosterSearch=()=>{$('rosterResults').innerHTML=rosterSearchHTML($('rosterSearch').value);};
   const changeRoster=async(act,uuid)=>{
     if(act==='autoRoster')expedition.roster=null;
     else{const set=new Set(expedition.roster??partyActors().map(a=>a.uuid));if(act==='rosterAdd'){if(!actorByUUID(uuid))throw Error('Actor unavailable');set.add(uuid);}else set.delete(uuid);expedition.roster=[...set];}
     await saveExpedition();renderedLists.delete('rosterList');$('partyRows').innerHTML=partyRows();const guide=$('guide'),prior=guide.value;guide.innerHTML=partySelect();guide.value=[...guide.options].some(o=>o.value===prior)?prior:'auto';changeGuide(root);readPrefs(root);await invalidateOrientation(root);refreshRosterSearch();
   };
   on($('rosterSearch'),'input',()=>{clearTimeout(rosterTimer);rosterTimer=setTimeout(()=>{if(root.isConnected)refreshRosterSearch();},250);});
   on($('rosterDrop'),'dragover',e=>e.preventDefault());
   on($('rosterDrop'),'drop',async e=>{e.preventDefault();if(busy||interrupted)return;try{const data=JSON.parse(e.dataTransfer.getData('text/plain'));if(data.type!=='Actor'||!actorByUUID(data.uuid))throw Error('Drop a world Actor from the Actors directory.');busy=true;try{await changeRoster('rosterAdd',data.uuid);}finally{busy=false;refresh();}}catch(err){report(err);}});
   let editingCondition=null;
   const setConditionMode=(typeChanged=false)=>{
     const type=$('condType').value,disease=conditionDisease(type),a=actorByUUID($('condName').value);
     if(disease){$('condAttr').value=type==='Spite Sickness'?'Cunning':'Strong';$('condTest').value=$('condAttr').value;$('condAffectsAttr').checked=true;}
     else if(typeChanged){$('condAffectsAttr').checked=false;$('condTest').value='None';}
     $('condAffectsAttr').disabled=disease||!!editingCondition;
     $('condAttr').disabled=disease||!!editingCondition;$('condTest').disabled=disease;$('condMod').disabled=disease;
     $('condLossField').hidden=disease;$('condLossTriggerField').hidden=disease;
     $('condAttrFields').hidden=!$('condAffectsAttr').checked;$('condToughFields').hidden=!$('condAffectsTough').checked;
     const score=a?(a.system?.attributes?.[$('condAttr').value.toLowerCase()]?.total??attribute(a,$('condAttr').value.toLowerCase())):null;
     if(!editingCondition)$('condScore').value=score??'';$('condPortrait').innerHTML=a?actorThumb(a):'';
     $('condToughNow').value=a?.system?.health?.toughness?.value??'';
     $('condToughMax').value=a?.system?.health?.toughness?.max??'';
     root.querySelector('[data-act="cancelConditionEdit"]').hidden=!editingCondition;
     root.querySelector('[data-act="addCondition"]').textContent=editingCondition?'Save Condition':'Add Condition';
     root.querySelector('[data-act="addCondition"]').disabled=busy||!!interrupted||!a;
   };
   const loadConditionScore=()=>setConditionMode();
   for(const key of ['condName','condAttr','condAffectsAttr','condAffectsTough','condApplySheet'])on($(key),'change',loadConditionScore);
   on($('condType'),'change',()=>setConditionMode(true));
   on($('conditionSheetDefault'),'change',()=>{$('condApplySheet').checked=$('conditionSheetDefault').checked;loadConditionScore();});
   const resetConditionForm=()=>{editingCondition=null;$('condName').disabled=false;$('condType').disabled=false;$('condNotes').value='';$('condAffectsTough').checked=false;$('condApplySheet').checked=prefs.conditionSheetDefault;setConditionMode(true);};
   const chooseSheet=c=>Promise.resolve(c.actorUuid||null);
   loadConditionScore();
   on($('sparse'),'change',async()=>{if(site){site.sparse=$('sparse').checked;await saveSite();}});
   const click=async e=>{
     const b=e.target.closest?.('button,input[data-condition-sheet]');if(!b||!root.contains(b))return;
     if(!b.dataset.tab&&!b.dataset.ui&&!b.dataset.method&&!b.dataset.act&&!b.dataset.help&&!b.dataset.card&&!b.dataset.chat)return;
     e.preventDefault();if(busy||operationInProgress||b.disabled)return;
     if(b.dataset.help){e.stopPropagation();await openGuidePage('GM User Guide:'+b.dataset.help);return;}if(b.dataset.card){await openGuidePage(b.dataset.card);return;}if(b.dataset.chat){const m=game.messages?.get?.(b.dataset.chat);if(!m){ui.notifications.warn('Original chat message no longer exists. Open Journal instead.');return;}new Dialog({title:'Recorded GM Chat Result',content:m.content,buttons:{close:{label:'Close'}}},{width:400,resizable:true}).render(true);return;}
     if(b.dataset.ui==='compact'){if(interrupted)return;prefs.compact=!prefs.compact;$('compact').checked=prefs.compact;refresh();await savePrefs();return;}
     if(b.dataset.tab){if(interrupted)return;prefs.tab=b.dataset.tab;refresh();await savePrefs();return;}
     if(b.dataset.method){if(interrupted)return;prefs.method=b.dataset.method;editParty=false;await savePrefs();setSearchMode();refreshStation();resizeToContent();return;}
     if(b.dataset.ui==='expand'||b.dataset.ui==='collapse'){
       const open=b.dataset.ui==='expand';for(const el of root.querySelectorAll('details[data-section]'))if(el.dataset.section==='location'||el.closest('[data-panel]')?.dataset.panel===prefs.tab)el.open=open;if(open){refreshExpedition();updateDisabled();}resizeToContent();await persistSections(root);return;
     }
     if(b.dataset.ui==='editParty'){editParty=!editParty;setSearchMode();resizeToContent();return;}
     if(b.dataset.ui==='goExcavation'){if(interrupted)return;prefs.tab='Excavation';refresh();await savePrefs();return;}
     if(!b.dataset.act)return;
     const act=b.dataset.act;
     if(act==='discard'){
       if(await confirmAction('Discard Recovery?', '<p>Keep completed cards and saved progress? Unresolved steps will be abandoned; no awards are reversed. Linked attribute effects will be reconciled with the last saved condition records. Toughness damage already applied is not reversed.</p>')){try{await reconcileDiscardedSheetSteps();await clearOperation();for(const el of root.querySelectorAll('input,select'))el.disabled=false;refresh();}catch(err){report(err);}}return;
     }
     if(interrupted&&act!=='resume')return;
     busy=true;operationInProgress=true;
     // Freeze form inputs during asynchronous operations; capture values before disabling controls.
     if(!cleanupActions.has(act)){syncAutomaticGuide(root);readPrefs(root);}const fields=[...root.querySelectorAll('input,select')].filter(x=>!x.disabled);
     fields.forEach(x=>x.disabled=true);updateDisabled();status.textContent=cleanupActions.has(act)?'Awaiting confirmation…':'Rolling…';
     try{
       if(cleanupActions.has(act)){
         const oldRoster=expedition.roster;
         const changed=await performCleanup(act,b.dataset.id);
         if(changed&&oldRoster!==expedition.roster){
           renderedLists.delete('rosterList');$('partyRows').innerHTML=partyRows();$('guide').innerHTML=partySelect();
           if(!$('guide').value)$('guide').value='auto';
           changeGuide(root);readPrefs(root);await invalidateOrientation(root);await savePrefs();
         }
         status.textContent=changed?'Selected expedition records updated.':'No changes made.';
         return;
       }
       if(act!=='resume')await Promise.all([persistGuide(root),persistPCs(root),savePrefs(),invalidateOrientation(root)]);
       if(act==='setDay'){const n=Number($('expDay').value);if(!Number.isSafeInteger(n)||n<0)throw Error('Enter a nonnegative whole day count.');expedition.day=n;await saveExpedition();}
       else if(act==='exportHistory'){const save=foundry.utils?.saveDataToFile??globalThis.saveDataToFile;if(!save)throw Error('Foundry download helper unavailable.');save(JSON.stringify({...expedition,history:completeHistory()},null,2),'application/json','symbaroum-expedition.json');}
       else if(act==='historyPrev'||act==='historyNext'){historyPage=Math.max(0,Math.min(Math.ceil(expedition.history.length/20)-1,historyPage+(act==='historyNext'?1:-1)));}
       else if(act==='historyArchives'){const list=archiveJournals();if(!list.length)ui.notifications.info('No archived history.');else list.at(-1).sheet.render(true);}
       else if(act==='clearArchives'){requireCleanupReady();if(await confirmAction('Delete archived history?','<p>Permanently delete all your Adventure Console history archive journals? Export first.</p>')){for(const j of archiveJournals())await j.delete();expedition.archivedCount=0;await saveExpedition();}}
       else if(['rosterAdd','rosterRemove','autoRoster'].includes(act))await changeRoster(act,b.dataset.id);
       else if(act==='rosterCopy'){await navigator.clipboard.writeText(b.dataset.id);ui.notifications.info('Actor UUID copied.');}
       else if(act==='rosterOpen')collectActors().find(a=>a.uuid===b.dataset.id)?.sheet?.render(true);
       else if(act==='selectRuin'){const r=expedition.ruins.find(r=>r.id===b.dataset.id);if(r&&(!site||!prefs.confirmReplacement||site.remaining===0||await confirmAction('Switch Active Ruin?','<p>Keep the current ruin and its progress in Expedition and activate the selected site?</p>')))await activateSite(r.site,r.id);}
       else if(act==='undoRuin'){if(await confirmAction('Restore Previous Ruin?','<p>Restore the previous active ruin. Existing awards and all saved sites remain unchanged.</p>'))await undoRuin();}
       else if(act==='editCondition'){
         const c=expedition.conditions.find(c=>c.id===b.dataset.id);if(!c||c.status!=='Active')throw Error('Only active conditions can be edited.');
         if(!partyActors().some(a=>a.uuid===c.actorUuid))throw Error('Return this character to the roster before editing.');
         editingCondition=c.id;$('condName').value=c.actorUuid;$('condType').value=c.type;$('condAttr').value=c.attribute||'Strong';$('condScore').value=c.score??'';$('condNotes').value=c.notes??'';
         $('condTest').value=c.testAttribute??(conditionDisease(c.type)?c.attribute:'None');$('condMod').value=c.testModifier??0;$('condAffectsAttr').checked=c.attributeEnabled??conditionDisease(c.type);$('condLoss').value=c.attributeLoss?.formula??'1';$('condLossTrigger').value=c.attributeLoss?.trigger??'fail';
         $('condAffectsTough').checked=!!c.toughnessDamage;$('condToughLoss').value=c.toughnessDamage?.formula??'1d4';$('condToughTrigger').value=c.toughnessDamage?.trigger??'daily';$('condApplySheet').checked=!!(c.sheetLink||c.toughnessDamage?.apply);setConditionMode();$('condName').disabled=true;$('condType').disabled=true;
       }
       else if(act==='cancelConditionEdit')resetConditionForm();
       else if(act==='addCondition'){
         const a=actorByUUID($('condName').value),type=$('condType').value,disease=conditionDisease(type);
         if(!a||!partyActors().some(x=>x.uuid===a.uuid))throw Error('Choose a party member.');
         const live=editingCondition?expedition.conditions.find(c=>c.id===editingCondition):null;
         const attr=$('condAttr').value,enabled=disease||$('condAffectsAttr').checked,test=$('condTest').value,modifier=Number($('condMod').value);
         const score=live?live.score:enabled?Number($('condScore').value):null,apply=$('condApplySheet').checked;
         if(enabled&&(!Number.isInteger(score)||score<0||score>20||(!live&&!$('condScore').value.trim())))throw Error('Choose a valid attribute score.');
         if(!Number.isInteger(modifier)||Math.abs(modifier)>20)throw Error('Invalid test modifier.');
         const attributeLoss=enabled&&!disease?{...parseToughnessDamage(null,$('condLoss').value),trigger:$('condLossTrigger').value}:null;
         const toughnessDamage=$('condAffectsTough').checked?{...parseToughnessDamage(null,$('condToughLoss').value,apply,a.uuid),trigger:$('condToughTrigger').value}:null;
         if((attributeLoss?.trigger==='fail'||toughnessDamage?.trigger==='fail')&&test==='None')throw Error('Select a test attribute for Failed Test.');
         if(toughnessDamage&&apply&&!supportsToughnessSheet(a))throw Error('Actor does not support Toughness sheet updates.');
         const c=live?clone(live):{id:id(),name:a.name,actorUuid:a.uuid,type,attribute:attr,score,initial:score,day:0,good:0,status:'Active'};
         if(live&&!!live.sheetLink!==!!(apply&&enabled)&&live.initial!==live.score){
           if(live.sheetLink&&!apply){await runRecoverable(root,'conditionUnlink',live.id);delete c.sheetLink;}
           else{await runRecoverable(root,'conditionLink',{id:live.id,actorUuid:a.uuid});c.sheetLink=expedition.conditions.find(x=>x.id===live.id)?.sheetLink;}
         }
         Object.assign(c,{attributeEnabled:enabled,testAttribute:test,testModifier:disease?0:modifier,attributeLoss,notes:$('condNotes').value,toughnessDamage});
         if(apply&&enabled){if(!supportsConditionSheet(a,c.type,c.attribute))throw Error('Actor does not support safe attribute sheet updates.');c.sheetLink??=makeSheetLink(a,c);}else delete c.sheetLink;
         if(toughnessDamage){c.toughnessCurrent??=a.system?.health?.toughness?.value??null;c.toughnessMax??=a.system?.health?.toughness?.max??null;}
         if(live)expedition.conditions[expedition.conditions.findIndex(x=>x.id===live.id)]=c;else expedition.conditions.push(c);
         await saveExpedition();resetConditionForm();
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
       await archiveHistory();await savePrefs();status.textContent=act==='conditionManual'?'Manual loss saved for the next condition day.':act==='conditionClearLoss'?'Automatic Roll restored.':'Complete — see GM chat.';
     }catch(err){report(err);}
     finally{
       busy=false;operationInProgress=false;fields.forEach(x=>{x.disabled=false;});if(act==='resume'&&!interrupted)for(const el of root.querySelectorAll('input,select'))el.disabled=false;
       if(root.isConnected){if(act==='conditionLink'||act==='conditionUnlink')renderedLists.delete('conditionList');refresh();if(editingCondition){$('condName').disabled=true;$('condType').disabled=true;}setConditionMode();}
     }
   };
   on(root,'click',click);
   on(root,'change',e=>{if(e.target?.matches?.('select[data-condition-loss]'))updateDisabled();});
   // Initial option values are restored before the first refresh; old PC and guide flags remain authoritative.
   if(!Array.from($('guide').options).some(o=>o.value===prefs.guide)){
     $('guide').value='manual';changeGuide(root);prefs.guide='manual';savePrefs().catch(report);
   }
   refreshStation();refreshTarget();updateTools();refresh();
 }
},{width:620,height:'auto',resizable:true});activeDialog=adventureDialog;adventureDialog.render(true);

} catch (err) { activeDialog=undefined; console.error("Symbaroum Adventure Console startup failed", err); ui.notifications.error("Adventure Console startup failed: " + (err?.message ?? String(err))); } finally { launching=false; }

}
