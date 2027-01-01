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
 const saved=readUI(source,"window");const set=p=>{if(typeof app.setPosition==="function")app.setPosition(p);else Object.assign(win.style,Object.fromEntries(Object.entries(p).map(([k,v])=>[k,v+"px"])));};
 if(saved)set(clampWindow(saved));
 let timer,manual=false,resizeStart=null,tab=null,frame=0;
 const save=()=>{if(!win.isConnected)return;const r=win.getBoundingClientRect();if(r.width>100&&r.height>=100)writeUI(source,"window",{width:r.width,height:r.height,left:r.left,top:r.top});};
 const fit=(anchor=win.getBoundingClientRect())=>{if(!win.isConnected||app._minimized)return;const natural=measureWindow(win);if(!natural)return;const target=fitWindowGeometry(anchor,natural);const r=win.getBoundingClientRect();if(["width","height","left","top"].some(k=>Math.abs(r[k]-target[k])>=1))set(target);save();};
 const onTab=next=>{const first=tab===null,changed=tab!==next;tab=next;if(!changed)return;cancelAnimationFrame(frame);if(first&&!saved||!first&&displayPreferences(source).autoResize)frame=requestAnimationFrame(()=>{if(!manual)fit();});};
 const down=e=>{if(!e.target.closest?.(".window-header,.window-resizable-handle"))return;manual=true;cancelAnimationFrame(frame);clearTimeout(timer);resizeStart=e.target.closest?.(".window-resizable-handle")?{x:e.clientX,y:e.clientY,rect:win.getBoundingClientRect()}:null;};
 const up=e=>{if(!manual)return;manual=false;const start=resizeStart;resizeStart=null;const clicked=start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<5;timer=setTimeout(()=>{if(clicked)fit(start.rect);else if(start){const r=win.getBoundingClientRect(),natural=measureWindow(win);if(natural&&r.height>natural)fit({width:r.width,height:r.height,left:start.rect.left,top:start.rect.top});else save();}else save();},80);};
 win.addEventListener("pointerdown",down,true);globalThis.addEventListener?.("pointerup",up,{passive:true,capture:true});
 const resize=()=>{if(!win.isConnected)return;const r=win.getBoundingClientRect();set(clampWindow({width:r.width,height:r.height,left:r.left,top:r.top}));save();};
 globalThis.addEventListener?.("resize",resize);
 return {save,fit,onTab,reset:()=>{set({width:Math.min(620,(globalThis.innerWidth||1280)-16),left:Math.max(0,((globalThis.innerWidth||1280)-620)/2),top:12});cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>fit());},dispose:()=>{clearTimeout(timer);cancelAnimationFrame(frame);if(win.dataset.symReset!=="1")save();win.removeEventListener("pointerdown",down,true);delete win.dataset.symWindowBound;globalThis.removeEventListener?.("resize",resize);globalThis.removeEventListener?.("pointerup",up,true);}};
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
 return '<div data-display-settings style="display:grid;gap:4px"><label title="Display encounter theme names alongside their icons."><input type="checkbox" data-display-theme '+(p.themeText?'checked':'')+'> Show Encounter Theme Text</label><label title="Expand artwork sections in the console and newly generated chat cards. Existing cards retain their saved states."><input type="checkbox" data-display-art '+(p.artwork?'checked':'')+'> Expand Artwork by Default</label><label title="Fit the window height to the selected tab without changing its position or width."><input type="checkbox" data-display-auto '+(p.autoResize?'checked':'')+'> Auto-resize on Tab Change</label><button type="button" data-display-reset title="Restore default interface preferences without affecting campaign data."><i class="fa-solid fa-rotate-left"></i> Reset Display Preferences</button></div>';
}
export function bindDisplaySettings(root,source,{reset,change}={}){
 const box=root.querySelector("[data-display-settings]");if(!box||box.dataset.bound)return;box.dataset.bound="1";
 const update=()=>{writeUI(source,"display",{themeText:box.querySelector("[data-display-theme]").checked,artwork:box.querySelector("[data-display-art]").checked,autoResize:box.querySelector("[data-display-auto]").checked});change?.();};
 box.querySelector("[data-display-theme]").onchange=update;box.querySelector("[data-display-art]").onchange=update;box.querySelector("[data-display-auto]").onchange=update;
 box.querySelector("[data-display-reset]").onclick=async()=>{if(!await foundry.applications.api.DialogV2.confirm({window:{title:"Reset Display Preferences?"},position:{width:360},content:"<p>Restore interface defaults? Campaign data and sound settings are unchanged.</p>",rejectClose:false}))return;writeUI(source,"display",null);writeUI(source,"window",null);await reset?.();};
}
