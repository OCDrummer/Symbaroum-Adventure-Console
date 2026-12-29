// Single GM-authored death-test card per dying episode. Player requests carry
// a card ID + expected revision only; the GM resolves the actual roll.
import {compactCard,cardSection} from "./cards.mjs";
const NS="symbaroum-adventure-console", KEY="deathTestCard", REQUEST="deathRollRequest", MODE="deathTestRollMode";
const list=c=>Array.from(c?.contents??c??[]);
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const DEATH_TEST_TOOLTIP="1: Recover 1d4 Toughness; clear failures\n2–10: Still dying\n11–19: +1 failure\n20 or 3 failures: Death pending\nNatural 1/20 ignore modifiers. GM confirms death.";
export const DEATH_TEST_TOOLTIP_HTML='<div style="font-size:11px;text-align:left;max-width:250px"><div style="display:grid;grid-template-columns:max-content 1fr;column-gap:9px;row-gap:2px"><b>1</b><span>Recover 1d4 Toughness; clear failures</span><b>2–10</b><span>Still dying</span><b>11–19</b><span>+1 failure</span><b>20 / 3 fails</b><span>Death pending</span></div><div style="border-top:1px solid #666;margin-top:4px;padding-top:3px">Natural 1/20 ignore modifiers. GM confirms death.</div></div>';
export function deathRollMode(){try{return game.settings.get(NS,MODE)==="player"?"player":"gm";}catch{return "gm";}}
export function deathStatus(d){return d.closed??(d.dead?"Dead":d.recovered?"Recovered":d.pending?"Death Pending":"Dying");}
export function deathCardHTML(actor,d,tough){
 const state=deathStatus(d),count=Math.max(0,Math.min(3,Number(d.failures)||0)),color=state==="Recovered"?"#315a40":state==="Dying"?"#803630":"#6b2925";
 const skulls=Array.from({length:3},(_,i)=>'<i class="fa-solid fa-skull" style="color:'+(i<count?"#982e2e":"#aaa99e")+'"></i>').join(" ");
 const rows=(d.rolls??[]).map((r,i)=>'<div style="display:flex;justify-content:space-between;gap:5px;font-size:11px"><span>Roll '+(i+1)+' · <b>'+esc(r.n)+'</b>'+(r.mod?' ('+esc(r.mod>0?"+"+r.mod:r.mod)+') = <b>'+esc(r.n===1||r.n===20?r.n:Math.max(2,Math.min(19,r.n+r.mod)))+'</b>':"")+'</span><span style="text-align:right">'+esc(r.outcome)+'</span></div>').join("");
 const body='<div style="display:flex;justify-content:space-between;align-items:center;font-size:11px"><span>Toughness: <b>'+esc(tough??0)+'</b></span><span>'+skulls+' '+count+'/3 <span style="cursor:help;font-weight:700" data-ac-death-help data-tooltip-html="'+esc(DEATH_TEST_TOOLTIP_HTML)+'" aria-label="Death Test Roll Ranges">?</span></span></div>'+(rows?cardSection("Death Tests","history","Roll History",rows):"");
 const status=state==="Dead"?"Death Confirmed by GM":state==="Death Pending"?"Awaiting GM Confirmation":state==="Recovered"?"Recovered":state==="Dying"?"":state;
 return compactCard("Death Tests","Death Tests — "+actor.name,body,{color,badge:state,always:(status?'<div style="text-align:center;font-weight:600;font-size:11px">'+esc(status)+'</div>':"")+'<div data-ac-death-controls style="display:flex;justify-content:center;gap:3px"></div>'});
}
export function newDeathEpisode(d,episode,playerRolls=false,modifier=0){
 return {...d,episode,rolls:[],revision:0,playerRolls,modifier,dead:false,recovered:false,pending:!!d.pending};
}
export function deathCue(d,outcome){return d.recovered?"deathSuccess":d.pending?"deathFatal":outcome==="Still dying"?null:d.failures===1?"deathFailure":d.failures===2?"deathFailure2":null;}
export function canRequestDeathRoll(meta,user,actor,message,revision){
 return !!meta&&meta.status==="Dying"&&meta.playerRolls===true&&meta.revision===revision&&!!message?.author?.isGM&&!!user&&!user.isGM&&message.whisper?.includes(user.id)&&actor?.uuid===meta.actorUuid&&!!actor.testUserPermission?.(user,"OWNER");
}
export async function upsertDeathCard(actor,d,tough){
 if(!actor||!d?.episode||!game.user?.isGM)return null;
 const meta={actorUuid:actor.uuid,episode:d.episode,revision:d.revision??0,status:deathStatus(d),playerRolls:!!d.playerRolls,modifier:d.modifier??0};
 const old=list(game.messages).find(m=>m.author?.isGM&&m.getFlag?.(NS,KEY)?.episode===d.episode&&m.getFlag(NS,KEY)?.actorUuid===actor.uuid);
 const whisper=list(game.users).filter(u=>u.isGM||d.playerRolls&&actor.testUserPermission?.(u,"OWNER")).map(u=>u.id);
 const content=deathCardHTML(actor,d,tough);
 if(old){await old.update({content,whisper,["flags."+NS+"."+KEY]:meta});return old;}
 return ChatMessage.create({content,whisper,flags:{[NS]:{[KEY]:meta}}});
}
export function registerDeathCards(handle){
 Hooks.once("init",()=>game.settings.register(NS,MODE,{scope:"world",config:false,type:String,choices:{gm:"GM Rolls",player:"Player Rolls"},default:"gm"}));
 let queue=Promise.resolve();
 Hooks.on("updateUser",(user,changes,_options,userId)=>{
  if(!game.user?.isGM||game.users.activeGM&&game.users.activeGM.id!==game.user.id||userId!==user.id||user.isGM)return;
  const req=changes.flags?.[NS]?.[REQUEST]??changes["flags."+NS+"."+REQUEST];if(!req?.messageId||!Number.isInteger(req.revision)||!Number.isInteger(req.modifier)||Math.abs(req.modifier)>20)return;
  queue=queue.catch(()=>{}).then(async()=>{
   const m=game.messages.get(req.messageId),meta=m?.getFlag(NS,KEY),actor=meta&&await fromUuid(meta.actorUuid);
   if(deathRollMode()!=="player"||!canRequestDeathRoll(meta,user,actor,m,req.revision))return;
   await handle({deathCardAction:"roll",uuid:meta.actorUuid,episode:meta.episode,revision:meta.revision,userId:user.id,modifier:req.modifier});
  }).catch(e=>ui.notifications.warn("Death Test: "+e.message));
 });
 Hooks.on("renderChatMessageHTML",(m,html)=>{
  const meta=m.getFlag?.(NS,KEY),root=html?.querySelector?html:html?.[0],line=root?.querySelector("[data-ac-death-controls]");
  if(!meta||!line||!m.author?.isGM)return;
  const gm=game.user.isGM;
  root.querySelector("[data-ac-death-help]")?.setAttribute("data-tooltip-html",DEATH_TEST_TOOLTIP_HTML);
  const add=(label,icon,action)=>{const b=document.createElement("button");b.type="button";if(label==="Roll Death Test")b.setAttribute("data-tooltip-html",DEATH_TEST_TOOLTIP_HTML);b.style.cssText="width:auto;font-size:11px;padding:2px 5px";b.innerHTML='<i class="fa-solid '+icon+'"></i> '+label;b.onclick=async e=>{e.preventDefault();e.stopPropagation();b.disabled=true;try{await action();}catch(err){ui.notifications.warn(err.message);}finally{setTimeout(()=>{if(b.isConnected)b.disabled=false;},1500);}};line.append(b);};
  if(meta.status==="Death Pending"&&gm)add("Confirm Death","fa-check",()=>handle({deathCardAction:"confirm",uuid:meta.actorUuid,episode:meta.episode,revision:meta.revision}));
  if(meta.status!=="Dying")return;
  if(!gm){if(deathRollMode()!=="player"||!meta.playerRolls||!m.whisper?.includes(game.user.id))return;
   const actor=globalThis.fromUuidSync?.(meta.actorUuid);if(!actor?.testUserPermission(game.user,"OWNER"))return;}
  const label=document.createElement("span");label.textContent="Modifier";label.style.fontSize="11px";line.append(label);
  const input=document.createElement("input");input.type="number";input.min="-20";input.max="20";input.step="1";input.value=String(meta.modifier??0);input.setAttribute("data-tooltip-html",DEATH_TEST_TOOLTIP_HTML);input.style.cssText="width:34px;min-width:34px;text-align:center;padding:0;appearance:textfield";input.setAttribute("aria-label","Death Test Modifier");
  for(const delta of [-1,1]){const b=document.createElement("button");b.type="button";b.textContent=delta<0?"−":"+";b.title=delta<0?"Decrease Modifier":"Increase Modifier";b.style.cssText="width:22px;padding:0";b.onclick=e=>{e.preventDefault();input.value=String(Math.max(-20,Math.min(20,(Number(input.value)||0)+delta)));};if(delta<0)line.append(b,input);else line.append(b);}
  add("Roll Death Test","fa-dice",async()=>{const modifier=Number(input.value);if(!Number.isInteger(modifier)||Math.abs(modifier)>20)throw Error("Enter a modifier from −20 to +20.");if(gm)return handle({deathCardAction:"roll",uuid:meta.actorUuid,episode:meta.episode,revision:meta.revision,modifier});if(!list(game.users).some(u=>u.active&&u.isGM))throw Error("An active GM is required.");await game.user.setFlag(NS,REQUEST,{messageId:m.id,revision:meta.revision,modifier,nonce:foundry.utils.randomID()});});
 });
}
