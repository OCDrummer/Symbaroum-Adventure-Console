import {playEvent} from "./sound-events.mjs";
import {registerPendingProvider,privateJournal,primary as pendingPrimary} from "./pending-actions.mjs";
import {privateRecordsFolder} from "./private-records.mjs";
import {cardSection,bindCards} from "./cards.mjs";
// Shared item-sheet identification UX. All association lookup and transformation runs on the active GM.
import {escIdentity as esc,binaryItemData} from "./identity-model.mjs";
export const IDA="symbaroum-adventure-console", IDE="symbaroum-encounter-console";
const RKEY="symbaroumRecoveryV1", REQ="identificationRequest", PENDING="identificationPending", COR="identificationCorruption";
const ATTR=["accurate","cunning","discreet","persuasive","quick","resolute","strong","vigilant"];
const list=c=>Array.from(c?.contents??c??[]);
const ns=()=>game.modules.get(IDA)?.active?IDA:IDE;
const gms=()=>list(game.users).filter(u=>u.isGM).map(u=>u.id);
const primary=()=>game.user.isGM&&list(game.users).filter(u=>u.isGM&&u.active).sort((a,b)=>a.id.localeCompare(b.id))[0]?.id===game.user.id;
const warn=e=>ui.notifications.warn(e.message??String(e));
const cap=s=>s[0].toUpperCase()+s.slice(1);
export function corruptionConsequences(before,amount,permanentRoll=0){
 const threshold=Math.ceil(before.res/2);if(!Number.isInteger(before.res)||before.res<=0||!Number.isInteger(before.temp)||before.temp<0||!Number.isInteger(before.perm)||before.perm<0||!Number.isInteger(amount)||amount<0)throw Error("Set valid corruption and Resolute before identifying.");
 const consequence=amount>0&&before.temp+before.perm+amount>=threshold?permanentRoll:0;
 return {after:{...before,temp:before.temp+amount,perm:before.perm+consequence},consequence,threshold};
}
export function highest(item){return ["master","adept","novice"].find(l=>item?.system?.[l]?.isActive)??null;}
export function methods(actor){
 const out=[];
 for(const name of ["Witchsight","Loremaster"]){
  const ability=list(actor?.items).filter(i=>i.type==="ability"&&i.name.trim().toLowerCase()===name.toLowerCase()).map(highest).sort((a,b)=>["master","adept","novice",null].indexOf(a)-["master","adept","novice",null].indexOf(b))[0];
  if(ability)out.push({name,level:ability,attribute:name==="Witchsight"?"vigilant":"cunning",cost:name==="Witchsight"?{novice:"1",adept:"1d4",master:"1d6"}[ability]:"0"});
 }
 return [...out,{name:"Ask GM",level:"",attribute:"",cost:"0"}];
}
export function identificationForm(actor,item){
 const choices=methods(actor),first=choices[0], opts=ATTR.map(a=>'<option value="'+a+'" '+(a===first.attribute?'selected':'')+'>'+cap(a)+'</option>').join("");
 return '<form data-identification style="display:grid;gap:6px"><div style="display:flex;gap:8px;align-items:center"><select name="method" style="width:46%">'+choices.map(m=>'<option value="'+esc(m.name)+'">'+esc(m.name+(m.level?" ("+cap(m.level)+")":""))+'</option>').join("")+'</select><span data-cost style="font-size:12px;color:#b58549">'+(first.cost==="0"?"No corruption":first.cost+" temporary Corruption")+'</span></div><div data-attribute-row style="display:flex;gap:4px;align-items:center"><select name="attribute" style="width:46%">'+opts+'</select><button type="button" data-mod="-1" title="Decrease attribute test modifier" style="width:24px;flex:none">−</button><input name="modifier" value="0" title="Attribute test modifier; positive helps the test" style="width:42px;flex:none;text-align:center"><button type="button" data-mod="1" title="Increase attribute test modifier" style="width:24px;flex:none">+</button></div></form>';
}
export function transformPreview(from,to,actor,links={}){
 const cell=(part,key)=>{
  const item=links[key],journal=links[key+"Journal"];
  const title=item?'<a data-ident-doc="'+esc(item)+'" title="Open Item Sheet: '+esc(part.name)+'">'+esc(part.name)+'</a>':esc(part.name);
  const book=journal?'<a data-ident-doc="'+esc(journal)+'" title="Open Journal: '+esc(part.name)+'" aria-label="Open Journal: '+esc(part.name)+'" style="flex:0 0 auto;display:inline-flex;align-items:center;font-size:12px"><i class="fa-solid fa-book-open" style="margin:0"></i></a>':'';
  return '<div style="flex:1;min-width:0"><div style="display:flex;justify-content:center;align-items:center;gap:4px;min-width:0"><b style="min-width:0;overflow-wrap:anywhere">'+title+'</b>'+book+'</div><img src="'+esc(part.img)+'" style="width:80px;height:80px;object-fit:contain"></div>';
 };
 return '<div style="display:flex;align-items:center;gap:10px;justify-content:center;text-align:center">'+cell(from,"from")+'<span aria-hidden="true" style="font-size:24px;flex:none">→</span>'+cell(to,"to")+'</div><p style="text-align:center;margin:3px 0">'+esc(actor??"")+'</p>';
}
export function previewLinks(info,item,revealed){
 const truth=info.trueJournalUuid??info.journalUuid,ordinary=info.ordinaryJournalUuid===truth?undefined:info.ordinaryJournalUuid;
 return {from:item.uuid,to:revealed?info.trueUuid:info.ordinaryUuid,fromJournal:revealed?ordinary:truth,toJournal:revealed?truth:ordinary};
}
function bindPreview(_e,app){
 const root=app.element?.querySelector?app.element:app.element?.[0];
 for(const el of root?.querySelectorAll?.("[data-ident-doc]")??[])el.onclick=async e=>{
  e.preventDefault();e.stopPropagation();if(!game.user.isGM)return;
  try{const d=await fromUuid(el.dataset.identDoc),sheet=d?.documentName==="JournalEntryPage"?d.parent?.sheet:d?.sheet;if(!sheet?.render)throw Error("Linked document is unavailable.");if(d.documentName==="JournalEntryPage")await sheet.render(true,{pageId:d.id});else await sheet.render(true);}catch(err){warn(err);}
 };
}

