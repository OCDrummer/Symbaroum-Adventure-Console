let activeDialog;
let launching=false;
let operationInProgress=false;
export async function launch(){
if(activeDialog){activeDialog.bringToTop?.();return;}
if(launching||operationInProgress)return;
launching=true;
// Symbaroum GM Adventure Console — Foundry v13 module
try {
const DATA = await game.modules.get('symbaroum-adventure-console').api.getPoolsForConsole();
if (!game.user.isGM) return ui.notifications.warn('GM only.');
const NS='symbaroum-adventure-console';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const roll=async f=>await new Roll(String(f)).evaluate();
const chat=async (html,r)=>ChatMessage.create({content:html,whisper:ChatMessage.getWhisperRecipients('GM').map(u=>u.id),speaker:ChatMessage.getSpeaker(),...(r?{rolls:Array.isArray(r)?r:[r]}:{})});
const note=async(s,r)=>chat(`<p><b>${esc(s)}</b></p>`,r);
const orientationBanner=async(fail,key,detail,r)=>{const great=!fail&&key==='Orientation Success 5+',label=fail?'FAILURE':great?'SUCCESS BY 5+':'SUCCESS',bg=fail?'#842e2e':'#285b3b';const html=`<div style="border:1px solid ${bg};border-radius:4px;overflow:hidden;margin:4px 0"><div style="background:${bg};color:#fff;padding:10px 6px;text-align:center;font-weight:bold;font-size:18px;line-height:1.3">ORIENTATION — ${label}</div><div style="padding:7px"><p>${esc(detail)}</p><p><b>${fail?'Misfortune triggered.':key==='Master Daily Events'?'No Misfortune; baseline events.':'No Misfortune; navigation benefits apply.'}</b></p></div></div>`;if(fail)return {html,roll:r};await chat(html,r);return null;};
const savedGuide=Number(game.user.getFlag(NS,'symbaroumAdventureGuideVigilant'));
let guideVigilant=Number.isInteger(savedGuide)&&savedGuide>=1&&savedGuide<=20?savedGuide:13;
let guideSave=Promise.resolve();
function persistGuide(root){if(root.querySelector('#guide')?.value==='auto')return guideSave;const v=Number(root.querySelector('#vig').value);if(!Number.isInteger(v)||v<1||v>20||v===guideVigilant)return guideSave;guideVigilant=v;guideSave=guideSave.catch(()=>{}).then(()=>game.user.setFlag(NS,'symbaroumAdventureGuideVigilant',v)).catch(err=>{console.error(err);ui.notifications.warn('Could not save Guide Vigilant.');});return guideSave;}
let site=game.user.getFlag(NS,'symbaroumAdventureSite')||null;
async function saveSite(){await game.user.setFlag(NS,'symbaroumAdventureSite',site);}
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
function decorateSuggestedScenario(content,n,journalMarkup){
 const suggestion=`<div data-ac-scenario-suggestion="${n}" style="border-top:1px solid #b6a88b;margin-top:7px;padding-top:5px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px;font-size:12px;"><b>Suggested Scenario: ${n}</b><span style="background:#ded5c0;padding:2px 5px;border-radius:3px;font-size:11px;">1d4 = ${n}</span></div>`;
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
async function show(k,x,r,t,context='',search=null,extra=null){
 const p=await page(k,x);
 // Use distinct native UUID links for the source journal and the physical Item.
 const editor=foundry.applications.ux.TextEditor?.implementation ?? globalThis.TextEditor;
 const enrich=editor.enrichHTML.bind(editor);
 const journalMarkup=`@UUID[${p.uuid}]{${esc(x.n.replace(/[{}]/g,''))}}`;
 const api=game.modules.get(NS).api;
 const itemMarkup=api.getItemLinkForCard(x.cardId);
 const sourceHTML=api.linkEncounterActors(pairedRolls(extra?.cardHtml??x.html));
 const placement=extra?.scenario?decorateSuggestedScenario(sourceHTML,extra.scenario,journalMarkup):api.placeItemLinkInHeader(sourceHTML,itemMarkup,journalMarkup);
 // In standard find cards both links are inside the colored header. If a
 // custom card has a different layout, keep the two links above the card.
 const link=placement.placed?'':await enrich(journalMarkup,{async:true});
 const itemLink=placement.placed||!itemMarkup?'':await enrich(itemMarkup,{async:true});
 let body=await enrich(placement.html,{async:true});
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
 await chat(`<div>${search?.html??''}${title}${itemLink}<p>${esc(k)} • ${r.total}${context?' • '+esc(context):''}</p>${placement.fallback??''}${body}${extra?.html??''}</div>`,[search?.roll,r,extra?.roll].flat().filter(Boolean));
}
async function draw(k,{min,exclude=()=>false,context='',quiet=false,search=null,beforeShow=null}={}){
 const rows=DATA[k],t=await table(k),lo=min??rows[0].l,hi=rows.at(-1).u;
 if(!rows.some(x=>x.u>=lo&&!exclude(x)))throw Error('No eligible results in '+k);
 for(let i=0;i<200;i++){
 const r=await roll(`1d${hi-lo+1}${lo>1?'+'+(lo-1):''}`);
 const x=rows.find(x=>x.l<=r.total&&x.u>=r.total);if(!x||exclude(x))continue;
 // The evaluated workbook roll is authoritative. Do not call t.roll again:
 // Foundry may re-evaluate or filter results, particularly for conditional ranges.
 // The native table is retained as a reference; no existing table is modified.
 const nativeMatch=Array.from(t.results ?? []).some(y=>Number(y.range?.[0])===x.l && Number(y.range?.[1])===x.u);
 if(!nativeMatch) console.warn('Adventure Console: stored table range differs from workbook; using workbook result.',t.name,x.l,x.u);
 const extra=beforeShow?await beforeShow(x):null;
 if(!quiet)await show(k,x,r,t,context,search,extra);return x;
 }throw Error('Redraw limit reached: '+k);
}
let busy=false;
const options=(a)=>a.map(x=>`<option>${esc(x)}</option>`).join('');
// Player-owned world actors plus selected scene actors; deduplicate linked actors.
const partyActors=()=>{const list=new Map();for(const a of game.actors){if(a.hasPlayerOwner||game.users.some(u=>!u.isGM&&u.character?.id===a.id))list.set(a.uuid,a);}for(const t of canvas?.tokens?.controlled??[]){const a=t.actor;if(a)list.set(a.uuid,a);}return [...list.values()].sort((a,b)=>a.name.localeCompare(b.name));};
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
const defaults={tab:'Travel',reg:'Bright',hab:'forest',guide:'manual',bush:'1',req:'0',mod:'0',orientationMode:'auto',method:'actors',stationPC:'auto',dis:'',skipStationary:false,lootType:'lootRandom',lootQty:'1',pool:'Books',directQty:'1',filter:'',success:'1',confirmActive:true,confirmExhausted:false,confirmReplacement:true,autoSwitch:false};
let prefs={...defaults,...(game.user.getFlag(NS,settingsKey)||{})};
// The two encounter actions are independent; ignore the obsolete checkbox preference.
delete prefs.guarantee;
// Exhausted ruins stay tracked even if an older GM enabled automatic clearing.
delete prefs.autoClear;
if(!['Travel','Excavation','GM Tools'].includes(prefs.tab))prefs.tab='Travel';
// Migrate the previous shared guide score into independent manual defaults.
if(!Number.isInteger(Number(prefs.manualVig))||Number(prefs.manualVig)<1||Number(prefs.manualVig)>20)prefs.manualVig=guideVigilant;
if(!['0','1','2','3'].includes(String(prefs.manualBush)))prefs.manualBush=String(prefs.bush);

let pending=game.user.getFlag(NS,orientationKey)||null;
let prefsSave=Promise.resolve(),orientationSave=Promise.resolve();
function savePrefs(){const snapshot={...prefs};prefsSave=prefsSave.catch(()=>{}).then(()=>game.user.setFlag(NS,settingsKey,snapshot));return prefsSave;}
function savePending(){const snapshot=pending?{...pending}:null;orientationSave=orientationSave.catch(()=>{}).then(()=>game.user.setFlag(NS,orientationKey,snapshot));return orientationSave;}
const opt=(pairs,selected)=>pairs.map(([v,l])=>`<option value="${esc(v)}" ${String(v)===String(selected)?'selected':''}>${esc(l)}</option>`).join('');
const simple=(a,selected)=>opt(a.map(v=>[v,titleCase(v)]),selected);
const checked=v=>v?'checked':'';
const actorBushcraft=a=>{const list=Array.from(a?.items??[]);const matches=list.filter(i=>['boon','ability'].includes(i.type)&&(/bushcraft/i.test(String(i.system?.reference??''))||/^bushcraft(?:\s|$)/i.test(String(i.name??''))));if(!matches.length)return 0;return Math.min(3,matches.reduce((total,i)=>{const level=Number(i.system?.level?.value??i.system?.level);return total+(Number.isInteger(level)&&level>=1?level:1);},0));};
const field=(id,label,control)=>`<label for="${id}">${esc(label)}${control}</label>`;
const inp=(id,value,attrs='')=>`<input id="${id}" value="${esc(value??'')}" ${attrs}>`;
const sel=(id,pairs,value)=>`<select id="${id}">${opt(pairs,value)}</select>`;
const btn=(act,name,tip='',cls='')=>`<button type="button" data-act="${act}" class="${cls}" title="${esc(tip)}">${esc(name)}</button>`;
const section=(id,label,body,open=true,summary='')=>`<details class="ac-section" data-section="${id}" ${sectionOpen(id,open)}><summary><span>${esc(label)}</span><span class="ac-summary" id="summary-${id}">${summary}</span></summary><div class="ac-body">${body}</div></details>`;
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

const poolOptions=filter=>{const f=String(filter??'').trim().toLowerCase();const keys=Object.keys(DATA).filter(k=>titleCase(k).toLowerCase().includes(f)).sort((a,b)=>titleCase(a).localeCompare(titleCase(b)));return simple(keys,prefs.pool);};
const caps=()=>site?.total??site?.remaining??'';
// The Travel and Excavation panels share the same status but have separate actions.
const ruinCard=(s,travel=false)=>{
 if(!s)return '';
 const exhausted=s.remaining===0;
 return `<div class="ac-ruin-card ${exhausted?'exhausted':''}"><i class="fas fa-landmark" aria-hidden="true"></i><div class="ac-ruin-text"><div class="ruin-name">${esc(s.name)} — <span class="status">${exhausted?'Finds Exhausted':'Finds Remain'}</span></div><div class="ac-summary-text">${esc(s.region??'Unknown Region')} Davokar • ${esc(titleCase(s.habitat??'Unknown Habitat'))} • Day ${s.day??0} • ${s.remaining}/${s.total??'?'} Finds Remaining</div></div><div class="ac-ruin-actions">${travel?`<button type="button" data-ui="goExcavation" title="Open Excavation">Excavate</button>`:''}<button type="button" data-act="clearRuin" class="ac-icon" title="Clear Ruin" aria-label="Clear Ruin"><i class="fas fa-trash-can"></i></button></div></div>`;
};
const content=`<div class="sym-adventure-console ac" aria-label="Symbaroum Adventure Console"><style>
.ac{font-family:inherit;font-size:13px;line-height:1.25;padding:4px;box-sizing:border-box;max-width:100%;min-width:0}.ac *{box-sizing:border-box}.ac [hidden]{display:none!important}.ac label,.ac button,.ac select,.ac input,.ac summary,.ac td,.ac th,.ac p,.ac small{font-size:13px!important;line-height:1.25}.ac input,.ac select,.ac button{height:28px;min-height:28px;max-width:100%;margin:0;border-radius:4px;box-sizing:border-box}.ac button{padding:3px 7px;white-space:normal;cursor:pointer;line-height:1.15}.ac button:disabled{opacity:.55;cursor:default}.ac input,.ac select{width:100%;padding:2px 5px}.ac input[type=checkbox]{width:15px;height:15px;min-height:15px;vertical-align:middle;flex:none;margin-right:5px}.ac .ac-primary{background:#315a40;color:#fff;font-weight:700;min-height:33px;height:33px;border:1px solid #254b32;width:100%;}.ac .ac-header,.ac-row,.ac-tabs{display:flex;align-items:center;gap:6px;min-width:0}.ac .ac-header{margin:0 0 5px;justify-content:flex-end}.ac .ac-icon{width:29px;min-width:29px;padding:0;flex:none}.ac .ac-tabs{margin-bottom:5px}.ac .ac-tabs button{flex:1;font-weight:700;min-width:0}.ac .ac-tabs button[aria-selected=true]{background:#315a40;color:white;border-color:#315a40}.ac .ac-badge{font-size:11px;display:inline-block;padding:1px 5px;margin-left:4px;border-radius:8px;background:#315a40;color:#fff;vertical-align:middle}.ac .ac-badge.exhausted{background:#842e2e}.ac .ac-section{margin:4px 0;border:1px solid #8b795f;border-radius:4px;padding:0;overflow:hidden}.ac summary{display:flex;align-items:center;gap:5px;list-style:none;cursor:pointer;font-weight:700;background:rgba(139,121,95,.13);padding:5px 6px;min-height:27px}.ac summary::-webkit-details-marker{display:none}.ac summary::before{content:'▸';font-size:13px;margin-right:1px}.ac details[open]>summary::before{content:'▾'}.ac-summary{margin-left:auto;font-weight:400;font-size:11px;text-align:right;overflow-wrap:anywhere}.ac .ac-body{padding:5px 6px;display:grid;gap:5px}.ac-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:5px 8px;align-items:end}.ac label{display:block;min-width:0;margin:0}.ac label>input:not([type=checkbox]),.ac label>select{display:block;margin:2px 0 0}.ac .ac-span{grid-column:1/-1}.ac .ac-row>*{min-width:0}.ac .ac-row>.grow{flex:1;min-width:0}.ac .ac-row>.fixed{flex:none}.ac .ac-row>button.fixed{width:auto!important;min-width:0!important;flex:0 0 auto!important}.ac .ac-row.align-end{align-items:end}.ac .ac-row.align-end label{padding:0}.ac .ac-summary-text{font-size:11px;margin:0;color:inherit;opacity:.88}/* The Foundry/system button defaults can be width:100% even in flex rows.
 * Own the tracks and explicitly size the controls so text never collapses. */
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
.ac .ac-bar{height:6px;border-radius:4px;background:rgba(120,112,98,.25);overflow:hidden}.ac .ac-bar>div{height:100%;background:#a58a50}.ac .ac-compact{display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap}.ac table{width:100%;border-collapse:collapse;margin:0;table-layout:fixed}.ac td,.ac th{padding:2px 3px;overflow-wrap:anywhere;text-align:left}.ac .ac-party th:nth-child(1){width:30%}.ac .ac-party th:nth-child(2),.ac .ac-party th:nth-child(3){width:15%}.ac .ac-party th:nth-child(4){width:40%}.ac .ac-party input,.ac .ac-party select{width:100%!important;min-width:0}.ac .ac-mode button[aria-pressed=true]{background:#315a40;color:white}.ac .ac-mode button{flex:1}.ac .ac-notice{border-left:3px solid #315a40;background:rgba(49,90,64,.1);padding:4px 6px}.ac .ac-notice.warn{border-color:#aa6b25}.ac #status{font-size:11px;margin:3px 0 0;min-height:0;overflow-wrap:anywhere}.ac .ac-ops label{display:flex;align-items:flex-start;gap:3px}.ac .ac-ops input[type=checkbox]{margin:1px 2px 0 0}.ac .ac-ops{gap:6px}.ac #stationPreview{font-size:12px}.ac .ac-footer{font-size:10px;opacity:.8}.ac .ac-clear-symbol{font-size:14px}.ac .ac-inline-buttons button{flex:1}.ac .ac-panel{min-width:0}
</style>
<div class="ac-header"><button type="button" data-ui="expand" class="ac-icon" title="Expand All" aria-label="Expand All"><i class="fas fa-angles-down"></i></button><button type="button" data-ui="collapse" class="ac-icon" title="Collapse All" aria-label="Collapse All"><i class="fas fa-angles-up"></i></button></div>
<nav class="ac-tabs" role="tablist" aria-label="Adventure Console">
${['Travel','Excavation','GM Tools'].map(t=>`<button type="button" data-tab="${t}" role="tab" aria-selected="${prefs.tab===t}">${t}${t==='Excavation'?'<span id="excavationBadge" class="ac-badge" hidden></span>':''}</button>`).join('')}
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
<div id="travelRuin"></div>
${section('actions','Standalone Actions',`<div class="ac-grid">${btn('habitat','Check for Encounter','Roll the habitat normally, allowing No Encounter.')}${btn('scene','Generate Encounter','Guarantee an encounter by excluding No Encounter.')}${btn('ruin','Generate Ruin','Track a new ruin and initialize maximum finds.')}${btn('terrain','Generate Special Terrain','Roll regional terrain and all required follow-ups.')}${btn('mis','Generate Misfortune','Roll regional misfortune and explicit follow-ups.')}${btn('vengeful','Generate Vengeful Terrain','Generate the elemental manifestation.')}</div>`,true)}
</div>
<div data-panel="Excavation" class="ac-panel" ${prefs.tab==='Excavation'?'':'hidden'}>
<div id="excavationRuin"></div>
${section('ruin','Ruin Details',`<div class="ac-bar"><div id="ruinProgress"></div></div><div id="ruinDetails" class="ac-summary-text"></div><label for="newCap">Maximum Site Finds</label><div class="ac-row">${inp('newCap',caps(),'type="number" min="0" step="1" class="grow"')}${btn('cap','Adjust Maximum Finds','Set the site total (remaining for a legacy site) while preserving recovered finds.','fixed')}</div>`,false)}
${section('party','Search Party',`<div class="ac-row ac-mode"><button type="button" data-method="actors" aria-pressed="${prefs.method==='actors'}">Roll PC Tests</button><button type="button" data-method="manual" aria-pressed="${prefs.method==='manual'}">Enter Successes</button></div><div id="manualFields" ${prefs.method==='manual'?'':'hidden'}>${field('success','Successful Vigilant Tests',inp('success',prefs.success,'type="number" min="0" max="30" step="1"'))}<button type="button" data-ui="editParty" style="width:100%;margin-top:3px">Edit Participating PCs</button></div><div id="partyFields" ${prefs.method==='manual'?'hidden':''}><table class="ac-party"><thead><tr><th>PC</th><th>Vig.</th><th>Disc.</th><th>Resolution</th></tr></thead><tbody id="partyRows">${partyRows()}</tbody></table>${btn('refreshParty','Refresh Party and Scores','Read current player characters and selected tokens from Foundry.').replace('<button','<button style="width:100%"')}</div><label><input id="sparse" type="checkbox" ${checked(site?.sparse)}>Sparse with Treasure</label>`,true)}
${section('station','Stationary Discreet Test',`<select id="stationPC"></select><div id="manualDiscField" hidden>${field('dis','Discreet Target',inp('dis',prefs.dis,'type="number" min="1" max="20" placeholder="1–20"'))}</div><div class="ac-compact"><span id="stationPreview"></span></div>${btn('stationary','Manual Stationary Discreet Test','Run an additional test without advancing the search day. A failure triggers an Encounter Check (which can return No Encounter).')}`,true)}
<div class="ac-search-day-options" style="margin:6px 0"><label><input id="autoStationary" type="checkbox" ${checked(!prefs.skipStationary)}>Automatically Roll Stationary Discreet Tests</label><small id="stationAutomaticStatus" style="display:block;padding-left:20px">${prefs.skipStationary?'Automatic tests disabled. Manual tests remain available.':'Automatic checks from Day 2 onward.'}</small></div>
${btn('searchDay','Resolve Search Day','Resolve the configured search method and automatic stationary check if enabled, then advance the tracked excavation day.','ac-primary')}
</div>
<div data-panel="GM Tools" class="ac-panel" ${prefs.tab==='GM Tools'?'':'hidden'}>
${section('treasure','Treasure Generation',`<div class="ac-grid">${field('lootType','Find Type',sel('lootType',[['lootRandom','Random Finds'],['lootCuriosities','Curiosities'],['lootMystical','Mystical Treasures'],['lootArtifacts','Artifacts'],['lootBooks','Books'],['lootDebris','Debris']],prefs.lootType))}${field('lootQty','Quantity or Dice Formula',inp('lootQty',prefs.lootQty,'type="text"'))}</div>${btn('loot','Generate Treasure','Standalone draws do not alter the tracked ruin.','ac-primary')}`,true)}
${section('direct','Direct Tables',`<input id="poolFilter" type="search" value="${esc(prefs.filter)}" placeholder="Search Tables" aria-label="Search Tables"><div class="ac-grid" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr)">${field('pool','Roll Table',`<select id="pool">${poolOptions(prefs.filter)}</select>`)}${field('directQty','Quantity',inp('directQty',prefs.directQty,'type="text"'))}</div>${btn('direct','Draw Selected Table','Draw directly, without procedural follow-ups except for tracked ruins.','ac-primary')}`,true)}
${section('options','Options',`<div class="ac-ops" style="display:grid"><b>Ruin Management</b>
${[['confirmActive','Confirm Clearing a Ruin with Finds Remaining'],['confirmExhausted','Confirm Clearing a Ruin with Finds Exhausted'],['confirmReplacement','Confirm Replacing a Ruin with Finds Remaining'],['autoSwitch','Automatically Switch to Excavation When a Ruin Is Discovered']].map(([k,l])=>`<label><input type="checkbox" id="${k}" ${checked(prefs[k])}>${l}</label>`).join('')}</div>`,false)}
</div><p id="status" role="status" aria-live="polite"></p></div>`;
const prefTextIds=['reg','hab','guide','bush','req','mod','orientationMode','stationPC','dis','lootType','lootQty','pool','directQty','success'];
const prefCheckIds=['confirmActive','confirmExhausted','confirmReplacement','autoSwitch'];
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
async function confirmAction(title,content){return foundry.applications.api.DialogV2.confirm({window:{title},content,rejectClose:false});}
async function ruinStatus(title,name,details=''){
 await chat(`<div style="border:1px solid #aaa79e;border-radius:4px;overflow:hidden;margin:4px 0;text-align:center"><div style="background:#dedacf;color:#39362d;border-bottom:1px solid #aaa79e;padding:4px 6px;font-weight:bold;font-size:13px;line-height:1.3">${esc(title.toUpperCase())}</div><div style="padding:6px;font-size:13px;line-height:1.4;overflow-wrap:anywhere"><div style="font-weight:bold">${esc(name)}</div>${details}</div></div>`);
}
async function clearSite(){
 if(!site)return;
 const name=site.name;site=null;await saveSite();
 await ruinStatus('Ruin Cleared',name);
}
function selectedDiscreet(root){const raw=root.querySelector('#dis')?.value??'',mode=root.querySelector('#stationPC')?.value|| (raw.trim()!==''?'manual':'auto');const list=eligibleDiscreet();if(mode==='manual')return {name:'GM Override',v:raw.trim()===''?NaN:Number(raw)};if(mode==='auto')return list[0];return list.find(p=>p.key===mode);}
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
 const orient=async()=>{validateOrientation();const b=num('bush'),req=requiredBushcraft(reg,hab,val('req')),short=Math.max(0,req-b),pen=bushcraftPenalty(req,b),target=num('vig')+num('mod')-pen,autoName=val('guide')==='auto'?root.querySelector('#guide').dataset?.autoName:'';if(!b){const search=await orientationBanner(true,'Master Daily Events','No eligible guide — no Orientation die rolled.');return {fail:true,key:'Master Daily Events',search};}const mode=val('orientationMode');if(mode!=='auto'){const fail=mode==='fail',key=fail||short?'Master Daily Events':mode==='great'?'Orientation Success 5+':'Orientation Success';const search=await orientationBanner(fail,key,`Orientation (GM manual override${autoName?' — '+autoName:''}): ${fail?'failure':mode==='great'?'pass by 5+':'pass (0–4)'}; ${key}${short&&!fail?' (underqualified guide)':''}. No Orientation die rolled.`);return {fail,key,search};}const r=await roll('1d20'),margin=target-r.total,fail=margin<0,key=fail||short?'Master Daily Events':margin>=5?'Orientation Success 5+':'Orientation Success';const search=await orientationBanner(fail,key,`Orientation${autoName?' — '+autoName:''}: ${r.total} vs ${target} (Vigilant ${num('vig')}, GM modifier ${num('mod')>=0?'+':''}${num('mod')}, Bushcraft penalty ${pen}); margin ${margin}; ${fail?'failure':key}`,r);return {fail,key,search};};
 const ruin=async(context='',search=null,reportSkip=true)=>{if(site?.remaining>0&&prefs.confirmReplacement){const ok=await confirmAction('Replace Tracked Ruin?',`<p><b>${esc(site.name)}</b> has ${site.remaining} finds remaining. Discover a new ruin and replace its excavation progress?</p>`);if(!ok){if(reportSkip)await note('Ruin discovery skipped — existing tracked ruin retained.');return null;}}const result=await draw('Ruins',{context,search,beforeShow:async x=>{const next={name:x.n,cap:x.cap,remaining:null,day:0,sparse:false,region:reg,habitat:hab};const r=await initializeSite(next);site=next;await saveSite();const capHTML=plainRolls(x.html).replace(/(<strong[^>]*>Maximum finds — GM only<\/strong>[\s\S]*?<div style="font-weight:bold;font-size:14px;">)[\s\S]*?(<\/div>)/i,(_,before,after)=>before+esc(String(site.total))+after);return {html:`<p style="margin:6px 0 0"><b>Maximum Finds: ${site.total} | Remaining: ${site.remaining}</b></p>`,roll:r,cardHtml:capHTML};}});if(site&&prefs.autoSwitch){prefs.tab='Excavation';await savePrefs();}return result;};
 const corruption=async (count,region=reg)=>{await draw(regional('Corrupted Nature Forms',region));const seen=new Set();let vir=false;for(let i=0;i<count;i++){const x=await draw('Corrupted Nature dangers',{exclude:x=>seen.has(x.l)||(vir&&x.family==='Virulent Corruption')});seen.add(x.l);if(x.family==='Virulent Corruption')vir=true;}await note('One corruption zone; stagger creature waves by 1d6+5 turns, weakest first.');};
 let zone=false;
 const terrain=async()=>{const x=await draw(regional('Special Terrain'));if(/^Vengeful Terrain$/i.test(x.n))await draw('Vengeful Terrain');if(/corrupted nature/i.test(x.n)){zone=true;await corruption(/severely/i.test(x.n)?5:/slightly/i.test(x.n)?1:3);}return x;};
 const habitat=async(required,context,search=null,location={region:reg,habitat:hab})=>{
   const {region,habitat:localHab}=location, key=['forest','water'].includes(localHab)?region+' '+localHab:localHab;
   const rows=DATA[key],min=required?rows[0].u+1:undefined;
   // Roll one suggestion per actual required scene and attach that die
   // to the same message as the habitat roll. A roll-twice wrapper is not a scene.
   const suggest=async scene=>{
     if(!required||/roll twice|^no encounter$/i.test(scene.n))return null;
     const r=await roll('1d4');return {scenario:r.total,roll:r};
   };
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
   const autoCard=async x=>['From Bad to Worse','Lair of Evil'].includes(x.n)?{cardHtml:plainRolls(x.html),html:'<p><b>Explicit follow-up rolled automatically; see the following cards.</b></p>'}:null;
   const first=await draw(regional('Misfortunes'),{search,beforeShow:autoCard});
   const results=[first];
   if(first.n==='From Bad to Worse'){
     const seen=new Set([first.l]);
     for(let i=0;i<2;i++){const x=await draw(regional('Misfortunes'),{exclude:r=>r.n==='From Bad to Worse'||seen.has(r.l),context:'From Bad to Worse — additional misfortune '+(i+1)+' of 2',beforeShow:autoCard});seen.add(x.l);results.push(x);}
   }
   for(const x of results)if(x.n==='Lair of Evil'){
     // An explicit extra raw scene. Separate from the later master-driven encounter.
     const previousZone=zone;zone=false;await habitat(false,'Lair of Evil — additional raw habitat check');zone=previousZone;
   }
   return first;
 };
 const requireStationaryTarget=()=>{const best=selectedDiscreet(root),target=best?.v;if(!Number.isInteger(target)||target<1||target>20)throw Error('No valid Discreet target. Set a searching PC’s Discreet or enter a manual override.');return best;};
 const stationary=async(tester=null)=>{const manual=tester===null,heading=manual?'MANUAL STATIONARY DISCREET':'STATIONARY DISCREET';if(!site)throw Error('Generate a ruin first.');const location=await siteContext(),best=tester??requireStationaryTarget(),target=best.v;const r=await roll('1d20'),pass=r.total<=target;const detail=esc(`${best?.name?best.name+' — ':''}${r.total} vs ${target}`);const banner=pass?`<div style="background:#285b3b;color:white;padding:8px;border-radius:4px;font-weight:bold"><div>${heading} — SUCCESS</div><div style="margin-top:4px;font-weight:normal">${detail}</div></div>`:`<div style="background:#704522;color:#fff;border:1px solid #a77943;border-left:5px solid #d6a65e;padding:8px;border-radius:4px;margin-bottom:6px"><div style="font-weight:bold;letter-spacing:.5px">⚠ ${heading} — FAILURE</div><div style="margin-top:4px">${detail}</div><div style="font-size:11px;margin-top:4px">Habitat encounter check triggered</div></div>`;if(pass)await chat(banner,r);else await habitat(false,manual?'Manual Stationary Discreet Test':'Automatic Stationary Discreet Test',{html:banner,roll:r},location);return !pass;};
 const startSearchDay=async({participants=null,manualSuccesses=null}={})=>{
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
     }else await draw(k,{search});
   }
 };
 if(pool)return directDraw(pool);
 if(act==='searchDay')act=prefs.method==='manual'?'search':'searchActors';
 switch(act){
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
   await chat(`<div style="border-top:3px double #806444;border-bottom:3px double #806444;padding:8px 4px;margin:4px 0;text-align:center"><div style="background:#594d38;color:#fff;padding:5px;font-weight:bold;letter-spacing:1px">◆ END OF TRAVEL DAY ◆</div><p style="margin:8px 0 4px;font-weight:bold">${events.length?`${events.length} Daily Event ${events.length===1?'Category':'Categories'} Generated`:'No Daily Events Generated'}</p>${events.length?`<p style="margin:4px 0">${esc(events.join(' · '))}</p>`:''}${ruinSkipped?'<p style="margin:4px 0;color:#704522">Ruin discovery skipped — existing site retained.</p>':''}</div>`);break;
 }
 case 'orient':{
   if(currentOrientation(root)){await note('Orientation already recorded. Continue Travel Day or clear the recorded result to roll again.');break;}
   const o=await orient();if(o.fail)await misfortune(o.search);
   pending={signature:orientationSignature(root),key:o.key,fail:o.fail};await savePending();break;
 }
 case 'resetOrient':pending=null;await savePending();break;
 case 'clearRuin':{
   if(!site)break;
   if((site.remaining===0?prefs.confirmExhausted:prefs.confirmActive)&&!await confirmAction('Clear Tracked Ruin?',`<p>Clear <b>${esc(site.name)}</b> and its excavation progress? ${site.remaining} finds remain. Previously awarded items and chat cards will not be removed.</p>`))break;
   await clearSite();break;
 }
 case 'vengeful':await draw('Vengeful Terrain');break;
 case 'mis':await misfortune();break;
 case 'habitat':await habitat(false,'Encounter Check');break;
 case 'scene':await habitat(true,'Generated Encounter');break;
 case 'terrain':await terrain();break;
 case 'ruin':await ruin();break;
 case 'cap':{if(!site)throw Error('Generate a ruin first.');const recovered=site.recovered??(site.total!=null?site.total-site.remaining:null);const raw=val('newCap').trim(),input=raw===''?NaN:Number(raw);if(!Number.isSafeInteger(input)||input<(recovered??0))throw Error(`Enter a whole-number cap of at least ${recovered??0}.`);if(recovered===null){site.remaining=input;}else{site.total=input;site.recovered=recovered;site.remaining=input-recovered;}await saveSite();await ruinStatus('Maximum Finds Updated',site.name,`<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin-top:5px">${[['Maximum',site.total??'Unknown'],['Recovered',site.recovered??'Unknown'],['Remaining',site.remaining]].map(([label,value])=>`<div><div style="font-size:11px">${label}</div><b${label==='Remaining'?` style="color:${site.remaining===0?'#842e2e':'#285b3b'}"`:''}>${esc(value)}</b></div>`).join('')}</div>`);break;}
 case 'refreshParty':{await persistPCs(root);for(const a of partyActors()){const v=vigilant(a),d=attribute(a,'discreet');pcPrefs[pcKey(a)]={...pcPrefs[pcKey(a)],...(v!==null?{v}:{}),...(d!==null?{d}:{})};}root.querySelector('#partyRows').innerHTML=partyRows();const guide=root.querySelector('#guide');const wanted=guide.value;guide.innerHTML=partySelect();if([...guide.options].some(o=>o.value===wanted))guide.value=wanted;else{guide.value='manual';changeGuide(root);prefs.guide='manual';}const snapshot={...pcPrefs};try{localStorage.setItem(pcStorageKey,JSON.stringify(snapshot));}catch(err){console.warn(err);}pcSave=pcSave.catch(()=>{}).then(()=>savePCSnapshot(snapshot));await pcSave;break;}
 case 'searchActors':
 case 'search':{if(!site||site.remaining===null)throw Error('Generate a ruin first.');if(site.remaining===0)throw Error('Site exhausted.');const location=await siteContext();let successes=0,findsRecovered=0,stationaryFailed=false;if(act==='searchActors'){const rows=[...root.querySelectorAll('[data-search-actor]')].map(el=>({name:el.cells[0].textContent,mode:el.querySelector('.search-mode').value,v:el.querySelector('.search-vig').value})).filter(x=>x.mode!=='skip');if(!rows.length)throw Error('No participating characters. Refresh party or use manual success count.');for(const x of rows)if(x.mode==='auto'&&(!x.v||!Number.isInteger(Number(x.v))||Number(x.v)<1||Number(x.v)>20))throw Error('Enter a valid Vigilant score for '+x.name);stationaryFailed=await startSearchDay({participants:rows.length});const failures=[],failureRolls=[];for(const x of rows){const r=x.mode==='auto'?await roll('1d20'):null;const pass=r?r.total<=Number(x.v):x.mode==='pass';if(pass)successes++;const result=`${x.name}: ${r?`${r.total} vs Vigilant ${x.v}`:'Manual result'} — ${pass?'SUCCESS':'FAILURE'}`;const banner=`<div style="background:${pass?'#285b3b':'#842e2e'};color:#fff;padding:8px;border-radius:4px;font-weight:bold;margin-bottom:6px">${esc(result)}</div>`;if(!pass){failures.push(esc(result));if(r)failureRolls.push(r);}if(pass){if(site.remaining>0){if(!await sparsePass()){await chat(`${banner}<p>Sparse with Treasure — no find.</p>`,r);continue;}await find(x.name,{html:banner,roll:r},location.region);site.remaining--;findsRecovered++;if(site.recovered!=null)site.recovered++;await saveSite();}else await chat(`${banner}<p>No find — site exhausted.</p>`,r);}}if(failures.length)await chat(`<div style="background:#842e2e;color:#fff;padding:8px;border-radius:4px;font-weight:bold"><div style="margin-bottom:6px">FAILED SEARCHES (${failures.length})</div>${failures.map((f,i)=>`<div style="${i?'border-top:1px solid rgba(255,255,255,.35);padding-top:5px;margin-top:5px':''}">${f}</div>`).join('')}</div>`,failureRolls.length?failureRolls:undefined);}else{const count=num('success');if(val('success').trim()===''||!Number.isInteger(count)||count<0||count>30)throw Error('Enter a whole number of successful PC searches from 0 to 30.');successes=count;stationaryFailed=await startSearchDay({manualSuccesses:count});for(let i=0;i<successes&&site.remaining>0;i++){if(!await sparsePass()){await note('Sparse with Treasure — no find.');continue;}await find('',null,location.region);site.remaining--;findsRecovered++;if(site.recovered!=null)site.recovered++;await saveSite();}}await chat(`<div style="border-top:3px double #806444;border-bottom:3px double #806444;padding:8px 4px;margin:4px 0;text-align:center"><div style="background:#594d38;color:#fff;padding:5px;font-weight:bold;letter-spacing:1px">◆ END OF SEARCH DAY ${site.day} ◆</div><p style="margin:8px 0 4px;font-weight:bold">${successes} Successful Vigilant ${successes===1?"Test":"Tests"}</p><p style="margin:4px 0;font-weight:bold">${findsRecovered} ${findsRecovered===1?"Find":"Finds"} Recovered</p>${stationaryFailed?'<p style="margin:4px 0;font-weight:bold;color:#704522">⚠ Stationary Discreet check failed.</p>':''}<p style="margin:4px 0;font-weight:bold">${esc(site.name)}: ${site.remaining} finds remaining.</p></div>`);break;}
 case 'stationary':await stationary();break;
 case 'find':await find();break;
 case 'direct':await directDraw(val('pool'));break;
 }
}
const adventureDialog=new Dialog({
 title:'Symbaroum — Adventure Console',
 content,
 buttons:{close:{label:'Close'}},
 close:async html=>{
   activeDialog=undefined;
   const root=html?.[0]??html;
   if(!root?.querySelector?.('#vig'))return;
   readPrefs(root);
   await Promise.all([persistGuide(root),persistSections(root),persistPCs(root),savePrefs()]);
 },
 render:html=>{
   const root=html?.[0]??html;
   const $=id=>root.querySelector('#'+id), status=$('status');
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
     const p=selectedDiscreet(root),target=p?.v,valid=Number.isInteger(target)&&target>=1&&target<=20;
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
     if(p){pendingStatus.classList.toggle('warn',p.fail);pendingStatus.textContent=`Recorded Orientation — ${p.fail?'Failure • Misfortune Resolved':p.key==='Orientation Success 5+'?'Pass by 5+':p.key==='Master Daily Events'?'Pass • Baseline Events':'Pass'}`;}
     root.querySelector('[data-act="daily"]').textContent=p||mode!=='auto'?'Continue Travel Day':'Run Full Travel Day';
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
     const k=$('lootType'),label=k.selectedOptions[0]?.textContent??'Treasure';
     root.querySelector('[data-act="loot"]').textContent='Generate '+label;
     $('summary-treasure').textContent=label+' • '+$('lootQty').value;
     $('summary-direct').textContent=($('pool').selectedOptions[0]?.textContent??'No Matching Table')+' • '+$('directQty').value;
   };
   const updateDisabled=()=>{
     for(const b of root.querySelectorAll('button[data-act]')){
       const act=b.dataset.act;
       b.disabled=busy||(['cap','stationary','clearRuin'].includes(act)&&!site)||(act==='searchDay'&&(!site||site.remaining===0))||(act==='direct'&&!$('pool').value)||(act==='resetOrient'&&!currentOrientation(root));
     }
     if(busy)for(const b of root.querySelectorAll('button[data-tab],button[data-ui],button[data-method]'))b.disabled=true;
     else for(const b of root.querySelectorAll('button[data-tab],button[data-ui],button[data-method]')){b.disabled=false;}
   };
   const refresh=()=>{syncAutomaticGuide(root);setTab();setSearchMode();refreshRuin();refreshStation();refreshTarget();updateTools();updateDisabled();resizeToContent();};
   // Persist settings on meaningful edits; do not allow edits to change the active operation's inputs.
   const persistInputs=async()=>{syncAutomaticGuide(root);readPrefs(root);await Promise.all([persistGuide(root),persistPCs(root),savePrefs(),invalidateOrientation(root)]);refreshStation();refreshTarget();updateTools();updateDisabled();resizeToContent();};
   for(const el of root.querySelectorAll('details[data-section]'))on(el,'toggle',async()=>{await persistSections(root);resizeToContent();});
   on($('guide'),'change',async()=>{
     changeGuide(root);
     await persistInputs();
   });
   for(const id of [...prefTextIds.filter(id=>id!=='guide'),'vig','autoStationary',...prefCheckIds]){
     const el=$(id);if(!el)continue;
     on(el,'change',persistInputs);
     if(['vig','dis','success'].includes(id))on(el,'input',()=>{persistPCs(root);refreshStation();refreshTarget();});
   }
   on($('poolFilter'),'input',async()=>{
     const before=$('pool').value;readPrefs(root);
     $('pool').innerHTML=poolOptions($('poolFilter').value);
     if([...$('pool').options].some(o=>o.value===before))$('pool').value=before;
     await persistInputs();
   });
   for(const event of ['change','input'])on($('partyRows'),event,()=>{persistPCs(root);refreshStation();updateDisabled();});
   on($('sparse'),'change',async()=>{if(site){site.sparse=$('sparse').checked;await saveSite();}});
   const click=async e=>{
     const b=e.target.closest?.('button');if(!b||!root.contains(b))return;
     if(!b.dataset.tab&&!b.dataset.ui&&!b.dataset.method&&!b.dataset.act)return;
     e.preventDefault();if(busy||operationInProgress||b.disabled)return;
     if(b.dataset.tab){prefs.tab=b.dataset.tab;await savePrefs();refresh();return;}
     if(b.dataset.method){prefs.method=b.dataset.method;editParty=false;await savePrefs();setSearchMode();refreshStation();resizeToContent();return;}
     if(b.dataset.ui==='expand'||b.dataset.ui==='collapse'){
       const open=b.dataset.ui==='expand';for(const el of root.querySelectorAll('details[data-section]'))if(el.dataset.section==='location'||el.closest('[data-panel]')?.dataset.panel===prefs.tab)el.open=open;await persistSections(root);resizeToContent();return;
     }
     if(b.dataset.ui==='editParty'){editParty=!editParty;setSearchMode();resizeToContent();return;}
     if(b.dataset.ui==='goExcavation'){prefs.tab='Excavation';await savePrefs();refresh();return;}
     if(!b.dataset.act)return;
     busy=true;operationInProgress=true;
     // Freeze form inputs during asynchronous operations; capture values before disabling controls.
     syncAutomaticGuide(root);readPrefs(root);const fields=[...root.querySelectorAll('input,select')].filter(x=>!x.disabled);
     fields.forEach(x=>x.disabled=true);updateDisabled();status.textContent='Rolling…';
     try{
       await Promise.all([persistGuide(root),persistPCs(root),savePrefs(),invalidateOrientation(root)]);
       await run(root,b.dataset.act,b.dataset.pool);
       await savePrefs();status.textContent='Complete — see GM chat.';
     }catch(err){report(err);}
     finally{
       busy=false;operationInProgress=false;fields.forEach(x=>{x.disabled=false;});
       if(root.isConnected)refresh();
     }
   };
   on(root,'click',click);
   // Initial option values are restored before the first refresh; old PC and guide flags remain authoritative.
   if(!Array.from($('guide').options).some(o=>o.value===prefs.guide)){
     $('guide').value='manual';changeGuide(root);prefs.guide='manual';savePrefs().catch(report);
   }
   refresh();
 }
},{width:620,height:'auto',resizable:true});activeDialog=adventureDialog;adventureDialog.render(true);

} catch (err) { activeDialog=undefined; console.error("Symbaroum Adventure Console startup failed", err); ui.notifications.error("Adventure Console startup failed: " + (err?.message ?? String(err))); } finally { launching=false; }

}
