// Latest GM-authored death-test card per dying actor. Player requests carry
// a card ID + expected revision only; the GM resolves the actual roll.
import {compactCard,cardSection} from "./cards.mjs";
const NS="symbaroum-adventure-console", KEY="deathTestCard", REQUEST="deathRollRequest", MODE="deathTestRollMode";
const list=c=>Array.from(c?.contents??c??[]);
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const DEATH_TEST_TOOLTIP="1: Recover 1d4 Toughness; clear failures\n2–10: Still dying\n11–19: +1 failure\n20 or 3 failures: Death pending\nNatural 1/20 ignore modifiers. GM confirms death.";
export const DEATH_TEST_TOOLTIP_HTML='<div style="font-size:11px;text-align:left;max-width:250px"><div style="display:grid;grid-template-columns:max-content 1fr;column-gap:9px;row-gap:2px"><b>1</b><span>Recover 1d4 Toughness; clear failures</span><b>2–10</b><span>Still dying</span><b>11–19</b><span>+1 failure</span><b>20 / 3 fails</b><span>Death pending</span></div><div style="border-top:1px solid #666;margin-top:4px;padding-top:3px">Natural 1/20 ignore modifiers. GM confirms death.</div></div>';
export function deathRollMode(){return "player";}
export function recoveryRollMode(){try{return game.settings.get(NS,"recoveryRollMode")==="player"?"player":"gm";}catch{return "gm";}}
export function deathStatus(d){return d.closed??(d.healingPending?"Healing Pending":d.dead?"Dead":d.recovered?"Recovered":d.pending?"Death Pending":"Dying");}
export function deathCardHTML(actor,d,tough){
 const state=deathStatus(d),count=Math.max(0,Math.min(3,Number(d.failures)||0)),color=["Recovered","Healing Pending"].includes(state)?"#315a40":state==="Dying"?"#803630":"#6b2925";
 const skulls=Array.from({length:3},(_,i)=>'<i class="fa-solid fa-skull" style="color:'+(i<count?"#982e2e":"#aaa99e")+'"></i>').join(" ");
 const rows=(d.rolls??[]).map((r,i)=>'<div style="display:flex;justify-content:space-between;gap:5px;font-size:11px"><span>Roll '+(i+1)+' · <b>'+esc(r.n)+'</b>'+(r.mod?' ('+esc(r.mod>0?"+"+r.mod:r.mod)+') = <b>'+esc(r.n===1||r.n===20?r.n:Math.max(2,Math.min(19,r.n+r.mod)))+'</b>':"")+'</span><span style="text-align:right">'+esc(r.outcome)+'</span></div>').join("");
 const body='<div style="display:flex;justify-content:space-between;align-items:center;font-size:11px"><span>Toughness: <b>'+esc(tough??0)+'</b></span><span>'+skulls+' '+count+'/3 <span style="cursor:help;font-weight:700" data-ac-death-help data-tooltip-html="'+esc(DEATH_TEST_TOOLTIP_HTML)+'" aria-label="Death Test Roll Ranges">?</span></span></div>'+(rows?cardSection("Death Tests","history","Roll History",rows):"");
 const status=state==="Dead"?"Death Confirmed by GM":state==="Death Pending"?"Awaiting GM Confirmation":state==="Recovered"?"Recovered · +"+(d.healing??tough)+" Toughness":state==="Healing Pending"?"Death test passed · Healing pending":state==="Dying"?(d.requestPending?"Roll requested":"Still dying"):state;
 return compactCard("Death Tests","Death Tests — "+actor.name,body,{color,badge:state,always:(status?'<div style="text-align:center;font-weight:600;font-size:11px">'+esc(status)+'</div>':"")+'<div data-ac-death-controls style="display:flex;justify-content:center;gap:3px"></div>'});
}
export function partyDeathCardHTML(rows,day){
 const body=rows.map(r=>{const status=r.status??"Awaiting Roll",skulls=Array.from({length:3},(_,i)=>'<i class="fa-solid fa-skull" style="color:'+(i<(r.failures??0)?"#982e2e":"#aaa99e")+'"></i>').join(" ");const title='<span style="display:inline-flex;justify-content:space-between;gap:4px;width:calc(100% - 14px)"><b style="overflow-wrap:anywhere">'+esc(r.name)+'</b><span style="white-space:nowrap">'+skulls+' · '+esc(status)+'</span></span>';const content='<button type="button" data-ac-death-open="'+esc(r.uuid)+'" title="Open Death Tests for '+esc(r.name)+'">Review Death Test</button>'+(r.rolls??[]).map(x=>'<div>Roll '+esc(x.n)+' · Modifier '+esc(x.mod)+' · '+esc(x.outcome)+'</div>').join("")+(r.healing!=null?'<div>Recovered '+esc(r.healing)+' Toughness</div>':"");return '<div data-ac-party-death-actor="'+esc(r.uuid)+'" data-episode="'+esc(r.episode??"")+'">'+cardSection("Party Death Tests","character-"+r.uuid,title,content).replace(' open style=',' data-sym-default="closed" style=')+'</div>';}).join("");
 return compactCard("Party Death Tests","Party Death Tests",body,{color:"#633c39",headerHTML:'<div data-ac-party-death-day="'+esc(day)+'" style="font-size:11px;font-weight:400">Expedition Day '+esc(day)+' · '+rows.length+' characters</div>'});
}
async function refreshPartyDeathCard(actor,d){
 if(typeof document==="undefined"||!document.createElement)return;
 const candidates=list(game.messages).filter(m=>m.author?.isGM&&m.whisper?.length&&Array.from(m.whisper).every(id=>Array.from(game.users??[]).some(u=>u.id===id&&u.isGM))&&m.content?.includes("data-ac-party-death-day"));
 for(const message of candidates.reverse()){
   const t=document.createElement("template");t.innerHTML=message.content;if(!t.content?.querySelectorAll)return;
   const row=[...t.content.querySelectorAll("[data-ac-party-death-actor]")].find(el=>el.dataset.acPartyDeathActor===actor.uuid);
   if(!row)continue;
   if(row.dataset.episode&&row.dataset.episode!==d.episode)break;
   const replacement=document.createElement("template");replacement.innerHTML=partyDeathCardHTML([{uuid:actor.uuid,name:actor.name,...d,status:deathStatus(d)}],0);
   row.replaceWith(replacement.content.querySelector("[data-ac-party-death-actor]"));await message.update({content:t.innerHTML});break;
 }
}
export function newDeathEpisode(d,episode,playerRolls=false,modifier=0){
 return {...d,episode,rolls:[],revision:0,playerRolls,modifier,dead:false,recovered:false,pending:!!d.pending};
}
export function deathCue(d,outcome){return d.recovered||d.healingPending?"deathSuccess":d.pending?null:outcome==="Still dying"?null:d.failures===1?"deathFailure":d.failures===2?"deathFailure2":null;}
export function canRequestDeathRoll(meta,user,actor,message,revision){
 return !!meta&&(["Dying","Healing Pending"].includes(meta.status))&&meta.playerRolls===true&&meta.revision===revision&&!!message?.author?.isGM&&!!user&&!user.isGM&&message.whisper?.includes(user.id)&&actor?.uuid===meta.actorUuid&&!!actor.testUserPermission?.(user,"OWNER");
}
export async function upsertDeathCard(actor,d,tough){
 if(!actor||!d?.episode||!game.user?.isGM)return null;
 const meta={actorUuid:actor.uuid,episode:d.episode,revision:d.revision??0,status:deathStatus(d),playerRolls:!!d.playerRolls,modifier:d.modifier??0,requestPending:!!d.requestPending,failures:d.failures??0};
 const old=list(game.messages).filter(m=>m.author?.isGM&&m.getFlag?.(NS,KEY)?.actorUuid===actor.uuid);
 const whisper=list(game.users).filter(u=>u.isGM||d.notifyPlayer!==false&&actor.testUserPermission?.(u,"OWNER")).map(u=>u.id);
 const content=deathCardHTML(actor,d,tough);
 // Each new request gets a new message; resolving it updates that message.
 const current=!d.freshCard&&old.find(m=>m.getFlag(NS,KEY)?.episode===d.episode);
 let result;if(current){await current.update({content,whisper,["flags."+NS+"."+KEY]:meta});result=current;}
 else result=await ChatMessage.create({content,whisper,flags:{[NS]:{[KEY]:meta}}});
 for(const m of old)if(m.id!==result.id)try{await m.delete();}catch(e){if(game.messages.get?.(m.id))console.warn("Death card cleanup",e);}
 try{await refreshPartyDeathCard(actor,d);}catch(e){console.warn("Party death summary could not refresh",e);}
 return result;
}
export async function deleteDeathCards(uuid){for(const m of list(game.messages))if(m.author?.isGM&&m.getFlag?.(NS,KEY)?.actorUuid===uuid)try{await m.delete();}catch(e){if(game.messages.get?.(m.id))throw e;}}

