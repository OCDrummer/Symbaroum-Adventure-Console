// Shared event preferences and client-local playback queue; keep both copies identical.
const AC="symbaroum-adventure-console", EC="symbaroum-encounter-console";
const CONFIG="soundEvents", SIGNAL="soundEventSignal";
export const SOUND_GAP_MS=350;
export const DEFAULT_SOUND_FILES={"symbaroum-adventure-console":{"travelDayAdvanced":"travel-day-advanced-3.mp3","searchDayAdvanced":"search-day-advanced-1.mp3","downtimeDayAdvanced":"down-time-day-advanced-4.mp3","orientationSuccess":"orientation-success-1.mp3","orientationFailure":"orientation-test-failed-1.mp3","misfortune":"misfortune-2.mp3","stationaryFailure":"stationary-test-failed-1.mp3","encounterDiscovered":"encounter-discovered-1.mp3","enemyEncountered":"enemies-encountered-5.mp3","specialTerrain":"special-terrain-encountered-4.mp3","vengefulTerrain":"vengeful-terrain-encountered-3.mp3","ruinDiscovered":"ruins-discovered-1.mp3","conditionAcquired":"condition-acquired-1.mp3","conditionProgressed":"condition-progressed-4.mp3","conditionRecovered":"condition-recovered-3.mp3","toughnessRecovered":"toughness-recovered-4.mp3","corruptionThreshold":"corruption-threshold-reached-1.mp3","abomination":"abomination-warning-2.mp3","stigmaAcquired":"stigma-acquired-3.mp3","stigmaRemoved":"stigma-removed-1.mp3","deathRequired":"death-test-required-3.mp3","deathRequested":"death-test-requested-3.mp3","deathFailure":"death-test-first-failure-1.mp3","deathFailure2":"death-test-second-failure-2.mp3","deathSuccess":"recovery-from-death-1.mp3","deathFatal":"death-2.mp3","findDiscovered":"find-discovered-5.mp3","rareTreasure":"rare-treasure-discovered-3.mp3","itemsRevealed":"items-revealed-6.mp3","identificationRequested":"identification-requested-1.mp3","identificationSuccess":"identification-success-1.mp3","identificationFailure":"it-seems-this-item-is-nothing-special-1.mp3","identityReveal":"item-revealed-1.mp3","itemClaimRequested":"item-claim-requested-1.mp3","itemClaimDenied":"item-claim-denied-5.mp3","itemReceived":"item-received-5.mp3","rareTreasureReceived":"rare-treasure-received-1.mp3","currencyReceived":"currency-received-1.mp3","currencyRemoved":"currency-removed-1.mp3","pendingReminder":"actions-pending-4.mp3"},"symbaroum-encounter-console":{"travelDayAdvanced":"travel-day-advanced-3.mp3","searchDayAdvanced":"search-day-advanced-1.mp3","downtimeDayAdvanced":"down-time-day-advanced-4.mp3","encounterStarted":"encounter-started-4.mp3","encounterPhaseChanged":"encounter-phase-changed-4.mp3","encounterEventTriggered":"encounter-event-triggered-2.mp3","encounterObjectiveCompleted":"encounter-objective-completed-2.mp3","encounterSuspended":"encounter-suspended-2.mp3","encounterResumed":"encounter-resumed-2.mp3","encounterCompleted":"encounter-completed-4.mp3","encounterAbandoned":"encounter-abandoned-4.mp3","findDiscovered":"find-discovered-2.mp3","rareTreasure":"rare-treasure-discovered-3.mp3","itemsRevealed":"items-revealed-6.mp3","identificationRequested":"identification-requested-1.mp3","identificationSuccess":"identification-success-1.mp3","identificationFailure":"it-seems-this-item-is-nothing-special-1.mp3","identityReveal":"item-revealed-1.mp3","itemClaimRequested":"item-claim-requested-1.mp3","itemClaimDenied":"item-claim-denied-5.mp3","itemReceived":"item-received-5.mp3","rareTreasureReceived":"rare-treasure-received-1.mp3","currencyReceived":"currency-received-1.mp3","currencyRemoved":"currency-removed-1.mp3","pendingReminder":"actions-pending-4.mp3"}};
export const EVENTS={
 itemsRevealed:["Items Revealed","All Players"],
 travelDayAdvanced:["Travel Day Advanced","GM"],
 searchDayAdvanced:["Search Day Advanced","GM"],
 downtimeDayAdvanced:["Downtime Day Advanced","GM"],
 conditionProgressed:["Condition Progressed","Player"],
 currencyRemoved:["Currency Removed","Player"],
 itemClaimDenied:["Item Claim Denied","Player"],
 pendingReminder:["Pending Action Reminder","Player"],
 identityReveal:["Identity Reveal","Player"],
 itemReceived:["Item Received","Player"],
 rareTreasureReceived:["Rare Treasure Received","Player"],
 findDiscovered:["Find Discovered","GM"],
 ruinDiscovered:["Ruin Discovered","GM"],
 deathRequired:["Death Tests Required","GM"],
 deathRequested:["Death Test Requested","Player"],
 encounterDiscovered:["Encounter Discovered","GM"],
 encounterStarted:["Encounter Started","GM"],
 corruptionThreshold:["Corruption Threshold Reached","Player"],
 abomination:["Abomination Warning","Player"],
 deathSuccess:["Death Test — Recovery","Player"],
 deathFailure:["Death Test — First Failure","Player"],
 deathFailure2:["Death Test — Second Failure","Player"],
 deathFatal:["Death Test — Character Death","Everyone"],
 encounterCompleted:["Encounter Completed","GM"],
 rareTreasure:["Rare Treasure Discovered","GM"],
 orientationSuccess:["Orientation — Success", "GM"],
 orientationFailure:["Orientation — Failure", "GM"],
 stationaryFailure:["Stationary Discreet — Failure", "GM"],
 misfortune:["Misfortune Occurred", "GM"],
 enemyEncountered:["Enemy Encountered", "GM"],
 specialTerrain:["Special Terrain Encountered", "GM"],
 vengefulTerrain:["Vengeful Terrain Encountered", "GM"],
 conditionAcquired:["Condition Acquired", "Player"],
 conditionRecovered:["Condition Recovered", "Player"],
 toughnessRecovered:["Toughness Recovered", "Player"],
 stigmaAcquired:["Stigma Acquired", "Player"],
 stigmaRemoved:["Stigma Removed", "Player"],
 encounterPhaseChanged:["Encounter Phase Changed", "GM"],
 encounterEventTriggered:["Encounter Event Triggered", "GM"],
 encounterObjectiveCompleted:["Encounter Objective Completed", "GM"],
 encounterSuspended:["Encounter Suspended", "GM"],
 encounterResumed:["Encounter Resumed", "GM"],
 encounterAbandoned:["Encounter Abandoned", "GM"],
 itemClaimRequested:["Item Claim Requested", "GM"],
 identificationRequested:["Identification Requested", "GM"],
 identificationSuccess:["Identification — Success", "Player"],
 identificationFailure:["Identification — Failure", "Player"],
 currencyReceived:["Currency Received", "Player"]
};
const dayKeys=["travelDayAdvanced","searchDayAdvanced","downtimeDayAdvanced"];
const sharedKeys=["findDiscovered","rareTreasure","itemsRevealed","identificationRequested","identificationSuccess","identificationFailure","identityReveal","itemClaimRequested","itemClaimDenied","itemReceived","rareTreasureReceived","currencyReceived","currencyRemoved","pendingReminder"];
const adventureKeys=["orientationSuccess","orientationFailure","misfortune","stationaryFailure","encounterDiscovered","enemyEncountered","specialTerrain","vengefulTerrain","ruinDiscovered","conditionAcquired","conditionProgressed","conditionRecovered","toughnessRecovered","corruptionThreshold","abomination","stigmaAcquired","stigmaRemoved","deathRequired","deathRequested","deathFailure","deathFailure2","deathSuccess","deathFatal"];
const encounterKeys=["encounterStarted","encounterPhaseChanged","encounterEventTriggered","encounterObjectiveCompleted","encounterSuspended","encounterResumed","encounterCompleted","encounterAbandoned"];
export const supportedSoundEvents=source=>source===AC?[...dayKeys,...adventureKeys,...sharedKeys]:source===EC?[...dayKeys,...encounterKeys,...sharedKeys]:Object.keys(EVENTS);
export const dayAdvanceCue=kind=>({travel:"travelDayAdvanced",exploration:"searchDayAdvanced",downtime:"downtimeDayAdvanced"})[kind]??null;
export function conditionProgressed({before,after,priorStatus,status,damage=0}={}){
 return status!=="Recovered"&&((Number.isFinite(before)&&Number.isFinite(after)&&after<before)||damage>0||["GM Adjudication","Recovering"].includes(status)&&priorStatus!==status);
}
export const AUDIENCES=["Player","GM","All Players","Everyone","None"];
const audiencesFor=key=>AUDIENCES;
const shared=globalThis[Symbol.for("symbaroum.soundEvents.v1")]??={registered:new Set(),seen:new Set(),playQueue:Promise.resolve(),sendQueue:Promise.resolve(),saveQueue:Promise.resolve()};
globalThis[Symbol.for("symbaroum.soundEvents.v1")]=shared;
const linked=()=>game.modules?.get(AC)?.active&&game.modules?.get(EC)?.active&&game.modules.get(EC)?.api?.integrationStatus?.()==="Integrated";
const owner=(source)=>linked()?AC:source|| (game.modules?.get(AC)?.active?AC:EC);
const list=c=>Array.from(c?.contents??c??[]);
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export function soundOption(key,raw={},source=null){
 const v=raw?.[key]??{};
 const file=DEFAULT_SOUND_FILES[source]?.[key];
 return {enabled:v.enabled!==false,path:typeof v.path==="string"?v.path.trim():file?"modules/"+source+"/Console Sounds/"+file:"",volume:Number.isFinite(Number(v.volume))?Math.min(100,Math.max(0,Number(v.volume))):40,audience:audiencesFor(key).includes(v.audience)?v.audience:EVENTS[key]?.[1]??"None"};
}
function stored(id){try{const value=game.settings.get(id,CONFIG);return value&&typeof value==="object"?value:{};}catch{return {};}}
function settings(source){
 if(linked()){
  // AC is the shared authority; preserve EC-only and previously unset values.
  return {...stored(EC),...stored(AC)};
 }
 const local=stored(owner(source));
 // Before linked preferences were optional, EC-only events were saved by AC.
 // Fall back only for unset EC keys while both modules are present; an explicit
 // local empty path is a real setting and must not be overwritten.
 if(source===EC&&game.modules?.get(AC)?.active){const legacy=stored(AC);return {...Object.fromEntries(supportedSoundEvents(EC).filter(k=>k in legacy).map(k=>[k,legacy[k]])),...local};}
 return local;
}
export function recipients(audience,users,actor=null,userId=null){
 return list(users).filter(u=>u.active&&(audience==="Everyone"?true:audience==="GM"?u.isGM:audience==="All Players"?!u.isGM:audience==="Player"?!u.isGM&&(!userId||userId===u.id)&&!!actor?.testUserPermission?.(u,"OWNER"):false)).map(u=>u.id);
}
export function createPlaybackQueue(play,delay=sleep){
 let queue=Promise.resolve();
 return (data)=>{const task=queue.then(async()=>{try{await play(data);}finally{await delay(SOUND_GAP_MS);}});queue=task.catch(()=>{});return task;};
}
// Load a one-shot locally, then wait for its actual ending before the next cue.
// The interface channel honors Foundry's own client volume/mute preferences.
export async function localPlay({path,volume},audio=game.audio){
 // Foundry V13 AudioHelper.play({autoplay:false, ...}) returns undefined.
 // Create a new local Sound explicitly on the interface channel instead.
 if(!path||!(volume>0))return;
 if(!audio?.create)throw Error("Foundry audio is unavailable.");
 if(audio.locked)await audio.unlock;
 const sound=audio.create({src:path,context:audio.interface,singleton:false,preload:false,autoplay:false});
 if(!sound?.play||!sound?.load)throw Error("Unable to create audio for "+path);
 try{await sound.load({autoplay:false});}catch(error){throw Error("Unable to load "+path+": "+error.message);}
 if(sound.failed||sound.loaded===false)throw Error("Unable to load "+path+"; verify the file and its permissions.");
 let timer,element,done;
 try{
  await new Promise((resolve,reject)=>{
   done=()=>{clearTimeout(timer);resolve();};
   // Streamed audio also exposes a native ended event. Both paths are idempotent.
   element=sound.element;
   element?.addEventListener("ended",done,{once:true});
   // Release the queue only after a stuck playback has actually stopped.
   timer=setTimeout(async()=>{try{await sound.stop();done();}catch(error){reject(error);}},Math.min(120000,Math.max(5000,(Number(sound.duration)||60)*1000+3000)));
   Promise.resolve(sound.play({volume:volume/100,loop:false,onended:done})).catch(reject);
  });
 }catch(error){try{if(sound.playing)await sound.stop();}catch{}throw Error("Unable to play "+path+": "+error.message);}
 finally{clearTimeout(timer);element?.removeEventListener("ended",done);}
}
shared.enqueue??=createPlaybackQueue(localPlay);
export function receiveSignal(signal){
 if(!game.ready||!signal?.id||shared.seen.has(signal.id))return;
 shared.seen.add(signal.id);if(shared.seen.size>256)shared.seen.delete(shared.seen.values().next().value);
 if(!signal.recipients?.includes(game.user?.id)||!signal.path||!(signal.volume>0))return;
 void shared.enqueue({path:signal.path,volume:signal.volume}).catch(e=>ui.notifications?.warn?.("Unable to play sound: "+e.message));
}
export function registerSoundEvents(source){
 if(shared.registered.has(source))return;shared.registered.add(source);
 Hooks.once("init",()=>{
  game.settings.register(source,CONFIG,{scope:"world",config:false,type:Object,default:{},onChange:()=>refreshSoundControls()});
  // Native GM-authorized world-setting update rather than an unauthenticated module socket.
  // No actor/item names or hidden identities are sent. Only new updates play, never stored values on load.
  game.settings.register(source,SIGNAL,{scope:"world",config:false,type:Object,default:{},onChange:receiveSignal});
 });
}
// Defer day-caused cues until the day commits; send the day cue first.
export function beginDaySoundBatch(){if(shared.dayBatch)return false;shared.dayBatch=[];return true;}
export async function endDaySoundBatch(priority=null,options={}){
 const queued=shared.dayBatch??[];shared.dayBatch=null;
 if(priority)await playEvent(priority,options);
 for(const [key,opts] of queued)await playEvent(key,opts);
}
export function playEvent(key,{actor=null,userId=null,gmOnly=false,forceGM=false,source,targetUsers=null,actors=null,excludeGM=false,includeGM=false}={}){
 try{
  if(!EVENTS[key]||!game.user?.isGM)return Promise.resolve();
  if(shared.dayBatch){shared.dayBatch.push([key,{actor,userId,gmOnly,forceGM,source,targetUsers,actors,excludeGM,includeGM}]);return Promise.resolve();}
  const saved=settings(source),config=soundOption(key,saved,source?(Object.hasOwn(DEFAULT_SOUND_FILES[owner(source)]??{},key)?owner(source):source):null);
  if(saved.masterEnabled===false||!config.enabled||!config.path||config.volume<=0||config.audience==="None")return Promise.resolve();
  const ids=[...new Set((actors??[actor]).flatMap(a=>recipients(forceGM?"GM":config.audience,game.users,a,userId)).concat(includeGM?recipients("GM",game.users):[]))].filter(id=>(!excludeGM||!list(game.users).find(u=>u.id===id)?.isGM)&&(!gmOnly||list(game.users).find(u=>u.id===id)?.isGM)&&(!targetUsers||config.audience!=="Player"||targetUsers.includes(id)));
  if(!ids.length)return Promise.resolve();
  const signal={id:foundry.utils.randomID(),path:config.path,volume:config.volume,recipients:ids};
  const task=shared.sendQueue.then(async()=>{await game.settings.set(owner(source),SIGNAL,signal);receiveSignal(signal);});
  shared.sendQueue=task.catch(e=>console.warn("Symbaroum sound:",e));
  return shared.sendQueue;
 }catch(e){console.warn("Symbaroum sound:",e);return Promise.resolve();}
}
// Restore only the displayed console's events; shared events follow integration authority.
export function restoreSoundDefaults(source){
 if(!game.user?.isGM)return Promise.resolve(false);
 const task=shared.saveQueue.then(async()=>{
  const target=owner(source),keys=supportedSoundEvents(source??target);
  const defaults=Object.fromEntries(keys.map(key=>[key,soundOption(key,{},Object.hasOwn(DEFAULT_SOUND_FILES[target]??{},key)?target:source)]));
  await game.settings.set(target,CONFIG,{...stored(target),...defaults});
  if(linked()){
   const other=target===AC?EC:AC;
   const mirror=Object.fromEntries(keys.filter(key=>sharedKeys.includes(key)||dayKeys.includes(key)||source===EC).map(key=>[key,defaults[key]]));
   await game.settings.set(other,CONFIG,{...stored(other),...mirror});
  }
  refreshSoundControls();
  return true;
 });
 shared.saveQueue=task.catch(()=>{});
 return task;
}
export function soundSettingsHTML(source){
 const saved=settings(source);
 return '<div data-sym-sounds data-sym-sound-source="'+esc(source??owner())+'" style="display:grid;gap:3px"><label style="display:flex;align-items:center;gap:5px;font-weight:bold"><input type="checkbox" data-sound-master '+(saved.masterEnabled!==false?'checked':'')+' title="Enable or disable automatic playback for all sounds">Enable Sounds <span style="margin-left:auto;font-size:11px;font-weight:normal">'+supportedSoundEvents(source).length+' Events</span></label><div style="display:grid;gap:3px;max-height:min(330px,45vh);overflow-y:auto;overflow-x:hidden;padding-right:3px">'+supportedSoundEvents(source).map(key=>{const [label]=EVENTS[key];
  const v=soundOption(key,saved,Object.hasOwn(DEFAULT_SOUND_FILES[owner(source)]??{},key)?owner(source):source),title=esc(label);
  return '<div data-sym-sound="'+key+'" style="display:flex;align-items:center;gap:5px;flex-wrap:wrap"><span data-sound-label data-effective-enabled="'+(saved.masterEnabled!==false&&v.enabled)+'" style="flex:0 1 150px;font-size:11px;display:flex;align-items:center;gap:3px;color:'+(saved.masterEnabled!==false&&v.enabled?'#302f28':'#77766e')+';font-weight:'+(saved.masterEnabled!==false&&v.enabled?600:400)+'" title="'+title+'"><input type="checkbox" data-sound-enabled '+(v.enabled?'checked':'')+' aria-label="Enable '+title+'" title="Enable '+title+'">'+title+'</span><div style="display:flex;flex:1 1 135px;min-width:90px;gap:2px;align-items:center"><input data-sound-path readonly style="min-width:0;flex:1;font-size:11px" placeholder="No File" value="'+esc(v.path)+'" title="'+esc(v.path||"No file selected; no sound plays")+'"><button type="button" data-sound-browse title="Select Sound File — choose from Console Sounds or browse for your own file" aria-label="Select Sound File: '+title+'" style="flex:0 0 24px;width:24px;padding:0"><i class="fa-solid fa-folder-open"></i></button><button type="button" data-sound-clear title="Clear Sound File" aria-label="Clear Sound File: '+title+'" style="flex:0 0 22px;width:22px;padding:0"><i class="fa-solid fa-xmark"></i></button></div><select data-sound-audience title="Player = affected character owner; all players excludes GMs" aria-label="Sound Audience: '+title+'" style="width:85px;flex:0 0 85px;font-size:11px">'+audiencesFor(key).map(a=>'<option '+(a===v.audience?'selected':'')+'>'+a+'</option>').join("")+'</select><input type="range" min="0" max="100" step="1" value="'+v.volume+'" data-sound-volume title="Sound Volume" aria-label="Volume: '+title+'" style="width:60px;flex:0 0 60px"><span data-sound-percent style="font-size:11px;min-width:29px;text-align:right">'+v.volume+'%</span><button type="button" data-sound-test title="Test Sound (GM Only)" aria-label="Test Sound: '+title+'" style="width:24px;flex:0 0 24px;padding:0"><i class="fa-solid fa-play"></i></button></div>';
 }).join("")+'</div><button type="button" data-sound-restore title="Restore default files, audiences, volumes and event checkboxes; keep the master sound switch unchanged." style="display:flex;align-items:center;justify-content:center;gap:5px">Restore Default Sounds</button></div>';
}
export function refreshSoundControls(){
 for(const master of globalThis.document?.querySelectorAll?.("[data-sound-master]")??[])master.checked=settings(master.closest("[data-sym-sound-source]")?.dataset.symSoundSource).masterEnabled!==false;
 for(const row of globalThis.document?.querySelectorAll?.("[data-sym-sound]")??[]){
  const source=row.closest("[data-sym-sound-source]")?.dataset.symSoundSource,saved=settings(source),v=soundOption(row.dataset.symSound,saved,Object.hasOwn(DEFAULT_SOUND_FILES[owner(source)]??{},row.dataset.symSound)?owner(source):source);
  const enabled=row.querySelector("[data-sound-enabled]"),label=row.querySelector("[data-sound-label]");if(enabled)enabled.checked=v.enabled;if(label){const on=saved.masterEnabled!==false&&v.enabled;label.dataset.effectiveEnabled=String(on);label.style.color=on?"#302f28":"#77766e";label.style.fontWeight=on?"600":"400";}
  const path=row.querySelector("[data-sound-path]"),audience=row.querySelector("[data-sound-audience]"),volume=row.querySelector("[data-sound-volume]"),percent=row.querySelector("[data-sound-percent]");
  if(path){path.value=v.path;path.title=v.path||"No file selected; no sound plays";}if(audience)audience.value=v.audience;if(volume)volume.value=v.volume;if(percent)percent.textContent=v.volume+"%";
 }
}
export function bindSoundSettings(root){
 for(const button of root.querySelectorAll?.("[data-sound-restore]")??[]){
  button.onclick=async()=>{
   if(!game.user?.isGM)return;
   const source=button.closest("[data-sym-sound-source]")?.dataset.symSoundSource;
   const scope=linked()?" Shared settings also change in the connected console.":"";
   if(!await foundry.applications.api.DialogV2.confirm({window:{title:"Restore Default Sounds?"},position:{width:350},content:"<p>Replace custom sound files, audiences, volumes and event checkboxes with their defaults?"+scope+"</p><p>Enable Sounds remains unchanged.</p>",default:"no",yes:{label:"Restore Defaults"},no:{label:"Cancel"},rejectClose:false}))return;
   try{await restoreSoundDefaults(source);ui.notifications.info("Default sounds restored.");}catch(e){ui.notifications.warn(e.message);}
  };
 }
 for(const checkbox of root.querySelectorAll?.("[data-sound-master]")??[]){
  checkbox.onchange=()=>{if(!game.user?.isGM)return;const source=checkbox.closest("[data-sym-sound-source]")?.dataset.symSoundSource,value=checkbox.checked;
   shared.saveQueue=shared.saveQueue.then(async()=>{const target=owner(source);await game.settings.set(target,CONFIG,{...stored(target),masterEnabled:value});if(linked()){const other=target===AC?EC:AC;await game.settings.set(other,CONFIG,{...stored(other),masterEnabled:value});}refreshSoundControls();}).catch(e=>ui.notifications.warn(e.message));
  };
 }
 for(const row of root.querySelectorAll?.("[data-sym-sound]")??[]){
  if(row.dataset.soundBound)continue;row.dataset.soundBound="1";
  const source=row.closest("[data-sym-sound-source]")?.dataset.symSoundSource;const key=row.dataset.symSound,path=row.querySelector("[data-sound-path]"),audience=row.querySelector("[data-sound-audience]"),volume=row.querySelector("[data-sound-volume]"),percent=row.querySelector("[data-sound-percent]");
  const enabled=row.querySelector("[data-sound-enabled]");
  const current=()=>({enabled:enabled.checked,path:path.value,volume:Number(volume.value),audience:audience.value});
  const save=()=>{if(!game.user?.isGM)return;const value=current();shared.saveQueue=shared.saveQueue.then(async()=>{
    const target=owner(source);await game.settings.set(target,CONFIG,{...stored(target),[key]:value});
    // Preserve the shared event configuration if the companion is later disabled.
    if(linked()&&(sharedKeys.includes(key)||dayKeys.includes(key)||source===EC)){
      const other=target===AC?EC:AC;await game.settings.set(other,CONFIG,{...stored(other),[key]:value});
    }
  }).catch(e=>ui.notifications.warn(e.message));};
  const setPath=v=>{path.value=v;path.title=v||"No file selected; no sound plays";save();};
  row.querySelector("[data-sound-browse]").onclick=e=>{e.preventDefault();if(!game.user?.isGM)return;const Picker=foundry.applications.apps.FilePicker.implementation??foundry.applications.apps.FilePicker;new Picker({type:"audio",current:path.value||"modules/"+source+"/Console Sounds",callback:setPath}).render({force:true});};
  row.querySelector("[data-sound-clear]").onclick=e=>{e.preventDefault();setPath("");};
  enabled.onchange=save;audience.onchange=save;volume.oninput=()=>{percent.textContent=volume.value+"%";};volume.onchange=save;
  row.querySelector("[data-sound-test]").onclick=e=>{e.preventDefault();if(!game.user?.isGM)return;const v=current();if(!v.path||v.volume<=0)return;void shared.enqueue(v).catch(err=>ui.notifications.warn("Unable to play sound: "+err.message));};
 }
}

export const discoveryCue=(count,rare)=>count>0?(rare?"rareTreasure":"findDiscovered"):null;
export const receiptCue=(rare,revealed)=>rare&&revealed?"rareTreasureReceived":"itemReceived";

// A committed encounter-state diff is the only source of lifecycle cues.
export function encounterSoundTransitions(before,after){
 const cues=[];for(const [id,run] of Object.entries(after.runs??{})){
  const prior=before.runs?.[id];
  if(!prior&&run.status==="Active")cues.push("encounterStarted");
  else if(prior&&prior.status!==run.status){const key={Active:"encounterResumed",Suspended:"encounterSuspended",Completed:"encounterCompleted",Abandoned:"encounterAbandoned"}[run.status];if(key)cues.push(key);}
  else if(prior&&run.status==="Active"&&prior.phase!==run.phase)cues.push("encounterPhaseChanged");
  for(const [k,v] of Object.entries(run.events??{}))if(v==="Triggered"&&prior?.events?.[k]!=="Triggered")cues.push("encounterEventTriggered");
  for(const [k,v] of Object.entries(run.objectives??{}))if(v===true&&prior?.objectives?.[k]!==true)cues.push("encounterObjectiveCompleted");
 }return cues;
}
