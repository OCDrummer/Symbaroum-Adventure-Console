import {cardSection} from "./cards.mjs";
import {registerIdentification} from "./identification.mjs";
import {binaryItemData,DISCLOSURES,DISCLOSURE_LABELS,normalizeDisclosure,mergeDisclosure,projection,hiddenItemData,identityUpdate} from "./identity-model.mjs";
/** Shared by both consoles. Private records are authoritative; chat never carries a source UUID.
 * Keep this file identical in both modules. No custom unauthenticated socket messages. */
const AC="symbaroum-adventure-console", EC="symbaroum-encounter-console";
const KEY="symbaroumRecoveryV1", MODE="itemDistribution";
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const modes=["gm","approval","free"];
const list=c=>Array.from(c?.contents??c??[]);
const primary=()=>list(game.users).filter(u=>u.active&&u.isGM).sort((a,b)=>a.id.localeCompare(b.id))[0]?.id===game.user.id;
const activeGM=()=>list(game.users).some(u=>u.active&&u.isGM);
const auth=()=>{if(!game.user.isGM||!primary())throw Error("The primary active GM must perform this action.");};
const privateDoc=d=>!!d?.ownership&&Object.entries(d.ownership).every(([k,v])=>!v||k!=="default"&&game.users.get(k)?.isGM);
const validQty=(n,max)=>Number.isSafeInteger(n)&&n>0&&n<=max;
const safeImg=p=>typeof p==="string"&&/^(modules|worlds|systems|icons)\/[a-zA-Z0-9_./ -]+$/.test(p)&&!p.includes("..")?p:"";
const name=a=>a?.name||"Unknown character";
const keyFor=(source,id)=>source+":"+id;
const registry=globalThis[Symbol.for("symbaroum.recovery.v2")]??=(function(){
 const adapters=new Map();let queue=Promise.resolve();
 const serial=fn=>{const task=queue.then(fn);queue=task.catch(()=>{});return task;};
 const owner=()=>game.modules.get(AC)?.active?AC:EC;
 const mode=()=>game.settings.get(owner(),MODE);
 const gmWhisper=()=>list(game.users).filter(u=>u.isGM).map(u=>u.id);
 const warn=e=>ui.notifications.warn(e.message||String(e));
 const withError=fn=>Promise.resolve().then(fn).catch(warn);
 function adapter(source){const a=adapters.get(source);if(!a)throw Error("Recovery source is not installed.");return a;}
 async function store(source,create=false){
   auth();adapter(source);
   let doc=list(game.journal).find(j=>j.getFlag(source,KEY)===true);
   if(!doc&&create)doc=await JournalEntry.create({name:(source===AC?"Adventure":"Encounter")+" Console — Private Item Recovery",ownership:{default:0},flags:{[source]:{[KEY]:true,recoveries:{}}}});
   if(!privateDoc(doc))throw Error("Private recovery journal unavailable or shared. Check its permissions.");
   return doc;
 }
 function records(doc,source){return doc.getFlag(source,"recoveries")||{};}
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
  return recoveryHTML({title:b?.name??view?.name??r.name,img:b?.img??view?.img??r.img,description, powers,value:b?.system.cost??r.value,concealed:ordinary,context:ordinary?"Curiosity":view?.classification||r.category||r.context,contextName:r.contextName,discoverer:r.discoverer,quantity:r.quantity,remaining:available(r),assignments:r.grants.filter(g=>g.status==="assigned").map(g=>({name:g.actorName,img:g.actorImg,quantity:g.quantity,claimed:!!g.requestId})),requested:r.requests&&Object.values(r.requests).some(q=>q.status==="pending"),pending:r.grants.some(g=>pendingTransfer(g))});
 }
 async function refresh(doc,r){
   if(r.direct)return null;
   let msg=r.messageId&&game.messages.get(r.messageId);
   if(!msg)msg=list(game.messages).find(m=>m.getFlag(r.source,KEY)?.id===r.id&&m.author?.isGM);
   const content=render(r);
   if(msg){if(msg.content!==content)await msg.update({content});}
   else {msg=await ChatMessage.create({content,...(r.privateFind&&!r.shared?{whisper:gmWhisper()}:{}),...(r.rolls?{rolls:r.rolls}:{}),flags:{[r.source]:{[KEY]:{id:r.id}}}});r.messageId=msg.id;await save(doc,r);}
   return msg;
 }
 async function reveal(source,spec){return serial(async()=>{
   auth();const doc=await store(source,true);
   const older=Object.values(records(doc,source)).find(r=>r.key===spec.key);
   if(older)return refresh(doc,structuredClone(older));
   const item=await fromUuid(spec.uuid);
   if(item?.documentName!=="Item"||item.parent||!privateDoc(item))throw Error("Source Item must be a world Item with no player ownership. Check its ownership before revealing.");
   const quantity=Number(spec.quantity??1);if(!validQty(quantity,100))throw Error("Choose a quantity from 1 to 100.");
   const identity=item.getFlag(source,"hiddenIdentity")??item.getFlag(AC,"hiddenIdentity")??item.getFlag(EC,"hiddenIdentity");
   const future=identity&&!identity.publicItem?.system?doc.getFlag(source,"identityFuture")?.[identity.template]??[]:[];
   const r={id:foundry.utils.randomID(),key:spec.key,source,uuid:item.uuid,name:identity?.publicItem?.name??item.name,img:safeImg(identity?.publicItem?.img??item.img),description:identity?null:(String(item.system?.description??"").match(/<p>\s*<strong>Appearance:\s*<\/strong>\s*([\s\S]*?)<\/p>/i)?.[1]??String(spec.description??"")).replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim(),context:identity?"Curiosity":String(spec.context??""),category:String(spec.category??(item.system?.isArtifact?"Artifact":spec.context??"Item")),gmResult:String(spec.gmResult??"")+((spec.rolls??[]).length?'<details><summary>Roll details</summary>'+spec.rolls.map(roll=>esc(roll.formula??"Roll")+" = "+esc(roll.total??"—")).join(" · ")+"</details>":""),contextName:String(spec.contextName??""),powers:identity?"":Object.values(item.system?.power??{}).map(p=>"<p><b>"+esc(p.name)+"</b> "+esc(String(p.description??"").replace(/<[^>]+>/g," "))+"</p>").join(""),ordinary:(!identity&&(/^(Curiosities):/.test(item.getFlag(source,"cardId")??"")||item.getFlag(source,"identityRole")==="ordinary")),value:identity?undefined:item.system?.cost||spec.value||"GM adjudicates",discoverer:String(spec.discoverer??""),quantity,grants:[],requests:{},messageId:null,privateFind:!!spec.privateFind,shared:!spec.privateFind,...(identity?{identity:structuredClone(identity),disclosed:normalizeDisclosure(future)}:{})};
   await save(doc,r);return refresh(doc,r);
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
 async function review(source,id){const {doc,r}=await lookup(source,id);const m=await serial(()=>refresh(doc,r));document.querySelector('[data-message-id="'+m.id+'"]')?.scrollIntoView({block:"nearest"});if(available(r)>0&&!r.grants.some(g=>pendingTransfer(g))){const sel=await choose("Add "+r.name+" to Character",roster(source),available(r));if(sel)await assign(source,id,sel.uuid,sel.quantity);}else if(r.grants.some(g=>pendingTransfer(g)))await retry(source,id);else ui.notifications.info(r.name+" is fully distributed. Use Manage on its chat card to undo.");}
 async function chooseMode(){
   auth();const current=mode(),options={gm:"GM assigns",approval:"Players claim with GM approval",free:"Players claim freely"};
   const result=await foundry.applications.api.DialogV2.wait({window:{title:"Item Distribution"},content:'<form><select name="mode">'+modes.map(k=>'<option value="'+k+'" '+(k===current?'selected':'')+'>'+options[k]+'</option>').join("")+'</select><p>Source Items always remain GM-only.</p></form>',buttons:[{action:"save",label:"Save",default:true,callback:(_e,b)=>b.form.elements.mode.value},{action:"cancel",label:"Cancel",callback:()=>null}],rejectClose:false});
   if(modes.includes(result))await game.settings.set(owner(),MODE,result);
 }
 function roster(source){return adapter(source).roster().filter(a=>a?.documentName==="Actor"&&!a.isToken);}
 function recipient(source,uuid,user){const actor=roster(source).find(a=>a.uuid===uuid);if(!actor||(!user.isGM&&!actor.testUserPermission(user,"OWNER")))throw Error("Recipient must be an owned character in the party roster.");return actor;}
 async function grant(doc,r,actor,quantity,requestId){
   if(!validQty(quantity,available(r)))throw Error("Not enough items remaining.");
   if(r.grants.some(g=>pendingTransfer(g)))throw Error("A transfer needs GM recovery. Retry it before distributing more.");
   const item=await fromUuid(r.uuid);if(item?.documentName!=="Item"||item.parent||!privateDoc(item))throw Error("Hidden source Item is missing or shared.");
   const grants=Array.from({length:r.identity?quantity:1},()=>({id:foundry.utils.randomID(),actorUuid:actor.uuid,actorName:actor.name,actorImg:safeImg(actor.img),quantity:r.identity?1:quantity,status:"pending",requestId:requestId??null,...(r.identity?{disclosed:normalizeDisclosure(r.disclosed)}:{})}));r.grants.push(...grants);
   await save(doc,r);
   try{for(const g of grants)await finish(doc,r,g,actor,item);}catch(e){try{await refresh(doc,r);}catch{}throw e;}
 }
 async function finish(doc,r,g,actor,item){
   // A persistent intent and receipt avoid duplicate creation on retry after a failed update.
   let copies=list(actor.items).filter(i=>i.getFlag(r.source,KEY)?.grant===g.id);
   if(!copies.length){
     const data=r.identity?(r.identity.publicItem?.system?binaryItemData(r.identity,g.disclosed?.length===DISCLOSURES.length):hiddenItemData(r.identity,g.disclosed,g.quantity,{})):item.toObject();
     for(const k of ["_id","folder","ownership","_stats","sort","pack","flags"])delete data[k];
     data.flags={[r.source]:{[KEY]:{recovery:r.id,grant:g.id}}};
     data.system={...data.system,number:g.quantity};
     copies=await actor.createEmbeddedDocuments("Item",[data],{renderSheet:false});
     if(!copies?.length)throw Error("Item not created. Retry the pending transfer.");
   }
   g.itemId=copies[0].id;g.fingerprint=fingerprint(copies[0]);g.status="assigned";if(g.requestId&&r.requests[g.requestId]&&!r.grants.some(x=>x.requestId===g.requestId&&x.status==="pending"))r.requests[g.requestId].status="approved";
   if(available(r)===0){for(const [rid,q] of Object.entries(r.requests))if(q.status==="pending"&&rid!==g.requestId){q.status="denied";const card=list(game.messages).find(m=>m.getFlag(r.source,"recoveryApproval")?.request===rid);if(card)await card.update({content:"<p>Item no longer available.</p>",["flags."+r.source+".-=recoveryApproval"]:null});}}
   await save(doc,r);await refresh(doc,r);
 }
 async function assign(source,id,uuid,quantity){return serial(async()=>{auth();const {doc,r}=await lookup(source,id);await grant(doc,r,recipient(source,uuid,game.user),quantity);});}
 async function retry(source,id){return serial(async()=>{const {doc,r}=await lookup(source,id),g=r.grants.find(pendingTransfer);if(!g)return refresh(doc,r);if(g.undoIntent)return completeUndo(doc,r,g);if(g.moveIntent)return completeMove(doc,r,g);const actor=await fromUuid(g.actorUuid),item=await fromUuid(r.uuid);if(!actor||!item||!privateDoc(item))throw Error("Missing recipient or protected source; resolve manually.");await finish(doc,r,g,actor,item);});}
 async function completeUndo(doc,r,g){
   const actor=await fromUuid(g.actorUuid);if(!actor)throw Error("Original recipient missing; correct manually.");
   const copies=list(actor.items).filter(i=>i.getFlag(r.source,KEY)?.grant===g.id);
   if(copies.length>1)throw Error("Duplicate copies require GM correction.");
   if(copies.length){const item=copies[0];if(item.id!==g.itemId||fingerprint(item)!==g.undoIntent.fingerprint)throw Error("Item changed; correct manually.");await actor.deleteEmbeddedDocuments("Item",[item.id]);}
   g.status="undone";delete g.undoIntent;await save(doc,r);await refresh(doc,r);
 }
 async function undo(source,id,grantId){return serial(async()=>{
   const {doc,r}=await lookup(source,id),g=r.grants.find(g=>g.id===grantId&&g.status==="assigned");if(!g)throw Error("Assignment no longer available.");
   if(g.undoIntent)return completeUndo(doc,r,g);if(r.grants.some(pendingTransfer))throw Error("Resolve the pending transfer first.");
   const location=locateGrant(r,g),actor=location?.actor??await fromUuid(g.actorUuid),item=location?.item??actor?.items.get(g.itemId);
   if(!item||item.getFlag(r.source,KEY)?.grant!==g.id||Number(item.system?.number)!==g.quantity||g.transferred||g.fingerprint&&g.fingerprint!==fingerprint(item))throw Error("Item was moved, consumed or changed. Undo unavailable; adjust manually.");
   g.undoIntent={fingerprint:fingerprint(item)};await save(doc,r);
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
   g.actorUuid=dest.uuid;g.actorName=dest.name;g.actorImg=safeImg(dest.img);g.itemId=copy.id;g.fingerprint=fingerprint(copy);if(intent.transferred)g.transferred=true;delete g.moveIntent;await save(doc,r);await refresh(doc,r);
 }
 async function reassign(source,id,grantId,uuid){return serial(async()=>{auth();const {doc,r}=await lookup(source,id),g=r.grants.find(g=>g.id===grantId&&g.status==="assigned");if(!g)throw Error("Assignment unavailable.");if(g.moveIntent)return completeMove(doc,r,g);if(r.grants.some(pendingTransfer))throw Error("Resolve the pending transfer first.");const at=locateGrant(r,g),dest=recipient(source,uuid,game.user);if(!at||g.transferred||Number(at.item.system?.number)!==g.quantity||g.fingerprint&&g.fingerprint!==fingerprint(at.item))throw Error("Item was moved, consumed or changed. Reassign unavailable; adjust manually.");if(at.actor.uuid===dest.uuid)return;g.moveIntent={dest:dest.uuid,fingerprint:fingerprint(at.item)};await save(doc,r);try{return await completeMove(doc,r,g);}catch(e){await refresh(doc,r);throw e;}});}
 async function choose(title,actors,max=1,fixed=null){
   if(!actors.length)throw Error("No eligible characters.");
   const content='<form><label>Character <select name="actor">'+actors.map(a=>'<option value="'+esc(a.uuid)+'">'+esc(a.name)+'</option>').join("")+'</select></label>'+ (max>1?'<label>Quantity <input name="quantity" type="number" min="1" max="'+max+'" value="1"></label>':"")+'</form>';
   return foundry.applications.api.DialogV2.wait({window:{title},content,buttons:[{action:"add",label:"Confirm",default:true,callback:(_e,b)=>({uuid:fixed??b.form.elements.actor.value,quantity:Number(b.form.elements.quantity?.value??1)})},{action:"cancel",label:"Cancel",callback:()=>null}],rejectClose:false});
 }
 async function request(source,id,uuid,quantity){
   if(!activeGM())throw Error("An active GM is required for item distribution.");
   if(game.user.isGM)return assign(source,id,uuid,quantity);
   if(mode()==="gm")throw Error("Only the GM can distribute items.");
   const actor=await fromUuid(uuid);if(!actor?.isOwner)throw Error("You must own that character.");
   await ChatMessage.create({content:"<p>Item claim submitted for "+esc(actor.name)+".</p>",whisper:[...new Set([...gmWhisper(),game.user.id])],flags:{[source]:{recoveryRequest:{id,uuid,quantity}}}});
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
       r.requests[message.id]={userId:user.id,actorUuid:actor.uuid,actorName:actor.name,quantity:q.quantity,status:"pending"};await save(doc,r);
       if(mode()==="free"){await grant(doc,r,actor,q.quantity,message.id);return;}
       await refresh(doc,r);await ChatMessage.create({whisper:gmWhisper(),content:"<p><b>Item Claim Request — "+esc(r.name)+" × "+q.quantity+"</b><br>"+esc(actor.name)+"</p>",flags:{[source]:{recoveryApproval:{id:r.id,request:message.id}}}});
     }catch(e){if(!r.requests[message.id]){r.requests[message.id]={status:"denied"};await save(doc,r);}await ChatMessage.create({whisper:[user.id,...gmWhisper()],content:"<p>Item claim: "+esc(e.message)+"</p>"});}
   });
 }
 async function decide(source,id,requestId,accept){return serial(async()=>{
   const {doc,r}=await lookup(source,id),q=r.requests[requestId];if(!q||q.status!=="pending")throw Error("Request is no longer pending.");
   if(accept){const user=game.users.get(q.userId);if(!user||mode()==="gm")throw Error("Player claims are no longer enabled.");await grant(doc,r,recipient(source,q.actorUuid,user),q.quantity,requestId);}
   else {q.status="denied";await save(doc,r);await refresh(doc,r);}
   const card=list(game.messages).find(m=>m.getFlag(source,"recoveryApproval")?.request===requestId&&m.author?.isGM);
   if(card)await card.update({content:"<p><b>"+esc(r.name)+" — "+(accept?"Approved":"Denied")+"</b> · "+esc(q.actorName)+"</p>",["flags."+source+".-=recoveryApproval"]:null});
   await ChatMessage.create({whisper:[q.userId,...gmWhisper()],content:"<p>"+esc(r.name)+" claim "+(accept?"approved":"denied")+".</p>"});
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
       const p=projection(t.identity,next);
       const recipients=list(game.users).filter(u=>u.isGM||location.actor.testUserPermission(u,"OWNER")).map(u=>u.id);
       await save(doc,t);
       await ChatMessage.create({whisper:recipients,content:'<div style="border:1px solid #675477;padding:6px"><b>Item Identified — '+esc(p.name)+'</b><p>'+esc(location.actor.name)+'</p>'+p.description+'</div>'});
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
   const content='<form><h3>'+esc(r.name)+' → '+esc(t.name)+'</h3><p>'+esc(t.classification)+' · '+esc(t.value)+' thaler</p><p>'+esc(g?.actorName??"Unassigned")+'</p>'+DISCLOSURES.map(k=>'<label style="display:flex;gap:5px"><input type="checkbox" name="field" value="'+k+'" '+(prior.includes(k)?"checked disabled":"")+'>'+esc(DISCLOSURE_LABELS[k])+'</label>').join("")+'<label>Apply to <select name="scope"><option value="single">This item only</option><option value="existing">All matching recovered Items ('+count+')</option><option value="future">All matching recovered and future Items</option></select></label><p>Only selected information is revealed; leave value or powers unchecked to keep them hidden.</p></form>';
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
   const ordinary=template?roleItem("concealed"):null,truth=template?(roleItem("revealed")??sourceItem):null;
   let journalUuid=r.identity?.journalUuid??sourceItem?.getFlag(r.source,"identityJournal");
   const cid=r.identity?.journalCard??sourceItem?.getFlag(r.source,"cardId");
   if(!journalUuid&&cid){try{const page=await game.modules.get(AC)?.api?.pageFor(cid);journalUuid=page?.uuid;}catch{}}
   return {...at,identity:r.identity??null,revealed:g.disclosed?.length===DISCLOSURES.length,ordinaryUuid:ordinary?.uuid,trueUuid:truth?.uuid,journalUuid};
 }
 async function transformPhysical(receipt,revealed){return serial(async()=>{
   const {doc,r}=await lookup(receipt.source,receipt.id),g=r.grants.find(g=>g.id===receipt.grant&&g.status==="assigned"),at=g&&locateGrant(r,g);
   if(!r.identity||!at)throw Error("Item missing or duplicated.");
   const {actor,item}=at;if((g.disclosed?.length===DISCLOSURES.length)===revealed)return item;
   const data=binaryItemData(r.identity,revealed,item);data.flags={[r.source]:{[KEY]:{recovery:r.id,grant:g.id}}};
   const [created]=await actor.createEmbeddedDocuments("Item",[data],{renderSheet:false});
   if(!created)throw Error("Replacement not created; original retained.");
   try{await actor.deleteEmbeddedDocuments("Item",[item.id]);}catch(e){await actor.deleteEmbeddedDocuments("Item",[created.id]);throw e;}
   g.itemId=created.id;g.fingerprint=fingerprint(created);g.actorUuid=actor.uuid;g.actorName=actor.name;g.disclosed=revealed?[...DISCLOSURES]:[];
   await save(doc,r);return created;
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
      const data=binaryItemData(next,false,at.item);data.flags={[r.source]:{[KEY]:{recovery:r.id,grant:g.id}}};
      const [copy]=await at.actor.createEmbeddedDocuments("Item",[data],{renderSheet:false});if(!copy){review++;continue;}
      try{await at.actor.deleteEmbeddedDocuments("Item",[at.item.id]);}catch(e){await at.actor.deleteEmbeddedDocuments("Item",[copy.id]);review++;continue;}
      g.itemId=copy.id;g.actorUuid=at.actor.uuid;g.disclosed=[];reset++;
    }
    await save(j,r);
   }
  }
  if(reset||review)ui.notifications.info("Identification migration: "+reset+" concealed inventory Items updated; "+review+" ambiguous Items require GM review.");
 }
 async function directTemplate(item,actor){return serial(async()=>{
   auth();if(!privateDoc(item))throw Error("Source Item must remain GM-only.");
   const source=adapters.has(AC)?AC:EC,doc=await store(source,true),identity=item.getFlag(AC,"hiddenIdentity")??item.getFlag(EC,"hiddenIdentity"),role=item.getFlag(AC,"identityRole")??item.getFlag(EC,"identityRole");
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
 async function share(source,id){return serial(async()=>{
   const {doc,r}=await lookup(source,id);r.shared=true;await save(doc,r);const m=await refresh(doc,r);if(m?.whisper?.length)await m.update({whisper:[],content:render(r),rolls:[]});
 });}
 async function identifyDiscovery(source,id){const {r}=await lookup(source,id);if(!r.identity||available(r)<1)return;const revealing=r.disclosed?.length!==DISCLOSURES.length,target=binaryItemData(r.identity,revealing),current=binaryItemData(r.identity,!revealing);
  const yes=await foundry.applications.api.DialogV2.confirm({window:{title:revealing?"Reveal Identity":"Conceal Identity"},content:'<div style="display:flex;align-items:center;gap:8px;text-align:center"><b style="flex:1">'+esc(current.name)+'</b><i class="fa-solid fa-arrow-right"></i><b style="flex:1">'+esc(target.name)+'</b></div>',rejectClose:false});if(!yes)return;
  await serial(async()=>{const {doc,r}=await lookup(source,id);if(available(r)<1||((r.disclosed?.length===DISCLOSURES.length)===revealing))return;
   if(available(r)>1){r.quantity--;await save(doc,r);await refresh(doc,r);const one={...r,id:foundry.utils.randomID(),key:foundry.utils.randomID(),quantity:1,grants:[],requests:{},messageId:null,disclosed:revealing?[...DISCLOSURES]:[]};await save(doc,one);await refresh(doc,one);return;}
   r.disclosed=revealing?[...DISCLOSURES]:[];await save(doc,r);await refresh(doc,r);
  });
 }
 function bind(message,html){
   const root=html?.querySelector?html:html?.[0];if(!root)return;
   for(const source of adapters.keys()){
     const rec=message.getFlag(source,KEY),approval=message.getFlag(source,"recoveryApproval");
     if(!message.author?.isGM)continue;
     if(approval&&game.user.isGM){const target=root.querySelector(".message-content")??root;target.append(button("Approve","fa-check",()=>decide(source,approval.id,approval.request,true)),button("Deny","fa-xmark",()=>decide(source,approval.id,approval.request,false)));continue;}
     if(!rec)continue;
     const line=root.querySelector("[data-recovery-controls]");if(!line)continue;
     const max=Number(line.dataset.remaining);
     const title=root.querySelector("[data-recovery-title]"),modeNow=mode(),allowed=max>0&&(game.user.isGM||modeNow!=="gm");
     const open=async()=>{if(game.user.isGM){const {r}=await lookup(source,rec.id);let item=await fromUuid(r.uuid);if(r.identity&&r.disclosed?.length!==DISCLOSURES.length){item=list(game.items).find(x=>[AC,EC].some(ns=>x.getFlag(ns,"identityTemplate")===r.identity.template&&x.getFlag(ns,"identityRole")==="concealed"))??item;}if(!privateDoc(item))throw Error("Protected Item unavailable.");item.sheet?.render(true);}else{
       const safe=root.querySelector("[data-recovery-description]")?.textContent??"";
       await foundry.applications.api.DialogV2.wait({window:{title:title?.textContent??"Recovered Item"},content:"<p>"+esc(safe)+"</p>",buttons:[{action:"close",label:"Close"}],rejectClose:false});}};
     if(title){title.onclick=e=>{e.preventDefault();e.stopPropagation();withError(open);};title.title="Click to View Item"+(allowed?" • Drag to Character Sheet":"");}
     const art=[...root.querySelectorAll("[data-recovery-art]")];for(const el of art){el.onclick=e=>{e.preventDefault();e.stopPropagation();withError(open);};el.title="Click to View Item"+(allowed?" • Drag to Character Sheet":"");}
     if(allowed){
       const act=()=>{const actors=game.user.isGM?roster(source):list(game.actors).filter(a=>a.isOwner&&!a.isToken);return choose(game.user.isGM?"Assign Item":"Claim Item",actors,max).then(sel=>sel&&request(source,rec.id,sel.uuid,sel.quantity));};
       const assignButton=button(game.user.isGM?"Assign Item":"Claim Item","fa-user-plus",act);line.append(assignButton);
       for(const el of [title,...art].filter(Boolean)){el.draggable=true;el.style.cursor="grab";el.addEventListener("dragstart",e=>{e.stopPropagation();e.dataTransfer.setData("text/plain",JSON.stringify({type:"Item",symbaroumRecoveryV2:{source,id:rec.id,max}}));e.dataTransfer.effectAllowed="copy";});}
     }
     const hint=root.querySelector("[data-recovery-hint]");if(hint)hint.remove();
     if(game.user.isGM){
       (root.querySelector("[data-recovery-title-controls]")??line).append(button("Open Item Journal","fa-book-open",async()=>{const {r}=await lookup(source,rec.id),item=await fromUuid(r.uuid),j= item?.getFlag(source,"identityJournal");if(j){const doc=await fromUuid(j);if(privateDoc(doc))doc.sheet?.render(true);return;}if(r.identity?.journalUuid){const doc=await fromUuid(r.identity.journalUuid);if(privateDoc(doc))doc.sheet?.render(true);return;}const cid=item?.getFlag(source,"cardId");const api=game.modules.get(source)?.api;if(cid&&api?.pageFor){const p=await api.pageFor(cid);p.parent?.sheet?.render(true,{pageId:p.id});}}));
       const privateRecord=findRecord(source,((list(game.journal).find(j=>j.getFlag(source,KEY)===true)?.getFlag(source,"recoveries")??{})[rec.id])?.key);
       if(privateRecord?.gmResult&&!root.querySelector("[data-recovery-gm-result]")){const card=root.querySelector("[data-recovery-root]");if(card){const result=document.createElement("div");result.dataset.recoveryGmResult="1";result.innerHTML=privateRecord.gmResult;card.before(result);}}
       if(privateRecord?.identity){
         const revealed=privateRecord.disclosed?.length===DISCLOSURES.length;
         const privateNote=document.createElement("details");privateNote.style.cssText="padding:3px 5px;font-size:11px";privateNote.open=true;const sum=document.createElement("summary");sum.textContent=revealed?"Identified":"True identity (GM)";const detail=document.createElement("div");detail.textContent=privateRecord.identity.trueItem.name+" · "+privateRecord.identity.trueItem.classification;privateNote.append(sum,detail);line.before(privateNote);
         if(max>0)(root.querySelector("[data-recovery-title-controls]")??line).append(button(revealed?"Conceal Identity":"Reveal True Identity",revealed?"fa-eye-slash":"fa-eye",()=>identifyDiscovery(source,rec.id)));
       }
       if(privateRecord?.privateFind&&message.whisper?.length){const reveal=button("Reveal Item to Players","fa-eye",()=>share(source,rec.id));reveal.append(document.createTextNode(" Reveal Item"));line.append(reveal);}
     }
     if(game.user.isGM){line.style.justifyContent="space-between";const manage=button("Manage Distribution","fa-gear",async()=>{const {r}=await lookup(source,rec.id);if(r.grants.some(g=>pendingTransfer(g)))return retry(source,rec.id);const gs=r.grants.filter(g=>g.status==="assigned");const content='<form><label>Recipient<select name="grant">'+gs.map(g=>'<option value="'+esc(g.id)+'">'+esc(g.actorName)+(g.quantity>1?' × '+g.quantity:'')+'</option>').join("")+'</select></label><p>'+esc(r.grants.map(g=>g.actorName+' — '+g.status).join(' · ')||'No grants yet.')+'</p></form>';const result=await foundry.applications.api.DialogV2.wait({window:{title:"Manage Distribution"},content,buttons:[{action:"view",label:"View Recipient",callback:(_e,b)=>({action:"view",grant:b.form.elements.grant.value})},{action:"reassign",label:"Reassign",callback:(_e,b)=>({action:"reassign",grant:b.form.elements.grant.value})},{action:"undo",label:"Undo Distribution",callback:(_e,b)=>({action:"undo",grant:b.form.elements.grant.value})},{action:"close",label:"Close",callback:()=>null}],rejectClose:false});if(!result)return;const g=gs.find(g=>g.id===result.grant);if(!g)throw Error("No assigned Item.");if(result.action==="view"){(await fromUuid(g.actorUuid))?.sheet?.render(true);return;}if(result.action==="reassign"){const to=await choose("Reassign Item",roster(source).filter(a=>a.uuid!==g.actorUuid),g.quantity);if(!to)return;const same=await foundry.applications.api.DialogV2.confirm({window:{title:"Reassign item?"},content:"<p>Remove the original copy and assign it to the selected character? Changed or transferred copies require manual correction.</p>"});if(!same)return;await reassign(source,rec.id,g.id,to.uuid);return;}const yes=await foundry.applications.api.DialogV2.confirm({window:{title:"Undo distribution?"},content:"<p>Remove the original inventory copy and restore availability on the recovery card?</p>"});if(yes)await undo(source,rec.id,g.id);});manage.style.marginLeft="auto";line.append(manage);}

   }
 }
 function drop(actor,_sheet,data){
 const native=data?.type==="Item"&&data.uuid&&globalThis.fromUuidSync?.(data.uuid);
 if(native?.documentName==="Item"){
   const identityRole=native.getFlag(AC,"identityRole")??native.getFlag(EC,"identityRole");
   if(!native.parent&&identityRole){withError(()=>directTemplate(native,actor));return false;}
   if(native.parent&&native.parent.uuid!==actor.uuid&&[...adapters.keys()].some(source=>native.getFlag(source,KEY)?.grant)){
     if(game.user.isGM){withError(()=>transferPhysical(native,actor));}
     else withError(async()=>{if(!native.parent.isOwner||!actor.isOwner)throw Error("Ask the GM to transfer this Item.");await ChatMessage.create({whisper:gmWhisper(),content:"<p>Item transfer request.</p>",flags:{[owner()]:{inventoryTransfer:{item:native.uuid,actor:actor.uuid}}}});});
     return false;
   }
 }

 const source=data?.symbaroumSourceReward;if(source&&adapters.has(source.source)){withError(async()=>{auth();const spec=await adapter(source.source).sourceReward?.(source.uuid);if(!spec)throw Error("That reward is not available in the current encounter phase.");recipient(source.source,actor.uuid,game.user);let r=findRecord(source.source,spec.key);if(!r){const ok=await foundry.applications.api.DialogV2.confirm({window:{title:"Reveal and assign reward?"},content:"<p>Recover this reward and assign one copy to "+esc(actor.name)+"?</p>",rejectClose:false});if(!ok)return;await reveal(source.source,spec);r=findRecord(source.source,spec.key);}if(!r)throw Error("Recovery unavailable.");const max=available(r);if(!max)throw Error("Reward already distributed.");const sel=await choose("Assign Reward",[actor],max,actor.uuid);if(sel)await assign(source.source,r.id,actor.uuid,sel.quantity);});return false;}
 const r=data?.symbaroumRecoveryV2??data?.symbaroumRecovery;if(!r||!adapters.has(r.source))return;withError(async()=>{if(!game.user.isGM&&mode()==="gm")throw Error("Only the GM can distribute items.");if(!game.user.isGM&&!actor.isOwner)throw Error("You must own that character.");const sel=await choose("Distribute Item",[actor],Math.max(1,Math.min(100,Number(r.max)||1)),actor.uuid);if(sel)await request(r.source,r.id,sel.uuid,sel.quantity);});return false;}
 function register(source,a){
   adapters.set(source,a);
   Hooks.once("init",()=>{game.settings.register(source,"identificationRollMode",{scope:"world",config:false,name:"Identification rolls",type:String,choices:{player:"Player rolls",auto:"Auto-roll"},default:"player"});game.settings.register(source,MODE,{scope:"world",config:source===AC||!game.modules.get(AC)?.active,name:"Item Distribution",hint:"Shared when Adventure Console is installed; change there. Hidden source Items are never shared.",type:String,choices:{gm:"GM assigns",approval:"Players claim with GM approval",free:"Players claim freely"},default:"gm"});});
 }
 return {register,reveal,assign,request,undo,reassign,retry,bind,drop,process,mode,findRecord,openLedger,review,chooseMode,openIdentification,identifyDialog,disclose,bindSheet,findPhysical,transformPhysical,directTemplate,share,migrateIdentities,setMode:async v=>{auth();if(modes.includes(v))await game.settings.set(owner(),MODE,v);}};
})();
export function recoveryHTML(r){
 const row=(r.assignments??[]).map(a=>'<div style="display:flex;gap:4px;align-items:center">'+(a.img?'<img src="'+esc(a.img)+'" style="width:20px;height:20px;object-fit:cover;border:0">':"")+'<span>Assigned to '+esc(a.name)+(a.quantity>1?' × '+a.quantity:'')+'</span></div>').join("");
 const raw=String(r.context??"Item"),category=r.concealed?'Curiosity':/artifact/i.test(raw)?'Artifact':/mystical treasure/i.test(raw)?'Mystical Treasure':/book/i.test(raw)?'Book':/debris/i.test(raw)?'Debris':/troph/i.test(raw)?'Monster Trophy':/curiosit/i.test(raw)?'Curiosity':'Item Recovery';
 const color={"Curiosity":"#705239","Mystical Treasure":"#665078","Artifact":"#85652d","Book":"#45596c","Debris":"#66645e","Monster Trophy":"#596b40","Item Recovery":"#705239"}[category];
 const status=r.pending?"Transfer Pending":r.quantity>1?r.remaining+'/'+r.quantity+' available':r.remaining===0?((r.assignments??[]).some(a=>a.claimed)?"Claimed":"Assigned"):r.requested?"Requested":"Available";
 const title='<a data-recovery-title style="text-decoration:underline;cursor:pointer;font-weight:700;min-width:0;overflow-wrap:anywhere;white-space:normal">'+esc(r.title)+'</a><span data-recovery-title-controls style="display:inline-flex;gap:3px;flex:none;margin-left:4px"></span>';
 const body=cardSection(category,"art","Artwork",r.img?'<img data-recovery-art src="'+esc(r.img)+'" alt="" style="width:100%;max-height:160px;object-fit:contain">':"")+(r.description?'<div data-recovery-description style="padding:3px;overflow-wrap:anywhere">'+(r.description.startsWith("<p>")?r.description:esc(r.description))+'</div>':"")+cardSection(category,"Powers","Powers",r.powers??"")+cardSection(category,"Assignments","Assignments",row);
 const rawValue=String(r.value??"").trim(),value=rawValue.length>100?(rawValue.match(/(?:\d+)?d\d+(?:[+-]\d+)?/i)?.[0]??"GM adjudicates"):rawValue;
 return '<div data-recovery-root style="border:1px solid '+color+';border-radius:4px;overflow:hidden;overflow-wrap:anywhere"><details open data-sym-card="Item Recovery" data-sym-section="body"><summary style="background:'+color+';color:white;padding:4px;cursor:pointer"><span style="display:flex;justify-content:space-between;gap:6px;font-size:11px"><b>'+category+'</b><b>'+esc(status)+'</b></span><div style="clear:both;overflow-wrap:anywhere">'+title+'</div>'+(value?'<div style="font-size:11px">Estimated Value: '+esc(value)+(value==="GM adjudicates"||/thaler|shilling|orteg|inherent|priceless|unknown|none/i.test(value)?"":" thaler")+'</div>':"")+(r.discoverer?'<div style="font-size:11px">Discovered by '+esc(r.discoverer)+'</div>':"")+'</summary>'+body+'</details><div data-recovery-controls data-remaining="'+(r.pending?0:r.remaining)+'" style="display:flex;gap:3px;align-items:center;padding:3px"></div>'+(r.pending?'<div>Transfer pending — GM retry required</div>':"")+'</div>';
}
export const recovery=registry;
export function registerRecovery(source,adapter){registry.register(source,adapter);registerIdentification(registry);if(!globalThis[Symbol.for("symbaroum.recovery.hooks.v2")]){globalThis[Symbol.for("symbaroum.recovery.hooks.v2")]=true;Hooks.on("renderChatMessageHTML",(m,h)=>registry.bind(m,h));for(const hook of ["renderActorSheet","renderActorSheetV2","renderItemSheet","renderItemSheetV2","renderApplicationV2"])Hooks.on(hook,(app,html)=>registry.bindSheet(app,html));Hooks.on("dropActorSheetData",(a,s,d)=>registry.drop(a,s,d));Hooks.on("createChatMessage",(m,_o,u)=>registry.process(m,u).catch(e=>console.warn("Recovery request rejected",e)));}}
export {validQty,privateDoc};

export function itemSettingsHTML(){let value="gm",roll="player";try{value=recovery.mode();roll=game.settings.get(game.modules.get(AC)?.active?AC:EC,"identificationRollMode");}catch{}return '<div data-sym-items style="display:grid;gap:4px"><label style="display:flex;align-items:center;gap:4px">Distribution Mode <select data-sym-distribution style="flex:1">'+[["gm","GM assigns"],["approval","GM approval"],["free","Players claim"]].map(([v,l])=>'<option value="'+v+'" '+(value===v?'selected':'')+'>'+l+'</option>').join("")+'</select></label><label style="display:flex;align-items:center;gap:4px" title="Choose whether the player rolls the identification attribute test or it rolls automatically. Witchsight corruption is applied automatically.">Identification rolls <select data-sym-identification-roll style="flex:1"><option value="player" '+(roll==="player"?"selected":"")+'>Player rolls</option><option value="auto" '+(roll==="auto"?"selected":"")+'>Auto-roll</option></select></label></div>';}
export function bindItemSettings(root,source){for(const box of root.querySelectorAll?.("[data-sym-items]")||[]){if(box.dataset.bound)continue;box.dataset.bound="1";box.querySelector("[data-sym-distribution]").addEventListener("change",async e=>{try{await recovery.setMode(e.target.value);}catch(err){ui.notifications.warn(err.message);e.target.value=recovery.mode();}});box.querySelector("[data-sym-identification-roll]").addEventListener("change",e=>game.settings.set(game.modules.get(AC)?.active?AC:EC,"identificationRollMode",e.target.value));}}

