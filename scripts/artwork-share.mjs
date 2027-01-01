// Shared Foundry V13 native targeted image sharing. No chat or document rights change.
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const ARTWORK_TOOLTIP="Show Artwork to Players";
export const HIDE_ARTWORK_TOOLTIP="Hide Artwork from Players";
const artState=globalThis[Symbol.for("symbaroum.artwork.v1")]??={registered:new Set(),shown:new Map(),popouts:new Map()};
globalThis[Symbol.for("symbaroum.artwork.v1")]=artState;
const artKey=src=>{let h=14695981039346656037n;for(const c of String(src))h=BigInt.asUintN(64,(h^BigInt(c.codePointAt(0)))*1099511628211n);return h.toString(16);};
export function trackSharedArtwork(app){
 if(game.user?.isGM||(app?.title??app?.options?.window?.title)!=="Artwork"||!(app.options?.src??app.src))return;
 const key=artKey(app.options?.src??app.src);let set=artState.popouts.get(key);if(!set){set=new Set();artState.popouts.set(key,set);}set.add(app);
}
export function receiveArtworkHide(signal){
 if(!game.ready||!signal?.key||!signal.users?.includes(game.user?.id))return;
 const set=artState.popouts.get(signal.key);if(!set)return;
 artState.popouts.delete(signal.key);for(const app of set)void app.close?.();
}
export function registerArtworkSharing(source){
 if(artState.registered.has(source))return;
 artState.registered.add(source);
 Hooks.once("init",()=>game.settings.register(source,"artworkHideSignal",{scope:"world",config:false,type:Object,default:{},onChange:receiveArtworkHide}));
 if(artState.registered.size===1)Hooks.on("renderImagePopout",app=>trackSharedArtwork(app));
}
export async function hideArtwork(src){
 if(!game.user?.isGM)return false;
 const users=artState.shown.get(src);if(!users?.length)return false;
 const source=[...artState.registered].find(s=>game.modules?.get(s)?.active);
 if(!source)throw Error("Artwork sharing is not initialized.");
 await game.settings.set(source,"artworkHideSignal",{id:foundry.utils.randomID(),key:artKey(src),users});
 artState.shown.delete(src);return true;
}
function updateArtworkButton(button,src){
 const shown=artState.shown.has(src),title=shown?HIDE_ARTWORK_TOOLTIP:ARTWORK_TOOLTIP;
 button.title=title;button.dataset.tooltip=title;button.setAttribute("aria-label",title);button.innerHTML='<i class="fa-solid '+(shown?"fa-image-slash":"fa-image")+'" aria-hidden="true"></i>';
}

