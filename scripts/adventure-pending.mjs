import {AC,registerPendingProvider} from "./pending-actions.mjs";
import {recoveryRollMode} from "./death-cards.mjs";
const list=x=>Array.from(x?.contents??x??[]);
const key="symbaroumAdventureExpeditionV1";
function action(data){return import("./console.mjs").then(m=>m.handleV38ChatAction(data));}
export function adventurePendingRows(state,actors,run,mode="gm"){
 const rows=[];
 for(const [uuid,d] of Object.entries(state.deathTests??{})){
  if(!d.episode||d.dead||d.recovered||d.closed)continue;
  const actor=actors(uuid);if(!actor)continue;
  const status=state.partyStatus?.[uuid];if(["Dead","Absent","Abomination"].includes(status))continue;
  const stage=d.pending?"confirm":d.healingPending?"heal":d.requestPending?"roll":null;if(!stage)continue;
  const player=stage==="roll"||stage==="heal"&&mode==="player";
  const data={uuid,episode:d.episode,revision:d.revision};
  const id=AC+":death:"+d.episode+":"+d.revision+":"+stage;
  const actions={open:()=>run({deathOpen:uuid})};
  if(stage==="confirm")actions.review=()=>run({...data,deathCardAction:"confirm"});
  else actions.roll=()=>run({...data,deathCardAction:stage});
  if(stage==="roll")actions.cancel=()=>run({...data,deathCardAction:"cancel"});
  rows.push({id,source:AC,category:"Death Tests",wait:player?"player":"gm",blocking:true,
   label:actor.name+" — "+(stage==="confirm"?"Confirm Death":stage==="heal"?"Recovery Roll":"Death Test"),
   detail:"Outstanding "+(stage==="heal"?"1d4 recovery":stage==="roll"?"death test":"death confirmation"),
   actorUuid:uuid,skulls:d.failures??0,actions,
   ...(player?{users:actor.users,remind:()=>run({...data,deathCardAction:"reminder"})}:{})
  });
 }
 if(state.pendingDay)rows.push({id:AC+":complete-day",source:AC,category:"Expedition Day",wait:"gm",label:"Party — Complete "+(state.pendingDay.kind==="exploration"?"Search":state.pendingDay.kind==="travel"?"Travel":"Downtime")+" Day",blocking:true,detail:"Finish the existing day and resolve its daily effects.",actions:{open:()=>run({pendingDayOpen:true})}});
 return rows;
}
export function stateRows(){
 const gm=game.users.activeGM??list(game.users).filter(u=>u.active&&u.isGM).sort((a,b)=>a.id.localeCompare(b.id))[0]??game.user;
 let raw=gm?.getFlag?.(AC,key)??{};try{if(typeof raw==="string")raw=JSON.parse(raw);}catch{return [];}
 const get=uuid=>{let a;try{a=globalThis.fromUuidSync?.(uuid)??list(game.actors).find(a=>a.uuid===uuid);}catch{}if(!a)return null;return {name:a.name,users:list(game.users).filter(u=>!u.isGM&&a.testUserPermission?.(u,"OWNER")).map(u=>u.id)};};
 return adventurePendingRows(raw,get,action,recoveryRollMode());
}
export function registerAdventurePending(){registerPendingProvider("adventure-state",stateRows);}
