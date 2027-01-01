import {legacyDialogClass} from "./foundry-compat.mjs";
import {auditActorReferences,getActorMappings,invalidateEncounterActors} from "./actor-links.mjs";
const NS="symbaroum-adventure-console";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let dialog,rows=null,callback,scanning=false,sources=[];
const unresolved=r=>!["Linked","Auto-Linked","Ignored"].includes(r.status);
export function actorAuditStatus(){if(!rows)return "Not Yet Scanned";const count=rows.filter(unresolved).length;return count?count+" Unresolved":rows.some(r=>r.status==="Ignored")?"No Unresolved Links":"All Actors Linked";}
export async function openActorAudit(onChange){
 if(!game.user.isGM)throw Error("GM only.");
 callback=onChange;if(dialog){dialog.bringToTop?.();return;}
 let queue=[],pos=-1,selected="",filter="unresolved",query="";
 let actorIndex=new Map(),actorOptions=[];
 const refreshActors=()=>{actorOptions=Array.from(game.actors?.contents??game.actors??[]).filter(a=>/^Actor\.[A-Za-z0-9]+$/.test(a.uuid)).sort((a,b)=>a.name.localeCompare(b.name)||a.uuid.localeCompare(b.uuid));actorIndex=new Map(actorOptions.map(a=>[a.uuid,a]));};
 const actors=()=>actorOptions;
 const actor=uuid=>uuid?(typeof game.actors?.get==='function'?game.actors.get(uuid.slice(6)):actorIndex.get(uuid)):null;
 const update=()=>{rows=auditActorReferences(sources,game.actors);callback?.();};
 const scan=async()=>{
  const api=game.modules.get(NS).api,pools=await api.getPoolsForConsole();
  const cards=new Map();
  for(const r of Object.values(pools).flat())if(r.html&&!cards.has(r.cardId))cards.set(r.cardId,{id:r.cardId,cardId:r.cardId,title:r.title??r.n??r.cardId,html:r.html});
  sources=[...cards.values()];
  for(const j of game.journal??[])for(const p of j.pages??[]){
    const cardId=p.getFlag?.(NS,"cardId");if(!cardId||!cards.has(cardId))continue;
    const source=cards.get(cardId);source.uuid=p.uuid;source.title=p.name??source.title;
    if(p.text?.content&&p.text.content!==source.html)sources.push({id:cardId,cardId,title:p.name,uuid:p.uuid,html:p.text.content});
  }
  update();
  const map={...getActorMappings()};let changed=false;
  for(const r of rows)if(!Object.hasOwn(map,r.key)&&r.exact.length){
    map[r.key]={uuid:r.exact[0],auto:r.exact.length>1};changed=true;
  }
  if(changed){await game.settings.set(NS,"actorLinkMappings",map);invalidateEncounterActors();update();}
  if(!rows.length)throw Error("No composition-table references found; verify module content is installed.");
 };
 const content='<style>.ac-audit{max-height:75vh;overflow:auto;display:grid;gap:7px;font-size:13px}.ac-audit .aa-row{display:flex;gap:6px;align-items:center}.ac-audit button{min-width:0;flex:1;white-space:normal}.ac-audit select,.ac-audit input{min-width:0;flex:1}.ac-audit .aa-list{max-height:300px;overflow:auto;border:1px solid #aaa}.ac-audit .aa-entry{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1.2fr) 105px;gap:5px;padding:5px;border-bottom:1px solid #bbb;cursor:pointer;overflow-wrap:anywhere}.ac-audit .aa-entry.selected{background:#cbd8bf;color:#263324}.ac-audit .aa-entry:hover{outline:1px solid #68855c}.ac-audit .aa-count{display:flex;flex-wrap:wrap;gap:5px 12px}.ac-audit .aa-detail{display:grid;gap:6px;border:1px solid #aaa;padding:6px}.ac-audit .aa-refs{max-height:100px;overflow:auto}.ac-audit .aa-primary{background:#305741;color:#fff}</style><div class="ac-audit"><div><b>About Actor Linking</b><p>Drag linked enemies from new encounter cards onto the scene. Click a portrait to open its sheet. Scan saves exact matches and selects the first UUID for duplicate names. Review is optional.</p></div><div id="aa-count" class="aa-count"></div><div class="aa-row"><input id="aa-query" type="search" placeholder="Search references or actor names"><select id="aa-filter"><option value="unresolved">Unresolved</option><option value="all">All references</option>'+["Linked","Auto-Linked","Possible Match","Missing","Ambiguous","Broken","Ignored"].map(v=>'<option>'+v+'</option>').join("")+'</select></div><div class="aa-entry"><b>Journal / card reference</b><b>Actor</b><b>Status</b></div><div class="aa-row" id="aa-guide"></div><div id="aa-list" class="aa-list"></div><div id="aa-detail" class="aa-detail"></div><div class="aa-row"><button type="button" class="aa-primary" data-aa="scan">Scan Actor Links</button><button type="button" data-aa="export">Export Report</button></div><small id="aa-note" role="status"></small></div>';
 dialog=new (legacyDialogClass())({title:"Actor Link Audit",content,buttons:{},render(html){
  const root=html?.[0]??html,$=id=>root.querySelector("#"+id);
  const move=i=>{
   pos=i>=0&&i<queue.length?i:-1;selected=queue[pos]??"";
   filter=$("aa-filter").value="all";query=$("aa-query").value="";
  };
  const tips={scan:"Save exact matches and keep existing choices",export:"Download the current audit as JSON",link:"Save this world Actor for future cards",actor:"Open the selected sheet",ignore:"Keep this reference as plain text",remove:"Clear the saved decision. Exact names can match again.",reference:"Inspect the source journal",review:"Review unresolved and automatically selected duplicates",bulk:"Accept every valid duplicate selection in this world",next:"Leave this entry unchanged",prev:"Return to the previous reference",finish:"Keep saved changes and return to the full list"};
  const render=()=>{
   refreshActors();
   $("aa-guide").innerHTML=!rows?"":(pos<0?[["review","Begin Guided Review"],["bulk","Confirm All Auto-Linked Actors"]]:[["prev","Previous"],["next","Skip / Next"],["finish","Finish Review"]]).map(([k,v])=>'<button type="button" data-aa="'+k+'" '+(k==="prev"&&!pos?"disabled":"")+'>'+v+'</button>').join("")+(pos<0?"":" "+(pos+1)+" / "+queue.length);
   root.querySelectorAll("[data-aa]").forEach(b=>b.title=tips[b.dataset.aa]??"");

   const stats=["Linked","Auto-Linked","Possible Match","Missing","Ambiguous","Broken","Ignored"];
   $("aa-count").innerHTML=rows?stats.map(x=>'<span><b>'+rows.filter(r=>r.status===x).length+'</b> '+x+'</span>').join(""):"Scan to compare encounter references with world Actors.";
   const shown=(rows??[]).filter(r=>(filter==="all"||filter==="unresolved"&&unresolved(r)||r.status===filter)&&(!query||(r.name+" "+(actor(r.uuid)?.name??"")+" "+r.candidates.map(u=>actor(u)?.name??"").join(" ")).toLowerCase().includes(query)));
   $("aa-list").innerHTML=shown.map(r=>'<div tabindex="0" role="button" data-aa-key="'+esc(r.key)+'" class="aa-entry '+(selected===r.key?"selected":"")+'"><b>'+esc(r.name)+'</b><span>'+esc(actor(r.uuid)?.name??(r.candidates.length===1?actor(r.candidates[0])?.name:r.candidates.length?r.candidates.length+" candidates":"—"))+'</span><span>'+esc(r.status)+'</span></div>').join("")||'<p style="padding:6px">No matching references.</p>';
   const r=shown.find(r=>r.key===selected);if(!r){selected="";$("aa-detail").innerHTML="Select a reference to inspect or change its mapping.";return;}
   if(pos>=0)$("aa-list").querySelector(".selected")?.scrollIntoView({block:"nearest"});
   const options=actors(),suggested=r.uuid??(r.candidates.length===1?r.candidates[0]:"");
   $("aa-detail").innerHTML='<b>'+esc(r.name)+'</b><small>'+r.references.length+' encounter reference(s) · '+r.exact.length+' exact matches</small><details><summary>View References</summary><div class="aa-refs">'+r.references.map((x,i)=>'<div><button type="button" data-aa="reference" data-index="'+i+'">'+esc(x.title)+'</button></div>').join("")+'</div></details><div class="aa-row"><label for="aa-actor">Choose Actor</label><select id="aa-actor"><option value="">Choose world Actor…</option>'+options.map(a=>'<option value="'+esc(a.uuid)+'" '+(a.uuid===suggested?'selected':'')+'>'+esc(a.name)+' — '+esc(a.uuid)+'</option>').join("")+'</select><button type="button" data-aa="actor" style="flex:0 0 28px;width:28px;height:28px;padding:1px" aria-label="Open Actor Sheet"></button></div><div class="aa-row"><button type="button" class="aa-primary" data-aa="link">'+(pos>=0?"Confirm Link":"Link Actor")+'</button><button type="button" data-aa="ignore" '+(r.status==="Ignored"?"disabled":"")+'>Ignore</button><button type="button" data-aa="remove" '+(!getActorMappings()[r.key]?"disabled":"")+'>'+ (r.status==="Ignored"?"Stop Ignoring":"Remove Link")+'</button></div>';
   $("aa-detail").querySelectorAll("[data-aa]").forEach(b=>b.title=b.dataset.aa==="remove"?(r.status==="Ignored"?"Clear the ignored decision and allow matching again.":"Clear the saved mapping; exact matching can link again."):b.dataset.aa==="reference"?"Open this source journal page.":tips[b.dataset.aa]??b.textContent);
   const preview=()=>{const a=actor($("aa-actor").value),b=root.querySelector('[data-aa="actor"]');b.replaceChildren();b.disabled=!a;if(a){const img=document.createElement("img");img.src=a.img||"icons/svg/mystery-man.svg";img.style.cssText="width:24px;height:24px;vertical-align:middle";img.title="Open Character Sheet: "+a.name;b.title=img.title;b.append(img);}};
   $("aa-actor").onchange=preview;preview();
  };
  render();
  root.addEventListener("input",e=>{if(e.target.id==="aa-query"){pos=-1;query=e.target.value.toLowerCase().trim();render();}});
  root.addEventListener("change",e=>{if(e.target.id==="aa-filter"){pos=-1;filter=e.target.value;render();}});
  root.addEventListener("keydown",e=>{if(e.target.dataset.aaKey&&(e.key==="Enter"||e.key===" ")){e.preventDefault();e.target.click();}});
  root.addEventListener("click",async e=>{
   const cell=e.target.closest("[data-aa-key]");if(cell){pos=-1;selected=cell.dataset.aaKey;render();return;}
   const b=e.target.closest("[data-aa]");if(!b||scanning)return;const act=b.dataset.aa,r=rows?.find(r=>r.key===selected);
   scanning=true;b.disabled=true;try{
    if(act==="scan"){ $("aa-note").textContent="Scanning…";await scan();move(-1);$("aa-note").textContent="Scan complete. Results reflect the last scan.";}
    else if(act==="review"){queue=rows.filter(x=>unresolved(x)||x.status==="Auto-Linked").map(x=>x.key);move(0);$("aa-note").textContent=queue.length?"Choose a different Actor if needed, then confirm.":"No references need review.";}
    else if(act==="next"||act==="prev"||act==="finish")move(act==="finish"?-1:pos+(act==="next"?1:-1));
    else if(act==="bulk"){
      const m={...getActorMappings()};let n=0;
      for(const x of rows)if(x.status==="Auto-Linked"&&m[x.key]?.auto&&actor(m[x.key].uuid)){m[x.key]={uuid:m[x.key].uuid};n++;}
      if(n&&await foundry.applications.api.DialogV2.confirm({window:{title:"Confirm All Auto-Linked Actors"},content:"<p>Confirm all "+n+" duplicate selections, including filtered rows?</p>",rejectClose:false,default:"no"})){await game.settings.set(NS,"actorLinkMappings",m);invalidateEncounterActors();update();move(-1);$("aa-note").textContent=n+" links confirmed.";}
    }
    else if(act==="export"){if(!rows)throw Error("Scan first.");const blob=new Blob([JSON.stringify({world:game.world?.id,scannedAt:new Date().toISOString(),references:rows},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="actor-link-audit.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
    else if(r&&act==="reference"){const ref=r.references[Number(b.dataset.index)],p=await game.modules.get(NS).api.pageFor(ref.cardId);p?.parent?.sheet?.render(true,{pageId:p.id});}
    else if(r&&act==="actor"){actor($("aa-actor").value)?.sheet?.render(true);}
    else if(r&&["link","ignore","remove"].includes(act)){
      const m={...getActorMappings()};if(act==="link"){const a=actor($("aa-actor").value);if(!a)throw Error("Choose an existing Actor.");m[r.key]={uuid:a.uuid};}else if(act==="ignore")m[r.key]={ignored:true};else delete m[r.key];
      await game.settings.set(NS,"actorLinkMappings",m);invalidateEncounterActors();update();if(pos>=0)move(pos+1);$("aa-note").textContent="World mapping saved. Future cards use confirmed links.";
    }
    render();
   }catch(error){$("aa-note").textContent=error.message;ui.notifications.error(error.message);}finally{scanning=false;b.disabled=false;}
  });
 },close(){dialog=null;callback?.();}},{width:Math.min(750,globalThis.innerWidth||750),height:Math.min(660,globalThis.innerHeight||660),resizable:true});dialog.render(true);
}