export function registerDeathCards(handle){
 Hooks.once("init",()=>{game.settings.register(NS,MODE,{scope:"world",config:false,type:String,default:"gm"});game.settings.register(NS,"recoveryRollMode",{scope:"world",config:false,type:String,choices:{gm:"GM Rolls",player:"Player Rolls"},default:"gm"});});
 let queue=Promise.resolve();
 Hooks.on("updateUser",(user,changes,_options,userId)=>{
  if(!game.user?.isGM||game.users.activeGM&&game.users.activeGM.id!==game.user.id||userId!==user.id||user.isGM)return;
  const req=changes.flags?.[NS]?.[REQUEST]??changes["flags."+NS+"."+REQUEST];if(!req?.messageId||!Number.isInteger(req.revision)||!Number.isInteger(req.modifier)||Math.abs(req.modifier)>20)return;
  queue=queue.catch(()=>{}).then(async()=>{
   const m=game.messages.get(req.messageId),meta=m?.getFlag(NS,KEY),actor=meta&&await fromUuid(meta.actorUuid);
   if(!canRequestDeathRoll(meta,user,actor,m,req.revision)||meta.status==="Dying"&&!meta.requestPending)return;
   await handle({deathCardAction:meta.status==="Healing Pending"?"heal":"roll",uuid:meta.actorUuid,episode:meta.episode,revision:meta.revision,userId:user.id,modifier:meta.modifier});
  }).catch(e=>ui.notifications.warn("Death Test: "+e.message));
 });
 const shown=new Set(),openPrompts=new Set();
 const allowed=(m,meta)=>{const actor=globalThis.fromUuidSync?.(meta.actorUuid);return !!actor&&m.whisper?.includes(game.user.id)&&actor.testUserPermission?.(game.user,"OWNER");};
 const request=async(m,meta)=>{
   if(game.user.isGM)return handle({deathCardAction:meta.status==="Healing Pending"?"heal":"roll",uuid:meta.actorUuid,episode:meta.episode,revision:meta.revision,modifier:meta.modifier});
   if(!allowed(m,meta)||!meta.playerRolls)throw Error("Roll not authorized.");
   if(!list(game.users).some(u=>u.active&&u.isGM))throw Error("An active GM is required.");
   await game.user.setFlag(NS,REQUEST,{messageId:m.id,revision:meta.revision,modifier:meta.modifier,nonce:foundry.utils.randomID()});
 };
 const popup=async (m,reminder=false)=>{
   const meta=m.getFlag?.(NS,KEY);if(!meta||game.user.isGM||!m.author?.isGM||!allowed(m,meta)||!meta.playerRolls)return;
   const healing=meta.status==="Healing Pending"&&recoveryRollMode()==="player";
   if(!healing&&!(meta.status==="Dying"&&meta.requestPending))return;
   const key=m.id+":"+meta.revision;if(openPrompts.has(key)||!reminder&&shown.has(key))return;shown.add(key);openPrompts.add(key);
   const actor=fromUuidSync(meta.actorUuid),n=Number(meta.failures??0);
   const content='<div style="text-align:center">'+Array.from({length:3},(_,i)=>'<i class="fa-solid fa-skull" style="font-size:22px;color:'+(i<n?"#b32222":"#999")+'"></i>').join(' ')+'<p>Toughness: 0'+(healing?'':' · Modifier: '+esc(meta.modifier))+'</p></div>';
   try{const go=await foundry.applications.api.DialogV2.confirm({window:{title:(healing?"Recovery — ":"Death Test — ")+actor.name},content,yes:{label:healing?"Roll 1d4":"Roll 1d20"},no:{label:"Later"},rejectClose:false});
   if(go){const live=game.messages.get(m.id),now=live?.getFlag(NS,KEY);if(now?.revision!==meta.revision)return;await request(live,now);}}finally{openPrompts.delete(key);}
 };
 Hooks.on("createChatMessage",m=>{const r=m.getFlag?.(NS,"pendingReminder");if(r?.deathMessageId&&m.author?.isGM&&m.whisper?.includes(game.user.id)){const current=game.messages.get(r.deathMessageId);if(current)void popup(current,true).catch(e=>ui.notifications.warn(e.message));}else void popup(m).catch(e=>ui.notifications.warn(e.message));});
 Hooks.on("updateChatMessage",m=>{void popup(m).catch(e=>ui.notifications.warn(e.message));});
 Hooks.on("renderChatMessageHTML",(m,html)=>{
   const meta=m.getFlag?.(NS,KEY),root=html?.querySelector?html:html?.[0],line=root?.querySelector("[data-ac-death-controls]");if(!meta||!line||!m.author?.isGM)return;
   const gm=game.user.isGM;
   const add=(label,action)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.style.cssText="width:auto;font-size:11px;padding:2px 5px;white-space:nowrap";b.onclick=async e=>{e.preventDefault();e.stopPropagation();b.disabled=true;try{await action();}catch(err){ui.notifications.warn(err.message);b.disabled=false;}};line.append(b);};
   if(meta.status==="Death Pending"&&gm)add("Confirm Death",()=>handle({deathCardAction:"confirm",uuid:meta.actorUuid,episode:meta.episode,revision:meta.revision}));
   if(meta.status==="Healing Pending"&&(gm||allowed(m,meta)))add("Roll 1d4",()=>request(m,meta));
   if(meta.status==="Dying"&&meta.requestPending&&(gm||allowed(m,meta)))add("Roll 1d20",()=>request(m,meta));
   if(gm&&["Dying","Death Pending","Healing Pending","Dead"].includes(meta.status))add(meta.status==="Dead"?"Reverse Death":"Reset",()=>handle({deathCardAction:meta.status==="Dead"?"reverse":"reset",uuid:meta.actorUuid,episode:meta.episode,revision:meta.revision}));
 });
}