export const connectedPlayers=users=>Array.from(users?.contents??users??[]).filter(u=>u.active&&!u.isGM).sort((a,b)=>a.name.localeCompare(b.name)||a.id.localeCompare(b.id));
export function artworkRecipientsHTML(players){return '<div style="display:grid;gap:8px"><label style="display:flex;align-items:center;gap:5px;font-weight:bold"><input type="checkbox" data-art-all checked> All Players</label><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:5px">'+players.map(u=>'<label style="display:flex;align-items:center;gap:4px;overflow-wrap:anywhere"><input type="checkbox" name="artRecipient" value="'+esc(u.id)+'" checked>'+esc(u.name)+'</label>').join("")+'</div></div>';}
export async function shareArtwork(src){
 if(!game.user?.isGM||!src||/^(blob:|data:|javascript:)/i.test(src))return;
 const players=connectedPlayers(game.users);if(!players.length){ui.notifications.warn("No connected players.");return;}
 const selected=await foundry.applications.api.DialogV2.wait({window:{title:"Show Artwork to Players"},position:{width:420},
 content:artworkRecipientsHTML(players),
 render:(_event,app)=>{const el=app.element;const boxes=()=>[...el.querySelectorAll('[name="artRecipient"]')];const update=()=>{const b=el.querySelector('[data-action="share"]'),n=boxes().filter(c=>c.checked).length,all=el.querySelector("[data-art-all]");all.checked=n===boxes().length;all.indeterminate=n>0&&n<boxes().length;if(b){b.disabled=!n;b.textContent="Share Artwork ("+n+")";}};el.querySelector('[data-art-all]').onchange=e=>{boxes().forEach(c=>c.checked=e.target.checked);update();};boxes().forEach(c=>c.onchange=update);update();},
 buttons:[{action:"share",label:"Share Artwork ("+players.length+")",default:true,callback:(_event,_button,app)=>[...app.element.querySelectorAll('[name="artRecipient"]:checked')].map(c=>c.value)},{action:"cancel",label:"Cancel",callback:()=>null}],rejectClose:false});
 if(!Array.isArray(selected))return;
 const users=connectedPlayers(game.users).filter(u=>selected.includes(u.id)).map(u=>u.id);if(!users.length)return;
 const popout=new foundry.applications.apps.ImagePopout({src,window:{title:"Artwork"}});
 popout.shareImage({image:src,users,title:"Artwork",showTitle:true});artState.shown.set(src,users);return users;
}
export function bindArtwork(root){
 if(!globalThis.game?.user?.isGM||!root?.querySelectorAll)return;
 for(const img of root.querySelectorAll("img")){
  if(!img.getAttribute("src")||/^(blob:|data:|javascript:)/i.test(img.getAttribute("src")))continue;
  const details=img.closest("details");
  const sum=details?.querySelector(":scope > summary");
  const artwork=sum&&/artwork/i.test(sum.textContent)&&!sum.querySelector("[data-art-share]");
  // Exclude portraits and inline status icons; all dedicated illustration sections and cover artwork are eligible.
  if(!artwork&&!img.matches(".cover,[data-ac-transformation-art] img,[data-recovery-art] img,img[data-recovery-art]")&&!img.closest("[data-artwork],[data-ac-artwork], [data-recovery-art], .sym-managed-journal"))continue;
  if(img.dataset.artShareBound)continue;img.dataset.artShareBound="1";
  const button=document.createElement("button");button.type="button";button.dataset.artShare="1";button.title=ARTWORK_TOOLTIP;button.setAttribute("aria-label",ARTWORK_TOOLTIP);button.dataset.tooltip=ARTWORK_TOOLTIP;button.innerHTML='<i class="fa-solid fa-image" aria-hidden="true"></i>';button.style.cssText="float:right;width:18px;min-width:18px;height:18px;min-height:18px;padding:0;margin:0 2px;line-height:16px";
  updateArtworkButton(button,img.getAttribute("src"));
  button.addEventListener("click",async e=>{e.preventDefault();e.stopPropagation();const src=img.getAttribute("src");try{if(artState.shown.has(src))await hideArtwork(src);else await shareArtwork(src);for(const b of globalThis.document?.querySelectorAll?.("[data-art-share]")??[]){if(b.dataset.artSource===src)updateArtworkButton(b,src);}}catch(err){ui.notifications.error(err.message);}});button.dataset.artSource=img.getAttribute("src");
  if(artwork)sum.append(button);else img.before(button);
 }
}

// Recognize established actions by their existing semantics, never by an unrelated icon.
export function standardizeActionIcons(root){
 for(const el of root?.querySelectorAll?.("button,a")??[]){
  let label=el.title||el.getAttribute("aria-label")||el.dataset.tooltip||"";
  let spec=el.matches("[data-ac-reveal]")?["Reveal Item to Players","fa-share-nodes"]:
   /^(?:conceal(?: true)? identity)$/i.test(label)?["Conceal True Identity","fa-eye-slash"]:
   /^(?:reveal true identity)$/i.test(label)?["Reveal True Identity","fa-eye"]:
   /^open (?:.+ )?journal(?: entry)?$/i.test(label)?["Open Journal Entry","fa-book-open"]:
   /^open item(?: sheet)?$/i.test(label)?["Open Item Sheet","fa-arrow-up-right-from-square"]:null;
  if(!spec)continue;el.title=spec[0];el.dataset.tooltip=spec[0];el.setAttribute("aria-label",spec[0]);
  const icon=el.querySelector("i");if(icon)icon.className="fa-solid "+spec[1];
 }
}
