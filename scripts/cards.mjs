import {bindArtwork,standardizeActionIcons} from "./artwork-share.mjs";
import {displayPreferences,UI_AC,UI_EC} from "./unified-ui.mjs";
import {registerVisibility} from "./chat-visibility.mjs";
// Shared presentation preferences. No document ownership or game state is changed.
export const escapeHTML=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const KEY="symbaroumCardPresentation";
const scope=()=>globalThis.game?.modules?.get("symbaroum-adventure-console")?.active?"symbaroum-adventure-console":"symbaroum-encounter-console";
const storageKey=(source=scope())=>KEY+":"+game.world?.id+":"+game.user?.id+":"+source;
const shared=globalThis[Symbol.for("symbaroum.cards.preferences.v2")]??={cache:new Map(),queue:Promise.resolve()};
globalThis[Symbol.for("symbaroum.cards.preferences.v2")]=shared;
export function cardPreferences(source=scope()){
 const key=storageKey(source);if(shared.cache.has(key))return shared.cache.get(key);
 let saved={};try{saved=JSON.parse(localStorage.getItem(key)||localStorage.getItem(KEY+":"+game.world?.id+":"+game.user?.id)||"{}");}catch{}
 const user=globalThis.game?.user?.getFlag?.(source,KEY)||{};
 const result={remember:true,expanded:true,hidePrivateRolls:true,rollDetailsExpanded:false,states:{},instances:{},defaults:{},...user,...saved,remember:true,hidePrivateRolls:true};
 shared.cache.set(key,result);return result;
}
function save(p,source=scope()){shared.cache.set(storageKey(source),p);try{localStorage.setItem(storageKey(source),JSON.stringify(p));}catch{}if(globalThis.game?.user?.setFlag){const u=game.user;shared.queue=shared.queue.catch(()=>{}).then(()=>u.setFlag(source,KEY,p)).catch(()=>{});}}
const k=(type,section)=>type+"|"+section;
export function openState(type,section,instance=null,source=scope()){
 const p=cardPreferences(source),key=k(type,section);return (p.remember&&instance?p.instances?.[instance]?.open:undefined)??(p.remember?p.states[key]:undefined)??p.defaults[key]??p.defaults[k(type,"*")]??(/^roll details$/i.test(section)?p.rollDetailsExpanded:p.expanded);
}
export function cardSection(type,section,title,body,style=""){
 if(!body)return "";return '<details data-sym-card="'+escapeHTML(type)+'" data-sym-section="'+escapeHTML(section)+'"'+(section==="Roll details"?"":" open")+' style="margin:2px 0;'+style+'"><summary style="cursor:pointer;font-weight:600;padding:3px 4px;overflow-wrap:anywhere">'+title+'</summary><div style="padding:3px 4px;overflow-wrap:anywhere">'+body+'</div></details>';
}
const dayTheme={"Travel Start":["#315a40","#315a40","fa-sun"],"Travel End":["#315a40","#315a40","fa-moon"],"Search Start":["#705239","#705239","fa-magnifying-glass"],"Search End":["#435b53","#779082","fa-flag-checkered"],"Downtime Start":["#745d38","#b39561","fa-campground"],"Downtime":["#485b68","#8193a0","fa-moon"]};
export function compactCard(type,title,body,{color="#594d38",badge="",always="",art="",titleHTML="",headerHTML=""}={}){
 const theme=dayTheme[type];if(theme){color=theme[0];art="";titleHTML='<i class="fa-solid '+theme[2]+'" aria-hidden="true" style="margin-right:5px"></i>'+escapeHTML(String(title).replace(/^[☀☾◆]\s*/u,""));}
 let card= '<div data-sym-root="'+escapeHTML(type)+'" style="border:1px solid '+color+';border-radius:4px;margin:3px 0;font-size:12px;line-height:1.3">'+cardSection(type,"body",'<span style="display:inline-flex;width:calc(100% - 16px);vertical-align:top;align-items:baseline;justify-content:space-between;gap:5px"><span style="min-width:0;overflow-wrap:anywhere">'+(titleHTML||escapeHTML(title))+'</span>'+(badge?' <span style="flex:0 1 auto;font-size:11px;text-align:right;overflow-wrap:anywhere">'+escapeHTML(badge)+'</span>':"")+'</span>'+headerHTML, (art?cardSection(type,"art","Artwork",'<img src="'+escapeHTML(art)+'" alt="" loading="lazy" style="width:100%;max-height:210px;object-fit:cover">'):"")+body,"color:inherit;")+(always?'<div style="padding:3px 5px;border-top:1px solid '+color+'">'+always+'</div>':"")+'</div>';
 return card.replace('cursor:pointer;font-weight:600;padding:3px 4px;', 'cursor:pointer;font-weight:700;padding:7px 5px;background:linear-gradient(110deg,'+color+','+(theme?.[1]??color)+');color:#fff;border-bottom:1px solid '+color+';');
}
export function secondaryResult(label,passed,tooltip,consequence=""){
 return '<div data-sym-secondary="true" title="'+escapeHTML(tooltip)+'" style="display:flex;align-items:center;gap:4px;color:'+(passed?'#315a40':'#865025')+';font-weight:600;padding:2px 3px"><i class="fas '+(passed?'fa-check-circle':'fa-times-circle')+'" aria-hidden="true"></i>'+escapeHTML(label)+' · '+(passed?'Passed':'Failed')+(consequence?' · '+escapeHTML(consequence):'')+'</div>';
}
// A normal whisper without embedded Roll documents does not create Foundry's hidden-dice placeholders.
export function consolePrivateRolls(content,rolls){
 const list=(Array.isArray(rolls)?rolls:[rolls]).flat().filter(Boolean);
 if(!list.length)return {content};
 // Always suppress GM-only hidden-dice placeholders.
 const detail=list.map(r=>escapeHTML(r.formula??'Roll')+' = '+escapeHTML(r.total??'—')).join(' · ');
 return {content:content+cardSection("Result","Roll details","Roll Details",detail)};
}
export function cardArtwork(type,img){return img?cardSection(type,"art","Artwork",'<img src="'+escapeHTML(img)+'" alt="" loading="lazy" style="width:100%;max-height:220px;object-fit:cover">'):"";}
const controls='button,input,select,textarea,[data-ac-reveal],[data-recovery-controls]';
// Upgrade nested sections of generated cards without hiding warnings or action controls.
export function decorateCardHTML(html,type="Result"){
 if(typeof document==="undefined"||!document.createElement)return html;
 const template=document.createElement("template");template.innerHTML=html;
 if(!template.content?.querySelectorAll)return html;
 const root=template.content;
 const critical=/ABOMINATION THRESHOLD|CORRUPTION THRESHOLD|DEATH TEST|IMMEDIATE GM INTERVENTION/i.test(root.textContent||"");
 for(const [i,d] of [...root.querySelectorAll("details")].entries()){
  if(d.dataset.symCard){if(critical)d.removeAttribute("data-sym-card");continue;}
  if(d.querySelector(controls)||critical){d.open=true;continue;}
  d.dataset.symCard=type;d.dataset.symSection=(d.querySelector("summary")?.textContent||"Section "+i).trim().replace(/\s+/g," ").slice(0,70);d.open=true;
 }
 if(!critical)for(const h of [...root.querySelectorAll("h3,h4")]){
  if(h.closest("summary")||h.nextElementSibling?.matches("details[data-sym-card]"))continue;
  const nodes=[];for(let n=h.nextSibling;n;n=n.nextSibling){if(n.nodeType===1&&(n.matches("h3,h4")||n.matches(controls)||n.querySelector(controls)))break;nodes.push(n);}
  if(!nodes.length||!nodes.some(n=>n.textContent?.trim()||n.nodeType===1))continue;
  const d=document.createElement("details"),sum=document.createElement("summary");d.dataset.symCard=type;d.dataset.symSection=h.textContent.trim().slice(0,70);d.open=true;sum.textContent=h.textContent;d.append(sum);h.replaceWith(d);for(const n of nodes)d.append(n);
 }
 return template.innerHTML;
}
let updating=false;
function applyStates(root=document){if(!globalThis.game?.user)return;updating=true;try{for(const d of root.querySelectorAll?.("details[data-sym-card]")||[]){const section=d.dataset.symSection,source=d.dataset.symSource??scope();const p=cardPreferences(source);const instance=p.instances?.[d.dataset.symInstance],key=k(d.dataset.symCard,section);d.open=instance?.open??p.states[key]??p.defaults[key]??p.defaults[k(d.dataset.symCard,"*")]??(d.dataset.symDefault==="closed"?false:undefined)??((section==="art"||/^artwork$/i.test(section))?(typeof displayPreferences==="function"?displayPreferences(source).artwork:true):openState(d.dataset.symCard,section,d.dataset.symInstance,source));}}finally{updating=false;}}
export function bindCards(root,messageId=null,source=null){
 if(!globalThis.game?.user||!root?.querySelectorAll)return;
 const managed=root.querySelector("[data-sym-card],[data-recovery-root],[data-sym-root],[data-ac-card]");
 if(!managed)return;
 source??=root.dataset.symSource??scope();root.dataset.symSource=source;
 // Legacy and dynamically inserted sections use the same independent state keys.
 const occurrences=new Map();
 const content=root.querySelector(".message-content")??root;
 const native=[...root.querySelectorAll(".dice-roll")].filter(el=>!el.closest("details")&&!el.closest("[data-native-roll-footer]"));
 if(native.length){
  const footer=document.createElement("details");footer.dataset.symCard="Result";footer.dataset.symSection="Roll details";footer.dataset.nativeRollFooter="1";const summary=document.createElement("summary");summary.textContent="Roll Details";footer.append(summary);for(const el of native)footer.append(el);content.append(footer);
 }
 for(const [i,d] of [...root.querySelectorAll("details")].entries()){
  const aggregateOwner=d.closest?.("[data-sym-aggregate-items] > [data-recovery-id]");if(aggregateOwner&&aggregateOwner!==root&&!aggregateOwner.contains(root))continue;
  const summary=d.querySelector(":scope > summary");if(!summary)continue;d.dataset.symSource=source;
  d.dataset.symCard ||= d.parentElement?.closest("details[data-sym-card]")?.dataset.symCard??"Result";
  d.dataset.symSection ||= /^roll details$/i.test(summary.textContent.trim())?"Roll details":summary.textContent.trim().replace(/\s+/g," ").slice(0,70)||"Section";
  const part=k(d.dataset.symCard,d.dataset.symSection),parent=d.parentElement?.closest("details[data-sym-instance]")?.dataset.symInstance??messageId??"local";
  const base=parent+":"+part,count=occurrences.get(base)??0;occurrences.set(base,count+1);
  if(messageId){
   const old=messageId+":"+i+":"+part;
   const stable=base+":"+count;
   const p=cardPreferences(source);
   if(!p.instances[stable]&&p.instances[old])p.instances[stable]=p.instances[old];
   d.dataset.symInstance=stable;
  }
  if(d.dataset.symBound)continue;d.dataset.symBound="1";
  summary.addEventListener("click",e=>{
   if(e.target.closest("a,button,input,select"))return;
   if(updating||!cardPreferences(source).remember||!d.dataset.symInstance)return;
   e.preventDefault();const p=cardPreferences(source),instances={...p.instances,[d.dataset.symInstance]:{open:!d.open,type:d.dataset.symCard,section:d.dataset.symSection,source}};
   save({...p,instances},source);d.open=!d.open;
  });
 }
 if(typeof bindArtwork==="function")bindArtwork(root);if(typeof standardizeActionIcons==="function")standardizeActionIcons(root);applyStates(root);
}
const MANAGED_CHAT="[data-sym-card],[data-recovery-root],[data-sym-root],[data-ac-card]";
const CHAT_ROWS=".chat-message[data-message-id],[data-sym-managed-chat][data-message-id]";
// Native deletion is authoritative. Reconcile only rendered module-owned
// chat rows whose document is gone; never delete world documents or history.
export function reconcileManagedChatRows(root,messages,{known=new Set(),deleted=new Set(),clear=false}={}){
 if(!root?.querySelectorAll||typeof messages?.get!=="function")return 0;
 let removed=0;
 for(const row of root.querySelectorAll(CHAT_ROWS)){
  const id=row.dataset.messageId;
  if(!id||!(row.dataset.symManagedChat==="1"||row.querySelector?.(MANAGED_CHAT)))continue;
  if(messages.get(id)){known.add(id);continue;}
  if(!clear&&!deleted.has(id)&&!known.has(id))continue;
  row.remove();known.delete(id);removed++;
 }
 return removed;
}
function installChatReconciliation(){
 const known=new Set(),deleted=new Set(),observed=new WeakSet();
 let timer=null,followup=null,clear=false;
 const reconcile=()=>{
  timer=null;
  reconcileManagedChatRows(globalThis.document,globalThis.game?.messages,{known,deleted,clear});
  clear=false;
  if(deleted.size>512)deleted.clear();
 };
 const schedule=()=>{if(timer===null)timer=setTimeout(reconcile,0);};
 const observe=()=>{
  if(typeof MutationObserver!=="function")return;
  for(const log of globalThis.document?.querySelectorAll?.("#chat-log,.chat-log")??[]){
   if(observed.has(log))continue;observed.add(log);
   new MutationObserver(schedule).observe(log,{childList:true});
  }
 };
 Hooks.on("deleteChatMessage",(message,options)=>{
  if(message?.id)deleted.add(message.id);
  if(options?.deleteAll)clear=true;
  schedule();
  // A deferred native render can race the first cleanup on another client.
  if(followup===null)followup=setTimeout(()=>{followup=null;schedule();},50);
 });
 for(const hook of ["renderChatLog","renderChatLogV2","renderChatPopout"])Hooks.on(hook,()=>{observe();schedule();});
 Hooks.once("ready",()=>{observe();schedule();});
 return (message,root)=>{
  if(!root?.querySelector?.(MANAGED_CHAT))return;
  const row=root.closest?.(".chat-message[data-message-id]")??(root.dataset?.messageId===message.id?root:null);
  if(row?.dataset)row.dataset.symManagedChat="1";
  if(game.messages?.get?.(message.id))known.add(message.id);
  observe();schedule();
 };
}
export function registerCards(){
 registerVisibility();
 if(globalThis.__symbaroumSharedCards)return;globalThis.__symbaroumSharedCards=true;
 const trackChat=installChatReconciliation();
 const journal=(app,html)=>{const root=html?.[0]??html,doc=app.document??app.object,entry=doc?.documentName==="JournalEntryPage"?doc.parent:doc;if(!root?.querySelectorAll||!entry||![UI_AC,UI_EC].some(ns=>entry.flags?.[ns]||doc?.flags?.[ns]))return;root.classList?.add("sym-managed-journal");bindArtwork(root);standardizeActionIcons(root);};
 Hooks.on("renderJournalSheet",journal);Hooks.on("renderJournalEntrySheet",journal);
 Hooks.on("renderChatMessageHTML",(message,html)=>{const root=html?.[0]??html;queueMicrotask(()=>{trackChat(message,root);bindCards(root,message.id,message.flags?.[UI_EC]?UI_EC:message.flags?.[UI_AC]?UI_AC:/Encounter (Started|Phase|Completed|Suspended|Resumed|Abandoned)|Read Aloud/.test(root?.querySelector?.("[data-sym-root]")?.dataset.symRoot??"")?UI_EC:scope());});});
}
export const CARD_TYPES=["Travel Start","Travel End","Search Start","Search End","Downtime Start","Downtime","Orientation","Stationary Discreet","Failed Searches","Encounter","Ruin","Misfortune","Terrain","Find","Condition","Corruption","Stigma","Transformation","Encounter Started","Encounter Suspended","Encounter Resumed","Encounter Completed","Encounter Abandoned","Encounter Phase","Read Aloud","Revealed Card","Item Recovery","Item Claim","Identification","Result"];
export function cardSettingsHTML(types=CARD_TYPES){
 const p=cardPreferences();return '<div data-sym-settings style="display:grid;gap:4px;font-size:12px"><div style="display:flex;align-items:center;justify-content:space-between;gap:4px"><label><input type="checkbox" data-sym-remember '+(p.remember?"checked":"")+'> Remember card states</label><label><input type="checkbox" data-sym-default '+(p.expanded?"checked":"")+'> Expanded by default</label></div><label title="Prevent hidden GM console dice messages from appearing in player chat"><input type="checkbox" data-sym-private '+(p.hidePrivateRolls?"checked":"")+'> Suppress private roll placeholders</label><div style="display:flex;gap:4px"><button type="button" data-sym-all="expand" title="Expand every card section">Expand All</button><button type="button" data-sym-all="collapse" title="Collapse every card section">Collapse All</button><button type="button" data-sym-all="reset" title="Restore expanded defaults">Restore Defaults</button></div><div style="display:flex;gap:4px"><select data-sym-type style="flex:1">'+types.map(t=>'<option>'+escapeHTML(t)+'</option>').join("")+'</select><select data-sym-part><option value="*">All Sections</option><option value="body">Card Body</option><option value="art">Artwork</option><option value="Roll details">Roll Details</option></select><select data-sym-value><option value="inherit">Default</option><option value="open">Expanded</option><option value="closed">Collapsed</option></select></div></div>';
}
export function bindCardSettings(root){
 for(const box of root.querySelectorAll?.("[data-sym-settings]")||[]){
 if(box.dataset.bound)continue;box.dataset.bound="1";
 const q=s=>box.querySelector(s),sync=()=>{const p=cardPreferences(),val=p.defaults[k(q("[data-sym-type]").value,q("[data-sym-part]").value)];q("[data-sym-value]").value=val===undefined?"inherit":val?"open":"closed";q("[data-sym-remember]").checked=p.remember;q("[data-sym-default]").checked=p.expanded;const privateRolls=q("[data-sym-private]");if(privateRolls)privateRolls.checked=p.hidePrivateRolls;};
 box.addEventListener("change",e=>{const p=cardPreferences(),el=e.target;if(el.matches("[data-sym-remember]"))save({...p,remember:el.checked});else if(el.matches("[data-sym-default]"))save({...p,expanded:el.checked});else if(el.matches("[data-sym-private]"))save({...p,hidePrivateRolls:el.checked});else if(el.matches("[data-sym-value]")){const key=k(q("[data-sym-type]").value,q("[data-sym-part]").value),defaults={...p.defaults},states={...p.states};if(el.value==="inherit")delete defaults[key];else defaults[key]=el.value==="open";for(const x of Object.keys(states))if(x===key||key.endsWith("|*")&&x.startsWith(key.slice(0,-1)))delete states[x];const instances={...p.instances};for(const [x,v] of Object.entries(instances))if(k(v.type,v.section)===key||key.endsWith("|*")&&k(v.type,v.section).startsWith(key.slice(0,-1)))delete instances[x];save({...p,defaults,states,instances});}sync();applyStates();});
 box.addEventListener("click",e=>{const b=e.target.closest("[data-sym-all]");if(!b)return;e.preventDefault();const p=cardPreferences();save({...p,expanded:b.dataset.symAll!=="collapse",rollDetailsExpanded:b.dataset.symAll==="expand",defaults:{},states:{},instances:{}});sync();applyStates();});sync();
 }
}


export function resetCardDisplay(source){save({remember:true,expanded:true,hidePrivateRolls:true,rollDetailsExpanded:false,states:{},instances:{},defaults:{}},source);applyStates();}
