// GM-only cards never make their GM sections public through Foundry's native Reveal action.
const AC="symbaroum-adventure-console",EC="symbaroum-encounter-console";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// A single public-safe layout for every non-recovery reveal. No source markup is copied.
export function revealedCardHTML(title,read=[],img=""){
 const type="Revealed Card",color="#796344";
 const section=(key,label,body,style="")=>'<details data-sym-card="'+type+'" data-sym-section="'+key+'" open style="margin:2px 0"><summary style="cursor:pointer;font-weight:600;padding:3px 4px;overflow-wrap:anywhere;'+style+'">'+esc(label)+'</summary><div style="padding:3px 4px;overflow-wrap:anywhere">'+body+'</div></details>';
 const art=img&&/^(modules|worlds|systems|icons)\/[a-zA-Z0-9_./ -]+$/.test(img)&&!img.includes("..")?section("art","Artwork",'<img src="'+esc(img)+'" alt="" loading="lazy" style="width:100%;max-height:210px;object-fit:contain">'):"";
 const narration=read.length?section("Narration","Read Aloud",read.map(s=>'<p style="margin:3px 0;white-space:pre-wrap"><i>'+esc(s)+'</i></p>').join("")):"<p>Ask the GM for details.</p>";
 return '<div data-sym-root="'+type+'" style="border:1px solid '+color+';border-radius:4px;margin:3px 0;font-size:12px;line-height:1.3;overflow-wrap:anywhere">'+section("body",title,art+narration,"background:"+color+";color:#fff;font-weight:700;padding:5px;")+'</div>';
}
export function publicCard(content){
 const templ=document.createElement("template");templ.innerHTML=content;
 const root=templ.content;
 if(root.querySelector("[data-recovery-title]")){
  // Stored recovery cards already contain ONLY the public projection. GM identity notes are render-only.
  const title=root.querySelector("[data-recovery-title]")?.textContent??"Recovered Item";
  return {safe:true,content};
 }
 const read=[...root.querySelectorAll("details")].filter(d=>/^(?:opening\s*[—–-]\s*)?read aloud$/i.test(d.querySelector("summary")?.textContent?.trim()??"")).map(d=>d.lastElementChild?.textContent?.trim()??"").filter(Boolean);
 // Publish just the selected encounter's opening, never the adversary or alternate scenes.
 const suggested=root.querySelector("[data-ac-suggested-scenario]");
 if(suggested){const encounter=[...suggested.querySelectorAll("div,strong,b")].find(e=>e.textContent.trim().toUpperCase()==="ENCOUNTER");const opening=encounter?.nextElementSibling?.textContent?.trim();if(opening)read.push(opening);}
 const header=root.querySelector("summary [data-uuid],summary a[data-ac-card], [data-ac-card]");
 const title=header?.textContent?.trim()??root.querySelector('details[data-sym-section="body"] > summary')?.textContent?.trim()??"Discovery";
 // Only explicitly designated read-aloud text and its illustration. Never copy rich markup, hidden flags, table rolls or links.
 const img=root.querySelector('details[data-sym-section="art"] img')?.getAttribute("src");
 return {safe:false,content:revealedCardHTML(read.length?"Scene Description":title,read,img)};
}
export function registerVisibility(){
 if(globalThis[Symbol.for("symbaroum.visibility.v2")])return;
 globalThis[Symbol.for("symbaroum.visibility.v2")]=true;
 Hooks.on("preUpdateChatMessage",(m,changes)=>{
  if(!game.user?.isGM||!m.whisper?.length||!Array.isArray(changes.whisper)||changes.whisper.length)return;
  const f=m.flags??{},managed=!!f[AC]||!!f[EC]||/data-ac-|data-sym-card=|data-sym-root=|data-hidden-reveal/.test(m.content??"");
  if(!managed)return;
  if(f[AC]?.identificationRequest||f[AC]?.recoveryRequest||f[EC]?.identificationRequest||f[EC]?.recoveryRequest||f[AC]?.identificationCorruption||f[EC]?.identificationCorruption||f[AC]?.identificationPending||f[EC]?.identificationPending||f[AC]?.recoveryApproval||f[EC]?.recoveryApproval){ui.notifications.warn("This is a private GM approval. Share the Item separately.");return false;}
  const safe=publicCard(changes.content??m.content);
  if(safe.safe){changes.content=safe.content;changes.rolls=[];return;}
  // Preserve the original GM whisper and publish only a new safe copy.
  ChatMessage.create({content:safe.content}).catch(e=>ui.notifications.warn(e.message));
  return false;
 });
}

