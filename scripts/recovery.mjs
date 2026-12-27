import {cardSection} from "./cards.mjs";
import {DISCLOSURES,DISCLOSURE_LABELS,normalizeDisclosure,mergeDisclosure,projection,hiddenItemData,identityUpdate} from "./identity-model.mjs";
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
 function available(r){return r.quantity-r.grants.filter(g=>g.status!=="undone").reduce((s,g)=>s+g.quantity,0);}
 function render(r){const view=r.identity?projection(r.identity,r.disclosed):null;return recoveryHTML({title:view?.name??r.name,img:view?.img??r.img,description:view?.description??r.description,context:view?.classification||r.context,discoverer:r.discoverer,quantity:r.quantity,remaining:available(r),assignments:r.grants.filter(g=>g.status==="assigned").map(g=>({name:g.actorName,img:g.actorImg,quantity:g.quantity})),pending:r.grants.some(g=>g.status==="pending")});}
 async function refresh(doc,r){
   let msg=r.messageId&&game.messages.get(r.messageId);
   if(!msg)msg=list(game.messages).find(m=>m.getFlag(r.source,KEY)?.id===r.id&&m.author?.isGM);
   const content=render(r);
   if(msg){if(msg.content!==content)await msg.update({content});}
   else {msg=await ChatMessage.create({content,flags:{[r.source]:{[KEY]:{id:r.id}}}});r.messageId=msg.id;await save(doc,r);}
   return msg;
 }
 async function reveal(source,spec){return serial(async()=>{
   auth();const doc=await store(source,true);
   const older=Object.values(records(doc,source)).find(r=>r.key===spec.key);
   if(older)return refresh(doc,structuredClone(older));
   const item=await fromUuid(spec.uuid);
   if(item?.documentName!=="Item"||item.parent||!privateDoc(item))throw Error("Source Item must be a world Item with no player ownership. Check its ownership before revealing.");
   const quantity=Number(spec.quantity??1);if(!validQty(quantity,100))throw Error("Choose a quantity from 1 to 100.");
   const identity=item.getFlag(source,"hiddenIdentity");
   const future=identity?doc.getFlag(source,"identityFuture")?.[identity.template]??[]:[];
   const r={id:foundry.utils.randomID(),key:spec.key,source,uuid:item.uuid,name:identity?.publicItem?.name??item.name,img:safeImg(identity?.publicItem?.img??item.img),description:identity?null:(String(item.system?.description??"").match(/<p>\s*<strong>Appearance:\s*<\/strong>\s*([\s\S]*?)<\/p>/i)?.[1]??"").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim(),context:identity?"Recovered Item":String(spec.context??""),discoverer:String(spec.discoverer??""),quantity,grants:[],requests:{},messageId:null,...(identity?{identity:structuredClone(identity),disclosed:normalizeDisclosure(future)}:{})};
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
 async function review(source,id){const {doc,r}=await lookup(source,id);const m=await serial(()=>refresh(doc,r));document.querySelector('[data-message-id="'+m.id+'"]')?.scrollIntoView({block:"nearest"});if(available(r)>0&&!r.grants.some(g=>g.status==="pending")){const sel=await choose("Add "+r.name+" to Character",roster(source),available(r));if(sel)await assign(source,id,sel.uuid,sel.quantity);}else if(r.grants.some(g=>g.status==="pending"))await retry(source,id);else ui.notifications.info(r.name+" is fully distributed. Use Manage on its chat card to undo.");}
 async function chooseMode(){
   auth();const current=mode(),options={gm:"GM assigns",approval:"Players claim with GM approval",free:"Players claim freely"};
   const result=await foundry.applications.api.DialogV2.wait({window:{title:"Item Distribution"},content:'<form><select name="mode">'+modes.map(k=>'<option value="'+k+'" '+(k===current?'selected':'')+'>'+options[k]+'</option>').join("")+'</select><p>Source Items always remain GM-only.</p></form>',buttons:[{action:"save",label:"Save",default:true,callback:(_e,b)=>b.form.elements.mode.value},{action:"cancel",label:"Cancel",callback:()=>null}],rejectClose:false});
   if(modes.includes(result))await game.settings.set(owner(),MODE,result);
 }
 function roster(source){return adapter(source).roster().filter(a=>a?.documentName==="Actor"&&!a.isToken);}
 function recipient(source,uuid,user){const actor=roster(source).find(a=>a.uuid===uuid);if(!actor||(!user.isGM&&!actor.testUserPermission(user,"OWNER")))throw Error("Recipient must be an owned character in the party roster.");return actor;}
 async function grant(doc,r,actor,quantity,requestId){
   if(!validQty(quantity,available(r)))throw Error("Not enough items remaining.");
   if(r.grants.some(g=>g.status==="pending"))throw Error("A transfer needs GM recovery. Retry it before distributing more.");
   const item=await fromUuid(r.uuid);if(item?.documentName!=="Item"||item.parent||!privateDoc(item))throw Error("Hidden source Item is missing or shared.");
   const grants=Array.from({length:r.identity?quantity:1},()=>({id:foundry.utils.randomID(),actorUuid:actor.uuid,actorName:actor.name,actorImg:safeImg(actor.img),quantity:r.identity?1:quantity,status:"pending",requestId:requestId??null,...(r.identity?{disclosed:normalizeDisclosure(r.disclosed)}:{})}));r.grants.push(...grants);
   await save(doc,r);
   try{for(const g of grants)await finish(doc,r,g,actor,item);}catch(e){try{await refresh(doc,r);}catch{}throw e;}
 }
 async function finish(doc,r,g,actor,item){
   // A persistent intent and receipt avoid duplicate creation on retry after a failed update.
   let copies=list(actor.items).filter(i=>i.getFlag(r.source,KEY)?.grant===g.id);
   if(!copies.length){
     const data=r.identity?hiddenItemData(r.identity,g.disclosed,g.quantity,{}):item.toObject();
     for(const k of ["_id","folder","ownership","_stats","sort","pack","flags"])delete data[k];
     data.flags={[r.source]:{[KEY]:{recovery:r.id,grant:g.id}}};
     data.system={...data.system,number:g.quantity};
     copies=await actor.createEmbeddedDocuments("Item",[data],{renderSheet:false});
     if(!copies?.length)throw Error("Item not created. Retry the pending transfer.");
   }
   g.itemId=copies[0].id;g.status="assigned";if(g.requestId&&r.requests[g.requestId]&&!r.grants.some(x=>x.requestId===g.requestId&&x.status==="pending"))r.requests[g.requestId].status="approved";
   await save(doc,r);await refresh(doc,r);
 }
 async function assign(source,id,uuid,quantity){return serial(async()=>{auth();const {doc,r}=await lookup(source,id);await grant(doc,r,recipient(source,uuid,game.user),quantity);});}
 async function retry(source,id){return serial(async()=>{const {doc,r}=await lookup(source,id),g=r.grants.find(g=>g.status==="pending");if(!g)return refresh(doc,r);const actor=await fromUuid(g.actorUuid),item=await fromUuid(r.uuid);if(!actor||!item||!privateDoc(item))throw Error("Missing recipient or protected source; resolve manually.");await finish(doc,r,g,actor,item);});}
 async function undo(source,id,grantId){return serial(async()=>{
   const {doc,r}=await lookup(source,id),g=r.grants.find(g=>g.id===grantId&&g.status==="assigned");if(!g)throw Error("Assignment no longer available.");
   const actor=await fromUuid(g.actorUuid),item=actor?.items.get(g.itemId);
   if(!item||item.getFlag(r.source,KEY)?.grant!==g.id||Number(item.system?.number)!==g.quantity)throw Error("Item was moved, consumed or changed. Undo unavailable; adjust manually.");
   // Do not reopen availability until the original embedded copy has been deleted.
   await actor.deleteEmbeddedDocuments("Item",[item.id]);g.status="undone";await save(doc,r);await refresh(doc,r);
 });}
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
   const source=[...adapters.keys()].find(s=>message.getFlag(s,"recoveryRequest"));if(!source)return;
   const q=message.getFlag(source,"recoveryRequest"),user=game.users.get(userId);
   // Validate the server-provided creating user against the message author, not a payload field.
   if(!user||user.isGM||message.author?.id!==user.id)return;
   await serial(async()=>{
     const {doc,r}=await lookup(source,q.id);
     if(r.requests[message.id])return;
     try{
       if(mode()==="gm")throw Error("Only the GM may distribute items.");
       const actor=recipient(source,q.uuid,user);if(!validQty(q.quantity,available(r)))throw Error("Requested quantity is unavailable.");
       r.requests[message.id]={userId:user.id,actorUuid:actor.uuid,actorName:actor.name,quantity:q.quantity,status:"pending"};await save(doc,r);
       if(mode()==="free"){await grant(doc,r,actor,q.quantity,message.id);return;}
       await ChatMessage.create({whisper:gmWhisper(),content:"<p><b>Item Claim Request — "+esc(r.name)+" × "+q.quantity+"</b><br>"+esc(actor.name)+"</p>",flags:{[source]:{recoveryApproval:{id:r.id,request:message.id}}}});
     }catch(e){if(!r.requests[message.id]){r.requests[message.id]={status:"denied"};await save(doc,r);}await ChatMessage.create({whisper:[user.id,...gmWhisper()],content:"<p>Item claim: "+esc(e.message)+"</p>"});}
   });
 }
 async function decide(source,id,requestId,accept){return serial(async()=>{
   const {doc,r}=await lookup(source,id),q=r.requests[requestId];if(!q||q.status!=="pending")throw Error("Request is no longer pending.");
   if(accept){const user=game.users.get(q.userId);if(!user||mode()==="gm")throw Error("Player claims are no longer enabled.");await grant(doc,r,recipient(source,q.actorUuid,user),q.quantity,requestId);}
   else {q.status="denied";await save(doc,r);}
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
   auth();const {doc,r}=await lookup(source,id);if(!r.identity)throw Error("No hidden identity is recorded.");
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
 function bindSheet(app,html){
   if(!game.user?.isGM)return;const root=html?.querySelector?html:html?.[0];if(!root)return;
   const actor=app.actor??(app.document?.documentName==="Actor"?app.document:null);
   const embedded=app.item??(app.document?.documentName==="Item"?app.document:null);
   const add=(target,item)=>{if(!target||target.querySelector("[data-sym-identify]"))return;
     for(const source of adapters.keys()){const receipt=item?.getFlag?.(source,KEY);if(!receipt)continue;
       const found=identifyingRows(source).find(x=>x.r.id===receipt.recovery&&x.g?.id===receipt.grant);if(!found)continue;
       const b=button("Manage Item Identification","fa-eye",()=>identifyDialog(source,found.r.id,found.g.id));b.dataset.symIdentify="1";target.append(b);break;}
   };
   if(actor)for(const row of root.querySelectorAll("[data-item-id]")){const item=actor.items.get(row.dataset.itemId);if(item)add(row.querySelector(".item-controls")??row,item);}
   if(embedded?.parent){const target=root.querySelector(".window-header")??root.querySelector("form")??root;add(target,embedded);}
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
     const open=async()=>{if(game.user.isGM){const {r}=await lookup(source,rec.id);const item=await fromUuid(r.uuid);if(!privateDoc(item))throw Error("Protected Item unavailable.");item.sheet?.render(true);}else{
       const safe=root.querySelector("[data-recovery-description]")?.textContent??"";
       await foundry.applications.api.DialogV2.wait({window:{title:title?.textContent??"Recovered Item"},content:"<p>"+esc(safe)+"</p>",buttons:[{action:"close",label:"Close"}],rejectClose:false});}};
     if(title){title.onclick=e=>{e.preventDefault();e.stopPropagation();withError(open);};title.title="Click to View Item"+(allowed?" • Drag to Character Sheet":"");}
     if(allowed){
       const act=()=>{const actors=game.user.isGM?roster(source):list(game.actors).filter(a=>a.isOwner&&!a.isToken);return choose(game.user.isGM?"Assign Item":"Claim Item",actors,max).then(sel=>sel&&request(source,rec.id,sel.uuid,sel.quantity));};
       const assignButton=button(game.user.isGM?"Assign Item":"Claim Item","fa-user-plus",act);line.append(assignButton);
       const drag=document.createElement("span");drag.innerHTML='<i class="fa-solid fa-grip-vertical"></i>';drag.title="Drag to Character Sheet";drag.style.cursor="grab";drag.setAttribute("data-recovery-handle","true");line.append(drag);
       for(const el of [drag,title,...root.querySelectorAll("[data-recovery-art]")].filter(Boolean)){el.draggable=true;el.addEventListener("dragstart",e=>{e.stopPropagation();e.dataTransfer.setData("text/plain",JSON.stringify({type:"Item",symbaroumRecoveryV2:{source,id:rec.id,max}}));e.dataTransfer.effectAllowed="copy";});if(el!==drag&&el!==title)el.onclick=e=>{e.preventDefault();e.stopPropagation();withError(open);};}
     }
     const hint=root.querySelector("[data-recovery-hint]");if(hint)hint.textContent= max<=0?"No remaining Items available.":game.user.isGM?({gm:"Awaiting GM distribution.",approval:"Players may claim with GM approval.",free:"Players may claim freely."}[modeNow]):({gm:"Awaiting GM distribution.",approval:"Drag to Character Sheet to Request Item.",free:"Drag to Character Sheet to Claim Item."}[modeNow]);
     if(game.user.isGM){
       line.append(button("Open Item Journal","fa-book-open",async()=>{const {r}=await lookup(source,rec.id),item=await fromUuid(r.uuid),j= item?.getFlag(source,"identityJournal");if(j){const doc=await fromUuid(j);if(privateDoc(doc))doc.sheet?.render(true);return;}const cid=item?.getFlag(source,"cardId");const api=game.modules.get(source)?.api;if(cid&&api?.pageFor){const p=await api.pageFor(cid);p.parent?.sheet?.render(true,{pageId:p.id});}}));
       const privateRecord=findRecord(source,((list(game.journal).find(j=>j.getFlag(source,KEY)===true)?.getFlag(source,"recoveries")??{})[rec.id])?.key);
       if(privateRecord?.identity)line.append(button("Manage Item Identification","fa-eye",()=>identifyDialog(source,rec.id)));
     }
     if(game.user.isGM){line.append(button("Manage / Undo Assignment","fa-gear",async()=>{const {r}=await lookup(source,rec.id);if(r.grants.some(g=>g.status==="pending"))return retry(source,rec.id);const gs=r.grants.filter(g=>g.status==="assigned");if(!gs.length)throw Error("No assigned items.");const result=await foundry.applications.api.DialogV2.wait({window:{title:"Undo assignment"},content:'<form><select name="grant">'+gs.map(g=>'<option value="'+esc(g.id)+'">'+esc(g.actorName)+' × '+g.quantity+'</option>').join("")+'</select></form>',buttons:[{action:"undo",label:"Remove from inventory",callback:(_e,b)=>b.form.elements.grant.value},{action:"cancel",label:"Cancel",callback:()=>null}],rejectClose:false});if(result)await undo(source,rec.id,result); }));}
   }
 }
 function drop(actor,_sheet,data){
 const source=data?.symbaroumSourceReward;if(source&&adapters.has(source.source)){withError(async()=>{auth();const spec=await adapter(source.source).sourceReward?.(source.uuid);if(!spec)throw Error("That reward is not available in the current encounter phase.");recipient(source.source,actor.uuid,game.user);let r=findRecord(source.source,spec.key);if(!r){const ok=await foundry.applications.api.DialogV2.confirm({window:{title:"Reveal and assign reward?"},content:"<p>Reveal this reward to players and assign one copy to "+esc(actor.name)+"?</p>",rejectClose:false});if(!ok)return;await reveal(source.source,spec);r=findRecord(source.source,spec.key);}if(!r)throw Error("Recovery unavailable.");const max=available(r);if(!max)throw Error("Reward already distributed.");const sel=await choose("Assign Reward",[actor],max,actor.uuid);if(sel)await assign(source.source,r.id,actor.uuid,sel.quantity);});return false;}
 const r=data?.symbaroumRecoveryV2??data?.symbaroumRecovery;if(!r||!adapters.has(r.source))return;withError(async()=>{if(!game.user.isGM&&mode()==="gm")throw Error("Only the GM can distribute items.");if(!game.user.isGM&&!actor.isOwner)throw Error("You must own that character.");const sel=await choose("Distribute Item",[actor],Math.max(1,Math.min(100,Number(r.max)||1)),actor.uuid);if(sel)await request(r.source,r.id,sel.uuid,sel.quantity);});return false;}
 function register(source,a){
   adapters.set(source,a);
   Hooks.once("init",()=>game.settings.register(source,MODE,{scope:"world",config:source===AC||!game.modules.get(AC)?.active,name:"Item Distribution",hint:"Shared when Adventure Console is installed; change there. Hidden source Items are never shared.",type:String,choices:{gm:"GM assigns",approval:"Players claim with GM approval",free:"Players claim freely"},default:"gm"}));
 }
 return {register,reveal,assign,request,undo,retry,bind,drop,process,mode,findRecord,openLedger,review,chooseMode,openIdentification,identifyDialog,disclose,bindSheet,setMode:async v=>{auth();if(modes.includes(v))await game.settings.set(owner(),MODE,v);}};
})();
export function recoveryHTML(r){
 const row=(r.assignments??[]).map(a=>'<div style="display:flex;gap:4px;align-items:center">'+(a.img?'<img src="'+esc(a.img)+'" style="width:20px;height:20px;object-fit:cover;border:0">':"")+'<span>Assigned to '+esc(a.name)+' × '+a.quantity+'</span></div>').join("");
 const title='<a data-recovery-title style="text-decoration:underline;cursor:pointer">'+esc(r.title)+'</a>';
 const body=cardSection("Item Recovery","art","Artwork",r.img?'<img data-recovery-art src="'+esc(r.img)+'" alt="" style="width:100%;max-height:160px;object-fit:contain">':"")+(r.description?'<div data-recovery-description style="padding:3px">'+(r.description.startsWith("<p>")?r.description:esc(r.description))+'</div>':"")+cardSection("Item Recovery","Assignments","Assignments",row);
 return '<div style="border:1px solid #665078;border-radius:4px;overflow:hidden"><details open data-sym-card="Item Recovery" data-sym-section="body"><summary style="background:#665078;color:white;padding:4px;cursor:pointer"><b>Item Recovery</b><span style="float:right">'+r.remaining+' of '+r.quantity+' available</span><div>'+title+'</div><div style="font-size:11px">'+esc(r.context)+'</div>'+(r.discoverer?'<div style="font-size:11px">Discovered by '+esc(r.discoverer)+'</div>':"")+'</summary>'+body+'</details><div data-recovery-controls data-remaining="'+(r.pending?0:r.remaining)+'" style="display:flex;gap:3px;align-items:center;padding:3px"></div><small data-recovery-hint></small>'+(r.pending?'<div>Transfer pending — GM retry required</div>':"")+'</div>';

}
export const recovery=registry;
export function registerRecovery(source,adapter){registry.register(source,adapter);if(!globalThis[Symbol.for("symbaroum.recovery.hooks.v2")]){globalThis[Symbol.for("symbaroum.recovery.hooks.v2")]=true;Hooks.on("renderChatMessageHTML",(m,h)=>registry.bind(m,h));for(const hook of ["renderActorSheet","renderActorSheetV2","renderItemSheet","renderItemSheetV2","renderApplicationV2"])Hooks.on(hook,(app,html)=>registry.bindSheet(app,html));Hooks.on("dropActorSheetData",(a,s,d)=>registry.drop(a,s,d));Hooks.on("createChatMessage",(m,_o,u)=>registry.process(m,u).catch(e=>console.warn("Recovery request rejected",e)));}}
export {validQty,privateDoc};

export function itemSettingsHTML(){let value="gm";try{value=recovery.mode();}catch{}return '<div data-sym-items style="display:flex;align-items:center;gap:4px"><label style="flex:1;display:flex;align-items:center;gap:4px">Distribution Mode <select data-sym-distribution style="flex:1">'+[["gm","GM assigns"],["approval","GM approval"],["free","Players claim"]].map(([v,l])=>'<option value="'+v+'" '+(value===v?'selected':'')+'>'+l+'</option>').join("")+'</select></label><button type="button" data-sym-recovery-history title="Open Item Recovery History" aria-label="Open Item Recovery History" style="width:28px;flex:none"><i class="fa-solid fa-clock-rotate-left"></i></button></div>';}
export function bindItemSettings(root,source){for(const box of root.querySelectorAll?.("[data-sym-items]")||[]){if(box.dataset.bound)continue;box.dataset.bound="1";box.querySelector("[data-sym-distribution]").addEventListener("change",async e=>{try{await recovery.setMode(e.target.value);}catch(err){ui.notifications.warn(err.message);e.target.value=recovery.mode();}});box.querySelector("[data-sym-recovery-history]").addEventListener("click",e=>{e.preventDefault();e.stopPropagation();recovery.openLedger(source).catch(err=>ui.notifications.warn(err.message));});}}
