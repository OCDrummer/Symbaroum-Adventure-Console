// Shared UI and projections. The original journal/expedition/run is authoritative.
import {playEvent} from "./sound-events.mjs";
export const AC="symbaroum-adventure-console", EC="symbaroum-encounter-console", COOLDOWN=60000;
const list=x=>Array.from(x?.contents??x??[]);
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shared=globalThis[Symbol.for("symbaroum.pending-actions.v1")]??={providers:new Map(),mounts:new Set(),registered:new Set(),hooks:false,last:new Map(),queue:Promise.resolve()};
globalThis[Symbol.for("symbaroum.pending-actions.v1")]=shared;
export const primary=()=>{const users=list(globalThis.game?.users).filter(u=>u.active&&u.isGM).sort((a,b)=>a.id.localeCompare(b.id));return !!game.user?.isGM&&(!users.length||users[0].id===game.user.id);};
export const integrated=()=>game.modules?.get(AC)?.active&&game.modules?.get(EC)?.active&&game.modules.get(EC)?.api?.integrationStatus?.()==="Integrated";
export function privateJournal(j){return !!j?.ownership&&Object.entries(j.ownership).every(([k,v])=>!v||k!=="default"&&game.users.get(k)?.isGM);}
export function scopedRows(rows,source,linked=false){return [...new Map(rows.filter(r=>r.source===source||linked).map(r=>[r.id,r])).values()].sort((a,b)=>(a.wait==="gm"?0:1)-(b.wait==="gm"?0:1)||a.category.localeCompare(b.category)||a.label.localeCompare(b.label));}
export function registerPendingProvider(key,provider){shared.providers.set(key,provider);}
export function pendingRows(source){
 if(!globalThis.game?.user?.isGM)return [];
 const rows=[];for(const provider of shared.providers.values())try{rows.push(...provider());}catch(e){console.warn("Pending Actions projection",e);}
 return scopedRows(rows.filter(r=>game.modules?.get(r.source)?.active!==false),source,integrated());
}
export function dayPolicy(rows,ignore=[]){const applicable=rows.filter(r=>!ignore.includes(r.id));return {blocking:applicable.filter(r=>r.blocking),other:applicable.filter(r=>!r.blocking)};}
function key(source){return "symbaroum.pending."+game.world?.id+"."+game.user?.id+"."+source;}
function view(source){try{return JSON.parse(localStorage.getItem(key(source))||"{}");}catch{return {};}}
function setView(source,id,value){try{localStorage.setItem(key(source),JSON.stringify({...view(source),[id]:value}));}catch{}}
const lastKey="pendingReminderTimes";
function lastSent(row){let times={};try{times=game.settings.get(row.source,lastKey)??{};}catch{}return Math.max(Number(times[row.id])||0,shared.last.get(row.id)||0);}
export function reminderState(row,now=Date.now()){
 const users=(row.users??[]).map(id=>game.users.get(id)).filter(u=>u&&!u.isGM&&u.active);
 return {users,disabled:!users.length||now-lastSent(row)<COOLDOWN,reason:!users.length?"Player Offline":now-lastSent(row)<COOLDOWN?"Reminder Recently Sent":"Remind Player"};
}
export function registerPendingSource(source){
 if(!shared.registered.has(source)){shared.registered.add(source);Hooks.once("init",()=>game.settings.register(source,lastKey,{scope:"world",config:false,type:Object,default:{},onChange:refreshPending}));}
 if(shared.hooks)return;shared.hooks=true;
 for(const hook of ["updateJournalEntry","createJournalEntry","deleteJournalEntry","updateUser","createChatMessage","updateChatMessage","deleteChatMessage","updateActor","updateSetting"]){Hooks.on(hook,()=>scheduleRefresh());}
 Hooks.on("createChatMessage",m=>{const r=m.getFlag?.(AC,"pendingReminder")??m.getFlag?.(EC,"pendingReminder");if(!game.user?.isGM&&m.author?.isGM&&m.whisper?.includes(game.user.id)&&r)ui.notifications.info(r.label+" — reminder");});
}
let queued=false;
function scheduleRefresh(){if(queued)return;queued=true;setTimeout(()=>{queued=false;refreshPending();},40);}
async function sendReminder(row){
 if(!primary())throw Error("Only the active GM may send reminders.");
 const live=pendingRows(row.source).find(x=>x.id===row.id);if(!live?.remind)throw Error("Action no longer pending.");
 const status=reminderState(live);if(status.disabled)throw Error(status.reason);
 const target=status.users.map(u=>u.id);
 // Provider restores the existing prompt before sending a notification. No new test.
 const extra=await live.remind(target);
 await ChatMessage.create({content:"<p><b>"+esc(live.label)+" — Reminder</b></p><p>Complete your outstanding action using the existing test.</p>",whisper:target,flags:{[row.source]:{pendingReminder:{label:live.label,...extra}}}});
 const now=Date.now();shared.last.set(row.id,now);setTimeout(refreshPending,COOLDOWN+100)?.unref?.();let times={};try{times=game.settings.get(row.source,lastKey)??{};}catch{}
 const trimmed=Object.fromEntries(Object.entries({...times,[row.id]:now}).filter(([,v])=>now-v<COOLDOWN*2));await game.settings.set(row.source,lastKey,trimmed);
 // Reminder cues are targeted to actual recipients, no hidden information.
 void playEvent("pendingReminder",{source:row.source,actor:live.actorUuid?await fromUuid(live.actorUuid):null,targetUsers:target});
}
function button(id,act,label,icon,disabled=false){return '<button type="button" data-pa-act="'+esc(act)+'" data-pa-id="'+esc(id)+'" title="'+esc(tips[act]??label)+'" aria-label="'+esc(label)+'" '+(disabled?"disabled":"")+'>'+(icon?'<i class="fas '+esc(icon)+'"></i>':esc(label))+'</button>';}
const icon={approve:"fa-check",deny:"fa-xmark",open:"fa-up-right-from-square",roll:"fa-dice-d20",cancel:"fa-ban",remind:"fa-bell"};
const tips={resolve:"Resolve This Encounter Event",defer:"Keep This Event Pending for Later Resolution",dismiss:"Dismiss This Event Without Applying Its Effects"};
const label={approve:"Approve Item Claim",deny:"Deny Item Claim",open:"Open Pending Action",roll:"GM Roll",cancel:"Cancel Test",authorize:"Authorize Roll",review:"Review",resolve:"Resolve",defer:"Defer",dismiss:"Dismiss"};
function actionButtons(r){const disabled=!primary();return Object.keys(r.actions??{}).filter(k=>k!=="resolve"&&k!=="defer"&&k!=="dismiss").map(k=>button(r.id,k,r.tooltips?.[k]??label[k]??k,icon[k],disabled&&k!=="open")).join("")+(r.remind?button(r.id,"remind",reminderState(r).reason,icon.remind,disabled||reminderState(r).disabled):"");}
export function pendingHTML(source,rows=pendingRows(source),state=view(source)){
 const isAC=source===AC,helpClass=isAC?"ac-help":"sec-help";
 const grouped=["gm","player"].map(wait=>{const rs=rows.filter(r=>r.wait===wait);if(!rs.length)return "";
  return '<details class="pa-group" data-pa-section="'+wait+'" '+(state[wait]?"open":"")+'><summary><b>Awaiting '+(wait==="gm"?"GM":"Players")+'</b><span>'+rs.length+' Pending</span></summary>'+[...new Set(rs.map(r=>r.category))].map(category=>{
   const cat=rs.filter(r=>r.category===category),k=wait+":"+category;
   return '<details class="pa-category" data-pa-section="'+esc(k)+'" '+(state[k]!==false?"open":"")+'><summary><b>'+esc(category)+'</b><span>'+cat.length+'</span></summary>'+cat.map(r=>'<div class="pa-row"><span title="'+esc(r.detail??r.label)+'">'+esc(r.label)+'</span><div class="pa-buttons">'+(r.skulls!=null?Array.from({length:3},(_,i)=>'<i class="fas fa-skull" title="'+r.skulls+' of 3 failures" style="color:'+(i<r.skulls?"#983d36":"#a5a599")+'"></i>').join(""):"")+actionButtons(r)+'</div></div>'+(state["review:"+r.id]&&r.review?'<div class="pa-review"><div>'+esc(r.review.context)+'</div><p><b>Trigger:</b> '+esc(r.review.trigger)+'</p><p>'+esc(r.review.text)+'</p><div class="pa-buttons">'+["resolve","defer","dismiss","open"].filter(a=>r.actions?.[a]).map(a=>button(r.id,a,label[a],icon[a],!primary()&&a!=="open")).join("")+'</div></div>':"")).join("")+'</details>';
  }).join("")+'</details>';
 }).join("");
 return '<details class="pa-root '+(isAC?"ac-section":"")+(rows.length?" pa-pending":"")+'" data-pa-section="root" '+(state.root?"open":"")+'><summary><b>Pending Actions</b><span title="Total outstanding GM and player actions">'+rows.length+' Pending</span><button class="'+helpClass+'" type="button" data-pa-act="help" title="Open User Manual: Pending Actions" aria-label="Help: Pending Actions">?</button></summary><div class="pa-body">'+(grouped||'<small>No pending actions.</small>')+'</div></details>';
}
const style='<style>.pa-root{margin:3px 0;border:1px solid #9b978a;border-radius:3px;background:transparent}.pa-root summary{display:flex!important;align-items:center;gap:5px;padding:3px 5px;cursor:pointer;list-style:none;min-height:22px;background:#d6d5c955;color:inherit}.pa-root summary:before{content:"▸";font-size:11px;flex:none}.pa-root details[open]>summary:before,.pa-root[open]>summary:before{content:"▾"}.pa-root summary>b{font-size:12px;flex:1;min-width:0}.pa-root summary>span{font-size:11px;margin-left:auto;white-space:nowrap}.pa-root.pa-pending>summary{background:#e5d9bd;color:#3c3423}.pa-root.pa-pending>summary>span{color:#79531d;font-weight:700}.pa-root .pa-body{padding:3px}.pa-root .pa-group,.pa-root .pa-category{margin:2px 0;border:0;background:none}.pa-root .pa-group>summary{background:#9b978a30}.pa-root .pa-category>summary{padding-left:8px;background:transparent}.pa-root .pa-row{display:flex;align-items:center;justify-content:space-between;gap:4px;min-height:23px;padding:2px 4px;border-bottom:1px solid #9995}.pa-root .pa-row>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px}.pa-root .pa-buttons{display:flex;align-items:center;gap:3px;flex:none}.pa-root .pa-buttons button{width:auto!important;min-width:22px;min-height:22px;padding:0 4px;line-height:19px;font-size:11px;margin:0}.pa-root .pa-review{padding:5px;border:1px solid #aaa7}.pa-root .pa-review p{margin:3px 0;font-size:12px}.pa-root button:disabled{opacity:.45}.pa-root .pa-buttons i{font-size:11px}.pa-root>summary>button{flex:none}</style>';
export const pendingMount=()=>'<div data-pa-mount>'+style+'<div data-pa-content></div></div>';
function renderMount(m,force=false){
 const rows=pendingRows(m.source),html=pendingHTML(m.source,rows,view(m.source));if(force||m.html!==html){m.content.innerHTML=html;m.html=html;}
}
export function refreshPending(){for(const m of shared.mounts){if(!m.node.isConnected){shared.mounts.delete(m);continue;}renderMount(m);}}
export function bindPendingActions(root,source,{help}={}){
 const node=root?.querySelector?.("[data-pa-mount]");if(!node||node.dataset.bound)return;node.dataset.bound="1";
 const m={node,content:node.querySelector("[data-pa-content]"),source,help};shared.mounts.add(m);renderMount(m);
 node.addEventListener("toggle",e=>{if(e.target.dataset.paSection)setView(source,e.target.dataset.paSection,e.target.open);},true);
 node.addEventListener("click",e=>{
  const b=e.target.closest?.("[data-pa-act]");if(!b)return;e.stopPropagation();e.preventDefault();const act=b.dataset.paAct,id=b.dataset.paId;
  if(act==="help"){void Promise.resolve(help?.()).catch(e=>ui.notifications.warn(e.message));return;}
  if(act==="review"&&pendingRows(source).find(r=>r.id===id)?.review){setView(source,"review:"+id,!view(source)["review:"+id]);renderMount(m,true);return;}
  if(act==="defer"){setView(source,"review:"+id,false);renderMount(m,true);return;}
  b.disabled=true;const task=shared.queue.catch(()=>{}).then(async()=>{
    const row=pendingRows(source).find(r=>r.id===id);if(!row)throw Error("Action is no longer pending.");
    if(act==="remind")await sendReminder(row);
    else {if(act!=="open"&&!primary())throw Error("Only the active GM may resolve this action.");const f=row.actions?.[act];if(!f)throw Error("Action unavailable.");await f();}
  });shared.queue=task;task.catch(e=>ui.notifications.warn(e.message)).finally(()=>{if(b.isConnected)b.disabled=false;refreshPending();});
 });
}
export function expandPending(source,open){for(const m of shared.mounts)if(m.source===source&&m.node.isConnected)for(const d of m.node.querySelectorAll("details[data-pa-section]")){d.open=open;setView(source,d.dataset.paSection,open);}}
export function focusPending(source){setView(source,"root",true);for(const m of shared.mounts)if(m.source===source&&m.node.isConnected){renderMount(m,true);m.node.scrollIntoView?.({block:"nearest"});}}
export async function guardDay(source,{ignore=[]}={}){
 const p=dayPolicy(pendingRows(source),ignore);
 if(!p.blocking.length&&!p.other.length)return true;
 const rows=p.blocking.length?p.blocking:p.other;
 const content='<p>'+ (p.blocking.length?"Resolve these required actions before advancing the day.":"These actions will remain pending if you advance the day.")+'</p><ul>'+rows.map(r=>'<li>'+esc(r.label)+'</li>').join("")+'</ul>';
 const go=await foundry.applications.api.DialogV2.wait({window:{title:p.blocking.length?"Unresolved Required Actions":"Outstanding Pending Actions"},position:{width:460},content,buttons:[{action:"view",label:"View Pending Actions",default:true,callback:()=>false},...(!p.blocking.length?[{action:"advance",label:"Advance Day",callback:()=>true}]:[])],rejectClose:false});
 if(!go){focusPending(source);return false;}
 if(dayPolicy(pendingRows(source),ignore).blocking.length){focusPending(source);return false;}return true;
}
