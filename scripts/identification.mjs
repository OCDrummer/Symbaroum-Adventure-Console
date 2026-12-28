// Shared item-sheet identification UX. All association lookup and transformation runs on the active GM.
import {escIdentity as esc,binaryItemData} from "./identity-model.mjs";
export const IDA="symbaroum-adventure-console", IDE="symbaroum-encounter-console";
const RKEY="symbaroumRecoveryV1", REQ="identificationRequest", PENDING="identificationPending";
const ATTR=["accurate","cunning","discreet","persuasive","quick","resolute","strong","vigilant"];
const list=c=>Array.from(c?.contents??c??[]);
const ns=()=>game.modules.get(IDA)?.active?IDA:IDE;
const gms=()=>list(game.users).filter(u=>u.isGM).map(u=>u.id);
const primary=()=>game.user.isGM&&list(game.users).filter(u=>u.isGM&&u.active).sort((a,b)=>a.id.localeCompare(b.id))[0]?.id===game.user.id;
const warn=e=>ui.notifications.warn(e.message??String(e));
const cap=s=>s[0].toUpperCase()+s.slice(1);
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
 return '<form data-identification style="display:grid;gap:6px"><div style="display:flex;gap:8px;align-items:center"><select name="method" style="width:52%">'+choices.map(m=>'<option value="'+esc(m.name)+'">'+esc(m.name+(m.level?" ("+cap(m.level)+")":""))+'</option>').join("")+'</select><span data-cost style="font-size:12px;color:#b58549">'+(first.cost==="0"?"No corruption":first.cost+" temporary Corruption")+'</span></div><div data-attribute-row style="display:flex;gap:4px;align-items:center"><select name="attribute" style="width:52%">'+opts+'</select><button type="button" data-mod="-1" title="Decrease attribute test modifier" style="width:26px;flex:none">−</button><input name="modifier" value="0" title="Attribute test modifier; positive helps the test" style="width:48px;flex:none;text-align:center"><button type="button" data-mod="1" title="Increase attribute test modifier" style="width:26px;flex:none">+</button></div></form>';
}
export function transformPreview(from,to,actor){
 return '<div style="display:flex;align-items:center;gap:10px;justify-content:center;text-align:center"><div style="flex:1"><b>'+esc(from.name)+'</b><br><img src="'+esc(from.img)+'" style="width:80px;height:80px;object-fit:contain"></div><i class="fa-solid fa-arrow-right" style="font-size:20px;flex:none"></i><div style="flex:1"><b>'+esc(to.name)+'</b><br><img src="'+esc(to.img)+'" style="width:80px;height:80px;object-fit:contain"></div></div><p style="text-align:center">'+esc(actor??"")+'</p>';
}
function dataFor(item){return {name:item.name,img:item.img,type:item.type,system:structuredClone(item.system?.toObject?.()??item.system??{})};}
function normalizedModifier(v){const n=Number(v);if(!Number.isInteger(n)||Math.abs(n)>20)throw Error("Modifier must be between −20 and +20.");return n;}
function value(actor,k){const a=actor.system?.attributes?.[k];const n=Number(a?.total??a?.value);if(!Number.isFinite(n))throw Error("Character attribute unavailable.");return n;}
function receipt(item){for(const s of [IDA,IDE]){const r=item?.getFlag?.(s,RKEY);if(r?.recovery&&r?.grant)return {source:s,id:r.recovery,grant:r.grant};}return null;}
function isEligible(item){return item?.parent?.documentName==="Actor"&&["equipment","armor","weapon","artifact"].includes(item.type);}
function keyFor(item){const r=receipt(item);return r?[r.source,r.id,r.grant].join(":"):item.uuid;}
const msg=(data)=>ChatMessage.create(data);
function resultHTML(name,body,good=false){return '<div style="border:1px solid #796344;border-radius:4px;overflow:hidden"><div style="padding:5px;background:'+(good?"#435b45":"#705239")+';color:white;font-weight:bold">Identification — '+esc(name)+'</div><div style="padding:5px">'+body+'</div></div>';}
export function registerIdentification(recovery){
 if(globalThis[Symbol.for("symbaroum.identification.binary")])return;
 globalThis[Symbol.for("symbaroum.identification.binary")]=true;
 let queue=Promise.resolve();
 const serial=fn=>{const p=queue.catch(()=>{}).then(fn);queue=p;return p;};
 const safe=fn=>Promise.resolve().then(fn).catch(warn);
 const doc=async(create=false)=>{
  let j=list(game.journal).find(j=>j.getFlag(ns(),"identificationRequestsV2"));
  if(!j&&create)j=await JournalEntry.create({name:"Private Identification Requests",ownership:{default:0},flags:{[ns()]:{identificationRequestsV2:true,requests:{}}}});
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
    const root=app.element,method=root.querySelector('[name="method"]'),attribute=root.querySelector('[name="attribute"]'),mod=root.querySelector('[name="modifier"]');
    const sync=()=>{const m=choices.find(x=>x.name===method.value);root.querySelector("[data-attribute-row]").style.display=m.attribute?"flex":"none";if(m.attribute)attribute.value=m.attribute;root.querySelector("[data-cost]").textContent=m.cost==="0"?"No corruption":m.cost+" temporary Corruption";};
    method.onchange=sync;sync();
    root.querySelectorAll("[data-mod]").forEach(b=>b.onclick=e=>{e.preventDefault();const n=Math.max(-20,Math.min(20,(Number(mod.value)||0)+Number(b.dataset.mod)));mod.value=n>0?"+"+n:String(n);});
  },rejectClose:false});
  if(!cfg)return;
  const m=choices.find(x=>x.name===cfg.method);if(!m)throw Error("Ability unavailable.");
  const mod=m.attribute?normalizedModifier(cfg.modifier):0;let r=null;
  if(m.attribute&&game.settings.get(ns(),"identificationRollMode")==="player")r=await new Roll("1d20").evaluate();
  await msg({whisper:[...new Set([game.user.id,...gms()])],content:resultHTML(item.name,"Identification attempt submitted."),...(r?{rolls:[r]}:{}),flags:{[ns()]:{[REQ]:{itemUuid:item.uuid,actorUuid:actor.uuid,method:m.name,attribute:m.attribute?cfg.attribute:"",modifier:mod}}}});
 }
 async function gmTransform(item){
  const r=receipt(item),info=r?await recovery.findPhysical(r):null;
  if(!info?.identity){await foundry.applications.api.DialogV2.wait({window:{title:"Item Identification"},content:"<p>"+esc(item.name)+" is mundane. No hidden identity is associated.</p>",buttons:[{action:"ok",label:"OK"}],rejectClose:false});return;}
  const revealed=!info.revealed,target=binaryItemData(info.identity,revealed,item),ok=await foundry.applications.api.DialogV2.confirm({window:{title:revealed?"Reveal Identity":"Conceal Identity"},content:transformPreview(item,target,item.parent.name),yes:{label:revealed?"Reveal":"Conceal"},no:{label:"Cancel"},rejectClose:false});
  if(ok){const newItem=await recovery.transformPhysical(r,revealed);await msg({whisper:gms(),content:resultHTML(target.name,esc(item.parent.name)+(revealed?" — identity revealed.":" — identity concealed."),true)});newItem?.sheet?.render(true);}
 }
 async function approvalCard(j,q,popup=true){
  const item=await locate(q);if(!item){q.status="invalid";await write(j,q);return;}
  const info=q.receipt?await recovery.findPhysical(q.receipt):null;
  let body=info?.identity&&!info.revealed?transformPreview(item,binaryItemData(info.identity,true,item),item.parent.name):'<p>'+esc(item.name)+' — '+(info?.revealed?'already identified':'mundane; no associated identity')+'</p>';
  if(q.method==="Ask GM")body+='<p>GM discretion (no test).</p>';
  const m=list(game.messages).find(m=>m.getFlag(ns(),PENDING)?.id===q.id&&m.author?.isGM);
  if(!m)await msg({whisper:gms(),content:resultHTML(item.name,"Identification decision pending."),flags:{[ns()]:{[PENDING]:{id:q.id}}}});
  if(!popup)return;
  const ok=await foundry.applications.api.DialogV2.wait({window:{title:"Approve Identification"},content:body,buttons:[{action:"approve",label:"Approve",default:true,callback:()=>true},{action:"decline",label:"Decline",callback:()=>false}],rejectClose:false});
  if(ok!==null&&ok!==undefined)await serial(()=>decide(q.id,ok));
 }
 async function decide(id,approve){
  const j=await doc(),q=structuredClone(records(j)[id]);if(!q||q.status!=="pending")return;
  const item=await locate(q);if(!isEligible(item)){q.status="invalid";await write(j,q);return;}
  const info=q.receipt?await recovery.findPhysical(q.receipt):null;let finalName=item.name;
  if(approve&&info?.identity&&!info.revealed){const copy=await recovery.transformPhysical(q.receipt,true);finalName=copy?.name??info.identity.trueItem.name;}
  q.status=approve?"approved":"declined";await write(j,q);
  const success=approve&&!!info?.identity&&!info.revealed;
  await msg({whisper:[...new Set([q.userId,...gms()])],content:resultHTML(finalName,success?esc(q.actorName)+" has identified the true nature of the Item.":esc(q.actorName)+" was unable to identify any extraordinary properties.",success)});
  const card=list(game.messages).find(m=>m.author?.isGM&&m.getFlag(ns(),PENDING)?.id===id);if(card)await card.update({content:resultHTML(q.name,"Decision completed."),["flags."+ns()+".-="+PENDING]:null});
 }
 async function process(message,userId){
  if(!primary())return;
  const q=message.getFlag(ns(),REQ),user=game.users.get(userId);if(!q||!user||user.isGM||message.author?.id!==user.id)return;
  let open=null;
  await serial(async()=>{
   const item=await fromUuid(q.itemUuid);if(!isEligible(item)||item.parent.uuid!==q.actorUuid||item.parent.name==="Party"||!item.parent.testUserPermission(user,"OWNER"))throw Error("Identification request is not from an owned character Item.");
   const actor=item.parent,m=methods(actor).find(x=>x.name===q.method);if(!m)throw Error("Identification ability unavailable.");
   if(m.attribute){if(!ATTR.includes(q.attribute))throw Error("Invalid attribute.");normalizedModifier(q.modifier);value(actor,q.attribute);if(game.settings.get(ns(),"identificationRollMode")==="player"&&(!message.rolls?.[0]||message.rolls[0].formula!=="1d20"||!Number.isInteger(message.rolls[0].total)||message.rolls[0].total<1||message.rolls[0].total>20))throw Error("Missing or invalid attribute roll.");}
   const j=await doc(true),k=keyFor(item);if(records(j)[message.id]||Object.values(records(j)).some(r=>r.key===k&&["pending","processing"].includes(r.status)))return;
   const p={id:message.id,key:k,itemUuid:item.uuid,receipt:receipt(item),userId:user.id,actorName:actor.name,name:item.name,method:m.name,status:"processing"};await write(j,p);
   let passed=true,detail="GM discretion",corruption=0,roll=null;
   if(m.attribute){
    if(!ATTR.includes(q.attribute))throw Error("Invalid attribute.");
    const mod=normalizedModifier(q.modifier),base=value(actor,q.attribute),target=base+mod;
    roll=game.settings.get(ns(),"identificationRollMode")==="player"?message.rolls?.[0]:await new Roll("1d20").evaluate();
    if(!roll||roll.formula!=="1d20"||!Number.isInteger(roll.total)||roll.total<1||roll.total>20)throw Error("Missing or invalid attribute roll.");
    passed=roll.total<=target;
    detail=esc(m.name+" ("+cap(m.level)+") · "+cap(q.attribute)+" "+base+" "+(mod>=0?"+":"−")+Math.abs(mod)+" = "+target+" · "+roll.total+" — "+(passed?"Success":"Failure"));
    if(m.cost!=="0"){corruption=m.cost==="1"?1:(await new Roll(m.cost).evaluate()).total;const before=Number(actor.system.health?.corruption?.temporary);if(!Number.isInteger(before))throw Error("Temporary corruption unavailable.");await actor.update({"system.health.corruption.temporary":before+corruption});detail+=" · +"+corruption+" temporary Corruption";const perm=Number(actor.system.health.corruption.permanent??0),res=value(actor,"resolute");if(before+perm<Math.ceil(res/2)&&before+perm+corruption>=Math.ceil(res/2)||before+perm<res&&before+perm+corruption>=res)await msg({whisper:gms(),content:resultHTML(actor.name,"<b>Corruption threshold crossed.</b> Review Corruption & Stigmas.",false)});}
   }
   p.status=passed?"pending":"failed";await write(j,p);
   await message.update({content:resultHTML(item.name,detail,passed)});
   if(passed)open={j,p};
  });
  if(open)approvalCard(open.j,open.p).catch(warn);
 }
 async function restore(){
  if(!primary())return;
  const j=await doc();for(const q of Object.values(records(j)))if(q.status==="pending")await approvalCard(j,structuredClone(q),false);
  for(const m of list(game.messages))if(m.getFlag(ns(),REQ)&&!records(j)[m.id])await process(m,m.author?.id).catch(warn);
 }
 for(const hook of ["renderItemSheet","renderItemSheetV2","renderApplicationV2"])Hooks.on(hook,(app,html)=>{
  const item=app.item??app.document??app.object;if(!isEligible(item))return;
  const root=html?.querySelector?html:html?.[0],header=root?.querySelector(".window-header")??app.element?.querySelector?.(".window-header")??root?.closest?.(".app")?.querySelector(".window-header");
  if(!header||header.querySelector("[data-attempt-identification]"))return;
  const el=document.createElement("a");el.dataset.attemptIdentification="true";el.title=game.user.isGM?"Reveal or Conceal Identity":"Attempt Identification";el.innerHTML='<i class="fa-solid fa-eye"></i>';el.onclick=e=>{e.preventDefault();e.stopPropagation();safe(()=>prompt(item));};
  const close=header.querySelector(".close,[data-action=close]");header.insertBefore(el,close??null);
 });
 Hooks.on("createChatMessage",(m,_o,u)=>safe(()=>process(m,u)));
 Hooks.on("renderChatMessageHTML",(m,html)=>{if(!game.user.isGM||!m.author?.isGM)return;const q=m.getFlag(ns(),PENDING);if(!q)return;const root=html?.querySelector?html:html?.[0];if(!root||root.querySelector("[data-review-identification]"))return;const button=document.createElement("button");button.dataset.reviewIdentification="true";button.textContent="Review Identification";button.onclick=()=>safe(async()=>{const j=await doc(),p=records(j)[q.id];if(p?.status==="pending")await approvalCard(j,structuredClone(p));});(root.querySelector(".message-content")??root).append(button);});
 Hooks.once("ready",()=>safe(restore));
}
