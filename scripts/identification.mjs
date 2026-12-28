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
 const cell=(part,key)=>'<div style="flex:1;min-width:0"><b>'+(links[key]?'<a data-ident-doc="'+esc(links[key])+'" title="Open Item Sheet">'+esc(part.name)+'</a>':esc(part.name))+'</b>'+(links.journal?'<a data-ident-doc="'+esc(links.journal)+'" title="Open GM Journal" style="margin-left:4px"><i class="fa-solid fa-book-open"></i></a>':'')+'<br><img src="'+esc(part.img)+'" style="width:80px;height:80px;object-fit:contain"></div>';
 return '<div style="display:flex;align-items:center;gap:10px;justify-content:center;text-align:center">'+cell(from,"from")+'<span aria-hidden="true" style="font-size:24px;flex:none">→</span>'+cell(to,"to")+'</div><p style="text-align:center;margin:3px 0">'+esc(actor??"")+'</p>';
}
function previewLinks(info,item,revealed){
 return {from:item.uuid,to:revealed?info.trueUuid:info.ordinaryUuid,journal:info.journalUuid};
}
function bindPreview(_e,app){
 const root=app.element?.querySelector?app.element:app.element?.[0];
 for(const el of root?.querySelectorAll?.("[data-ident-doc]")??[])el.onclick=async e=>{
  e.preventDefault();e.stopPropagation();if(!game.user.isGM)return;
  try{const d=await fromUuid(el.dataset.identDoc);if(d?.documentName==="JournalEntryPage")d.parent?.sheet?.render(true,{pageId:d.id});else d?.sheet?.render(true);}catch(err){warn(err);}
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
export function identificationCard(q,status="pending",target=null){
 const title=status==="success"?"Item Identified":status==="pending"?"Attempting Identification":"Identification Attempt";
 const label=status==="success"?"Success":status==="pending"?"Pending":"Unsuccessful",color=status==="success"?"#405943":status==="pending"?"#91733e":"#85332f";
 const actor=q.actorUuid?'<a data-ac-actor="'+esc(q.actorUuid)+'" title="Open Character Sheet: '+esc(q.actorName)+'">'+esc(q.actorName)+'</a>':esc(q.actorName??"");
 const body=status==="success"&&target?'<div>'+actor+'</div><div style="display:flex;align-items:center;gap:5px;text-align:center"><div style="flex:1;min-width:0"><b>'+esc(q.name)+'</b></div><span>→</span><div style="flex:1;min-width:0"><a data-ident-doc="'+esc(target.uuid)+'" title="Open Identified Item"><b>'+esc(target.name)+'</b></a></div></div>':'<div><b>'+esc(q.name)+'</b></div><div>'+actor+'</div>'+(status==="pending"?'<div data-ident-controls><span hidden>Actions</span></div>':'<div>Identification revealed nothing further.</div>');
 return '<div data-sym-root="Identification" style="border:1px solid '+color+';border-radius:4px">'+cardSection("Identification","body",'<span style="display:flex;justify-content:space-between;gap:3px"><b>'+title+'</b><b>'+label+'</b></span>',body).replace('cursor:pointer;font-weight:600;padding:3px 4px;','cursor:pointer;font-weight:700;padding:4px;background:'+color+';color:white;')+'</div>';
}
export function registerIdentification(recovery){
 if(globalThis[Symbol.for("symbaroum.identification.binary")])return;
 globalThis[Symbol.for("symbaroum.identification.binary")]=true;
 let queue=Promise.resolve();
 const serial=fn=>{const p=queue.catch(()=>{}).then(fn);queue=p;return p;};
 const safe=fn=>Promise.resolve().then(fn).catch(warn);
 const doc=async(create=false)=>{
  let j=list(game.journal).find(j=>j.getFlag(ns(),"identificationRequestsV2"));
  if(!j&&create)j=await JournalEntry.create({folder:(await privateRecordsFolder(ns()))?.id??null,name:"Private Identification Requests",ownership:{default:0},flags:{[ns()]:{identificationRequestsV2:true,requests:{}}}});
  if(j&&Object.entries(j.ownership??{}).some(([k,v])=>v>0&&(k==="default"||!game.users.get(k)?.isGM)))throw Error("Identification request journal is shared.");
  return j;
 };
 const records=j=>j?.getFlag(ns(),"requests")??{};
 const write=(j,q)=>j.update({["flags."+ns()+".requests."+q.id]:q});
 const locate=async q=>{
  if(q.receipt){const found=await recovery.findPhysical(q.receipt);return found?.item;}
  return fromUuid(q.itemUuid);
 };
 async function prompt(item){
  if(!isEligible(item)||item.parent.name==="Party"&&!game.user.isGM)throw Error("Transfer the Item to a character sheet before identifying it.");
  const actor=item.parent;
  if(game.user.isGM)return gmTransform(item);
  if(!actor.isOwner)throw Error("You must own this character.");
  const choices=methods(actor);
  const cfg=await foundry.applications.api.DialogV2.wait({window:{title:"Attempt Identification — "+item.name},position:{width:440},content:identificationForm(actor,item),buttons:[{action:"roll",label:game.settings.get(ns(),"identificationRollMode")==="auto"?"Submit":"Roll / Request",default:true,callback:(_e,b)=>({method:b.form.elements.method.value,attribute:b.form.elements.attribute.value,modifier:b.form.elements.modifier.value})},{action:"cancel",label:"Cancel",callback:()=>null}],render:(_e,app)=>{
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
  if(m.attribute&&game.settings.get(ns(),"identificationRollMode")==="player")r=await new Roll("1d20").evaluate();
  await msg({whisper:[...new Set([game.user.id,...gms()])],content:identificationCard({name:item.name,actorName:actor.name,actorUuid:actor.uuid}),...(r?{rolls:[r]}:{}),flags:{[ns()]:{[REQ]:{itemUuid:item.uuid,actorUuid:actor.uuid,method:m.name,attribute:m.attribute?cfg.attribute:"",modifier:mod}}}});
 }
 async function gmTransform(item){
  const r=receipt(item),info=r?await recovery.findPhysical(r):null;
  if(!info?.identity){await foundry.applications.api.DialogV2.wait({window:{title:"Item Identification"},content:"<p>"+esc(item.name)+" is mundane. No hidden identity is associated.</p>",buttons:[{action:"ok",label:"OK"}],rejectClose:false});return;}
  const revealed=!info.revealed,target=binaryItemData(info.identity,revealed,item),ok=await foundry.applications.api.DialogV2.confirm({window:{title:revealed?"Reveal Identity":"Conceal Identity"},content:transformPreview(item,target,item.parent.name,previewLinks(info,item,revealed)),render:bindPreview,yes:{label:revealed?"Reveal":"Conceal"},no:{label:"Cancel"},rejectClose:false});
  if(ok){const newItem=await recovery.transformPhysical(r,revealed);await msg({whisper:gms(),content:resultHTML(target.name,esc(item.parent.name)+(revealed?" — identity revealed.":" — identity concealed."),true)});newItem?.sheet?.render(true);}
 }
 async function approvalCard(j,q,popup=true){
  const item=await locate(q);if(!item){q.status="invalid";await write(j,q);const stale=list(game.messages).find(m=>m.author?.isGM&&m.getFlag(ns(),PENDING)?.id===q.id);if(stale)await stale.update({content:resultHTML(q.name,"Item no longer in inventory; request closed."),["flags."+ns()+".-="+PENDING]:null});return;}
  const info=q.receipt?await recovery.findPhysical(q.receipt):null;
  let body=info?.identity&&!info.revealed?transformPreview(item,binaryItemData(info.identity,true,item),item.parent.name,previewLinks(info,item,true)):'<p>'+esc(item.name)+' — '+(info?.revealed?'already identified':'mundane; no associated identity')+'</p>';
  if(q.method==="Ask GM")body+='<p>GM discretion (no test).</p>';
  const m=list(game.messages).find(m=>m.getFlag(ns(),PENDING)?.id===q.id&&m.author?.isGM);
  if(!m&&!game.messages.get(q.id))await msg({whisper:gms(),content:resultHTML(item.name,"Identification decision pending."),flags:{[ns()]:{[PENDING]:{id:q.id}}}});
  if(!popup)return;
  const ok=await foundry.applications.api.DialogV2.wait({window:{title:"Approve Identification"},content:body,render:bindPreview,buttons:[{action:"approve",label:"Approve",default:true,callback:()=>true},{action:"decline",label:"Decline",callback:()=>false}],rejectClose:false});
  if(ok!==null&&ok!==undefined)await serial(()=>decide(q.id,ok));
 }
 async function decide(id,approve){
  const j=await doc(),q=structuredClone(records(j)[id]);if(!q||q.status!=="pending")return;
  const item=await locate(q);if(!isEligible(item)||!item.parent.testUserPermission(game.users.get(q.userId),"OWNER")){q.status="invalid";await write(j,q);const stale=list(game.messages).find(m=>m.author?.isGM&&m.getFlag(ns(),PENDING)?.id===id);if(stale)await stale.update({content:resultHTML(q.name,"Item removed or transferred; request closed."),["flags."+ns()+".-="+PENDING]:null});return;}
  const info=q.receipt?await recovery.findPhysical(q.receipt):null;let finalName=item.name,copy=null;
  if(approve&&info?.identity&&!info.revealed){copy=await recovery.transformPhysical(q.receipt,true);finalName=copy?.name??info.identity.trueItem.name;}
  q.status=approve?"approved":"declined";await write(j,q);
  const success=approve&&!!info?.identity&&!info.revealed;
  const original=game.messages.get(id);if(original)await original.update({content:identificationCard(q,success?"success":"failed",copy?{name:finalName,uuid:copy.uuid}:null)});
  const card=list(game.messages).find(m=>m.author?.isGM&&m.getFlag(ns(),PENDING)?.id===id);if(card)await card.update({content:resultHTML(q.name,"Decision completed."),["flags."+ns()+".-="+PENDING]:null});
 }
 async function process(message,userId){
  if(!primary())return;
  const q=message.getFlag(ns(),REQ),user=game.users.get(userId);if(!q||!user||user.isGM||message.author?.id!==user.id)return;
  let open=null;
  await serial(async()=>{
   const item=await fromUuid(q.itemUuid);if(!isEligible(item)||item.parent.uuid!==q.actorUuid||item.parent.name==="Party"||!item.parent.testUserPermission(user,"OWNER"))throw Error("Identification request is not from an owned character Item.");
   const actor=item.parent,m=methods(actor).find(x=>x.name===q.method);if(!m)throw Error("Identification ability unavailable.");
   if(m.cost!=="0"){const c=actor.system?.health?.corruption;corruptionConsequences({temp:Number(c?.temporary),perm:Number(c?.permanent),res:value(actor,"resolute")},0);if(Number(c.temporary)+Number(c.permanent)>=value(actor,"resolute"))throw Error("Abomination requires GM adjudication before another identification attempt.");}
   if(m.attribute){if(!ATTR.includes(q.attribute))throw Error("Invalid attribute.");normalizedModifier(q.modifier);value(actor,q.attribute);if(game.settings.get(ns(),"identificationRollMode")==="player"&&(!message.rolls?.[0]||message.rolls[0].formula!=="1d20"||!Number.isInteger(message.rolls[0].total)||message.rolls[0].total<1||message.rolls[0].total>20))throw Error("Missing or invalid attribute roll.");}
   const j=await doc(true),k=keyFor(item),existing=records(j)[message.id];if(existing&&existing.status!=="processing"||Object.values(records(j)).some(r=>r.id!==message.id&&r.key===k&&["pending","processing"].includes(r.status)))return;
   const p=existing?structuredClone(existing):{id:message.id,key:k,itemUuid:item.uuid,receipt:receipt(item),userId:user.id,actorName:actor.name,actorUuid:actor.uuid,name:item.name,method:m.name,status:"processing"};await write(j,p);
   let passed=true,detail="GM discretion",corruption=0,roll=null;
   if(m.attribute){
    if(!ATTR.includes(q.attribute))throw Error("Invalid attribute.");
    const mod=normalizedModifier(q.modifier),base=value(actor,q.attribute),target=base+mod;
    roll=p.rollTotal?{total:p.rollTotal,formula:"1d20"}:game.settings.get(ns(),"identificationRollMode")==="player"?message.rolls?.[0]:await new Roll("1d20").evaluate();
    if(!roll||roll.formula!=="1d20"||!Number.isInteger(roll.total)||roll.total<1||roll.total>20)throw Error("Missing or invalid attribute roll.");
    p.rollTotal=roll.total;await write(j,p);passed=roll.total<=target;
    detail=esc(m.name+" ("+cap(m.level)+") · "+cap(q.attribute)+" "+base+" "+(mod>=0?"+":"−")+Math.abs(mod)+" = "+target+" · "+roll.total+" — "+(passed?"Success":"Failure"));
    if(m.cost!=="0"){
     const receipt=actor.getFlag?.(ns(),COR)?.[message.id];let effect=receipt;
     if(!effect){
      corruption=m.cost==="1"?1:(await new Roll(m.cost).evaluate()).total;
      const before={temp:Number(actor.system.health?.corruption?.temporary),perm:Number(actor.system.health?.corruption?.permanent),res:value(actor,"resolute")};
      if(before.temp+before.perm>=before.res)throw Error("Abomination requires GM adjudication before another identification attempt.");
      const test=corruptionConsequences(before,corruption),consequence=test.after.temp+before.perm>=test.threshold?(await new Roll("1d4").evaluate()).total:0;
      const result=corruptionConsequences(before,corruption,consequence);effect={id:message.id,actorUuid:actor.uuid,before,after:result.after,consequence:result.consequence,amount:corruption};
      await actor.update({"system.health.corruption.temporary":effect.after.temp,"system.health.corruption.permanent":effect.after.perm,["flags."+ns()+"."+COR+"."+message.id]:effect},{adventureConsole:true});
     }
     detail+=" · +"+effect.amount+" temporary Corruption"+(effect.consequence?" · +"+effect.consequence+" permanent Corruption":"");
     const api=game.modules.get(IDA)?.api;let synced=false;
     if(api?.syncIdentificationCorruption){try{synced=await api.syncIdentificationCorruption(effect,false);}catch(e){console.warn("Identification corruption review",e);}}
     if(!synced){
      const total=effect.after.temp+effect.after.perm,threshold=Math.ceil(effect.after.res/2),crossed=total>=threshold;
      if(crossed||api?.syncIdentificationCorruption)await msg({whisper:gms(),content:resultHTML(actor.name,"<b>"+(total>=effect.after.res?"ABOMINATION THRESHOLD REACHED":crossed?"CORRUPTION THRESHOLD REACHED":"Witchsight corruption applied")+"</b><p>Temporary "+effect.before.temp+" → "+effect.after.temp+" · Permanent "+effect.before.perm+" → "+effect.after.perm+"</p>"+(api?.syncIdentificationCorruption?"Review in Corruption & Stigmas.":"Review corruption and stigma consequences."),false),flags:{[ns()]:{[COR]:effect}}});
     }
    }
   }
   p.status=passed?"pending":"failed";p.detail=detail;await write(j,p);
   await message.update({content:identificationCard(p,passed?"pending":"failed")});
   if(passed)open={j,p};
  });
  // Approval controls render on the original request card.
 }
 async function restore(){
  if(!primary())return;
  const j=await doc();for(const q of Object.values(records(j)))if(q.status==="pending")await approvalCard(j,structuredClone(q),false);
  for(const m of list(game.messages))if(m.getFlag(ns(),REQ)&&(!records(j)[m.id]||records(j)[m.id].status==="processing"))await process(m,m.author?.id).catch(warn);
 }
 for(const hook of ["renderItemSheet","renderItemSheetV2","renderApplicationV2"])Hooks.on(hook,(app,html)=>{
  const item=app.item??app.document??app.object;if(!isEligible(item))return;
  const root=html?.querySelector?html:html?.[0],header=root?.querySelector(".window-header")??app.element?.querySelector?.(".window-header")??root?.closest?.(".app")?.querySelector(".window-header");
  if(!header||header.querySelector("[data-attempt-identification]"))return;
  const el=document.createElement("a");el.dataset.attemptIdentification="true";el.title=game.user.isGM?"Reveal or Conceal Identity":"Attempt Identification";el.innerHTML='<i class="fa-solid fa-eye"></i>';el.onclick=e=>{e.preventDefault();e.stopPropagation();safe(()=>prompt(item));};
  const close=header.querySelector(".close,[data-action=close]");header.insertBefore(el,close??null);
 });
 Hooks.on("createChatMessage",(m,_o,u)=>safe(()=>process(m,u)));
 Hooks.on("renderChatMessageHTML",(m,html)=>{
  const root=html?.querySelector?html:html?.[0];if(!root)return;
  if(m.getFlag(ns(),REQ)){
   for(const el of root.querySelectorAll("[data-ident-doc]"))el.onclick=e=>{e.preventDefault();e.stopPropagation();safe(async()=>{const i=await fromUuid(el.dataset.identDoc);if(i&&(game.user.isGM||i.parent?.testUserPermission(game.user,"OWNER")))i.sheet?.render(true);});};
   if(game.user.isGM)safe(async()=>{
    const j=await doc(),q=records(j)[m.id];if(!q||q.userId!==m.author?.id)return;
    const content=root.querySelector(".message-content")??root;
    if(q.status==="pending"&&!root.querySelector("[data-review-identification]")){
     const row=document.createElement("div");row.dataset.reviewIdentification="1";row.style.cssText="display:flex;gap:4px";
     for(const [label,icon,act] of [["Review / Approve","fa-check",()=>approvalCard(j,structuredClone(q))],["Deny","fa-xmark",()=>serial(()=>decide(q.id,false))]]){
      const b=document.createElement("button");b.type="button";b.title=label;b.style.cssText="width:auto;flex:none;padding:3px 5px";b.innerHTML='<i class="fa-solid '+icon+'"></i>';b.onclick=e=>{e.preventDefault();safe(act);};row.append(b);
     }(root.querySelector("[data-ident-controls]")??content).append(row);
    }
    if(q.detail&&!root.querySelector("[data-ident-private-roll]")){const d=document.createElement("div");d.dataset.identPrivateRoll="1";d.innerHTML=cardSection("Identification","Roll details","Roll Details",q.detail);content.append(d);}
    bindCards(root,m.id);
   });
   return;
  }
  if(!game.user.isGM||!m.author?.isGM)return;const effect=m.getFlag(ns(),COR);if(effect&&game.modules.get(IDA)?.api?.syncIdentificationCorruption){const root=html?.querySelector?html:html?.[0];if(root&&!root.querySelector("[data-review-corruption]")){const b=document.createElement("button");b.dataset.reviewCorruption="true";b.type="button";b.textContent="Review Corruption";b.onclick=()=>safe(async()=>{if(await game.modules.get(IDA).api.syncIdentificationCorruption(effect,true))await m.update({content:resultHTML("Witchsight","Corruption reviewed.",true),["flags."+ns()+".-="+COR]:null});});(root.querySelector(".message-content")??root).append(b);}return;}const q=m.getFlag(ns(),PENDING);if(!q)return;if(!root||root.querySelector("[data-review-identification]"))return;const button=document.createElement("button");button.dataset.reviewIdentification="true";button.textContent="Review Identification";button.onclick=()=>safe(async()=>{const j=await doc(),p=records(j)[q.id];if(p?.status==="pending")await approvalCard(j,structuredClone(p));});(root.querySelector(".message-content")??root).append(button);});
 Hooks.once("ready",()=>safe(restore));
}

