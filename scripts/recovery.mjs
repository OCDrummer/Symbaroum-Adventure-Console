import {registerPendingProvider} from "./pending-actions.mjs";
import {registerSoundEvents,playEvent,receiptCue} from "./sound-events.mjs";
import {ensureConsoleFolder} from "./console-organization.mjs";
import {priceFormula,variableTemplate,realizedSystem,realizedValuation,preserveRealized,diceValue} from "./value-rolls.mjs";
import {compactCard,cardSection,bindCards} from "./cards.mjs";
import {privateRecordsFolder} from "./private-records.mjs";
import {partyCurrencyDialog,validateCurrencyPlan,bindInlineCurrency,inlineCurrencyHTML,confirmCurrencyPlan} from "./party-currency.mjs";
import {DENOMS,denomination,currencyMaster,changeCurrency,currencyEntry} from "./currency.mjs";
import {registerIdentification} from "./identification.mjs";
import {binaryItemData,DISCLOSURES,DISCLOSURE_LABELS,normalizeDisclosure,mergeDisclosure,projection,hiddenItemData,identityUpdate} from "./identity-model.mjs";
/** Shared by both consoles. Private records are authoritative; chat never carries a source UUID.
 * Keep this file identical in both modules. No custom unauthenticated socket messages. */
const AC="symbaroum-adventure-console", EC="symbaroum-encounter-console";
const KEY="symbaroumRecoveryV1", MODE="itemDistribution", AUTO="autoRevealFinds";
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const modes=["gm","approval","free"];
const list=c=>Array.from(c?.contents??c??[]);
const primary=()=>list(game.users).filter(u=>u.active&&u.isGM).sort((a,b)=>a.id.localeCompare(b.id))[0]?.id===game.user.id;
const activeGM=()=>list(game.users).some(u=>u.active&&u.isGM);
const auth=()=>{if(!game.user.isGM||!primary())throw Error("The primary active GM must perform this action.");};
const privateDoc=d=>!!d?.ownership&&Object.entries(d.ownership).every(([k,v])=>!v||k!=="default"&&game.users.get(k)?.isGM);
export const rareReward=(r,item)=>!!r.identity||/mystical treasure|artifact/i.test(String(r.category??r.context??""))||!!item?.system?.isArtifact;
export const rareVisible=(r,g,item)=>rareReward(r,item)&&(!r.identity||g.disclosed?.length===DISCLOSURES.length);
const validQty=(n,max)=>Number.isSafeInteger(n)&&n>0&&n<=max;
const safeImg=p=>typeof p==="string"&&/^(modules|worlds|systems|icons)\/[a-zA-Z0-9_./ -]+$/.test(p)&&!p.includes("..")?p:"";
const name=a=>a?.name||"Unknown character";
const keyFor=(source,id)=>source+":"+id;
// Reference lookup is read-only and GM-only. Catalog identity records can
// store a card ID rather than a journal UUID (e.g. Artifacts:13).
export async function recoveryJournalDocument(r,sourceItem,{trueIdentity=true}={}){
 if(!game.user?.isGM)throw Error("GM only.");
 const source=r.source, get=(d,ns,k)=>d?.getFlag?.(ns,k);
 const template=r.identity?.template??get(sourceItem,source,"identityTemplate");
 const master=template?list(game.items).find(i=>[AC,EC].some(ns=>get(i,ns,"identityTemplate")===template&&get(i,ns,"identityRole")==="revealed")):null;
 const itemRefs=[sourceItem,master].flatMap(i=>[get(i,source,"identityJournal"),get(i,AC,"identityJournal"),get(i,EC,"identityJournal")]);
 const uuidRefs=trueIdentity?[r.identity?.journalUuid,...itemRefs]:[...itemRefs,r.identity?.journalUuid];
 const valid=d=>["JournalEntry","JournalEntryPage"].includes(d?.documentName);
 for(const uuid of new Set(uuidRefs.filter(Boolean))){
   try{const doc=await fromUuid(uuid);if(valid(doc))return doc;}catch{/* stale reference: try the catalog */}
 }
 const cardId=r.identity?.journalCard??get(sourceItem,AC,"cardId")??get(master,AC,"cardId");
 if(cardId){
   try{const page=await game.modules.get(AC)?.api?.pageFor?.(cardId);if(valid(page))return page;}catch{/* catalog API may be unavailable */}
   for(const j of list(game.journal))for(const page of list(j.pages))if(get(page,AC,"cardId")===cardId&&valid(page))return page;
 }
 if(template){
   const legacy=list(game.journal).find(j=>[AC,EC].some(ns=>get(j,ns,"identityTemplate")===template));
   if(valid(legacy))return legacy;
 }
 const encounterId=get(sourceItem,EC,"encounterId")??get(master,EC,"encounterId");
 if(encounterId){
   const journals=list(game.journal).filter(j=>get(j,EC,"encounterId")===encounterId&&valid(j));
   const uuids=[sourceItem?.uuid,master?.uuid,r.uuid].filter(Boolean);
   for(const j of journals)for(const page of list(j.pages))if(uuids.some(u=>String(page.text?.content??"").includes("@UUID["+u+"]"))&&valid(page))return page;
   const main=journals.find(j=>get(j,EC,"structuredV2")===true)??(journals.length===1?journals[0]:null);
   if(main)return main;
 }
 return null;
}
export async function openRecoveryJournal(r,sourceItem,options){
 const d=await recoveryJournalDocument(r,sourceItem,options);
 if(!d)throw Error("No linked journal is available for this item. Check installed content or repair the library.");
 const parent=d.documentName==="JournalEntryPage"?d.parent:d;
 if(!parent?.sheet?.render)throw Error("The linked journal cannot be opened.");
 // Explicit page selection for a JournalEntryPage; no ownership or flags change.
 if(d.documentName==="JournalEntryPage")await parent.sheet.render(true,{pageId:d.id});
 else await parent.sheet.render(true);
 return d;
}
// Sharing the discovery and identifying a physical copy are separate actions.
// Use the authoritative ledger, not just the chat whisper state (native
// Foundry Reveal can make a message public before the ledger is shared).
export function recoveryRevealControls(r,{remaining=0,whispered=false,isGM=false}={}){
 if(!isGM||!r)return {share:false,publicStatus:false,identityLabel:null};
 const share=!!whispered||(!!r.privateFind&&!r.shared);
 const eligible=!!r.identity&&(remaining>0||(r.grants??[]).some(g=>g.status==="assigned"));
 const revealed=r.disclosed?.length===DISCLOSURES.length;
 return {share,publicStatus:!share&&!whispered,identityLabel:eligible?(revealed?"Conceal True Identity":"Reveal True Identity"):null};
}
// Scoped bulk sharing uses only authoritative private recovery records.
export function revealBatchHTML(source,scope){
 if(!scope)return "";
 return '<div hidden data-sym-reveal-batch="'+esc(source)+'" data-sym-batch-scope="'+esc(scope)+'"></div>';
}
export function inRevealBatch(r,source,scope){
 return !!scope&&r?.source===source&&!r.direct&&!!r.privateFind&&(r.batchScope===scope||(!r.batchScope&&source===EC&&String(r.key??"").startsWith(scope+":")));
}
// Open the actual inventory document recorded by a GM-authored receipt, never
// its hidden world template. Replacement on reveal/conceal retains the grant.
export async function resolveReceiptItem(message,source,uuid,user=game.user){
 if(![AC,EC].includes(source)||!message?.author?.isGM||!user)return null;
 const receipt=message.getFlag?.(source,"itemReceipt");
 const grant=receipt?.entries?receipt.entries.find(e=>e.uuid===uuid)?.grant:receipt?.grant;
 if(!receipt?.actorUuid||!grant||typeof uuid!=="string"||!uuid.startsWith(receipt.actorUuid+".Item."))return null;
 if(!user.isGM&&message.whisper?.length&&!message.whisper.includes(user.id))return null;
 let actor;try{actor=await fromUuid(receipt.actorUuid);}catch{return null;}
 if(actor?.documentName!=="Actor"||!user.isGM&&!actor.testUserPermission?.(user,"OWNER"))return null;
 const items=list(actor.items).filter(i=>i.documentName==="Item"&&i.parent?.uuid===actor.uuid);
 const direct=items.find(i=>i.uuid===uuid);
 // An exact embedded UUID is also used for currency entries (which merge).
 if(direct){
   const actual=direct.getFlag?.(source,KEY)?.grant;
   if(!actual||actual===grant)return direct;
 }
 const matches=items.filter(i=>i.getFlag?.(source,KEY)?.grant===grant);
 return matches.length===1?matches[0]:null;
}
export async function openReceiptItem(message,source,uuid,user=game.user){
 const item=await resolveReceiptItem(message,source,uuid,user);
 if(!item?.sheet?.render)throw Error("This item is no longer in the recipient's gear or is unavailable to you.");
 await item.sheet.render(true);
 return item;
}
export function bindReceiptLinks(message,root,source){
 const receipt=message.getFlag?.(source,"itemReceipt");
 if(!receipt?.actorUuid||!message.author?.isGM)return;
 // Support old receipt cards as well as newly created receipts.
 for(const el of root.querySelectorAll?.("a[data-uuid]")??[]){
   const uuid=el.dataset.uuid;
   if(!uuid?.startsWith(receipt.actorUuid+".Item.")||el.dataset.receiptBound)continue;
   el.dataset.receiptBound="1";
   const label=el.textContent?.trim()||el.querySelector?.("img")?.alt||"Item";
   const artwork=!!el.querySelector?.("img");el.title=(artwork?"View Artwork: ":"Open Item in Gear: ")+label;
   el.setAttribute("aria-label",el.title);
   el.setAttribute("role","link");
   el.tabIndex=0;
   const open=e=>{e.preventDefault();e.stopImmediatePropagation?.();e.stopPropagation();return (artwork?resolveReceiptItem(message,source,uuid).then(item=>{if(!item)throw Error("This item is no longer in the recipient’s gear.");return new foundry.applications.apps.ImagePopout({src:item.img,window:{title:item.name}}).render(true);}):openReceiptItem(message,source,uuid)).catch(err=>ui.notifications.warn(err.message));};
   el.addEventListener("click",open);
   el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" ")void open(e);});
 }
}
const registry=globalThis[Symbol.for("symbaroum.recovery.v2")]??=(function(){
 const adapters=new Map();let queue=Promise.resolve();
 const serial=fn=>{const task=queue.then(fn);queue=task.catch(()=>{});return task;};
 const owner=()=>game.modules.get(AC)?.active?AC:EC;
 const mode=()=>game.settings.get(owner(),MODE);
 const autoReveal=()=>{try{return game.settings.get(owner(),AUTO)===true;}catch{return false;}};
 const gmWhisper=()=>list(game.users).filter(u=>u.isGM).map(u=>u.id);
 const warn=e=>ui.notifications.warn(e.message||String(e));
 const withError=fn=>Promise.resolve().then(fn).catch(warn);
 function adapter(source){const a=adapters.get(source);if(!a)throw Error("Recovery source is not installed.");return a;}
 async function store(source,create=false){
   auth();adapter(source);
   let doc=list(game.journal).find(j=>j.getFlag(source,KEY)===true);
   if(!doc&&create)doc=await JournalEntry.create({folder:(await privateRecordsFolder(source))?.id??null,name:(source===AC?"Adventure":"Encounter")+" Console — Private Item Recovery",ownership:{default:0},flags:{[source]:{[KEY]:true,recoveries:{}}}});
   if(!privateDoc(doc))throw Error("Private recovery journal unavailable or shared. Check its permissions.");
   return doc;
 }
 async function openJournal(source,id,options){
   if(!game.user.isGM)throw Error("GM only.");
   const doc=list(game.journal).find(j=>j.getFlag(source,KEY)===true);
   if(!privateDoc(doc))throw Error("Private recovery journal unavailable or shared. Check its permissions.");
   const r=records(doc,source)[id];if(!r)throw Error("Recovery not found.");
   let item;try{item=await fromUuid(r.uuid);}catch{/* recover from catalog metadata */}
   return openRecoveryJournal(r,item,options);
 }
 function records(doc,source){return doc.getFlag(source,"recoveries")||{};}
 function activityFor(r){
   if(!game.user?.isGM||!r)return [];
   const attempts=[AC,EC].flatMap(ns=>list(game.journal).filter(j=>j.getFlag(ns,"identificationRequestsV2")&&privateDoc(j)).flatMap(j=>Object.values(j.getFlag(ns,"requests")??{}))).filter(q=>q.receipt?.source===r.source&&(q.receipt?.id===r.id||(r.grants??[]).some(g=>g.id===q.receipt?.grant)));
   return [...(r.activity??[]),...attempts.map(q=>({text:q.actorName+" — "+q.method+" · "+q.status+(q.rollTotal!=null?" · Rolled "+q.rollTotal:"")}))];
 }
 function recoveryActivity(r,text,key){const activity=r.activity??=[];if(key&&activity.some(x=>x.key===key))return;activity.push({text,key:key??null,day:adapter(r.source).activityDay?.()??null,at:Date.now()});}
 async function save(doc,r){await doc.update({["flags."+r.source+".recoveries."+r.id]:r});}
 async function lookup(source,id){if(!/^[A-Za-z0-9]+$/.test(id))throw Error("Invalid recovery.");const doc=await store(source),r=records(doc,source)[id];if(!r)throw Error("Recovery not found.");return {doc,r:structuredClone(r)};}
 const pendingTransfer=g=>g.status==="pending"||!!g.moveIntent||!!g.undoIntent;
 const fingerprint=item=>JSON.stringify({name:item.name,img:item.img,type:item.type,system:item.toObject?.().system??item.system});
 function available(r){return r.quantity-r.grants.filter(g=>g.status!=="undone").reduce((s,g)=>s+g.quantity,0);}
 function render(r){
  const view=r.identity?projection(r.identity,r.disclosed):null,revealed=r.disclosed?.length===DISCLOSURES.length;
  const b=r.identity?.publicItem?.system?binaryItemData(r.identity,revealed):null;
  const ordinary=!!r.ordinary||!!r.identity&&!revealed,description=b?(revealed?String(b.system.description??"").replace(/<p[^>]*>\s*<(?:b|strong)>Estimated value[^<]*<\/(?:b|strong)>[\s\S]*?<\/p>/gi,"").replace(/<(?:b|strong)>Appearance:\s*<\/(?:b|strong)>\s*/gi,""):r.identity.publicItem.description):view?.description??r.description;
  const powers=b&&revealed?Object.values(b.system.power??{}).map(p=>"<p><b>"+esc(p.name)+"</b> "+p.description+"</p>").join(""):!r.identity?r.powers??"":"";
  return recoveryHTML({title:b?.name??view?.name??r.name,img:b?.img??view?.img??r.img,description, powers,value:r.currency?"":priceFormula(b?.system)??(b?.system.cost||r.value),concealed:ordinary,context:r.currency?"Currency":ordinary?"Curiosity":view?.classification||r.category||r.context,contextName:r.contextName,discoverer:r.discoverer,quantity:r.quantity,remaining:available(r),assignments:r.grants.filter(g=>g.status==="assigned").map(g=>({name:g.actorName,img:g.actorImg,uuid:g.actorUuid,quantity:g.quantity,claimed:!!g.requestId})),requested:r.requests&&Object.values(r.requests).some(q=>q.status==="pending"),pending:r.grants.some(g=>pendingTransfer(g))});
 }
 async function refresh(doc,r){
   if(r.direct)return null;
   let msg=r.messageId&&game.messages.get(r.messageId);
   if(!msg)msg=list(game.messages).find(m=>m.getFlag(r.source,KEY)?.id===r.id&&m.author?.isGM);
   const content=render(r);
   if(msg){if(msg.content!==content)await msg.update({content});}
   else {msg=await ChatMessage.create({content,...(r.privateFind&&!r.shared?{whisper:gmWhisper()}:{}),...(!r.privateFind&&r.rolls?{rolls:r.rolls}:{}),flags:{[r.source]:{[KEY]:{id:r.id}}}});r.messageId=msg.id;await save(doc,r);}
   return msg;
 }
 async function reveal(source,spec){return serial(async()=>{
   auth();const doc=await store(source,true);
   const older=Object.values(records(doc,source)).find(r=>r.key===spec.key);
   if(older)return refresh(doc,structuredClone(older));
   const item=await fromUuid(spec.uuid);
   if(item?.documentName!=="Item"||item.parent||!privateDoc(item)&&!denomination(item.name))throw Error("Source Item must be a world Item with no player ownership. Check its ownership before revealing.");
   const quantity=Number(spec.quantity??1);if(!validQty(quantity,spec.currency?100000:100))throw Error("Choose a valid quantity.");
   const identity=item.getFlag(source,"hiddenIdentity")??item.getFlag(AC,"hiddenIdentity")??item.getFlag(EC,"hiddenIdentity");
   const future=identity&&!identity.publicItem?.system?doc.getFlag(source,"identityFuture")?.[identity.template]??[]:[];
   const r={id:foundry.utils.randomID(),key:spec.key,source,presentationScope:spec.presentationScope??null,batchScope:spec.batchScope??adapter(source).recoveryScope?.()??null,uuid:item.uuid,name:identity?.publicItem?.name??item.name,img:safeImg(identity?.publicItem?.img??item.img),description:identity?null:(String(item.system?.description??"").match(/<p>\s*<strong>Appearance:\s*<\/strong>\s*([\s\S]*?)<\/p>/i)?.[1]??String(spec.description??"")).replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim(),context:identity?"Curiosity":String(spec.context??""),category:String(spec.category??(item.system?.isArtifact?"Artifact":spec.context??"Item")),gmResult:String(spec.gmResult??"")+((spec.rolls??[]).length?'<details><summary>Roll details</summary>'+spec.rolls.map(roll=>esc(roll.formula??"Roll")+" = "+esc(roll.total??"—")).join(" · ")+"</details>":""),contextName:String(spec.contextName??""),powers:identity?"":Object.values(item.system?.power??{}).map(p=>"<p><b>"+esc(p.name)+"</b> "+esc(String(p.description??"").replace(/<[^>]+>/g," "))+"</p>").join(""),ordinary:(!identity&&(/^(Curiosities):/.test(item.getFlag(source,"cardId")??"")||item.getFlag(source,"identityRole")==="ordinary")),value:identity?undefined:priceFormula(item.system)||item.system?.cost||spec.value||"GM adjudicates",discoverer:String(spec.discoverer??""),quantity,grants:[],requests:{},messageId:null,currency:denomination(item.name)??null,privateFind:!!spec.privateFind,shared:!spec.privateFind||autoReveal(),...(identity?{identity:structuredClone(identity),disclosed:normalizeDisclosure(future)}:{})};
   await save(doc,r);const message=await refresh(doc,r);refreshBatchButtons();if(!spec.deferDiscoverySound&&!r.currency)void playEvent(rareReward(r,item)?"rareTreasure":"findDiscovered",{source,actor:spec.discovererActor??null,gmOnly:!!identity});return message;
 });}
 function findRecord(source,key){
   if(!game.user?.isGM)return null;
   const doc=list(game.journal).find(j=>j.getFlag(source,KEY)===true);
   return privateDoc(doc)?Object.values(records(doc,source)).find(r=>r.key===key):null;
 }
 async function openLedger(source){
   auth();const doc=await store(source,true);
   const rows=Object.values(records(doc,source));if(!rows.length){ui.notifications.info("No revealed items yet.");return;}
   const selected=await foundry.applications.api.DialogV2.wait({window:{title:"Item Recovery History"},content:'<form><label>Recovery <select name="recovery">'+rows.slice().reverse().map(r=>'<option value="'+esc(r.id)+'">'+esc(r.name)+' · '+available(r)+'/'+r.quantity+' available · '+esc(r.context)+'</option>').join("")+'</select></label><p>Reopen or restore the chat card; assigned items stay assigned.</p></form>',buttons:[{action:"review",label:"Review",default:true,callback:(_e,b)=>b.form.elements.recovery.value},{action:"cancel",label:"Cancel",callback:()=>null}],rejectClose:false});
   if(selected)await review(source,selected);
 }
 async function review(source,id){const {doc,r}=await lookup(source,id);const m=await serial(()=>refresh(doc,r));document.querySelector('[data-message-id="'+m.id+'"]')?.scrollIntoView({block:"nearest"});if(available(r)>0&&!r.grants.some(g=>pendingTransfer(g))){const sel=await choose("Add "+r.name+" to Character",roster(source),available(r));if(sel)await assign(source,id,sel.uuid,sel.quantity);}else if(r.grants.some(g=>pendingTransfer(g)))await retry(source,id);else ui.notifications.info(r.name+" is fully distributed. Use Manage Distribution on its chat card to retrieve.");}
 async function chooseMode(){
   auth();const current=mode(),options={gm:"GM Assigns",approval:"Players claim with GM Approval",free:"Players claim freely"};
   const result=await foundry.applications.api.DialogV2.wait({window:{title:"Item Distribution"},content:'<form><select name="mode">'+modes.map(k=>'<option value="'+k+'" '+(k===current?'selected':'')+'>'+options[k]+'</option>').join("")+'</select><p>Source Items always remain GM-only.</p></form>',buttons:[{action:"save",label:"Save",default:true,callback:(_e,b)=>b.form.elements.mode.value},{action:"cancel",label:"Cancel",callback:()=>null}],rejectClose:false});
   if(modes.includes(result))await game.settings.set(owner(),MODE,result);
 }
 function roster(source){return adapter(source).roster().filter(a=>a?.documentName==="Actor"&&!a.isToken);}
 function recipient(source,uuid,user){const actor=roster(source).find(a=>a.uuid===uuid);if(!actor||(!user.isGM&&!actor.testUserPermission(user,"OWNER")))throw Error("Recipient must be an owned character in the party roster.");return actor;}
 function receiptRow(actor,item,g){
   const itemAttrs='class="content-link" data-sym-receipt-item data-uuid="'+esc(item.uuid)+'" data-type="Item" title="Open Item in Gear: '+esc(item.name)+'" aria-label="Open Item in Gear: '+esc(item.name)+'" role="link" tabindex="0"';
   const link='<a '+itemAttrs+'>'+esc(item.name)+'</a>';
   const actorLink='<a class="content-link" data-uuid="'+esc(actor.uuid)+'" data-type="Actor">'+esc(actor.name)+'</a>';
   const art=safeImg(item.img),cost=String(item.system?.cost??"").trim();
   return '<div style="display:flex;gap:5px;align-items:center">'+(art?'<a '+itemAttrs+'><img src="'+esc(art)+'" alt="'+esc(item.name)+'" style="width:36px;height:36px;object-fit:cover"></a>':'')+'<div><b>'+link+'</b><div>'+actorLink+' · × '+g.quantity+(cost?' · '+esc(receiptValue(cost,g.quantity)):'')+'</div></div></div>';
 }
 function receiptHTML(actor,item,g,approved=false){return compactCard(approved?"Item Claim":"Item Received",approved?"Item Claim — Approved":"Item Received",receiptRow(actor,item,g),{color:"#315a43"});}
 function claimReceiptData(r,requestId,actor){const grants=r.grants.filter(g=>g.requestId===requestId&&g.status==="assigned");const entries=[],rows=[];for(const g of grants){const item=g.actorUuid===actor.uuid?list(actor.items).find(i=>i.id===g.itemId||i.getFlag?.(r.source,KEY)?.grant===g.id):null;if(item){entries.push({uuid:item.uuid,grant:g.id});rows.push(receiptRow(actor,item,g));}else rows.push('<div>Item no longer in recipient’s gear.</div>');}return {content:compactCard("Item Claim","Item Claim — Approved",rows.join(""),{color:"#315a43"}),receipt:{key:"claim:"+requestId,grant:entries[0]?.grant??grants[0]?.id,actorUuid:actor.uuid,approved:true,requestId,entries}};}
 async function notifyReceipt(doc,r,g,actor,item,nonce=g.id,{sound=true}={}){
   if(!item?.uuid)return;
   if(g.requestId&&r.requests?.[g.requestId]){
     const q=r.requests[g.requestId];if(q.status!=="approved")return;
     const data=claimReceiptData(r,g.requestId,actor);
     const existing=list(game.messages).find(m=>m.author?.isGM&&m.getFlag?.(r.source,"itemReceipt")?.key===data.receipt.key);
     if(!existing&&!q.receiptNotified){const whisper=list(game.users).filter(u=>u.isGM||actor.testUserPermission?.(u,"OWNER")).map(u=>u.id);await ChatMessage.create({whisper,content:data.content,flags:{[r.source]:{itemReceipt:data.receipt}}});}
     if(!q.receiptNotified){q.receiptNotified=true;await save(doc,r);void playEvent(r.currency?"currencyReceived":receiptCue(rareReward(r,item),rareVisible(r,g,item)),{source:r.source,actor});}
     const request=game.messages.get(g.requestId);if(request?.author?.id===q.userId)await request.delete();
     return;
   }
   const approved=false;
   const key=String(nonce),old=list(game.messages).find(m=>m.author?.isGM&&m.getFlag?.(r.source,"itemReceipt")?.key===key);
   g.receiptNotices??=[];
   if(!old&&!g.receiptNotices.includes(key)){
     const whisper=list(game.users).filter(u=>u.isGM||actor.testUserPermission?.(u,"OWNER")).map(u=>u.id);
     await ChatMessage.create({whisper,content:receiptHTML(actor,item,g,!!approved),flags:{[r.source]:{itemReceipt:{key,grant:g.id,actorUuid:actor.uuid,approved:!!approved}}}});
   }
   if(!g.receiptNotices.includes(key)){g.receiptNotices.push(key);await save(doc,r);if(sound)void playEvent(r.currency?"currencyReceived":receiptCue(rareReward(r,item),rareVisible(r,g,item)),{source:r.source,actor});}
 }
 async function updateReceiptMessages(r,g,actor,item,{concealed=false}={}){
   for(const m of list(game.messages)){
     const notice=m.getFlag?.(r.source,"itemReceipt");
     if(!notice||!m.author?.isGM||notice.grant!==g.id&&!notice.entries?.some(e=>e.grant===g.id))continue;
     const oldActor=await fromUuid(notice.actorUuid);
     if(notice.requestId&&oldActor){const data=claimReceiptData(r,notice.requestId,oldActor);await m.update({content:data.content,["flags."+r.source+".itemReceipt"]:data.receipt});continue;}
     if(oldActor?.uuid===actor.uuid)await m.update({content:receiptHTML(actor,item,g,!!notice.approved)});
     else if(concealed)await m.update({content:compactCard("Item Received","Item Received",'<b>'+esc(item.name)+'</b><div>'+esc(oldActor?.name??"Previous recipient")+' · × '+g.quantity+'</div>',{color:"#315a43"})});
   }
 }
 async function concealMessages(r,g,actor,item,previousUuid=null){
   // Exact grant IDs survive copy replacement and transfer. No fuzzy name matching.
   const requests=new Map(),uuids=new Set([previousUuid].filter(Boolean));
   const remove=async m=>{try{await m.delete();}catch(e){if(game.messages.get(m.id))throw e;}};
   for(const j of list(game.journal))for(const ns of [AC,EC]){
     if(!j.getFlag?.(ns,"identificationRequestsV2")||!privateDoc(j))continue;
     for(const q of Object.values(j.getFlag(ns,"requests")??{})){
       if(q.receipt?.source!==r.source||q.receipt?.grant!==g.id)continue;
       requests.set(ns+":"+q.id,q);if(q.itemUuid)uuids.add(q.itemUuid);
       if(["pending","processing","awaitingAuthorization","awaitingRoll"].includes(q.status))await j.update({["flags."+ns+".requests."+q.id+".status"]:"invalid"});
     }
   }
   for(const m of list(game.messages)){
     const mark=m.getFlag?.(r.source,"identityNotice");
     const exact=mark?.grant===g.id&&m.author?.isGM;
     const requestMatch=[AC,EC].some(ns=>{
       if(requests.has(ns+":"+m.id))return true;
       for(const key of ["identificationPending","identificationDeferredPrompt","identificationDeferredRoll"]){
         const id=m.getFlag?.(ns,key)?.id;if(id&&requests.has(ns+":"+id))return true;
       }
       return false;
     });
     // Existing success cards can still be identified by the stable receipt
     // attributes, even when a request journal or its original card is absent.
     const html=String(m.content??"");
     const linkedGrant=(html.match(/<a\b[^>]*>/gi)??[]).some(tag=>tag.includes('data-ident-source="'+esc(r.source)+'"')&&tag.includes('data-ident-grant="'+esc(g.id)+'"'));
     const linkedUuid=(html.includes('data-sym-root="Identification"')||[AC,EC].some(ns=>m.getFlag?.(ns,"identificationRequest")))&&(html.match(/<a\b[^>]*>/gi)??[]).some(tag=>[...uuids].some(uuid=>tag.includes('data-ident-doc="'+esc(uuid)+'"')));
     if(exact||requestMatch||linkedGrant||linkedUuid){await remove(m);continue;}
   }
   await updateReceiptMessages(r,g,actor,item,{concealed:true});
   // Native reveal/copy can leave multiple chat documents associated with the
   // same recovery. Refresh every exact match, not merely the saved message ID.
   for(const m of list(game.messages))if(m.author?.isGM&&m.getFlag?.(r.source,KEY)?.id===r.id){
     const content=render(r);if(m.content!==content)await m.update({content});
   }
 }
 async function grant(doc,r,actor,quantity,requestId,{batchCurrency=false}={}){
   if(!validQty(quantity,available(r)))throw Error("Not enough items remaining.");
   if(r.grants.some(g=>pendingTransfer(g)))throw Error("A transfer needs GM recovery. Retry it before distributing more.");
   const item=await fromUuid(r.uuid);if(item?.documentName!=="Item"||item.parent||!privateDoc(item)&&!r.currency)throw Error("Hidden source Item is missing or shared.");
   const grants=Array.from({length:r.identity?quantity:1},()=>({id:foundry.utils.randomID(),actorUuid:actor.uuid,actorName:actor.name,actorImg:safeImg(actor.img),quantity:r.identity?1:quantity,status:"pending",requestId:requestId??null,...(r.identity?{disclosed:normalizeDisclosure(r.disclosed)}:{})}));r.grants.push(...grants);
   await save(doc,r);
   try{for(const g of grants)await finish(doc,r,g,actor,item,{sound:g===grants[0]&&!batchCurrency});}catch(e){try{await refresh(doc,r);}catch{}throw e;}
 }
 async function realizeGrant(doc,r,g,system,revealed,{acquisition=false}={}){
   const formula=priceFormula(system);if(!formula||String(system.cost??"").trim())return system;
   let valuation;
   if(r.identity?.publicItem?.system){
     const role=revealed?"true":"ordinary",bucket=g.identityValuations??={};
     valuation=bucket[role];
     // Pending acquisitions from the previous release may already have a
     // persisted roll. Only initial acquisition may adopt that legacy slot.
     if(!valuation&&acquisition&&g.valuation?.formula===formula)valuation=g.valuation;
     if(!valuation||valuation.formula!==formula){valuation={formula,amount:(await new Roll(formula).evaluate()).total};}
     bucket[role]=valuation;
   }else{
     valuation=g.valuation;
     if(!valuation||valuation.formula!==formula)g.valuation=valuation={formula,amount:(await new Roll(formula).evaluate()).total};
   }
   await save(doc,r);return realizedSystem(system,valuation.amount);
 }
 function rememberIdentityValue(r,g,item){
   if(!r.identity?.publicItem?.system)return;
   const revealed=g.disclosed?.length===DISCLOSURES.length,role=revealed?"true":"ordinary";
   const formula=priceFormula(binaryItemData(r.identity,revealed).system),current=realizedValuation(item.system);
   if(current&&current.formula===formula){(g.identityValuations??={})[role]??=current;}
 }
 async function finish(doc,r,g,actor,item,{sound=true}={}){
   // A persistent intent and receipt avoid duplicate creation on retry after a failed update.
   if(r.currency){
     const entry=await changeCurrency(actor,r.currency,g.quantity,g.id);
     g.itemId=entry.id;g.status="assigned";recoveryActivity(r,actor.name+" Received "+g.quantity+" "+r.currency,"grant:"+g.id);
     if(g.requestId&&r.requests[g.requestId])r.requests[g.requestId].status="approved";
     await save(doc,r);await refresh(doc,r);await refreshClaims(r);await notifyReceipt(doc,r,g,actor,entry,g.id,{sound});return;
   }
   let copies=list(actor.items).filter(i=>i.getFlag(r.source,KEY)?.grant===g.id);
   if(!copies.length){
     const data=r.identity?(r.identity.publicItem?.system?binaryItemData(r.identity,g.disclosed?.length===DISCLOSURES.length):hiddenItemData(r.identity,g.disclosed,g.quantity,{})):item.toObject();
     for(const k of ["_id","id","uuid","documentName","folder","ownership","_stats","sort","pack","flags"])delete data[k];
     data.flags={[r.source]:{[KEY]:{recovery:r.id,grant:g.id},...(rareVisible(r,g,item)?{publicIdentified:true}:{})}};
     data.system={...data.system,number:g.quantity};
     if(diceValue.test(String(data.system.cost??"").trim()))data.system=variableTemplate(data.system);
     data.system=await realizeGrant(doc,r,g,data.system,g.disclosed?.length===DISCLOSURES.length,{acquisition:true});
     copies=await actor.createEmbeddedDocuments("Item",[data],{renderSheet:false});
     if(!copies?.length)throw Error("Item not created. Retry the pending transfer.");
   }
   g.itemId=copies[0].id;g.fingerprint=fingerprint(copies[0]);g.status="assigned";recoveryActivity(r,actor.name+" Received "+copies[0].name+" × "+g.quantity,"grant:"+g.id);if(g.requestId&&r.requests[g.requestId]&&!r.grants.some(x=>x.requestId===g.requestId&&x.status==="pending"))r.requests[g.requestId].status="approved";
   if(available(r)===0){for(const [rid,q] of Object.entries(r.requests))if(q.status==="pending"&&rid!==g.requestId){q.status="denied";const card=list(game.messages).find(m=>m.getFlag(r.source,"recoveryApproval")?.request===rid);if(card)await card.update({content:claimHTML(claimName(r,q),q.actorName,q.quantity,"denied"),["flags."+r.source+".-=recoveryApproval"]:null});}}
   await save(doc,r);await refresh(doc,r);await refreshClaims(r);await notifyReceipt(doc,r,g,actor,copies[0],g.id,{sound});
 }
 async function assign(source,id,uuid,quantity,options={}){return serial(async()=>{auth();const {doc,r}=await lookup(source,id);await grant(doc,r,recipient(source,uuid,game.user),quantity,null,options);});}
 async function retry(source,id){return serial(async()=>{const {doc,r}=await lookup(source,id),g=r.grants.find(pendingTransfer);if(!g)return refresh(doc,r);if(g.undoIntent)return completeUndo(doc,r,g);if(g.moveIntent)return completeMove(doc,r,g);const actor=await fromUuid(g.actorUuid),item=await fromUuid(r.uuid);if(!actor||!item||!privateDoc(item)&&!r.currency)throw Error("Missing recipient or protected source; resolve manually.");await finish(doc,r,g,actor,item);});}
 async function completeUndo(doc,r,g){
   const actor=await fromUuid(g.actorUuid);if(!actor)throw Error("Original recipient missing; correct manually.");
   const intent=g.undoIntent,qty=intent.quantity??g.quantity;
   if(r.currency){await changeCurrency(actor,r.currency,-qty,intent.id??g.id+"-retrieve");}
   else{
    const copies=list(actor.items).filter(i=>i.getFlag(r.source,KEY)?.grant===g.id);
    if(copies.length>1)throw Error("Duplicate copies require GM correction.");
    if(copies.length){
     const item=copies[0];
     if(item.id!==g.itemId)throw Error("Item changed; correct manually.");
     if(qty===g.quantity){if(fingerprint(item)!==intent.fingerprint)throw Error("Item changed; correct manually.");await actor.deleteEmbeddedDocuments("Item",[item.id]);}
     else{
      const left=g.quantity-qty;
      if(Number(item.system.number)!==left){if(fingerprint(item)!==intent.fingerprint)throw Error("Item changed; correct manually.");await item.update({"system.number":left});}
      g.fingerprint=fingerprint(item);
     }
    }else if(qty!==g.quantity)throw Error("Item missing; correct manually.");
   }
   if(qty===g.quantity){g.status="undone";}else g.quantity-=qty;
   delete g.undoIntent;
   // Keep an owner-identified copy identified when it returns to GM custody.
   if(r.identity&&g.status==="undone"&&normalizeDisclosure(g.disclosed).length!==normalizeDisclosure(r.disclosed).length){
     r.quantity-=qty;
     const split={...r,id:foundry.utils.randomID(),key:foundry.utils.randomID(),quantity:qty,grants:[],requests:{},messageId:null,direct:false,privateFind:true,shared:false,disclosed:normalizeDisclosure(g.disclosed)};
     await save(doc,split);await refresh(doc,split);
   }
   await save(doc,r);if(r.currency)void playEvent("currencyRemoved",{source:r.source,actor});await refresh(doc,r);
 }
 async function undo(source,id,grantId,quantity=null){return serial(async()=>{
   const {doc,r}=await lookup(source,id),g=r.grants.find(g=>g.id===grantId&&g.status==="assigned");if(!g)throw Error("Assignment no longer available.");
   if(g.undoIntent)return completeUndo(doc,r,g);if(r.grants.some(pendingTransfer))throw Error("Resolve the pending transfer first.");
   const qty=quantity??g.quantity;if(!validQty(qty,g.quantity))throw Error("Invalid retrieval quantity.");
   let fp=null;
   if(!r.currency){
    const location=locateGrant(r,g),actor=location?.actor??await fromUuid(g.actorUuid),item=location?.item??actor?.items.get(g.itemId);
    if(!item||item.getFlag(r.source,KEY)?.grant!==g.id||Number(item.system?.number)!==g.quantity||g.fingerprint&&g.fingerprint!==fingerprint(item))throw Error("Item was moved, consumed or changed. Retrieve unavailable; adjust manually.");
    fp=fingerprint(item);
   }
   g.undoIntent={fingerprint:fp,quantity:qty,id:foundry.utils.randomID()};await save(doc,r);
   try{return await completeUndo(doc,r,g);}catch(e){await refresh(doc,r);throw e;}
 });}
 async function completeMove(doc,r,g){
   const intent=g.moveIntent,from=await fromUuid(g.actorUuid),dest=await fromUuid(intent.dest);
   if(!from||!dest)throw Error("Recipient missing; resolve manually.");
   const original=list(from.items).filter(i=>i.getFlag(r.source,KEY)?.grant===g.id),copies=list(dest.items).filter(i=>i.getFlag(r.source,KEY)?.grant===g.id);
   if(original.length>1||copies.length>1||!original.length&&!copies.length)throw Error("Item missing or duplicated; resolve manually.");
   if(original.length&&(original[0].id!==g.itemId||fingerprint(original[0])!==intent.fingerprint))throw Error("Original item changed; correct manually.");
   let copy=copies[0];if(copy&&fingerprint(copy)!==intent.fingerprint)throw Error("New item changed; correct manually.");
   if(!copy){const data=original[0].toObject();for(const k of ["_id","folder","ownership","_stats","sort","pack"])delete data[k];[copy]=await dest.createEmbeddedDocuments("Item",[data],{renderSheet:false});if(!copy)throw Error("Item not created; retry transfer.");}
   if(original.length)await from.deleteEmbeddedDocuments("Item",[original[0].id]);
   g.actorUuid=dest.uuid;g.actorName=dest.name;g.actorImg=safeImg(dest.img);g.itemId=copy.id;g.fingerprint=fingerprint(copy);if(intent.transferred)g.transferred=true;delete g.moveIntent;recoveryActivity(r,"Reassigned to "+dest.name);await save(doc,r);await notifyReceipt(doc,r,g,dest,copy,intent.id??copy.id);await refresh(doc,r);
 }
 async function reassign(source,id,grantId,uuid,quantity=null){const {r:initial}=await lookup(source,id);const original=initial.grants.find(g=>g.id===grantId&&g.status==="assigned");if(!original)throw Error("Assignment unavailable.");if(original.actorUuid===uuid)return;if(initial.currency||quantity!=null&&quantity<original.quantity){const qty=quantity??original.quantity;await undo(source,id,grantId,qty);return assign(source,id,uuid,qty);}return serial(async()=>{auth();const {doc,r}=await lookup(source,id),g=r.grants.find(g=>g.id===grantId&&g.status==="assigned");if(!g)throw Error("Assignment unavailable.");if(g.moveIntent)return completeMove(doc,r,g);if(r.grants.some(pendingTransfer))throw Error("Resolve the pending transfer first.");const at=locateGrant(r,g),dest=recipient(source,uuid,game.user);if(!at||Number(at.item.system?.number)!==g.quantity||g.fingerprint&&g.fingerprint!==fingerprint(at.item))throw Error("Item was moved, consumed or changed. Reassign unavailable; adjust manually.");if(at.actor.uuid===dest.uuid)return;g.moveIntent={id:foundry.utils.randomID(),dest:dest.uuid,fingerprint:fingerprint(at.item)};await save(doc,r);try{return await completeMove(doc,r,g);}catch(e){await refresh(doc,r);throw e;}});}
 async function choose(title,actors,max=1,fixed=null){
   if(!actors.length)throw Error("No eligible characters.");
   const content='<form style="display:flex;gap:5px;align-items:center"><label style="flex:1">Character <select name="actor">'+actors.map(a=>'<option value="'+esc(a.uuid)+'">'+esc(a.name)+'</option>').join("")+'</select></label>'+ (max>1?'<div style="display:flex;align-items:center;gap:3px"><button type="button" data-qty="-1">−</button><input name="quantity" type="number" min="1" max="'+max+'" value="1" style="width:55px"><button type="button" data-qty="1">+</button></div>':"")+'</form>';
   return foundry.applications.api.DialogV2.wait({window:{title},content,render:(_e,app)=>{const root=app.element?.querySelector?app.element:app.element?.[0],input=root?.querySelector("[name=quantity]");for(const b of root?.querySelectorAll("[data-qty]")??[])b.onclick=e=>{e.preventDefault();input.value=Math.max(1,Math.min(max,Number(input.value||1)+Number(b.dataset.qty)));};},buttons:[{action:"add",label:"Confirm",default:true,callback:(_e,b)=>({uuid:fixed??b.form.elements.actor.value,quantity:Number(b.form.elements.quantity?.value??1)})},{action:"cancel",label:"Cancel",callback:()=>null}],rejectClose:false});
 }
 async function refreshClaims(r,just=null){
   for(const [id,q] of Object.entries(r.requests??{})){
     const m=just?.id===id?just:game.messages.get(id);
     if(!m||!q.userId||m.author?.id!==q.userId)continue;
     const content=claimHTML(claimName(r,q),q.actorName,q.quantity,q.status,q.actorUuid);
     if(m.content!==content)await m.update({content});
   }
 }
 async function request(source,id,uuid,quantity){
   if(!activeGM())throw Error("An active GM is required for item distribution.");
   if(game.user.isGM)return assign(source,id,uuid,quantity);
   if(mode()==="gm")throw Error("Only the GM can distribute items.");
   const actor=await fromUuid(uuid);if(!actor?.isOwner)throw Error("You must own that character.");
   await ChatMessage.create({content:claimHTML("Item",actor.name,quantity,"pending",actor.uuid),whisper:[...new Set([...gmWhisper(),game.user.id])],flags:{[source]:{recoveryRequest:{id,uuid,quantity}}}});
 }
 async function process(message,userId){
   if(!game.user.isGM||!primary())return;
   const move=message.getFlag(owner(),"inventoryTransfer");
   if(move){const u=game.users.get(userId),i=await fromUuid(move.item),a=await fromUuid(move.actor);if(u&&!u.isGM&&message.author?.id===u.id&&i?.parent?.testUserPermission(u,"OWNER")&&a?.testUserPermission(u,"OWNER"))await transferPhysical(i,a);return;}
   const source=[...adapters.keys()].find(s=>message.getFlag(s,"recoveryRequest"));if(!source)return;
   const q=message.getFlag(source,"recoveryRequest"),user=game.users.get(userId);
   // Validate the server-provided creating user against the message author, not a payload field.
   if(!user||user.isGM||message.author?.id!==user.id)return;
   await serial(async()=>{
     const {doc,r}=await lookup(source,q.id);
     if(r.requests[message.id])return;
     try{
       if(mode()==="gm")throw Error("Only the GM may distribute items.");if(r.privateFind&&!r.shared)throw Error("The GM has not revealed this item.");
       const actor=recipient(source,q.uuid,user);if(!validQty(q.quantity,available(r)))throw Error("Requested quantity is unavailable.");
       r.requests[message.id]={userId:user.id,actorUuid:actor.uuid,actorName:actor.name,quantity:q.quantity,status:"pending"};recoveryActivity(r,actor.name+" Requested "+q.quantity+" item(s)","request:"+message.id);await save(doc,r);void playEvent("itemClaimRequested",{source,actor,userId:user.id});
       if(mode()==="free"){await grant(doc,r,actor,q.quantity,message.id);await refreshClaims(r,message);return;}
       await refresh(doc,r);await refreshClaims(r,message);
     }catch(e){if(!r.requests[message.id]){r.requests[message.id]={status:"denied",userId:user.id,actorName:"Character",quantity:1,privateRejected:r.privateFind&&!r.shared};await save(doc,r);}if(r.privateFind&&!r.shared)await message.update({content:claimHTML("Item","Character",1,"denied")});else await refreshClaims(r,message);}
   });
 }
 async function decide(source,id,requestId,accept){return serial(async()=>{
   const {doc,r}=await lookup(source,id),q=r.requests[requestId];if(!q||q.status!=="pending")throw Error("Request is no longer pending.");
   if(accept){const user=game.users.get(q.userId);if(!user||mode()==="gm")throw Error("Player claims are no longer enabled.");await grant(doc,r,recipient(source,q.actorUuid,user),q.quantity,requestId);}
   else {q.status="denied";recoveryActivity(r,q.actorName+" — Claim Denied","denied:"+requestId);await save(doc,r);void playEvent("itemClaimDenied",{source,userId:q.userId,actor:list(game.actors).find(a=>a.uuid===q.actorUuid)});await refresh(doc,r);}
   await refreshClaims(r);
   const card=list(game.messages).find(m=>m.getFlag(source,"recoveryApproval")?.request===requestId&&m.author?.isGM);
   if(card)await card.update({content:claimHTML(claimName(r,q),q.actorName,q.quantity,q.status),["flags."+source+".-=recoveryApproval"]:null});
 });}
 function button(label,icon,action){const b=document.createElement("button");b.type="button";b.style.cssText="width:auto;min-width:28px;flex:0 0 auto;padding:2px 5px";b.title=label;b.setAttribute("aria-label",label);b.innerHTML='<i class="fa-solid '+icon+'"></i>';b.onclick=e=>{e.preventDefault();e.stopPropagation();withError(action);};return b;}
 function locateGrant(r,g){
   const matches=[];
   for(const actor of list(game.actors))for(const item of list(actor.items)){
     const receipt=item.getFlag?.(r.source,KEY);
     if(receipt?.recovery===r.id&&receipt?.grant===g.id)matches.push({actor,item});
   }
   if(matches.length!==1)return null;
   return matches[0];
 }
 function identifyingRows(source){
   const doc=list(game.journal).find(j=>j.getFlag(source,KEY)===true);
   if(!privateDoc(doc))return [];
   const rows=[];
   for(const r of Object.values(records(doc,source)))if(r.identity){
     if(available(r)>0)rows.push({r,g:null,label:r.name+" · Unassigned"});
     for(const g of r.grants.filter(g=>g.status==="assigned")){const m=locateGrant(r,g);rows.push({r,g,label:r.name+" · "+(m?.actor.name??g.actorName+" (missing or duplicate)")});}
   }
   return rows;
 }
 async function disclose(source,id,grantId,fields,scope="single"){return serial(async()=>{
   auth();const {doc,r}=await lookup(source,id);if(!r.identity)throw Error("No hidden identity is recorded.");if(r.identity.publicItem?.system)throw Error("Use the item sheet to identify an individual Item.");
   fields=normalizeDisclosure(fields);if(!fields.length)return;
   if(!["single","existing","future"].includes(scope))throw Error("Invalid identification scope.");
   const targets=scope==="single"?[r]:Object.values(records(doc,source)).filter(v=>v.identity?.template===r.identity.template).map(v=>structuredClone(v));
   for(const t of targets){
     if(scope==="future"||(scope==="single"&&!grantId)){t.disclosed=mergeDisclosure(t.disclosed,fields);}
     for(const g of t.grants.filter(g=>g.status==="assigned"&&(scope!=="single"||g.id===grantId))){
       const location=locateGrant(t,g);if(!location){if(scope==="single")throw Error("The inventory Item is missing or duplicated; resolve its location first.");continue;}
       const next=mergeDisclosure(g.disclosed,fields),old=normalizeDisclosure(g.disclosed);
       if(next.length===old.length)continue;
       await location.item.update(identityUpdate(t.identity,next,location.item,old));
       g.disclosed=next;g.actorUuid=location.actor.uuid;g.actorName=location.actor.name;g.itemId=location.item.id;
       const p=projection(t.identity,next);recoveryActivity(t,"Item Identified — "+p.name+" · "+location.actor.name);
       const recipients=list(game.users).filter(u=>u.isGM||location.actor.testUserPermission(u,"OWNER")).map(u=>u.id);
       await save(doc,t);
       await ChatMessage.create({whisper:recipients,content:'<div style="border:1px solid #675477;padding:6px"><b>Item Identified — '+esc(p.name)+'</b><p>'+esc(location.actor.name)+'</p>'+p.description+'</div>',flags:{[t.source]:{identityNotice:{grant:g.id}}}});
     }
     await save(doc,t);
     // Refresh a surviving recovery card only when the unassigned/public state changed.
     if((scope==="future"||(scope==="single"&&!grantId))&&t.messageId&&game.messages.get(t.messageId))await refresh(doc,t);
   }
   if(scope==="future"){const key=r.identity.template,all=doc.getFlag(source,"identityFuture")??{};
     await doc.update({["flags."+source+".identityFuture"]:{...all,[key]:mergeDisclosure(all[key],fields)}});
   }
 });}
 async function identifyDialog(source,id,grantId=null){
   auth();const {r}=await lookup(source,id);if(!r.identity)throw Error("No hidden identity is recorded.");
   const g=grantId?r.grants.find(x=>x.id===grantId&&x.status==="assigned"):null;
   if(grantId&&!g)throw Error("Assignment unavailable.");
   const prior=normalizeDisclosure(g?g.disclosed:r.disclosed),t=r.identity.trueItem;
   const count=identifyingRows(source).filter(x=>x.r.identity.template===r.identity.template).length;
   const content='<form><h3>'+esc(r.name)+' → '+esc(t.name)+'</h3><p>'+esc(t.classification)+' · '+esc(t.value)+' thaler</p><p>'+esc(g?.actorName??"Unassigned")+'</p>'+DISCLOSURES.map(k=>'<label style="display:flex;gap:5px"><input type="checkbox" name="field" value="'+k+'" '+(prior.includes(k)?"checked disabled":"")+'>'+esc(DISCLOSURE_LABELS[k])+'</label>').join("")+'<label>Apply to <select name="scope"><option value="single">This Item Only</option><option value="existing">All matching recovered Items ('+count+')</option><option value="future">All Matching Recovered and Future Items</option></select></label><p>Only selected information is revealed; leave value or powers unchecked to keep them hidden.</p></form>';
   const choose=(b,all)=>({fields:all?DISCLOSURES:[...b.form.querySelectorAll('input[name="field"]:checked')].map(x=>x.value),scope:b.form.elements.scope.value});
   const result=await foundry.applications.api.DialogV2.wait({window:{title:"Manage Item Identification"},content,buttons:[{action:"selected",label:"Reveal Selected",default:true,callback:(_e,b)=>choose(b,false)},{action:"all",label:"Reveal All",callback:(_e,b)=>choose(b,true)},{action:"cancel",label:"Cancel",callback:()=>null}],rejectClose:false});
   if(result)await disclose(source,id,grantId,result.fields,result.scope);
 }
 async function openIdentification(source){
   auth();const rows=identifyingRows(source);if(!rows.length)throw Error("No recovered hidden-identity Items yet.");
   const content='<form><label>Find Item or Character<input type="search" name="search" placeholder="Search item or character"></label><select name="which" size="8" style="width:100%">'+rows.map((x,i)=>'<option value="'+i+'">'+esc(x.label)+' · '+esc(x.r.identity.trueItem.name)+' · '+normalizeDisclosure(x.g?x.g.disclosed:x.r.disclosed).length+'/'+DISCLOSURES.length+' revealed</option>').join("")+'</select></form>';
   const selected=await foundry.applications.api.DialogV2.wait({window:{title:"Item Identification"},content,buttons:[{action:"manage",label:"Manage",default:true,callback:(_e,b)=>b.form.elements.which.value},{action:"cancel",label:"Cancel",callback:()=>null}],render:(_e,app)=>{const root=app.element;const search=root?.querySelector?.('[name="search"]'),select=root?.querySelector?.('[name="which"]');if(search&&select)search.oninput=()=>{const q=search.value.toLowerCase();for(const option of select.options)option.hidden=!option.textContent.toLowerCase().includes(q);};},rejectClose:false});
   if(selected!==null&&selected!==""&&rows[selected])await identifyDialog(source,rows[selected].r.id,rows[selected].g?.id);
 }
 function bindSheet(){}
 async function findPhysical(receipt){
   const {r}=await lookup(receipt.source,receipt.id),g=r.grants.find(g=>g.id===receipt.grant&&g.status==="assigned");if(!g)return null;
   const at=locateGrant(r,g);if(!at)return null;
   const sourceItem=await fromUuid(r.uuid);const template=r.identity?.template;
   const roleItem=role=>list(game.items).find(x=>[AC,EC].some(ns=>x.getFlag(ns,"identityTemplate")===template&&x.getFlag(ns,"identityRole")===role));
   const ordinary=template?(roleItem("concealed")??roleItem("ordinary")):null,truth=template?(roleItem("revealed")??sourceItem):null;
   const trueJournalUuid=(await recoveryJournalDocument(r,sourceItem))?.uuid;
   // A mundane appearance is not automatically a separate journal. Only
   // advertise a distinct, explicitly linked ordinary reference; never
   // mirror the true catalog journal into the ordinary preview column.
   let ordinaryJournalUuid;
   for(const uuid of [r.identity?.publicItem?.journalUuid,ordinary?.getFlag(AC,"identityJournal"),ordinary?.getFlag(EC,"identityJournal")].filter(Boolean)){
     if(uuid===trueJournalUuid)continue;
     try{const j=await fromUuid(uuid);if(["JournalEntry","JournalEntryPage"].includes(j?.documentName)){ordinaryJournalUuid=j.uuid;break;}}catch{/* stale ordinary reference */}
   }
   return {...at,identity:r.identity??null,revealed:g.disclosed?.length===DISCLOSURES.length,ordinaryUuid:ordinary?.uuid,trueUuid:truth?.uuid,journalUuid:trueJournalUuid,trueJournalUuid,ordinaryJournalUuid};
 }
 async function transformPhysical(receipt,revealed,{userId=null}={}){return serial(async()=>{
   const {doc,r}=await lookup(receipt.source,receipt.id),g=r.grants.find(g=>g.id===receipt.grant&&g.status==="assigned"),at=g&&locateGrant(r,g);
   if(!r.identity||!at)throw Error("Item missing or duplicated.");
   const {actor,item}=at;if((g.disclosed?.length===DISCLOSURES.length)===revealed){if(!revealed){await concealMessages(r,g,actor,item);await refreshClaims(r);}return item;}
   rememberIdentityValue(r,g,item);
   const data=binaryItemData(r.identity,revealed,item);data.system=await realizeGrant(doc,r,g,data.system,revealed);await save(doc,r);data.flags={[r.source]:{[KEY]:{recovery:r.id,grant:g.id},...(revealed?{publicIdentified:true}:{})}};
   const [created]=await actor.createEmbeddedDocuments("Item",[data],{renderSheet:false});
   if(!created)throw Error("Replacement not created; original retained.");
   try{await actor.deleteEmbeddedDocuments("Item",[item.id]);}catch(e){await actor.deleteEmbeddedDocuments("Item",[created.id]);throw e;}
   g.itemId=created.id;g.fingerprint=fingerprint(created);g.actorUuid=actor.uuid;g.actorName=actor.name;g.disclosed=revealed?[...DISCLOSURES]:[];recoveryActivity(r,(revealed?"Identity Revealed — ":"Identity Concealed — ")+created.name+" · "+actor.name);
   if(!revealed&&r.quantity===g.quantity)r.disclosed=[];await save(doc,r);if(revealed){await updateReceiptMessages(r,g,actor,created);void playEvent("identityReveal",{source:r.source,actor,userId});}else await concealMessages(r,g,actor,created,item.uuid);if(r.messageId&&game.messages.get(r.messageId))await refresh(doc,r);await refreshClaims(r);return created;
 });}
 async function migrateIdentities(){
  auth();let reset=0,review=0;
  for(const source of adapters.keys()){
   const j=list(game.journal).find(j=>j.getFlag(source,KEY));if(!privateDoc(j))continue;
   for(const old of Object.values(records(j,source))){
    if(!old.identity||old.identity.publicItem?.system)continue;
    const r=structuredClone(old),master=await fromUuid(r.uuid),next=master?.getFlag(AC,"hiddenIdentity")??master?.getFlag(EC,"hiddenIdentity");
    if(!next?.publicItem?.system){review++;continue;}
    r.identity=next;r.disclosed=r.disclosed?.length===DISCLOSURES.length?[...DISCLOSURES]:[];
    for(const g of r.grants.filter(x=>x.status==="assigned")){
      if(g.disclosed?.length===DISCLOSURES.length)continue;
      const at=locateGrant(r,g);if(!at||Number(at.item.system.number)!==1){review++;continue;}
      const data=binaryItemData(next,false,at.item);data.system=preserveRealized(data.system,at.item.system);data.flags={[r.source]:{[KEY]:{recovery:r.id,grant:g.id}}};
      const [copy]=await at.actor.createEmbeddedDocuments("Item",[data],{renderSheet:false});if(!copy){review++;continue;}
      try{await at.actor.deleteEmbeddedDocuments("Item",[at.item.id]);}catch(e){await at.actor.deleteEmbeddedDocuments("Item",[copy.id]);review++;continue;}
      g.itemId=copy.id;g.actorUuid=at.actor.uuid;g.disclosed=[];reset++;
    }
    await save(j,r);
   }
  }
  if(reset||review)ui.notifications.info("Identification migration: "+reset+" concealed inventory Items updated; "+review+" ambiguous Items require GM review.");
 }
 // Repair only provably contaminated, unchanged acquired items from the
 // previous build. Never guess a true valuation or overwrite GM edits.
 async function repairInheritedIdentityValuations(source){return serial(async()=>{
   auth();const doc=list(game.journal).find(j=>j.getFlag(source,KEY)===true);
   if(!privateDoc(doc))return {repaired:0,review:0};
   let repaired=0,review=0;
   for(const old of Object.values(records(doc,source))){
     if(!old.identity?.publicItem?.system)continue;
     const r=structuredClone(old);let changed=false;
     const ordinaryFormula=priceFormula(binaryItemData(r.identity,false).system),trueData=binaryItemData(r.identity,true);
     if(!ordinaryFormula)continue;
     const trueFormula=priceFormula(trueData.system);
     for(const g of r.grants??[]){
       if(g.status!=="assigned"||g.disclosed?.length!==DISCLOSURES.length||!g.valuation||g.identityValuations?.true)continue;
       const at=locateGrant(r,g);if(!at||at.item.name!==trueData.name)continue;
       const actual=realizedValuation(at.item.system);
       if(!actual||actual.formula!==ordinaryFormula||g.valuation.formula!==actual.formula||g.valuation.amount!==actual.amount)continue;
       if(trueFormula===actual.formula){continue;} // historical same-formula copies are ambiguous
       if(trueFormula||g.fingerprint!==fingerprint(at.item)){review++;continue;}
       if(String(trueData.system.cost??"")===String(at.item.system.cost??""))continue;
       // Exact receipt and unchanged inventory snapshot prove this was the
       // inherited mundane roll. Keep the same item ID, powers, qty and flags.
       (g.identityValuations??={}).ordinary={...actual};await save(doc,r);
       await at.item.update({"system.cost":trueData.system.cost??"","system.description":trueData.system.description??""});
       g.fingerprint=fingerprint(at.item);changed=true;repaired++;
     }
     if(changed){await save(doc,r);await refresh(doc,r);}
   }
   if(repaired||review)ui.notifications.info("Identity valuation repair: "+repaired+" corrected; "+review+" require GM review.");
   return {repaired,review};
 });}
 async function directTemplate(item,actor){return serial(async()=>{
   auth();if(!privateDoc(item))throw Error("Source Item must remain GM-only.");
   const source=[AC,EC].find(ns=>adapters.has(ns)&&(item.getFlag(ns,"identityRole")||item.getFlag(ns,"kind")==="findItem"||item.getFlag(ns,"encounterId")))??(adapters.has(AC)?AC:EC),doc=await store(source,true),identity=item.getFlag(AC,"hiddenIdentity")??item.getFlag(EC,"hiddenIdentity"),role=item.getFlag(AC,"identityRole")??item.getFlag(EC,"identityRole");
   const r={id:foundry.utils.randomID(),key:foundry.utils.randomID(),source,uuid:item.uuid,name:identity?.publicItem.name??item.name,img:item.img,description:"",context:"Direct GM distribution",discoverer:"",quantity:1,grants:[],requests:{},direct:true,...(identity?{identity:structuredClone(identity),disclosed:role==="revealed"?[...DISCLOSURES]:[]}:{})};
   await save(doc,r);await grant(doc,r,actor,1,null);
 });}
 async function transferPhysical(item,actor){return serial(async()=>{
   const old=item.parent;if(old.uuid===actor.uuid)return;
   const receipt=[...adapters.keys()].map(source=>({source,...item.getFlag(source,KEY)})).find(r=>r.grant&&r.recovery);
   if(!receipt)throw Error("This is not a tracked inventory Item.");
   const {doc,r}=await lookup(receipt.source,receipt.recovery),g=r.grants.find(g=>g.id===receipt.grant&&g.status==="assigned");
   if(!g||locateGrant(r,g)?.item.id!==item.id)throw Error("Item missing or duplicated.");
   if(r.grants.some(pendingTransfer))throw Error("Resolve the pending transfer first.");
   g.moveIntent={dest:actor.uuid,fingerprint:fingerprint(item),transferred:true};await save(doc,r);try{return await completeMove(doc,r,g);}catch(e){await refresh(doc,r);throw e;}
 });}
 async function shareOne(source,id){
   const {doc,r}=await lookup(source,id);r.shared=true;await save(doc,r);const m=await refresh(doc,r);if(m?.whisper?.length)await m.update({whisper:[],content:render(r),rolls:[]});if(m?.whisper?.length)throw Error("The discovery is still private. Try Reveal Item again.");return m;
 }
 async function share(source,id){return serial(async()=>{const {r}=await lookup(source,id);const changed=!r.shared||!!game.messages.get(r.messageId)?.whisper?.length;const m=await shareOne(source,id);if(changed)void playEvent("itemsRevealed",{source});refreshBatchButtons();return m;});}
 function batchCandidates(source,scope){
   if(!game.user?.isGM||!adapters.has(source)||!scope)return [];
   const doc=list(game.journal).find(j=>j.getFlag(source,KEY)===true);
   if(!privateDoc(doc))return [];
   return Object.values(records(doc,source)).filter(r=>inRevealBatch(r,source,scope)&&(!r.shared||!!game.messages.get(r.messageId)?.whisper?.length));
 }
 async function shareBatch(source,scope){return serial(async()=>{
   auth();let shared=0,failed=0;
   for(const r of batchCandidates(source,scope)){try{await shareOne(source,r.id);shared++;}catch(e){failed++;console.warn("Unable to share recovery",e);}}
   if(shared)void playEvent("itemsRevealed",{source});refreshBatchButtons();return {shared,failed};
 });}
 function updateBatchNode(node,message){
   // Only actual GM-authored GM whispers may expose this action.
   const gmOnly=game.user?.isGM&&message?.author?.isGM&&message.whisper?.length&&message.whisper.every(id=>game.users.get(id)?.isGM);
   const source=node.dataset.symRevealBatch,scope=node.dataset.symBatchScope;
   const count=gmOnly?batchCandidates(source,scope).length:0;
   node.hidden=!count;
   const parent=node.parentElement;if(parent&&Array.from(parent.childNodes).every(n=>n===node||n.nodeType===3&&!n.textContent.trim()))parent.hidden=!count;
   if(!count){node.replaceChildren();return;}
   if(node.querySelector("button"))return;
   const b=button("Reveal all unrevealed items in this day or encounter; hidden identities stay concealed","fa-share-nodes",async()=>{
     const n=batchCandidates(source,scope).length;if(!n){updateBatchNode(node,message);return;}
     const ok=await foundry.applications.api.DialogV2.confirm({window:{title:"Reveal All Items?"},content:"<p>Share "+n+" unrevealed "+(n===1?"discovery":"discoveries")+" from this day or encounter with players? Hidden identities and distribution rules are unchanged.</p>",rejectClose:false});
     if(!ok)return;b.disabled=true;
     try{const result=await shareBatch(source,scope);if(result.failed)ui.notifications.warn(result.failed+" discoveries could not be shared. Retry Reveal All Items.");}
     finally{b.disabled=false;updateBatchNode(node,message);}
   });
   b.innerHTML='<i class="fa-solid fa-share-nodes"></i> Reveal All Items';b.style.cssText="font-size:11px;width:auto;padding:2px 5px;margin:3px 0";
   node.append(b);
 }
 function bindBatch(message,root){
   for(const node of root.querySelectorAll?.("[data-sym-reveal-batch]")??[]){node._symBatchMessage=message;updateBatchNode(node,message);}
 }
 function refreshBatchButtons(){
   for(const node of globalThis.document?.querySelectorAll?.("[data-sym-reveal-batch]")??[]){if(node._symBatchMessage)updateBatchNode(node,node._symBatchMessage);}
 }
 async function publishIdentity(source,id,grantId,revealed){
  return serial(async()=>{
   const {doc,r}=await lookup(source,id),g=r.grants.find(g=>g.id===grantId&&g.status==="assigned");
   if(!g||!r.identity)throw Error("Assigned copy unavailable.");
   const at=locateGrant(r,g);if(!at)throw Error("Assigned copy unavailable.");
   const disclosed=revealed?[...DISCLOSURES]:[];
   if(r.quantity===g.quantity){
    r.disclosed=disclosed;r.resolvedValue=null;
    await save(doc,r);await refresh(doc,r);await refreshClaims(r);return;
   }
   const movedRequest=g.requestId&&r.requests[g.requestId]?.quantity===g.quantity?g.requestId:null;const child={...r,id:foundry.utils.randomID(),key:foundry.utils.randomID(),quantity:g.quantity,grants:[g],requests:movedRequest?{[movedRequest]:r.requests[movedRequest]}:{},messageId:null,direct:false,disclosed,resolvedValue:null};if(movedRequest)delete r.requests[movedRequest];
   r.quantity-=g.quantity;r.grants=r.grants.filter(x=>x.id!==g.id);
   await save(doc,child);await at.item.update({["flags."+source+"."+KEY+".recovery"]:child.id});await save(doc,r);
   await refresh(doc,r);await refreshClaims(r);await refresh(doc,child);await refreshClaims(child);
  });
 }
 async function identifyDiscovery(source,id){const {r}=await lookup(source,id);if(!r.identity)return;
 const assigned=r.grants.filter(g=>g.status==="assigned");
 if(assigned.length){
  const which=await foundry.applications.api.DialogV2.wait({window:{title:"Reveal Item Identity"},content:'<form><select name="which">'+(available(r)>0?'<option value="">Unassigned Copy</option>':'')+assigned.map(g=>'<option value="'+esc(g.id)+'">'+esc(g.actorName)+'</option>').join("")+'</select></form>',buttons:[{action:"reveal",label:"Continue",default:true,callback:(_e,b)=>b.form.elements.which.value},{action:"cancel",label:"Cancel",callback:()=>null}],rejectClose:false});
  if(which===null||which===undefined)return;
  if(which){const g=assigned.find(x=>x.id===which),info=g&&await findPhysical({source,id,grant:g.id});if(!info)return;const target=binaryItemData(r.identity,!info.revealed,info.item);
   const yes=await foundry.applications.api.DialogV2.confirm({window:{title:"Reveal or Conceal Identity"},content:"<p>"+esc(info.item.name)+" → "+esc(target.name)+" · "+esc(g.actorName)+"</p>",rejectClose:false});
   if(yes){const copy=await transformPhysical({source,id,grant:g.id},!info.revealed);if(!info.revealed)await publishIdentity(source,id,g.id,true);copy?.sheet?.render(true);}return;}
 }
 if(available(r)<1)return;const revealing=r.disclosed?.length!==DISCLOSURES.length,target=binaryItemData(r.identity,revealing),current=binaryItemData(r.identity,!revealing);
  const yes=await foundry.applications.api.DialogV2.confirm({window:{title:revealing?"Reveal Identity":"Conceal Identity"},content:'<div style="display:flex;align-items:center;gap:8px;text-align:center"><b style="flex:1">'+esc(current.name)+'</b><i class="fa-solid fa-arrow-right"></i><b style="flex:1">'+esc(target.name)+'</b></div>',rejectClose:false});if(!yes)return;
  await serial(async()=>{const {doc,r}=await lookup(source,id);if(available(r)<1||((r.disclosed?.length===DISCLOSURES.length)===revealing))return;
   if(available(r)>1){r.quantity--;await save(doc,r);await refresh(doc,r);const one={...r,id:foundry.utils.randomID(),key:foundry.utils.randomID(),quantity:1,grants:[],requests:{},activity:[],messageId:null,disclosed:revealing?[...DISCLOSURES]:[]};recoveryActivity(one,(revealing?"Identity Revealed — ":"Identity Concealed — ")+target.name);await save(doc,one);if(revealing)void playEvent("identityReveal",{source:r.source});await refresh(doc,one);return;}
   r.disclosed=revealing?[...DISCLOSURES]:[];recoveryActivity(r,(revealing?"Identity Revealed — ":"Identity Concealed — ")+target.name);r.resolvedValue=null;await save(doc,r);if(revealing)void playEvent("identityReveal",{source:r.source});await refresh(doc,r);await refreshClaims(r);
  });
 }
 let aggregateQueued=false;
 function refreshAggregates(){
   if(!game.user?.isGM||typeof document==="undefined"||!document.querySelectorAll||aggregateQueued)return;
   aggregateQueued=true;queueMicrotask(()=>{
     aggregateQueued=false;
     const represented=new Set();
     for(const mount of document.querySelectorAll("[data-sym-recovery-aggregate]")){
       const source=mount.dataset.symRecoverySource===EC?EC:AC,privateJournal=list(game.journal).find(j=>j.getFlag(source,KEY)===true);
       if(!privateDoc(privateJournal))continue;const all=Object.values(records(privateJournal,source));
         const parent=mount.closest(".chat-message[data-message-id]"),parentDoc=parent&&game.messages.get(parent.dataset.messageId);
         if(!parentDoc?.author?.isGM||!parentDoc.whisper?.length||Array.from(parentDoc.whisper).some(id=>!game.users.get(id)?.isGM))continue;
         const scoped=all.filter(r=>r.presentationScope===mount.dataset.symRecoveryAggregate);
         if(!scoped.length)continue;
         let section=mount.querySelector(":scope > details");
         if(!section){mount.innerHTML=cardSection("Search Day Results","Recovered Items","Recovered Items",'<div data-sym-aggregate-items></div>');section=mount.firstElementChild;}
         section.querySelector(":scope > summary").textContent="Recovered Items · "+scoped.length;
         const listRoot=section.querySelector("[data-sym-aggregate-items]"),ids=new Set(scoped.map(r=>r.id));
         for(const child of [...listRoot.children])if(!ids.has(child.dataset.recoveryId))child.remove();
         for(const r of scoped){
           let child=[...listRoot.children].find(x=>x.dataset.recoveryId===r.id),msg=r.messageId&&game.messages.get(r.messageId);
           if(!child){child=document.createElement("div");child.dataset.recoveryId=r.id;listRoot.append(child);}
           const signature=JSON.stringify([msg?.id,msg?.content,activityFor(r),r.gmResult,r.disclosed,r.requests,r.grants]);
           if(child._symSignature!==signature){
             child._symSignature=signature;
             if(msg?.author?.isGM&&msg.getFlag(source,KEY)?.id===r.id){
               child.innerHTML=render(r);const detail=child.querySelector("details[data-sym-section=body]");if(detail){detail.dataset.symDefault="closed";detail.open=false;}bind(msg,child);bindCards(child,msg.id,source);
             }else{
               child.replaceChildren();const label=document.createElement("span");label.textContent=r.name+" · Card deleted ";child.append(label,button("Restore Item Card","fa-rotate-left",()=>serial(async()=>{auth();const {doc,r:record}=await lookup(source,r.id);await refresh(doc,record);})));
             }
           }
           if(msg?.author?.isGM&&msg.getFlag(source,KEY)?.id===r.id)represented.add(msg.id);
         }
         bindCards(mount,parentDoc.id,source);
     }
     // Only hide redundant local GM projections while their group is mounted.
     for(const row of document.querySelectorAll(".chat-message[data-message-id]"))row.classList.toggle("sym-aggregated-item",represented.has(row.dataset.messageId));
   });
 }
 function bind(message,html){
   const root=html?.querySelector?html:html?.[0];if(!root)return;
   bindBatch(message,root);
   for(const source of adapters.keys()){
     const rec=message.getFlag(source,KEY),approval=message.getFlag(source,"recoveryApproval");
     const requestInfo=message.getFlag(source,"recoveryRequest");
     if(requestInfo&&game.user.isGM&&!message.author?.isGM){
       const record=list(game.journal).find(j=>j.getFlag(source,KEY)===true)?.getFlag(source,"recoveries")?.[requestInfo.id];
       const q=record?.requests?.[message.id];
       const target=root.querySelector("[data-claim-controls]")??root.querySelector(".message-content")??root;
       if(q?.status==="pending"&&q.userId===message.author?.id&&!target.querySelector("[data-claim-decision]")){
         const row=document.createElement("div");row.dataset.claimDecision="1";row.style.cssText="display:flex;gap:4px;justify-content:flex-start";row.append(button("Approve Claim","fa-check",()=>decide(source,record.id,message.id,true)),button("Deny Claim","fa-xmark",()=>decide(source,record.id,message.id,false)));target.append(row);
       }
       continue;
     }
     if(!message.author?.isGM)continue;
     if(message.getFlag(source,"itemReceipt")){bindReceiptLinks(message,root,source);continue;}
     if(approval&&game.user.isGM){const target=root.querySelector(".message-content")??root;target.append(button("Approve","fa-check",()=>decide(source,approval.id,approval.request,true)),button("Deny","fa-xmark",()=>decide(source,approval.id,approval.request,false)));continue;}
     if(!rec)continue;
     let line=root.querySelector("[data-recovery-controls]");
     if(!line){const card=root.querySelector("[data-recovery-root]");if(!card)continue;line=document.createElement("div");line.dataset.recoveryControls="1";line.dataset.remaining="0";line.style.cssText="display:flex;gap:3px;align-items:center;padding:3px";card.append(line);}
     if(line.dataset.recoveryBound)continue;line.dataset.recoveryBound="1";
     line.querySelector("[data-control-placeholder]")?.remove();
     const max=Number(line.dataset.remaining);
     const title=root.querySelector("[data-recovery-title]"),modeNow=mode(),allowed=max>0&&(game.user.isGM||modeNow!=="gm");
     const open=async()=>{if(game.user.isGM){const {r}=await lookup(source,rec.id);let item=await fromUuid(r.uuid);if(r.identity&&r.disclosed?.length!==DISCLOSURES.length){item=list(game.items).find(x=>[AC,EC].some(ns=>x.getFlag(ns,"identityTemplate")===r.identity.template&&x.getFlag(ns,"identityRole")==="concealed"))??item;}if(!privateDoc(item))throw Error("Protected Item unavailable.");item.sheet?.render(true);}};
     if(title){title.onclick=e=>{e.preventDefault();e.stopPropagation();if(game.user.isGM)withError(open);};title.title=(game.user.isGM?"Open Item Sheet":"")+(allowed?" • Drag to Character Sheet":"");}
     const art=[...root.querySelectorAll("[data-recovery-art]")];for(const el of art){el.onclick=e=>{e.preventDefault();e.stopPropagation();if(game.user.isGM)withError(open);};el.title=(game.user.isGM?"Open Item Sheet":"")+(allowed?" • Drag to Character Sheet":"");}
     if(allowed){
       const act=()=>{const actors=game.user.isGM?roster(source):list(game.actors).filter(a=>a.isOwner&&!a.isToken);return choose(game.user.isGM?"Assign Item":"Claim Item",actors,max).then(sel=>sel&&request(source,rec.id,sel.uuid,sel.quantity));};
       const assignButton=button(game.user.isGM?"Assign Item":"Claim Item","fa-user-plus",act);line.append(assignButton);
       for(const el of [title,...art].filter(Boolean)){el.draggable=true;el.style.cursor="grab";el.addEventListener("dragstart",e=>{e.stopPropagation();e.dataTransfer.setData("text/plain",JSON.stringify({type:"Item",symbaroumRecoveryV2:{source,id:rec.id,max}}));e.dataTransfer.effectAllowed="copy";});}
     }
     const hint=root.querySelector("[data-recovery-hint]");if(hint)hint.remove();
     if(game.user.isGM){
       (root.querySelector("[data-recovery-title-controls]")??line).append(button("Open Journal Entry","fa-book-open",()=>openJournal(source,rec.id,{trueIdentity:false})));
       const privateRecord=findRecord(source,((list(game.journal).find(j=>j.getFlag(source,KEY)===true)?.getFlag(source,"recoveries")??{})[rec.id])?.key);
       if(privateRecord?.resolvedValue&&!root.querySelector("[data-appraised-roll]")){const footer=document.createElement("div");footer.dataset.appraisedRoll="1";footer.innerHTML=cardSection("Item Recovery","Roll details","Roll Details",esc(privateRecord.resolvedValue.formula)+" = "+esc(privateRecord.resolvedValue.amount)+" thaler each");root.querySelector("[data-recovery-root]")?.after(footer);}
       if(privateRecord?.gmResult&&!root.querySelector("[data-recovery-gm-result]")){const card=root.querySelector("[data-recovery-root]");if(card){const result=document.createElement("div");result.dataset.recoveryGmResult="1";result.innerHTML=privateRecord.gmResult;
         let tail=card;for(const d of [...result.querySelectorAll("details")]){const summary=d.querySelector(":scope > summary");if(!/^roll details$/i.test(summary?.textContent?.trim()??""))continue;d.dataset.symCard="Item Recovery";d.dataset.symSection="Roll details";d.open=false;summary.textContent="Roll Details";tail.after(d);tail=d;}card.before(result);bindCards(root,message.id);}}
       if(privateRecord&&activityFor(privateRecord).length&&!root.querySelector("[data-recovery-activity]")){
         const history=document.createElement("div");history.dataset.recoveryActivity="1";history.innerHTML=cardSection("Item Recovery","Activity History","Activity History",activityFor(privateRecord).map(x=>'<div>'+esc(x.text)+'</div>').join("")).replace(' open style=',' data-sym-default="closed" style=');root.querySelector("[data-recovery-root]")?.append(history);
       }
       if(privateRecord?.identity){
         const revealed=privateRecord.disclosed?.length===DISCLOSURES.length;
         if(!revealed){
           const privateNote=document.createElement("details");privateNote.dataset.symCard="Item Recovery";privateNote.dataset.symSection="True identity (GM)";privateNote.style.cssText="padding:3px 5px;font-size:11px";privateNote.open=true;
           const sum=document.createElement("summary");sum.textContent="True Identity (GM)";const detail=document.createElement("div"),link=document.createElement("a");link.textContent=privateRecord.identity.trueItem.name;link.style.textDecoration="underline";link.title="Preview true Item privately";link.onclick=()=>withError(async()=>{const master=await fromUuid(privateRecord.uuid);const truth=list(game.items).find(x=>x.getFlag(source,"identityTemplate")===privateRecord.identity.template&&x.getFlag(source,"identityRole")==="revealed")??master;if(privateDoc(truth))truth.sheet?.render(true);});detail.dataset.recoveryIdentityRow="1";const identityLabel=document.createElement("span");identityLabel.dataset.recoveryIdentityLabel="1";identityLabel.append(link,document.createTextNode(" · "+privateRecord.identity.trueItem.classification));detail.append(identityLabel,button("Open Journal Entry","fa-book-open",()=>openJournal(source,rec.id)));privateNote.append(sum,detail);root.querySelector("[data-recovery-root]")?.append(privateNote);
         }
       }
       const revealControls=recoveryRevealControls(privateRecord,{remaining:max,whispered:!!message.whisper?.length,isGM:true});
       const sharedStatus=()=>{const el=document.createElement("span");el.dataset.recoveryShared="1";el.title="The discovery card is visible to players. This does not reveal its hidden identity.";el.style.cssText="font-size:10px;flex:0 0 auto;color:inherit;white-space:nowrap";el.textContent="Visible to Players";return el;};
       if(revealControls.share){
         const reveal=button("Reveal Item to Players","fa-share-nodes",async()=>{await share(source,rec.id);if(reveal.isConnected){reveal.replaceWith(sharedStatus());compactRecoveryLayout(root);}});
         line.append(reveal);
       }else if(revealControls.publicStatus)line.append(sharedStatus());
       if(revealControls.identityLabel){
         const identify=button(revealControls.identityLabel,revealControls.identityLabel.includes("Conceal")?"fa-eye-slash":"fa-eye",()=>identifyDiscovery(source,rec.id));
         // Concealed identity is shown in the private row; after identification the true item is the header title.
         const identityTarget=root.querySelector("[data-recovery-identity-row]")??root.querySelector("[data-recovery-title-controls]")??line;
         identityTarget.append(identify);
       }
     }
     if(game.user.isGM){line.style.justifyContent="flex-start";const manage=button("Manage Distribution","fa-gear",async()=>{const {r}=await lookup(source,rec.id);if(r.grants.some(g=>pendingTransfer(g)))return retry(source,rec.id);const gs=r.grants.filter(g=>g.status==="assigned");const content='<form><label>Recipient<select name="grant">'+gs.map(g=>'<option value="'+esc(g.id)+'">'+esc(g.actorName)+(g.quantity>1?' × '+g.quantity:'')+'</option>').join("")+'</select></label><p>'+esc(r.grants.map(g=>g.actorName+' — '+g.status).join(' · ')||'No grants yet.')+'</p></form>';const result=await foundry.applications.api.DialogV2.wait({window:{title:"Manage Distribution"},content,buttons:[{action:"view",label:"View Recipient",callback:(_e,b)=>({action:"view",grant:b.form.elements.grant.value})},{action:"reassign",label:"Reassign",callback:(_e,b)=>({action:"reassign",grant:b.form.elements.grant.value})},{action:"undo",label:"Retrieve Item",callback:(_e,b)=>({action:"undo",grant:b.form.elements.grant.value})},{action:"close",label:"Close",callback:()=>null}],rejectClose:false});if(!result)return;const g=gs.find(g=>g.id===result.grant);if(!g)throw Error("No assigned Item.");if(result.action==="view"){(await fromUuid(g.actorUuid))?.sheet?.render(true);return;}if(result.action==="reassign"){const to=await choose("Reassign Item",roster(source).filter(a=>a.uuid!==g.actorUuid),g.quantity);if(!to)return;const same=await foundry.applications.api.DialogV2.confirm({window:{title:"Reassign item?"},content:"<p>Remove the original copy and assign it to the selected character? Changed or transferred copies require manual correction.</p>"});if(!same)return;await reassign(source,rec.id,g.id,to.uuid,to.quantity);return;}const recipientActor=await fromUuid(g.actorUuid);const selection=await choose("Retrieve Item",[recipientActor],g.quantity,g.actorUuid);if(selection)await undo(source,rec.id,g.id,selection.quantity);});line.append(manage);}
     compactRecoveryLayout(root);

   }
 }
 function drop(actor,_sheet,data){
 const native=data?.type==="Item"&&data.uuid&&globalThis.fromUuidSync?.(data.uuid);
 if(native?.documentName==="Item"){
   const identityRole=native.getFlag(AC,"identityRole")??native.getFlag(EC,"identityRole");
   if(!native.parent&&(identityRole||native.getFlag(AC,"kind")==="findItem"||native.getFlag(EC,"encounterId"))){withError(()=>directTemplate(native,actor));return false;}
   if(native.parent&&native.parent.uuid!==actor.uuid&&[...adapters.keys()].some(source=>native.getFlag(source,KEY)?.grant)){
     if(game.user.isGM){withError(()=>transferPhysical(native,actor));}
     else withError(async()=>{if(!native.parent.isOwner||!actor.isOwner)throw Error("Ask the GM to transfer this Item.");await ChatMessage.create({whisper:gmWhisper(),content:"<p>Item transfer request.</p>",flags:{[owner()]:{inventoryTransfer:{item:native.uuid,actor:actor.uuid}}}});});
     return false;
   }
 }

 const source=data?.symbaroumSourceReward;if(source&&adapters.has(source.source)){withError(async()=>{auth();const spec=await adapter(source.source).sourceReward?.(source.uuid);if(!spec)throw Error("That reward is not available in the current encounter phase.");recipient(source.source,actor.uuid,game.user);let r=findRecord(source.source,spec.key);if(!r){const ok=await foundry.applications.api.DialogV2.confirm({window:{title:"Reveal and assign reward?"},content:"<p>Recover this reward and assign one copy to "+esc(actor.name)+"?</p>",rejectClose:false});if(!ok)return;await reveal(source.source,spec);r=findRecord(source.source,spec.key);}if(!r)throw Error("Recovery unavailable.");const max=available(r);if(!max)throw Error("Reward already distributed.");const sel=await choose("Assign Reward",[actor],max,actor.uuid);if(sel)await assign(source.source,r.id,actor.uuid,sel.quantity);});return false;}
 const r=data?.symbaroumRecoveryV2??data?.symbaroumRecovery;if(!r||!adapters.has(r.source))return;withError(async()=>{if(!game.user.isGM&&mode()==="gm")throw Error("Only the GM can distribute items.");if(!game.user.isGM&&!actor.isOwner)throw Error("You must own that character.");const sel=await choose("Distribute Item",[actor],Math.max(1,Math.min(100000,Number(r.max)||1)),actor.uuid);if(sel)await request(r.source,r.id,sel.uuid,sel.quantity);});return false;}
 async function awardCurrency(source,mode="award",provided=null){
   auth();const actors=roster(source),plan=provided??await partyCurrencyDialog(actors,mode);if(!plan)return;
   validateCurrencyPlan(plan,Object.fromEntries(actors.map(a=>[a.uuid,Object.fromEntries(DENOMS.map(d=>[d,Array.from(a.items??[]).filter(i=>i.name==="Currency - "+d&&i.type==="equipment").reduce((n,i)=>n+Number(i.system.number),0)]))])));
   for(const row of plan.rows.filter(r=>r.selected))recipient(source,row.uuid,game.user);
   const id=foundry.utils.randomID();
   const outcomes=[],paid=new Set();
   if(mode==="remove"){
     // Recheck every allocation against current balances before the first removal.
     const balances={};for(const row of plan.rows){const actor=recipient(source,row.uuid,game.user);balances[row.uuid]={};for(const d of DENOMS)balances[row.uuid][d]=Number((await currencyEntry(actor,d)).system.number);}
     validateCurrencyPlan(plan,balances);
     for(const row of plan.rows)for(const d of DENOMS){const n=row.amounts[d];if(!n)continue;try{await changeCurrency(recipient(source,row.uuid,game.user),d,-n,id+"-"+row.uuid.replaceAll(".","-")+"-"+d);paid.add(row.uuid);outcomes.push(esc(row.name)+": −"+n+" "+d);}catch(e){outcomes.push(esc(row.name)+": "+esc(d)+" not removed — "+esc(e.message));}}
   }else{
     for(const d of DENOMS){const total=plan.totals[d];if(!total)continue;
       const key=id+"-"+d;
       try{const master=await currencyMaster(d,source);await reveal(source,{uuid:master.uuid,key,quantity:total,context:"Currency",privateFind:true,currency:true,presentationScope:id});const r=findRecord(source,key);if(!r)throw Error("Award record unavailable");
       for(const row of plan.rows){const n=row.amounts[d];if(!n)continue;try{await assign(source,r.id,row.uuid,n,{batchCurrency:true});paid.add(row.uuid);outcomes.push(esc(row.name)+": +"+n+" "+d);}catch(e){outcomes.push(esc(row.name)+": "+esc(d)+" needs review on recovery card — "+esc(e.message));break;}}
       const current=findRecord(source,key);outcomes.push(esc(d)+": "+available(current??r)+" undistributed.");
       }catch(e){outcomes.push(esc(d)+": "+esc(e.message)+" — review recovery history before retrying.");}
     }
   }
   if(paid.size)void playEvent(mode==="remove"?"currencyRemoved":"currencyReceived",{source,actors:actors.filter(a=>paid.has(a.uuid))});
   await ChatMessage.create({whisper:gmWhisper(),content:compactCard("Currency Distribution",mode==="remove"?"Currency Removed":"Currency Distribution",outcomes.map(x=>"<div>"+x+"</div>").join("")+(mode==="award"?'<div data-sym-recovery-aggregate="'+esc(id)+'" data-sym-recovery-source="'+esc(source)+'"></div>':""),{color:"#685537"})});
 }
 function register(source,a){
   adapters.set(source,a);
   registerPendingProvider("claims:"+source,()=>{
    const j=list(game.journal).find(j=>j.getFlag(source,KEY)===true);
    if(!privateDoc(j))return [];
    return Object.values(records(j,source)).flatMap(r=>Object.entries(r.requests??{}).filter(([id,q])=>q.status==="pending").map(([id,q])=>({
     id:source+":claim:"+id,source,wait:"gm",category:"Item Claims",label:q.actorName+" — Claim "+claimName(r,q)+(q.quantity>1?" × "+q.quantity:""),
     detail:"Approve or deny the existing request.",actions:{approve:()=>decide(source,r.id,id,true),deny:()=>decide(source,r.id,id,false)}
    })));
   });
   Hooks.once("init",()=>{game.settings.register(source,AUTO,{scope:"world",config:false,type:Boolean,default:false});game.settings.register(source,"identificationRollMode",{scope:"world",config:false,name:"Identification Rolls",type:String,choices:{player:"Player Rolls",auto:"Automatic Rolls"},default:"player"});game.settings.register(source,MODE,{scope:"world",config:source===AC||!game.modules.get(AC)?.active,name:"Item Distribution",hint:"Shared when Adventure Console is installed; change there. Hidden source Items are never shared.",type:String,choices:{gm:"GM Assigns",approval:"Players claim with GM Approval",free:"Players claim freely"},default:"gm"});});
 }
 return {register,reveal,assign,request,awardCurrency,roster,undo,reassign,retry,bind,refreshAggregates,drop,process,mode,findRecord,openLedger,review,chooseMode,openIdentification,identifyDialog,disclose,bindSheet,findPhysical,transformPhysical,directTemplate,share,batchCandidates,shareBatch,refreshBatchButtons,autoReveal,migrateIdentities,repairInheritedIdentityValuations,setMode:async v=>{auth();if(modes.includes(v))await game.settings.set(owner(),MODE,v);}};
})();
// Project only player-visible identity; an approved claim follows its physical grant.
export function claimName(r,q={}){
 if(q.privateRejected||r.privateFind&&!r.shared)return "Item";
 const grants=(r.grants??[]).filter(g=>q.status==="approved"&&g.requestId&&r.requests?.[g.requestId]===q);
 const disclosed=grants.length?grants.every(g=>g.disclosed?.length===DISCLOSURES.length):r.disclosed?.length===DISCLOSURES.length;
 return r.identity?(disclosed?r.identity.trueItem?.name:r.identity.publicItem?.name)??r.name:r.name;
}
export function receiptValue(cost,qty){
 const raw=String(cost??"").trim(),m=/^(\d+(?:\.\d+)?)(?:\s+each)?$/i.exec(raw);
 return m?m[1]+" Thaler"+(qty>1?" each":""):raw;
}
export function claimHTML(title,actor,qty,status="pending",uuid=""){
 const label={pending:"Pending",approved:"Approved",denied:"Denied"}[status]??"Pending",color={pending:"#91733e",approved:"#405943",denied:"#85332f"}[status]??"#91733e";
 return '<div data-sym-root="Item Claim" style="border:1px solid '+color+';border-radius:4px">'+cardSection("Item Claim","body",'<span style="display:flex;justify-content:space-between;gap:4px;color:inherit"><b>Item Claim</b><b>'+label+'</b></span>','<b>'+esc(title)+(qty>1?' × '+qty:'')+'</b><div>'+(uuid?'<a data-ac-actor="'+esc(uuid)+'" title="Open Character Sheet: '+esc(actor)+'">'+esc(actor)+'</a>':esc(actor))+'</div>'+(status==='pending'?'<div data-claim-controls></div>':'')).replace('cursor:pointer;font-weight:600;padding:3px 4px;','cursor:pointer;font-weight:700;padding:4px;background:'+color+';color:white;')+'</div>';
}
// Foundry and system themes can give native buttons a full row, margin,
// and minimum height. Enforce compact sizing only inside recovery cards.
export function compactRecoveryLayout(root){
 const card=root.querySelector("[data-recovery-root]");if(!card)return;
 const css=(node,styles)=>{if(node?.style)for(const [key,value] of Object.entries(styles))node.style.setProperty(key,value,"important");};
 const compactIcon=b=>{
   css(b,{"display":"inline-flex","align-items":"center","justify-content":"center","width":"18px","min-width":"18px","max-width":"18px","height":"18px","min-height":"18px","max-height":"18px","padding":"0","margin":"0","flex":"0 0 18px","font-size":"12px","line-height":"1","border":"0","background":"transparent","color":"inherit","box-shadow":"none"});
   css(b.querySelector("i"),{"margin":"0","font-size":"12px","line-height":"1"});
 };
 const title=card.querySelector("[data-recovery-title]"),controls=card.querySelector("[data-recovery-title-controls]");
 if(title&&controls){
   css(title.parentElement,{"display":"flex","align-items":"center","gap":"4px","min-width":"0"});
   css(title,{"flex":"1 1 auto","min-width":"0","overflow-wrap":"anywhere","white-space":"normal"});
   css(controls,{"display":"inline-flex","flex":"0 0 auto","align-items":"center","gap":"2px","margin":"0","white-space":"nowrap"});
   for(const b of controls.querySelectorAll("button"))compactIcon(b);
 }
 // Keep the subsection labels aligned and equally sized, including
 // the render-only true identity and the recovery roll-detail footer.
 const sectionHeadings=[...card.querySelectorAll("details details > summary"),...card.querySelectorAll('details[data-sym-section="True identity (GM)"] > summary'),...(root.querySelectorAll?.('details[data-sym-section="Roll details"] > summary')??[])];
 for(const summary of new Set(sectionHeadings))css(summary,{"font-size":"12px","font-weight":"600","line-height":"1.25","padding":"2px 4px","margin":"0","text-align":"left"});
 const privateNote=card.querySelector('details[data-sym-section="True identity (GM)"]');css(privateNote,{"padding":"0","margin":"2px 0"});
 const identity=card.querySelector("[data-recovery-identity-row]");
 if(identity){
   css(identity,{"display":"flex","align-items":"center","gap":"4px","min-width":"0","padding":"3px 4px"});
   css(identity.querySelector("[data-recovery-identity-label]"),{"flex":"1 1 auto","min-width":"0","overflow-wrap":"anywhere"});
   for(const b of identity.querySelectorAll("button"))compactIcon(b);
 }
 const toolbar=card.querySelector("[data-recovery-controls]");
 if(toolbar){
   // Relocate the live controls rather than copying them. Old stored cards
   // retain their private body; the actions remain available when collapsed.
   const header=card.querySelector(":scope > details > summary");
   if(header&&toolbar.parentElement!==header)header.append(toolbar);
   const buttons=[...toolbar.querySelectorAll("button")],status=toolbar.querySelector("[data-recovery-shared]");
   if(status&&buttons.length)toolbar.append(status);
   css(toolbar,{"display":buttons.length||status?"flex":"none","flex-wrap":"wrap","align-items":"center","justify-content":"flex-start","gap":"4px","padding":"2px 0 0","margin":"0","color":"inherit"});
   for(const b of buttons){
     compactIcon(b);
     css(b,{"margin-inline-start":"0"});
   }
 }

}
export function recoveryHTML(r){
 const grouped=new Map();for(const a of r.assignments??[]){const key=a.uuid??a.name;const old=grouped.get(key);if(old)old.quantity+=a.quantity;else grouped.set(key,{...a});}
 const row=[...grouped.values()].map(a=>'<div style="display:flex;gap:4px;align-items:center">'+(a.img?'<img src="'+esc(a.img)+'" style="width:20px;height:20px;object-fit:cover;border:0">':"")+'<span>Assigned to '+(a.uuid?'<a data-ac-actor="'+esc(a.uuid)+'" title="Open Character Sheet: '+esc(a.name)+'">'+esc(a.name)+'</a>':esc(a.name))+(a.quantity>1?' × '+a.quantity:'')+'</span></div>').join("");
 const raw=String(r.context??"Item"),category=/currency/i.test(raw)?'Currency':r.concealed?'Curiosity':/artifact/i.test(raw)?'Artifact':/mystical treasure/i.test(raw)?'Mystical Treasure':/book/i.test(raw)?'Book':/debris/i.test(raw)?'Debris':/troph/i.test(raw)?'Monster Trophy':/curiosit/i.test(raw)?'Curiosity':'Item Recovery';
 const color={"Curiosity":"#705239","Mystical Treasure":"#665078","Artifact":"#85652d","Book":"#45596c","Debris":"#66645e","Monster Trophy":"#596b40","Item Recovery":"#705239","Currency":"#596b40"}[category];
 const status=r.pending?"Transfer Pending":r.quantity>1?r.remaining+'/'+r.quantity+' available':r.remaining===0?((r.assignments??[]).some(a=>a.claimed)?"Claimed":"Assigned"):r.requested?"Requested":"Available";
 const title='<a data-recovery-title style="text-decoration:underline;cursor:pointer;font-weight:700;min-width:0;overflow-wrap:anywhere;white-space:normal">'+esc(r.title)+'</a><span data-recovery-title-controls style="display:inline-flex;flex:0 0 auto;align-items:center;gap:2px;white-space:nowrap"></span>';
 const body=cardSection(category,"art","Artwork",r.img?'<img data-recovery-art src="'+esc(r.img)+'" alt="" style="width:100%;max-height:160px;object-fit:contain">':"")+(r.description?'<div data-recovery-description style="padding:3px;overflow-wrap:anywhere">'+(r.description.startsWith("<p>")?r.description:esc(r.description))+'</div>':"")+cardSection(category,"Powers","Powers",r.powers??"")+cardSection(category,"Assignments","Assignments",row);
 const rawValue=String(r.value??"").trim(),value=rawValue.length>100?(rawValue.match(/(?:\d+)?d\d+(?:[+-]\d+)?/i)?.[0]??"GM adjudicates"):rawValue;
 return '<div data-recovery-root style="border:1px solid '+color+';border-radius:4px;overflow:hidden;overflow-wrap:anywhere"><details open data-sym-card="Item Recovery" data-sym-section="body"><summary style="background:'+color+';color:white;padding:4px;cursor:pointer"><span style="display:flex;justify-content:space-between;gap:6px;font-size:11px"><b>'+category+'</b><b>'+esc(status)+'</b></span><div style="display:flex;align-items:center;gap:4px;min-width:0;overflow-wrap:anywhere">'+title+'</div>'+(value?'<div style="font-size:11px">Estimated Value: '+esc(value)+(value==="GM adjudicates"||/thaler|shilling|orteg|inherent|priceless|unknown|none/i.test(value)?"":" thaler")+'</div>':"")+(r.discoverer?'<div style="font-size:11px">Discovered by '+esc(r.discoverer)+'</div>':"")+'</summary>'+body+'</details><div data-recovery-controls data-remaining="'+(r.pending?0:r.remaining)+'" style="display:flex;gap:3px;align-items:center;padding:3px"><span data-control-placeholder hidden>Actions</span></div>'+(r.pending?'<div>Transfer pending — GM retry required</div>':"")+'</div>';
}
export const recovery=registry;
export function registerRecovery(source,adapter){registry.register(source,adapter);registerSoundEvents(source);registerIdentification(registry);if(!globalThis[Symbol.for("symbaroum.recovery.hooks.v2")]){globalThis[Symbol.for("symbaroum.recovery.hooks.v2")]=true;Hooks.on("renderChatMessageHTML",(m,h)=>{registry.bind(m,h);registry.refreshAggregates();});Hooks.on("deleteChatMessage",()=>setTimeout(registry.refreshAggregates,0));Hooks.on("updateJournalEntry",j=>{if(game.user?.isGM&&[AC,EC].some(ns=>j.getFlag(ns,KEY)===true||j.getFlag(ns,"identificationRequestsV2"))){registry.refreshBatchButtons();registry.refreshAggregates();}});Hooks.on("updateChatMessage",m=>{if(game.user?.isGM&&[AC,EC].some(ns=>m.getFlag(ns,KEY))){registry.refreshBatchButtons();registry.refreshAggregates();}});for(const hook of ["renderActorSheet","renderActorSheetV2","renderItemSheet","renderItemSheetV2","renderApplicationV2"])Hooks.on(hook,(app,html)=>registry.bindSheet(app,html));Hooks.on("dropActorSheetData",(a,s,d)=>registry.drop(a,s,d));Hooks.on("createChatMessage",(m,_o,u)=>registry.process(m,u).catch(e=>console.warn("Recovery request rejected",e)));}}
export {validQty,privateDoc};

