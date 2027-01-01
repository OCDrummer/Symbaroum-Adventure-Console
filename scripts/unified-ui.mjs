// Shared visual/state contracts for both independent modules.
export const UI_AC="symbaroum-adventure-console",UI_EC="symbaroum-encounter-console";
const escapeUI=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uiShared=globalThis[Symbol.for("symbaroum.unified-ui.v1")]??={day:null};
globalThis[Symbol.for("symbaroum.unified-ui.v1")]=uiShared;
export function countsFor(context={}){const n=v=>Number.isSafeInteger(v)&&v>=0?v:0;const c=context.dayCounts;return c?{travel:n(c.travel),exploration:n(c.exploration),downtime:n(c.downtime)}:{travel:0,exploration:0,downtime:Math.max(0,n(context.day)-1)};}
export function dayText(context){const c=countsFor(context);return "Travel Days: "+c.travel+" · Search Days: "+c.exploration+" · Downtime Days: "+c.downtime;}
export function dayBusy(){return !!uiShared.day;}
export async function withDayLock(source,expected,fn){
 if(uiShared.day)return false;
 const ticket={source,expected};uiShared.day=ticket;
 try{globalThis.Hooks?.callAll?.("symbaroumDayBusyChanged",true);return await fn(ticket);}
 finally{if(uiShared.day===ticket){uiShared.day=null;globalThis.Hooks?.callAll?.("symbaroumDayBusyChanged",false);}}
}
export function dayTicketValid(ticket){return !!ticket&&uiShared.day===ticket;}
export function clampWindow(p={},viewport={width:globalThis.innerWidth||1280,height:globalThis.innerHeight||900}){
 const maxW=Math.max(100,viewport.width-16),maxH=Math.max(100,viewport.height-24);
 const w=Math.min(maxW,Math.max(Math.min(320,maxW),Number.isFinite(p.width)?p.width:620));
 const h=Math.min(maxH,Math.max(Math.min(100,maxH),Number.isFinite(p.height)?p.height:Math.min(740,maxH)));
 return {width:w,height:h,left:Math.max(0,Math.min(maxW-w,Number.isFinite(p.left)?p.left:(maxW-w)/2)),top:Math.max(0,Math.min(maxH-h,Number.isFinite(p.top)?p.top:12))};
}
const uiKey=(source,key)=>"symbaroum.console."+game.world?.id+"."+game.user?.id+"."+source+"."+key;
export function readUI(source,key){try{return JSON.parse(localStorage.getItem(uiKey(source,key))||"null");}catch{return null;}}
export function writeUI(source,key,value){try{localStorage.setItem(uiKey(source,key),JSON.stringify(value));}catch{}}
// Keep the original anchor and width; cap height at the space below that anchor.
export function fitWindowGeometry(rect,naturalHeight,viewport={width:globalThis.innerWidth||1280,height:globalThis.innerHeight||900}){
 const top=Math.max(0,Math.min(rect.top,Math.max(0,viewport.height-100)));
 const available=Math.max(100,viewport.height-top-24);
 return {width:rect.width,left:rect.left,top,height:Math.min(available,Math.max(100,Math.ceil(naturalHeight)))};
}
// The bottom-right drag may make content wrap at a different width. First
// resolve the anchored width, then cap the requested height at the newly
// measured natural height and available screen space.
export function dragWindowGeometry(rect,dx,dy,naturalHeight,viewport={width:globalThis.innerWidth||1280,height:globalThis.innerHeight||900}){
 const maxW=Math.max(100,viewport.width-rect.left-16);
 const width=Math.min(maxW,Math.max(Math.min(320,maxW),Math.round(rect.width+dx)));
 const cap=fitWindowGeometry({left:rect.left,top:rect.top,width},naturalHeight,viewport);
 return {...cap,height:Math.min(cap.height,Math.max(100,Math.round(rect.height+dy)))};
}
export function measureWindow(win){
 // Remove the viewport constraint temporarily, including the active encounter's
 // nested flex/scroll region. Restore all styles and scroll before positioning.
 const content=win.querySelector(".window-content");if(!content)return null;
 const scrolls=[content,...content.querySelectorAll(".sec-active-scroll")].map(el=>[el,el.scrollTop]);
 const prev=win.style.height, max=win.style.maxHeight;
 win.dataset.symMeasuring="1";win.style.height="auto";win.style.maxHeight="none";
 try{return Math.ceil(win.getBoundingClientRect().height);}
 finally{win.style.height=prev;win.style.maxHeight=max;delete win.dataset.symMeasuring;for(const [el,y] of scrolls)el.scrollTop=y;}
}
export function rememberWindow(root,source,app){
 const win=root.closest?.(".window-app");if(!win||win.dataset.symWindowBound)return;win.dataset.symWindowBound="1";
 const saved=readUI(source,"window");const set=p=>{
   if(typeof app.setPosition==="function"){
     app.setPosition(p);
     // Legacy Dialog is created with height:"auto"; some versions of its
     // native position setter retain that intrinsic height. Our explicit
     // bounded height must also work when the user requests a shorter window.
     if(Number.isFinite(p.height)&&Math.abs(win.getBoundingClientRect().height-p.height)>=1){
       win.style.height=p.height+"px";
       if(app.position&&Math.abs(win.getBoundingClientRect().height-p.height)<1)app.position.height=p.height;
     }
   }else Object.assign(win.style,Object.fromEntries(Object.entries(p).map(([k,v])=>[k,v+"px"])));
 };
 if(saved)set(clampWindow(saved));
 let timer,manual=false,resizeStart=null,tab=null,frame=0,openingSound=null;
 const sectionState=new WeakMap();
 const content=()=>win.querySelector(".window-content");
 // Snapshot rendered sections without mistaking their initial open attributes for
 // GM interaction. The Encounter Console replaces its inner DOM on rerenders.
 const seedSections=()=>{for(const d of content()?.querySelectorAll("details")??[])if(!sectionState.has(d))sectionState.set(d,d.open);};
 const soundSelector='details[data-section="soundSettings"],details[data-section="sound-settings"]';
 const revealSound=section=>{
   const scroller=content();if(!scroller||!section?.isConnected||!section.open||!section.getClientRects().length)return;
   const box=scroller.getBoundingClientRect(),r=section.getBoundingClientRect();
   const top=box.top+scroller.clientTop+4,bottom=top+scroller.clientHeight-8;
   // Only scroll the application, never the Foundry page. If the section is
   // taller than the available area, prioritize its header and master switch.
   if(r.height>bottom-top||r.top<top)scroller.scrollTop+=r.top-top;
   else if(r.bottom>bottom)scroller.scrollTop+=r.bottom-bottom;
 };
 const save=()=>{if(!win.isConnected)return;const r=win.getBoundingClientRect();if(r.width>100&&r.height>=100)writeUI(source,"window",{width:r.width,height:r.height,left:r.left,top:r.top});};
 const fit=(anchor=win.getBoundingClientRect())=>{if(!win.isConnected||app._minimized)return;const natural=measureWindow(win);if(!natural)return;const target=fitWindowGeometry(anchor,natural);const r=win.getBoundingClientRect();if(["width","height","left","top"].some(k=>Math.abs(r[k]-target[k])>=1))set(target);save();};
 const scheduleFit=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const sound=openingSound;openingSound=null;if(!manual){fit();if(sound)revealSound(sound);}});};
 const onTab=next=>{seedSections();const first=tab===null,changed=tab!==next;tab=next;if(!changed)return;openingSound=null;cancelAnimationFrame(frame);if(first&&!saved||!first&&displayPreferences(source).autoResize)scheduleFit();};
 // Capture native summary toggles (including keyboard activation) and the
 // programmatic expand/collapse-all actions. Ignore restored open states,
 // hidden tabs, and routine rerenders. Batch simultaneous changes into one fit.
 const summaryClick=e=>{const summary=e.target.closest?.("summary");const d=summary?.parentElement;if(d?.tagName!=="DETAILS"||!content()?.contains(d))return;
   if(!sectionState.has(d))sectionState.set(d,d.open);
   if(d.matches(soundSelector)&&!d.open&&!e.target.closest("button,a,input,select,textarea"))openingSound=d;
 };
 const toggle=e=>{const d=e.target;if(d?.tagName!=="DETAILS"||!content()?.contains(d))return;const old=sectionState.get(d);sectionState.set(d,d.open);
   if(old===undefined||old===d.open||!d.getClientRects().length)return;
   if(!displayPreferences(source).autoResize){if(openingSound===d)openingSound=null;return;}
   scheduleFit();
 };
 seedSections();
 win.addEventListener("click",summaryClick,true);win.addEventListener("toggle",toggle,true);
 // Own the legacy Foundry resize handle in both Dialog and Application.
 // Their native handlers otherwise apply an unrestricted height while dragging
 // (and may not deliver the pointer-up event to the same element). Header
 // movement remains entirely native. Prevent the compatibility mouse event
 // as well so the native draggable cannot race our bounded pointer resize.
 const handleSelector=".window-resizable-handle,.window-resize-handle";
 const suppress=e=>{e.preventDefault();e.stopImmediatePropagation();};
 const down=e=>{
   const handle=e.target.closest?.(handleSelector);
   if(!handle&&!e.target.closest?.(".window-header"))return;
   if(e.button!==undefined&&e.button!==0)return;
   manual=true;openingSound=null;cancelAnimationFrame(frame);clearTimeout(timer);
   resizeStart=null;if(!handle)return;
   suppress(e);
   resizeStart={id:e.pointerId,x:e.clientX,y:e.clientY,rect:win.getBoundingClientRect(),handle,dragged:false};
   try{handle.setPointerCapture?.(e.pointerId);}catch{}
 };
 const mouseDown=e=>{if(resizeStart&&e.target.closest?.(handleSelector))suppress(e);};
 const samePointer=e=>resizeStart&&(resizeStart.id===undefined||resizeStart.id===e.pointerId);
 const applyDrag=e=>{
   const start=resizeStart,dx=e.clientX-start.x,dy=e.clientY-start.y;
   if(!start.dragged&&Math.hypot(dx,dy)<5)return;
   start.dragged=true;
   // Width is applied first, because changing it may change the natural
   // height. No oversized height is passed to the application at any point.
   const prev=win.getBoundingClientRect(),width=dragWindowGeometry(start.rect,dx,dy,Infinity).width;
   if(Math.abs(prev.width-width)>=1)set({width,left:start.rect.left,top:start.rect.top});
   const natural=measureWindow(win);if(!natural)return;
   const target=dragWindowGeometry(start.rect,dx,dy,natural);
   const current=win.getBoundingClientRect();
   if(["width","height","left","top"].some(k=>Math.abs(current[k]-target[k])>=1))set(target);
 };
 const move=e=>{if(!samePointer(e))return;suppress(e);applyDrag(e);};
 const finish=(e,cancelled=false)=>{
   if(resizeStart){
     if(!samePointer(e))return;
     suppress(e);const start=resizeStart;
     if(!cancelled)applyDrag(e);
     resizeStart=null;manual=false;
     try{if(start.handle.hasPointerCapture?.(start.id))start.handle.releasePointerCapture(start.id);}catch{}
     if(!cancelled&&!start.dragged)fit(start.rect);else save();
   }else if(manual){manual=false;timer=setTimeout(save,80);}
 };
 const up=e=>finish(e),cancel=e=>finish(e,true);
 win.addEventListener("pointerdown",down,true);win.addEventListener("mousedown",mouseDown,true);
 globalThis.addEventListener?.("pointermove",move,{capture:true,passive:false});
 globalThis.addEventListener?.("pointerup",up,{capture:true,passive:false});
 globalThis.addEventListener?.("pointercancel",cancel,{capture:true,passive:false});
 const resize=()=>{if(!win.isConnected)return;const r=win.getBoundingClientRect();set(clampWindow({width:r.width,height:r.height,left:r.left,top:r.top}));save();};
 globalThis.addEventListener?.("resize",resize);
 return {save,fit,onTab,reset:()=>{set({width:Math.min(620,(globalThis.innerWidth||1280)-16),left:Math.max(0,((globalThis.innerWidth||1280)-620)/2),top:12});cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>fit());},dispose:()=>{clearTimeout(timer);cancelAnimationFrame(frame);if(win.dataset.symReset!=="1")save();win.removeEventListener("pointerdown",down,true);win.removeEventListener("mousedown",mouseDown,true);win.removeEventListener("click",summaryClick,true);win.removeEventListener("toggle",toggle,true);delete win.dataset.symWindowBound;globalThis.removeEventListener?.("resize",resize);globalThis.removeEventListener?.("pointermove",move,true);globalThis.removeEventListener?.("pointerup",up,true);globalThis.removeEventListener?.("pointercancel",cancel,true);}};
}
export function activeEncounterHTML(info){
 if(!info?.title)return "";
 return '<div class="sym-active-encounter"><button type="button" class="sym-title-link" data-sym-active-encounter title="Open Active Encounter">'+escapeUI(info.title)+'</button><span title="'+escapeUI(info.phaseName)+'">Phase '+escapeUI(info.phase)+' of '+escapeUI(info.total)+'</span></div>';
}
export function installedVersion(source){const version=globalThis.game?.modules?.get(source)?.version;return version?"v"+version:"";}
export function unavailableReason(el,reason){if(!el)return;const old=el.dataset.symOriginalTitle;if(el.disabled){if(old===undefined)el.dataset.symOriginalTitle=el.title||"";el.title=reason||"Unavailable in the current state.";}else if(old!==undefined){el.title=old;delete el.dataset.symOriginalTitle;}}
export const DISPLAY_HELP="Configure how information and artwork are displayed, or restore default interface preferences.";
export function displayPreferences(source){return {themeText:true,artwork:true,autoResize:true,...readUI(source,"display")};}
export function displaySettingsHTML(source){
 const p=displayPreferences(source);
 return '<div data-display-settings style="display:grid;gap:4px"><label title="Display encounter theme names alongside their icons."><input type="checkbox" data-display-theme '+(p.themeText?'checked':'')+'> Show Encounter Theme Text</label><label title="Expand artwork sections in the console and newly generated chat cards. Existing cards retain their saved states."><input type="checkbox" data-display-art '+(p.artwork?'checked':'')+'> Expand Artwork by Default</label><label title="Fit the window height when changing tabs or expanding or collapsing sections, without changing its position or width."><input type="checkbox" data-display-auto '+(p.autoResize?'checked':'')+'> Auto-resize to Content</label><button type="button" data-display-reset title="Restore default interface preferences without affecting campaign data."><i class="fa-solid fa-rotate-left"></i> Reset Display Preferences</button></div>';
}
export function bindDisplaySettings(root,source,{reset,change}={}){
 const box=root.querySelector("[data-display-settings]");if(!box||box.dataset.bound)return;box.dataset.bound="1";
 const update=()=>{writeUI(source,"display",{themeText:box.querySelector("[data-display-theme]").checked,artwork:box.querySelector("[data-display-art]").checked,autoResize:box.querySelector("[data-display-auto]").checked});change?.();};
 box.querySelector("[data-display-theme]").onchange=update;box.querySelector("[data-display-art]").onchange=update;box.querySelector("[data-display-auto]").onchange=update;
 box.querySelector("[data-display-reset]").onclick=async()=>{if(!await foundry.applications.api.DialogV2.confirm({window:{title:"Reset Display Preferences?"},position:{width:360},content:"<p>Restore interface defaults? Campaign data and sound settings are unchanged.</p>",rejectClose:false}))return;writeUI(source,"display",null);writeUI(source,"window",null);await reset?.();};
}
