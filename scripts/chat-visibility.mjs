// GM-only cards never make their GM sections public through Foundry's native Reveal action.
const AC="symbaroum-adventure-console",EC="symbaroum-encounter-console";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function publicCard(content){
 const templ=document.createElement("template");templ.innerHTML=content;
 const root=templ.content;
 if(root.querySelector("[data-recovery-title]")){
  // Stored recovery cards already contain ONLY the public projection. GM identity notes are render-only.
  const title=root.querySelector("[data-recovery-title]")?.textContent??"Recovered Item";
  return {safe:true,content};
 }
 const read=[...root.querySelectorAll("details")].filter(d=>/^read aloud$/i.test(d.querySelector("summary")?.textContent?.trim()??"")).map(d=>d.lastElementChild?.textContent?.trim()??"").filter(Boolean);
 // Publish just the selected encounter's opening, never the adversary or alternate scenes.
 const suggested=root.querySelector("[data-ac-suggested-scenario]");
 if(suggested){const encounter=[...suggested.querySelectorAll("div,strong,b")].find(e=>e.textContent.trim().toUpperCase()==="ENCOUNTER");const opening=encounter?.nextElementSibling?.textContent?.trim();if(opening)read.push(opening);}
 const header=root.querySelector("summary [data-uuid],summary a[data-ac-card], [data-ac-card]");
 const title=header?.textContent?.trim()??root.querySelector('details[data-sym-section="body"] > summary')?.textContent?.trim()??"Discovery";
 // Only explicitly designated read-aloud text and its illustration. Never copy rich markup, hidden flags, table rolls or links.
 const img=root.querySelector('details[data-sym-section="art"] img')?.getAttribute("src");
 const art=img&&/^(modules|worlds|systems|icons)\/[a-zA-Z0-9_./ -]+$/.test(img)&&!img.includes("..")?'<img src="'+esc(img)+'" style="max-width:100%;max-height:210px;object-fit:contain">':"";
 return {safe:false,content:'<div style="border:1px solid #796344;padding:5px"><b>'+esc(title)+'</b>'+art+(read.length?read.map(s=>'<p><i>'+esc(s)+'</i></p>').join(""):"<p>Ask the GM for details.</p>")+'</div>'};
}
export function registerVisibility(){
 if(globalThis[Symbol.for("symbaroum.visibility.v2")])return;
 globalThis[Symbol.for("symbaroum.visibility.v2")]=true;
 Hooks.on("preUpdateChatMessage",(m,changes)=>{
  if(!game.user?.isGM||!m.whisper?.length||!Array.isArray(changes.whisper)||changes.whisper.length)return;
  const f=m.flags??{},managed=!!f[AC]||!!f[EC]||/data-ac-|data-sym-card=|data-sym-root=|data-hidden-reveal/.test(m.content??"");
  if(!managed)return;
  if(f[AC]?.identificationCorruption||f[EC]?.identificationCorruption||f[AC]?.identificationPending||f[EC]?.identificationPending||f[AC]?.recoveryApproval||f[EC]?.recoveryApproval){ui.notifications.warn("This is a private GM approval. Share the Item separately.");return false;}
  const safe=publicCard(changes.content??m.content);
  if(safe.safe){changes.content=safe.content;changes.rolls=[];return;}
  // Preserve the original GM whisper and publish only a new safe copy.
  ChatMessage.create({content:safe.content}).catch(e=>ui.notifications.warn(e.message));
  return false;
 });
}