export function itemSettingsHTML(){let value="gm",roll="player";try{value=recovery.mode();roll=game.settings.get(game.modules.get(AC)?.active?AC:EC,"identificationRollMode");}catch{}return '<div data-sym-items style="display:flex;align-items:center;flex-wrap:wrap;gap:6px 24px"><label style="display:flex;flex-direction:row;align-items:center;gap:4px;white-space:nowrap" title="Choose who may assign or claim recovered items.">Distribution Mode <select data-sym-distribution style="flex:1;width:auto;margin:0">'+[["gm","GM Assigns"],["approval","GM Approval"],["free","Players Claim"]].map(([v,l])=>'<option value="'+v+'" '+(value===v?'selected':'')+'>'+l+'</option>').join("")+'</select></label><label style="display:flex;flex-direction:row;align-items:center;gap:4px;white-space:nowrap" title="Choose whether the player rolls the identification attribute test or it rolls automatically. Witchsight corruption is applied automatically.">Identification Rolls <select data-sym-identification-roll style="flex:1;width:auto;margin:0"><option value="player" '+(roll==="player"?"selected":"")+'>Player Rolls</option><option value="auto" '+(roll==="auto"?"selected":"")+'>Automatic Rolls</option></select></label><label style="display:flex;align-items:center;gap:4px;white-space:nowrap" title="Share future finds immediately, without identifying them."><input type="checkbox" data-sym-auto-reveal '+(recovery.autoReveal()?'checked':'')+'>Automatically Reveal Finds</label></div>';}
export function bindItemSettings(root,source){for(const box of root.querySelectorAll?.("[data-sym-items]")||[]){if(box.dataset.bound)continue;box.dataset.bound="1";box.querySelector("[data-sym-auto-reveal]")?.addEventListener("change",async e=>{if(!game.user?.isGM)return;try{await game.settings.set(game.modules.get(AC)?.active?AC:EC,AUTO,e.target.checked);}catch(err){e.target.checked=recovery.autoReveal();ui.notifications.warn(err.message);}});box.querySelector("[data-sym-distribution]").addEventListener("change",async e=>{try{await recovery.setMode(e.target.value);}catch(err){ui.notifications.warn(err.message);e.target.value=recovery.mode();}});box.querySelector("[data-sym-identification-roll]").addEventListener("change",e=>game.settings.set(game.modules.get(AC)?.active?AC:EC,"identificationRollMode",e.target.value));}}


export function currencySettingsHTML(){return inlineCurrencyHTML();}
export function bindCurrencySettings(root,source){bindInlineCurrency(root,source,()=>recovery.roster(source),async plan=>{if(!await confirmCurrencyPlan(plan))return false;await recovery.awardCurrency(source,plan.mode,plan);return true;});}
