import {automaticActors} from "./roster.mjs";
import {upsertDeathCard} from "./death-cards.mjs";
// Reconcile the native Symbaroum death-roll counter without modifying unrelated actor fields.
const NS="symbaroum-adventure-console", KEY="symbaroumAdventureExpeditionV1";
const parse=v=>{try{return typeof v==="string"?JSON.parse(v):structuredClone(v??null)}catch{return null}};
export function reconcileDeathRecord(state,actor,mode="sheet"){
 if(!state||mode!=="sheet"||!actor?.uuid||!/^Actor\.[^.]+$/.test(actor.uuid))return {changed:false,clearNative:false};
 const uuid=actor.uuid,health=actor.system?.health?.toughness?.value,native=actor.system?.nbrOfFailedDeathRoll;
 if(!Number.isInteger(health)||!Number.isInteger(native)||state.deathTests?.[uuid]?.dead)return {changed:false,clearNative:false};
 state.deathTests??={};state.partyStatus??={};
 const prior=state.deathTests[uuid];
 if(health>0){
  const changed=!!prior||state.partyStatus[uuid]==="Incapacitated";
  if(prior)delete state.deathTests[uuid];
  if(state.partyStatus[uuid]==="Incapacitated")state.partyStatus[uuid]="Active";
  return {changed,clearNative:native!==0};
 }
 if(health!==0)return {changed:false,clearNative:false};
 const failures=Math.max(0,Math.min(3,native)),pending=failures>=3;
 if(prior?.failures===failures&&!!prior.pending===pending&&!prior.recovered)return {changed:false,clearNative:false};
 state.deathTests[uuid]={...prior,failures,pending,dead:false,recovered:false,...(prior?.episode?{revision:(prior.revision??0)+1}:{})};
 return {changed:true,clearNative:false};
}
let queue=Promise.resolve();
export const flushDeathSync=()=>queue.catch(()=>{});
export function registerNativeDeathSync(hasSession){
 Hooks.on("updateActor",(actor,changes,options)=>{
  if(options?.adventureConsole||game.system?.id!=="symbaroum"||!game.user?.isGM||game.users?.activeGM&&game.users.activeGM.id!==game.user.id)return;
  // Ignore unrelated updates. Foundry can supply either nested or dotted paths.
  const keys=Object.keys(changes??{});if(!keys.some(k=>k==="system"||k.startsWith("system.health.toughness")||k==="system.nbrOfFailedDeathRoll"))return;
  queue=queue.catch(()=>{}).then(async()=>{
   if(await hasSession()||game.user.getFlag(NS,"symbaroumAdventureOperationV1"))return;
   const state=parse(game.user.getFlag(NS,KEY));if(!state)return;
   const inParty=Array.isArray(state.roster)?state.roster.includes(actor.uuid):automaticActors(game.actors??[actor],Array.from(game.users??[]).filter(u=>!u.isGM&&u.character).map(u=>u.character.id),state.autoExclusions??[]).some(a=>a.uuid===actor.uuid);
   if(!inParty)return;
   const prefs=parse(game.user.getFlag(NS,"symbaroumAdventurePreferencesV1"))??{};
   const legacy=(state.conditions??[]).filter(c=>c.actorUuid===actor.uuid&&["Active","Recovering"].includes(c.status));
   const mode=state.health?.[actor.uuid]?.mode??((legacy.length?legacy.some(c=>c.sheetLink||c.toughnessDamage?.apply):prefs.defaultHealthMode!=="console")?"sheet":"console");
   const prior=state.deathTests?.[actor.uuid];const result=reconcileDeathRecord(state,actor,mode);
   if(result.clearNative)await actor.update({"system.nbrOfFailedDeathRoll":0},{adventureConsole:true});
   if(result.changed){await game.user.setFlag(NS,KEY,JSON.stringify(state));if(prior?.episode){const d=state.deathTests[actor.uuid]??{...prior,recovered:true,healingPending:false,requestPending:false,pending:false,failures:0,revision:(prior.revision??0)+1};await upsertDeathCard(actor,d,actor.system.health.toughness.value);}}
  }).catch(e=>console.warn("Adventure Console: could not synchronize Death Test state",e));
 });
}