function dataFor(item){return {name:item.name,img:item.img,type:item.type,system:structuredClone(item.system?.toObject?.()??item.system??{})};}
function normalizedModifier(v){const n=Number(v);if(!Number.isInteger(n)||Math.abs(n)>20)throw Error("Modifier must be between −20 and +20.");return n;}
function value(actor,k){const a=actor.system?.attributes?.[k];const n=Number(a?.total??a?.value);if(!Number.isFinite(n))throw Error("Character attribute unavailable.");return n;}
function receipt(item){for(const s of [IDA,IDE]){const r=item?.getFlag?.(s,RKEY);if(r?.recovery&&r?.grant)return {source:s,id:r.recovery,grant:r.grant};}return null;}
function isEligible(item){return item?.parent?.documentName==="Actor"&&["equipment","armor","weapon","artifact"].includes(item.type);}
function keyFor(item){const r=receipt(item);return r?[r.source,r.id,r.grant].join(":"):item.uuid;}
const msg=(data)=>ChatMessage.create(data);
function resultHTML(name,body,good=false){return '<div style="border:1px solid #796344;border-radius:4px;overflow:hidden"><div style="padding:5px;background:'+(good?"#435b45":"#705239")+';color:white;font-weight:bold">Identification — '+esc(name)+'</div><div style="padding:5px">'+body+'</div></div>';}
// Follow the physical receipt, not the catalog template or a deleted
// embedded Item ID. A conceal/reveal or transfer can replace that ID.
export async function resolveIdentifiedItem({uuid,source,grant,actorUuid},user=game.user){
 const allowed=item=>isEligible(item)&&(user?.isGM||item.parent?.testUserPermission?.(user,"OWNER"));
 const matches=item=>{const r=receipt(item);return r?.source===source&&r?.grant===grant;};
 let direct;try{if(uuid)direct=await fromUuid(uuid);}catch{/* stale embedded UUID */}
 if(direct&&allowed(direct)&&(!grant||matches(direct)))return direct;
 if(![IDA,IDE].includes(source)||!grant)return null;
 // A targeted actor lookup is useful for synthetic tokens; otherwise scan
 // only world actors that this viewer is entitled to open.
 let actor;try{if(actorUuid)actor=await fromUuid(actorUuid);}catch{}
 const actors=[...new Set([actor,...list(game.actors)].filter(Boolean))],found=[];
 for(const a of actors){
   if(a.documentName!=="Actor"||!user?.isGM&&!a.testUserPermission?.(user,"OWNER"))continue;
   for(const item of list(a.items))if(allowed(item)&&matches(item)&&!found.some(x=>x.uuid===item.uuid))found.push(item);
 }
 return found.length===1?found[0]:null;
}
export function identificationCard(q,status="pending",target=null){
 const title=status==="success"?"Item Identified":status==="pending"?"Attempting Identification":"Identification Attempt";
 const label=status==="success"?"Success":status==="pending"?"Pending":"Unsuccessful",color=status==="success"?"#405943":status==="pending"?"#91733e":"#85332f";
 const actor=q.actorUuid?'<a data-ac-actor="'+esc(q.actorUuid)+'" title="Open Character Sheet: '+esc(q.actorName)+'">'+esc(q.actorName)+'</a>':esc(q.actorName??"");
 const physical=q.receipt??target?.receipt;
 const receiptAttrs=physical?.grant&&[IDA,IDE].includes(physical.source)?' data-ident-source="'+esc(physical.source)+'" data-ident-grant="'+esc(physical.grant)+'" data-ident-actor="'+esc(q.actorUuid??"")+'"':'';
 const body=status==="success"&&target?'<div>'+actor+'</div><div style="display:flex;align-items:center;gap:5px;text-align:center"><div style="flex:1;min-width:0"><b>'+esc(q.name)+'</b></div><span>→</span><div style="flex:1;min-width:0"><a data-ident-doc="'+esc(target.uuid)+'"'+receiptAttrs+' title="Open Current Item Sheet: '+esc(target.name)+'" style="text-decoration:underline"><b>'+esc(target.name)+'</b></a></div></div>':'<div data-ident-title style="display:flex;align-items:center;justify-content:space-between;gap:4px"><b style="min-width:0;overflow-wrap:anywhere">'+esc(q.name)+'</b>'+(status==="pending"?'<span data-ident-controls></span>':'')+'</div><div>'+actor+'</div>'+(status==="pending"?'':'<div>Identification revealed nothing further.</div>');
 return '<div data-sym-root="Identification" style="border:1px solid '+color+';border-radius:4px">'+cardSection("Identification","body",'<span style="display:flex;justify-content:space-between;gap:3px"><b>'+title+'</b><b>'+label+'</b></span>',body).replace('cursor:pointer;font-weight:600;padding:3px 4px;','cursor:pointer;font-weight:700;padding:4px;background:'+color+';color:white;')+'</div>';
}
// One GM-only review trigger; the actual decision is made in the popup.
export function mountIdentificationReview(root,action){
 const slot=root.querySelector("[data-ident-controls]");
 slot?.querySelector("span[hidden]")?.remove(); // older stored cards
 if(!game.user?.isGM||root.querySelector("[data-review-identification]"))return;
 const card=root.querySelector('[data-sym-root="Identification"]'),title=root.querySelector("[data-ident-title]")??card?.querySelector(":scope > details > div > div");
 const target=slot??root.querySelector(".message-content")??root;
 const css=(el,styles)=>{for(const [k,v] of Object.entries(styles))el.style.setProperty(k,v,"important");};
 if(title&&slot){
   if(slot.parentElement!==title)title.append(slot);
   css(title,{"display":"flex","align-items":"center","justify-content":"space-between","gap":"4px","min-width":"0"});
   css(slot,{"display":"inline-flex","flex":"0 0 auto","margin":"0","padding":"0"});
 }
 const b=document.createElement("button");b.type="button";b.dataset.reviewIdentification="1";b.title="Review Identification";b.setAttribute("aria-label","Review Identification");
 b.innerHTML='<i class="fa-solid fa-clipboard-check"></i>';
 css(b,{"display":"inline-flex","align-items":"center","justify-content":"center","width":"18px","min-width":"18px","max-width":"18px","height":"18px","min-height":"18px","max-height":"18px","padding":"0","margin":"0","flex":"0 0 18px","color":"inherit","background":"transparent","border":"0","box-shadow":"none","font-size":"12px","line-height":"1"});
 css(b.querySelector("i"),{"font-size":"12px","margin":"0","line-height":"1"});
 b.onclick=e=>{e.preventDefault();e.stopPropagation();action();};target.append(b);return b;
}
export function registerIdentification(recovery){
 if(globalThis[Symbol.for("symbaroum.identification.binary")])return;
 globalThis[Symbol.for("symbaroum.identification.binary")]=true;
 let queue=Promise.resolve();
 const serial=fn=>{const p=queue.catch(()=>{}).then(fn);queue=p;return p;};
 const safe=fn=>Promise.resolve().then(fn).catch(warn);
 const doc=async(create=false,namespace=ns())=>{
  let j=list(game.journal).find(j=>j.getFlag(namespace,"identificationRequestsV2"));
  if(!j&&create)j=await JournalEntry.create({folder:(await privateRecordsFolder(namespace))?.id??null,name:"Private Identification Requests",ownership:{default:0},flags:{[namespace]:{identificationRequestsV2:true,requests:{}}}});
  if(j&&Object.entries(j.ownership??{}).some(([k,v])=>v>0&&(k==="default"||!game.users.get(k)?.isGM)))throw Error("Identification request journal is shared.");
  return j;
 };
 const journalNamespace=j=>[IDA,IDE].find(n=>j?.getFlag(n,"identificationRequestsV2"))??ns();
 const records=j=>j?.getFlag(journalNamespace(j),"requests")??{};
 const write=(j,q)=>j.update({["flags."+journalNamespace(j)+".requests."+q.id]:q});
 const locate=async q=>{
  if(q.receipt){const found=await recovery.findPhysical(q.receipt);return found?.item;}
  return fromUuid(q.itemUuid);
 };
 async function prompt(item){
  if(!isEligible(item))throw Error("Transfer the Item to a character sheet before identifying it.");
  const actor=item.parent;
  if(game.user.isGM)return gmTransform(item);
  if(!actor.isOwner)throw Error("You must own this character.");
  if([IDA,IDE].some(ns=>item.getFlag?.(ns,"publicIdentified"))||item.system?.isArtifact){await foundry.applications.api.DialogV2.wait({window:{title:"Item Identification"},content:"<b>"+esc(item.name)+"</b><p>This item has already been identified.</p>",buttons:[{action:"ok",label:"OK"}],rejectClose:false});return;}
  const choices=methods(actor);
  const cfg=await foundry.applications.api.DialogV2.wait({window:{title:"Attempt Identification — "+item.name},position:{width:440},content:identificationForm(actor,item),buttons:[{action:"roll",label:game.settings.get(ns(),"identificationRollMode")==="auto"?"Submit":"Roll / Request",default:true,callback:(_e,b)=>({method:b.form.elements.method.value,attribute:b.form.elements.attribute.value,modifier:b.form.elements.modifier.value})},...(game.settings.get(ns(),"identificationRollMode")==="player"?[{action:"later",label:"Request Roll",callback:(_e,b)=>({method:b.form.elements.method.value,attribute:b.form.elements.attribute.value,modifier:b.form.elements.modifier.value,deferred:true})}]:[]),{action:"cancel",label:"Cancel",callback:()=>null}],render:(_e,app)=>{
    const root=app.element?.querySelector?app.element:app.element?.[0],method=root.querySelector('[name="method"]'),attribute=root.querySelector('[name="attribute"]'),mod=root.querySelector('[name="modifier"]');
    const row=root.querySelector("[data-attribute-row]"),top=method.parentElement,action=root.querySelector('button[data-action="roll"]');
    if(action){action.style.cssText="width:auto;min-width:70px;flex:0 0 auto;margin-left:auto";action.textContent="Roll";}
    const sync=()=>{const m=choices.find(x=>x.name===method.value);row.style.display=m.attribute?"flex":"none";if(m.attribute)attribute.value=m.attribute;root.querySelector("[data-cost]").textContent=m.cost==="0"?"No corruption":m.cost+" temporary Corruption";if(action){action.textContent=m.attribute?(game.settings.get(ns(),"identificationRollMode")==="auto"?"Submit":"Roll"):"Ask GM";(m.attribute?row:top).append(action);}};
    method.onchange=sync;sync();
    root.querySelectorAll("[data-mod]").forEach(b=>b.onclick=e=>{e.preventDefault();const n=Math.max(-20,Math.min(20,(Number(mod.value)||0)+Number(b.dataset.mod)));mod.value=n>0?"+"+n:String(n);});
  },rejectClose:false});
  if(!cfg)return;
  const m=choices.find(x=>x.name===cfg.method);if(!m)throw Error("Ability unavailable.");
  const mod=m.attribute?normalizedModifier(cfg.modifier):0;let r=null;
  if(m.attribute&&!cfg.deferred&&game.settings.get(ns(),"identificationRollMode")==="player")r=await new Roll("1d20").evaluate();
  await msg({whisper:[...new Set([game.user.id,...gms()])],content:identificationCard({name:item.name,actorName:actor.name,actorUuid:actor.uuid}),...(r?{rolls:[r]}:{}),flags:{[ns()]:{[REQ]:{itemUuid:item.uuid,actorUuid:actor.uuid,method:m.name,attribute:m.attribute?cfg.attribute:"",modifier:mod,deferred:!!cfg.deferred&&!!m.attribute}}}});
 }
 async function gmTransform(item){
  const r=receipt(item),info=r?await recovery.findPhysical(r):null;
  if(!info?.identity){await foundry.applications.api.DialogV2.wait({window:{title:"Item Identification"},content:"<p>"+esc(item.name)+" is mundane. No hidden identity is associated.</p>",buttons:[{action:"ok",label:"OK"}],rejectClose:false});return;}
  const revealed=!info.revealed,target=binaryItemData(info.identity,revealed,item),ok=await foundry.applications.api.DialogV2.confirm({window:{title:revealed?"Reveal Identity":"Conceal Identity"},content:transformPreview(item,target,item.parent.name,previewLinks(info,item,revealed)),render:bindPreview,yes:{label:revealed?"Reveal":"Conceal"},no:{label:"Cancel"},rejectClose:false});
  if(ok){const newItem=await recovery.transformPhysical(r,revealed);if(revealed)await msg({whisper:gms(),content:resultHTML(target.name,esc(item.parent.name)+" — identity revealed.",true),flags:{[r.source]:{identityNotice:{grant:r.grant}}}});newItem?.sheet?.render(true);}
 }
 async function approvalCard(j,q,popup=true){
  if(!pendingPrimary())throw Error("Only the active GM may review identification.");
  const namespace=journalNamespace(j);
  const item=await locate(q);if(!item){q.status="invalid";await write(j,q);const stale=list(game.messages).find(m=>m.author?.isGM&&m.getFlag(namespace,PENDING)?.id===q.id);if(stale)await stale.update({content:resultHTML(q.name,"Item no longer in inventory; request closed."),["flags."+namespace+".-="+PENDING]:null});return;}
  const info=q.receipt?await recovery.findPhysical(q.receipt):null;
  let body=info?.identity&&!info.revealed?transformPreview(item,binaryItemData(info.identity,true,item),item.parent.name,previewLinks(info,item,true)):'<p>'+esc(item.name)+' — '+(info?.revealed?'already identified':'mundane; no associated identity')+'</p>';
  if(q.method==="Ask GM")body+='<p>GM discretion (no test).</p>';
  const m=list(game.messages).find(m=>m.getFlag(namespace,PENDING)?.id===q.id&&m.author?.isGM);
  if(!m&&!game.messages.get(q.id))await msg({whisper:gms(),content:resultHTML(item.name,"Identification decision pending."),flags:{[namespace]:{[PENDING]:{id:q.id}}}});
  if(!popup)return;
  const ok=await foundry.applications.api.DialogV2.wait({window:{title:"Approve Identification"},content:body,render:bindPreview,buttons:[{action:"approve",label:"Approve",default:true,callback:()=>true},{action:"decline",label:"Decline",callback:()=>false}],rejectClose:false});
  if(ok!==null&&ok!==undefined)await serial(()=>decide(q.id,ok,j));
 }
 async function decide(id,approve,j){
  if(!pendingPrimary())throw Error("Only the active GM may resolve identification.");
  j??=await doc();const namespace=journalNamespace(j),q=structuredClone(records(j)[id]);if(!q||q.status!=="pending")return;
  const item=await locate(q);if(!isEligible(item)||item.parent.uuid!==q.actorUuid||!item.parent.testUserPermission(game.users.get(q.userId),"OWNER")){q.status="invalid";await write(j,q);const stale=list(game.messages).find(m=>m.author?.isGM&&m.getFlag(namespace,PENDING)?.id===id);if(stale)await stale.update({content:resultHTML(q.name,"Item removed or transferred; request closed."),["flags."+namespace+".-="+PENDING]:null});return;}
  const info=q.receipt?await recovery.findPhysical(q.receipt):null;let finalName=item.name,copy=null;
  if(approve&&info?.identity&&!info.revealed){copy=await recovery.transformPhysical(q.receipt,true,{userId:q.userId});finalName=copy?.name??info.identity.trueItem.name;}
  q.status=approve?"approved":"declined";await write(j,q);
  const success=approve&&!!info?.identity&&!info.revealed;
  const original=game.messages.get(id);if(original)await original.update({content:identificationCard(q,success?"success":"failed",copy?{name:finalName,uuid:copy.uuid}:null)});
  const card=list(game.messages).find(m=>m.author?.isGM&&m.getFlag(namespace,PENDING)?.id===id);if(card)await card.update({content:resultHTML(q.name,"Decision completed."),["flags."+namespace+".-="+PENDING]:null});
 }
 // Deferred identification is optional: the existing immediate player roll is unchanged.
 const deferredFlag="identificationDeferredPrompt",rollFlag="identificationDeferredRoll";
 async function deferredCard(j,q){
  const namespace=journalNamespace(j),existing=list(game.messages).find(m=>m.author?.isGM&&m.getFlag(namespace,deferredFlag)?.id===q.id);
  const content='<div><b>Identification Test — '+esc(q.name)+'</b><p>'+esc(q.actorName+' · '+q.method+' · '+q.config.attribute+' · Modifier '+q.config.modifier)+'</p><button type="button" data-ident-deferred-roll title="Roll this authorized Identification Test">Roll Identification Test</button></div>';
  if(existing)return existing;
  return msg({content,whisper:[q.userId,...gms()],flags:{[namespace]:{[deferredFlag]:{id:q.id,actorUuid:q.actorUuid,userId:q.userId}}}});
 }
 async function authorize(j,id){return serial(async()=>{
  const q=structuredClone(records(j)[id]);if(q?.status!=="awaitingAuthorization")throw Error("Request no longer awaiting authorization.");
  q.status="awaitingRoll";await write(j,q);await deferredCard(j,q);
 });}
 async function cancelDeferred(j,id){return serial(async()=>{
  const q=structuredClone(records(j)[id]);if(!["awaitingAuthorization","awaitingRoll"].includes(q?.status))throw Error("Request is no longer outstanding.");
  if(!await foundry.applications.api.DialogV2.confirm({window:{title:"Cancel Identification Test?"},content:"<p>Cancel the outstanding test without rolling?</p>",rejectClose:false}))return;
  q.status="cancelled";await write(j,q);const original=game.messages.get(id);if(original)await original.update({content:resultHTML(q.name,"Identification request cancelled.")});
  const m=list(game.messages).find(m=>m.getFlag(journalNamespace(j),deferredFlag)?.id===id);if(m)await m.update({content:resultHTML(q.name,"Identification request cancelled.")});
 });}
 async function finishDeferred(j,id,roll,userId){
  const q=records(j)[id];if(!["awaitingRoll","processing"].includes(q?.status)||q.userId!==userId)throw Error("Identification test is no longer awaiting that player.");
  const namespace=journalNamespace(j),original=game.messages.get(id);
  const fake={id,author:game.users.get(userId),rolls:[roll],getFlag:(n,k)=>n===namespace&&k===REQ?q.config:null,update:p=>original?.update(p)};
  await process(fake,userId,{j,namespace,deferred:true});
  const m=list(game.messages).find(m=>m.getFlag(namespace,deferredFlag)?.id===id);
  if(m&&records(j)[id]?.status!=="awaitingRoll")await m.update({content:resultHTML(q.name,"Identification roll submitted.")});
 }
 registerPendingProvider("identification",()=>list(game.journal).filter(j=>privateJournal(j)&&[IDA,IDE].some(n=>j.getFlag(n,"identificationRequestsV2"))).flatMap(j=>Object.values(records(j)).filter(q=>["pending","awaitingAuthorization","awaitingRoll"].includes(q.status)).map(q=>{
   const row={id:journalNamespace(j)+":identify:"+q.id,source:q.receipt?.source??journalNamespace(j),wait:q.status==="awaitingRoll"?"player":"gm",category:"Identification Tests",label:q.actorName+" — Identification: "+q.name,detail:q.method+" · "+q.status,actorUuid:q.actorUuid};
   if(q.status==="pending")row.actions={review:()=>approvalCard(j,structuredClone(q))};
   else if(q.status==="awaitingAuthorization")row.actions={authorize:()=>authorize(j,q.id),cancel:()=>cancelDeferred(j,q.id)};
   else {row.users=[q.userId];row.remind=async()=>({identificationMessageId:(await deferredCard(j,q)).id});row.actions={open:()=>deferredCard(j,q).then(()=>ui.notifications.info("Authorized roll available in private chat.")),roll:async()=>finishDeferred(j,q.id,await new Roll("1d20").evaluate(),q.userId),cancel:()=>cancelDeferred(j,q.id)};}
   return row;
 })));
 async function process(message,userId,options={}){
  if(!primary())return;
  const namespace=options.namespace??ns(),q=message.getFlag(namespace,REQ),user=game.users.get(userId);if(!q||!user||user.isGM||message.author?.id!==user.id)return;
  let open=null;
  await serial(async()=>{
   const item=await fromUuid(q.itemUuid);if(!isEligible(item)||item.parent.uuid!==q.actorUuid||!item.parent.testUserPermission(user,"OWNER"))throw Error("Identification request is not from an owned character Item.");
   const actor=item.parent,m=methods(actor).find(x=>x.name===q.method);if(!m)throw Error("Identification ability unavailable.");
   if(m.cost!=="0"){const c=actor.system?.health?.corruption;corruptionConsequences({temp:Number(c?.temporary),perm:Number(c?.permanent),res:value(actor,"resolute")},0);if(Number(c.temporary)+Number(c.permanent)>=value(actor,"resolute"))throw Error("Abomination requires GM adjudication before another identification attempt.");}
   if(m.attribute){if(!ATTR.includes(q.attribute))throw Error("Invalid attribute.");normalizedModifier(q.modifier);value(actor,q.attribute);if((options.deferred||!q.deferred&&game.settings.get(namespace,"identificationRollMode")==="player")&&(!message.rolls?.[0]||message.rolls[0].formula!=="1d20"||!Number.isInteger(message.rolls[0].total)||message.rolls[0].total<1||message.rolls[0].total>20))throw Error("Missing or invalid attribute roll.");}
   const j=options.j??await doc(true,namespace),k=keyFor(item),existing=records(j)[message.id];if(existing&&!(existing.status==="processing"||options.deferred&&existing.status==="awaitingRoll")||Object.values(records(j)).some(r=>r.id!==message.id&&r.key===k&&r.actorUuid===actor.uuid&&["pending","processing","awaitingAuthorization","awaitingRoll"].includes(r.status)))return;
   if(q.deferred&&!options.deferred){if(!m.attribute||game.settings.get(namespace,"identificationRollMode")!=="player")throw Error("Deferred player test unavailable.");const p={id:message.id,key:k,itemUuid:item.uuid,receipt:receipt(item),userId:user.id,actorName:actor.name,actorUuid:actor.uuid,name:item.name,method:m.name,status:"awaitingAuthorization",config:structuredClone(q)};await write(j,p);void playEvent("identificationRequested",{source:namespace,actor,userId});await message.update({content:resultHTML(item.name,"Awaiting GM authorization for a player identification roll.")});return;}
   const p=existing?structuredClone(existing):{id:message.id,key:k,itemUuid:item.uuid,receipt:receipt(item),userId:user.id,actorName:actor.name,actorUuid:actor.uuid,name:item.name,method:m.name,status:"processing"};p.status="processing";await write(j,p);
   let passed=true,detail="GM discretion",corruption=0,roll=null;
   if(m.attribute){
    if(!ATTR.includes(q.attribute))throw Error("Invalid attribute.");
    const mod=normalizedModifier(q.modifier),base=value(actor,q.attribute),target=base+mod;
    roll=p.rollTotal?{total:p.rollTotal,formula:"1d20"}:(options.deferred||game.settings.get(namespace,"identificationRollMode")==="player")?message.rolls?.[0]:await new Roll("1d20").evaluate();
    if(!roll||roll.formula!=="1d20"||!Number.isInteger(roll.total)||roll.total<1||roll.total>20)throw Error("Missing or invalid attribute roll.");
    p.rollTotal=roll.total;await write(j,p);passed=roll.total<=target;
    detail=esc(m.name+" ("+cap(m.level)+") · "+cap(q.attribute)+" "+base+" "+(mod>=0?"+":"−")+Math.abs(mod)+" = "+target+" · "+roll.total+" — "+(passed?"Success":"Failure"));
    if(m.cost!=="0"){
     const receipt=actor.getFlag?.(namespace,COR)?.[message.id];let effect=receipt;
     if(!effect){
      corruption=m.cost==="1"?1:(await new Roll(m.cost).evaluate()).total;
      const before={temp:Number(actor.system.health?.corruption?.temporary),perm:Number(actor.system.health?.corruption?.permanent),res:value(actor,"resolute")};
      if(before.temp+before.perm>=before.res)throw Error("Abomination requires GM adjudication before another identification attempt.");
      const test=corruptionConsequences(before,corruption),consequence=test.after.temp+before.perm>=test.threshold?(await new Roll("1d4").evaluate()).total:0;
      const result=corruptionConsequences(before,corruption,consequence);effect={id:message.id,actorUuid:actor.uuid,before,after:result.after,consequence:result.consequence,amount:corruption};
      await actor.update({"system.health.corruption.temporary":effect.after.temp,"system.health.corruption.permanent":effect.after.perm,["flags."+namespace+"."+COR+"."+message.id]:effect},{adventureConsole:true});
     }
     detail+=" · +"+effect.amount+" temporary Corruption"+(effect.consequence?" · +"+effect.consequence+" permanent Corruption":"");
     const api=game.modules.get(IDA)?.api;let synced=false;
     if(api?.syncIdentificationCorruption){try{synced=await api.syncIdentificationCorruption(effect,false);}catch(e){console.warn("Identification corruption review",e);}}
     if(!synced){
      const total=effect.after.temp+effect.after.perm,threshold=Math.ceil(effect.after.res/2),crossed=total>=threshold;
      if(crossed||api?.syncIdentificationCorruption)await msg({whisper:gms(),content:resultHTML(actor.name,"<b>"+(total>=effect.after.res?"ABOMINATION THRESHOLD REACHED":crossed?"CORRUPTION THRESHOLD REACHED":"Witchsight corruption applied")+"</b><p>Temporary "+effect.before.temp+" → "+effect.after.temp+" · Permanent "+effect.before.perm+" → "+effect.after.perm+"</p>"+(api?.syncIdentificationCorruption?"Review in Corruption & Stigmas.":"Review corruption and stigma consequences."),false),flags:{[namespace]:{[COR]:effect}}});
     }
    }
   }
   p.status=passed?"pending":"failed";p.detail=detail;await write(j,p);
   if(m.attribute)void playEvent(passed?"identificationSuccess":"identificationFailure",{source:namespace,actor,userId});
   if(passed&&!options.deferred)void playEvent("identificationRequested",{source:namespace,actor,userId});
   await message.update({content:identificationCard(p,passed?"pending":"failed")});
   if(passed)open={j,p};
  });
  // Approval controls render on the original request card.
 }
 async function restore(){
  if(!primary())return;
  for(const namespace of [IDA,IDE]){const j=await doc(false,namespace);if(!j)continue;for(const q of Object.values(records(j))){
   if(q.status==="pending")await approvalCard(j,structuredClone(q),false);
   else if(q.status==="awaitingRoll")await deferredCard(j,q);
   else if(q.status==="processing"&&q.config&&q.rollTotal)await finishDeferred(j,q.id,{formula:"1d20",total:q.rollTotal},q.userId);
   else if(q.status==="approved"&&q.receipt){
     const m=game.messages.get(q.id);if(!m||!m.content?.includes("Item Identified")||m.content.includes("data-ident-grant="))continue;
     const template=document.createElement("template");template.innerHTML=m.content;const link=template.content.querySelector("[data-ident-doc]");
     if(link?.dataset.identDoc&&link.textContent.trim())await m.update({content:identificationCard(q,"success",{name:link.textContent.trim(),uuid:link.dataset.identDoc})});
   }
  }
  for(const m of list(game.messages))if(m.getFlag(namespace,REQ)&&(!records(j)[m.id]||records(j)[m.id].status==="processing"&&!records(j)[m.id].config))await process(m,m.author?.id,{namespace}).catch(warn);
 }
 }
 for(const hook of ["renderItemSheet","renderItemSheetV2","renderApplicationV2"])Hooks.on(hook,(app,html)=>{
  const item=app.item??app.document??app.object;if(!isEligible(item))return;
  const root=html?.querySelector?html:html?.[0],header=root?.querySelector(".window-header")??app.element?.querySelector?.(".window-header")??root?.closest?.(".app")?.querySelector(".window-header");
  if(!header||header.querySelector("[data-attempt-identification]"))return;
  const el=document.createElement("a");el.dataset.attemptIdentification="true";el.title=game.user.isGM?"Reveal or Conceal Identity":"Attempt Identification";el.innerHTML='<i class="fa-solid fa-eye"></i>';el.onclick=e=>{e.preventDefault();e.stopPropagation();safe(()=>prompt(item));};
  const close=header.querySelector(".close,[data-action=close]");header.insertBefore(el,close??null);
 });
 Hooks.on("createChatMessage",(m,_o,u)=>safe(async()=>{
   for(const namespace of [IDA,IDE]){const q=m.getFlag(namespace,rollFlag);if(!q)continue;if(!primary()||m.author?.id!==u||game.users.get(u)?.isGM)return;const j=await doc(false,namespace);if(j)await finishDeferred(j,q.id,m.rolls?.[0],u);return;}
   await process(m,u);
 }));
 const playerSent=new Set(),playerPrompts=new Set();
 async function submitDeferredPrompt(m){const namespace=[IDA,IDE].find(n=>m.getFlag(n,deferredFlag)),q=namespace&&m.getFlag(namespace,deferredFlag);if(!q||!m.author?.isGM||game.user.isGM||q.userId!==game.user.id||!m.whisper?.includes(game.user.id)||playerSent.has(q.id))return;
  if(!game.users.activeGM&&!list(game.users).some(u=>u.active&&u.isGM))throw Error("An active GM is required.");
  playerSent.add(q.id);try{const r=await new Roll("1d20").evaluate();await msg({whisper:[game.user.id,...gms()],content:"<p>Identification roll submitted.</p>",rolls:[r],flags:{[namespace]:{[rollFlag]:{id:q.id}}}});}catch(e){playerSent.delete(q.id);throw e;}
 }
 Hooks.on("createChatMessage",m=>safe(async()=>{
   const signal=m.getFlag(IDA,"pendingReminder")??m.getFlag(IDE,"pendingReminder"),id=signal?.identificationMessageId;if(!id||!m.author?.isGM||game.user.isGM||!m.whisper?.includes(game.user.id)||playerPrompts.has(id))return;
   const prompt=game.messages.get(id),namespace=[IDA,IDE].find(n=>prompt?.getFlag(n,deferredFlag)),q=namespace&&prompt.getFlag(namespace,deferredFlag);if(!q||q.userId!==game.user.id||playerSent.has(q.id))return;
   playerPrompts.add(id);try{if(await foundry.applications.api.DialogV2.confirm({window:{title:"Pending Identification Test"},content:prompt.content.replace(/<button[^>]*>[\s\S]*?<\/button>/g,""),yes:{label:"Roll Identification Test"},no:{label:"Later"},rejectClose:false}))await submitDeferredPrompt(prompt);}finally{playerPrompts.delete(id);}
 }));
 // The GM-authored prompt exposes only the visible name and an opaque request ID.
 Hooks.on("renderChatMessageHTML",(m,html)=>{
   const namespace=[IDA,IDE].find(n=>m.getFlag(n,deferredFlag)),q=namespace&&m.getFlag(namespace,deferredFlag);
   if(!q||!m.author?.isGM||game.user.isGM||q.userId!==game.user.id||!m.whisper?.includes(game.user.id))return;
   const root=html?.querySelector?html:html?.[0],b=root?.querySelector("[data-ident-deferred-roll]");if(!b)return;
   b.onclick=async e=>{e.preventDefault();e.stopPropagation();b.disabled=true;try{await submitDeferredPrompt(m);}catch(e){b.disabled=false;warn(e);}};
 });
 Hooks.on("renderChatMessageHTML",(m,html)=>{
  const root=html?.querySelector?html:html?.[0];if(!root)return;
  if(m.getFlag(ns(),REQ)){
   root.querySelector("[data-ident-controls] span[hidden]")?.remove();
   for(const el of root.querySelectorAll("[data-ident-doc]"))el.onclick=e=>{e.preventDefault();e.stopPropagation();safe(async()=>{const i=await resolveIdentifiedItem({uuid:el.dataset.identDoc,source:el.dataset.identSource,grant:el.dataset.identGrant,actorUuid:el.dataset.identActor});if(!i?.sheet?.render)throw Error("This physical item is no longer available to you.");await i.sheet.render(true);});};
   if(game.user.isGM)safe(async()=>{
    const j=await doc(),q=records(j)[m.id];if(!q||q.userId!==m.author?.id)return;
    const content=root.querySelector(".message-content")??root;
    if(q.status==="pending")mountIdentificationReview(root,()=>safe(()=>approvalCard(j,structuredClone(q))));
    if(q.detail&&!root.querySelector("[data-ident-private-roll]")){const d=document.createElement("div");d.dataset.identPrivateRoll="1";d.innerHTML=cardSection("Identification","Roll details","Roll Details",q.detail);content.append(d);}
    bindCards(root,m.id);
   });
   return;
  }
  if(!game.user.isGM||!m.author?.isGM)return;const effect=m.getFlag(ns(),COR);if(effect&&game.modules.get(IDA)?.api?.syncIdentificationCorruption){const root=html?.querySelector?html:html?.[0];if(root&&!root.querySelector("[data-review-corruption]")){const b=document.createElement("button");b.dataset.reviewCorruption="true";b.type="button";b.textContent="Review Corruption";b.onclick=()=>safe(async()=>{if(await game.modules.get(IDA).api.syncIdentificationCorruption(effect,true))await m.update({content:resultHTML("Witchsight","Corruption reviewed.",true),["flags."+ns()+".-="+COR]:null});});(root.querySelector(".message-content")??root).append(b);}return;}const q=m.getFlag(ns(),PENDING);if(!q)return;if(!root||root.querySelector("[data-review-identification]"))return;mountIdentificationReview(root,()=>safe(async()=>{const j=await doc(),p=records(j)[q.id];if(p?.status==="pending")await approvalCard(j,structuredClone(p));}));});
 Hooks.once("ready",()=>safe(restore));
}

