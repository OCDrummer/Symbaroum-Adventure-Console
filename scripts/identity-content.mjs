import {recovery} from "./recovery.mjs";
import {escIdentity as esc, DISCLOSURES, DISCLOSURE_LABELS} from "./identity-model.mjs";
const ID="symbaroum-adventure-console";
const ROOT="modules/"+ID+"/assets/symbaroum/hidden-identity/";
const list=c=>Array.from(c?.contents??c??[]);
const flag=(d,k)=>d?.getFlag(ID,k);
const gm=()=>{if(!game.user?.isGM)throw Error("GM only.");};
let reading;
export async function identityCatalog(){
 gm();return reading??=(async()=>{const r=await fetch("modules/"+ID+"/data/hidden-identities.json");if(!r.ok)throw Error("Hidden identities collection unavailable.");return r.json();})();
}
function entryIdentity(e){
 const publicItem={name:e.publicName,img:ROOT+e.id+"-unidentified.webp",description:e.appearance};
 const trueItem={name:e.trueName,img:ROOT+e.id+"-identified.webp",classification:e.classification,value:e.value,powers:e.powers,activation:e.activation,corruption:e.corruption,isArtifact:/artifact/i.test(e.classification),nativePowers:e.powers?{"0":{name:e.trueName,action:/^Active/i.test(e.activation)?"A":"P",corruption:e.corruption,description:"<p>"+esc(e.powers)+"</p><p>"+esc(e.activation)+"</p>"}}:{}};
 return {template:"hidden:"+e.id,publicItem,trueItem};
}
function assertPrivate(d){if(!d?.ownership||Object.entries(d.ownership).some(([k,v])=>v>0&&(k==="default"||!game.users.get(k)?.isGM)))throw Error("Hidden identity document is shared: "+d?.name);return d;}
export async function installIdentityContent(){
 gm();const data=await identityCatalog();const folder=async type=>list(game.folders).find(f=>f.type===type&&flag(f,"identityFolder"))??Folder.create({name:"Hidden-Identity Curiosities",type,flags:{[ID]:{identityFolder:true}}});
 const [itemsFolder,journalFolder]=await Promise.all([folder("Item"),folder("JournalEntry")]);
 for(const e of data.entries){
   const i=entryIdentity(e),t=i.trueItem,p=i.publicItem;
   let journal=list(game.journal).find(j=>flag(j,"identityTemplate")===i.template);
   if(!journal){
    journal=await JournalEntry.create({name:p.name+" — "+t.name,folder:journalFolder.id,ownership:{default:0},flags:{[ID]:{identityTemplate:i.template}},pages:[{name:"GM reference",type:"text",text:{format:1,content:'<p><img src="'+esc(p.img)+'" width="180"><img src="'+esc(t.img)+'" width="180"></p><h2>'+esc(p.name)+'</h2><p>'+esc(p.description)+'</p><h2>'+esc(t.name)+'</h2><p>'+esc(t.classification)+'</p><p><b>Powers:</b> '+esc(t.powers||"None")+'</p><p><b>Activation:</b> '+esc(t.activation||"None")+'</p><p><b>Corruption:</b> '+esc(t.corruption||"None")+'</p><p><b>Appraised value:</b> '+esc(t.value)+' thaler</p><h3>GM Guidance</h3><p>'+esc(e.guidance)+'</p><h3>Source / Basis</h3><p>Original content for the Adventure Console.</p>'}}]});
   }
   assertPrivate(journal);
   let item=list(game.items).find(x=>flag(x,"identityTemplate")===i.template);
   if(!item)item=await Item.create({name:t.name,type:"equipment",img:t.img,folder:itemsFolder.id,ownership:{default:0},system:{state:"other",number:1,isArtifact:t.isArtifact,cost:String(t.value),description:"<p>"+esc(p.description)+"</p>",power:t.nativePowers},flags:{[ID]:{identityTemplate:i.template,hiddenIdentity:i,identityJournal:journal.uuid}}});
   assertPrivate(item);
 }
 return data.entries.length;
}
export async function hiddenMaster(id){gm();const items=list(game.items);let item=items.find(x=>flag(x,"identityTemplate")==="hidden:"+id);if(!item){await installIdentityContent();item=list(game.items).find(x=>flag(x,"identityTemplate")==="hidden:"+id);}return assertPrivate(item);}
export async function hiddenDiscovery(id,{quantity=1,discoverer="",origin="Discovery",emit=null,prefix=""}={}){
 gm();const item=await hiddenMaster(id),i=flag(item,"hiddenIdentity"),p=i.publicItem,t=i.trueItem;
 const journal=flag(item,"identityJournal");
 const content=prefix+'<div style="border:1px solid #705239;border-radius:4px"><details open data-sym-card="Find" data-sym-section="body"><summary style="padding:5px;background:#705239;color:white;cursor:pointer"><b>'+esc(p.name)+'</b> · Curiosity <a data-hidden-journal="'+esc(journal)+'" title="Open Item Journal"><i class="fa-solid fa-book-open"></i></a><br><small>True identity: '+esc(t.name)+' · '+esc(t.classification)+'</small><br><small>Estimated value: '+esc(t.value)+' thaler</small><br><button type="button" data-hidden-reveal="'+esc(id)+'" data-hidden-quantity="'+quantity+'" data-hidden-origin="'+esc(origin)+'" data-hidden-discoverer="'+esc(discoverer)+'" style="padding:2px 6px;width:auto;background:#917454;color:white" title="Reveal Item to Players"><i class="fa-solid fa-eye"></i> Reveal Item</button></summary><div style="padding:5px"><details open data-sym-card="Find" data-sym-section="art"><summary>Artwork</summary><img src="'+esc(p.img)+'" width="180"></details><p>'+esc(p.description)+'</p><details open><summary>Powers &amp; Use</summary><p>'+esc(t.powers||"No mystical effect")+'</p><p>'+esc(t.activation)+'</p><p>'+esc(t.corruption)+'</p></details><details><summary>GM Guidance</summary><p>Reveal the physical Item first. Identify it only when an appraisal or examination warrants disclosure.</p></details></div></details></div>';return emit?emit(content):ChatMessage.create({whisper:list(game.users).filter(u=>u.isGM).map(u=>u.id),content});
}
export async function openForgottenRelics(){
 gm();const data=await identityCatalog();
 const result=await foundry.applications.api.DialogV2.wait({window:{title:"The Forgotten Relics"},content:'<form><label>Find <select name="id">'+data.entries.map(e=>'<option value="'+esc(e.id)+'">'+esc(e.publicName)+' · '+esc(e.trueName)+'</option>').join("")+'</select></label><label>Quantity <input name="quantity" type="number" min="1" max="100" value="1"></label><p>Choose a find and reveal it in chat when the party discovers it. For several identical pendants, choose quantity 3.</p></form>',buttons:[{action:"discover",label:"Discover",default:true,callback:(_e,b)=>({id:b.form.elements.id.value,quantity:Number(b.form.elements.quantity.value)})},{action:"cancel",label:"Cancel",callback:()=>null}],rejectClose:false});
 if(result&&Number.isSafeInteger(result.quantity)&&result.quantity>=1&&result.quantity<=100)await hiddenDiscovery(result.id,{quantity:result.quantity,origin:"The Forgotten Relics"});
}
export function identityToolsHTML(){return '<div style="display:flex;gap:4px;flex-wrap:wrap"><button type="button" data-identification-ledger title="Manage Item Identification">Item Identification</button><button type="button" data-forgotten-relics title="Choose an item to discover">The Forgotten Relics</button></div><label>Hidden-identity Curiosity chance <input style="width:60px" type="number" min="0" max="25" step="1" data-identity-chance value="'+Number(game.settings.get(ID,"hiddenIdentityChance"))+'"> %</label>';}
export function bindIdentityTools(root){
 for(const el of root.querySelectorAll("[data-identification-ledger],[data-forgotten-relics],[data-identity-chance]")){
  if(el.dataset.bound)continue;el.dataset.bound="1";
  if(el.matches("[data-identity-chance]"))el.addEventListener("change",async()=>{const v=Number(el.value);if(Number.isInteger(v)&&v>=0&&v<=25)await game.settings.set(ID,"hiddenIdentityChance",v);else el.value=game.settings.get(ID,"hiddenIdentityChance");});
  else el.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();(el.matches("[data-identification-ledger]")?recovery.openIdentification(ID):openForgottenRelics()).catch(err=>ui.notifications.warn(err.message));});
 }
}
export function registerIdentityContent(){
 Hooks.once("init",()=>game.settings.register(ID,"hiddenIdentityChance",{name:"Hidden-identity Curiosity chance",scope:"world",config:false,type:Number,default:0}));
 Hooks.on("renderChatMessageHTML",(m,html)=>{if(!game.user.isGM||!m.author?.isGM)return;const root=html?.[0]??html;
  for(const el of root.querySelectorAll("[data-hidden-reveal]"))el.onclick=async e=>{e.preventDefault();e.stopPropagation();try{const item=await hiddenMaster(el.dataset.hiddenReveal);await recovery.reveal(ID,{key:m.id+":"+el.dataset.hiddenReveal,uuid:item.uuid,quantity:Number(el.dataset.hiddenQuantity),context:el.dataset.hiddenOrigin,discoverer:el.dataset.hiddenDiscoverer});}catch(error){ui.notifications.warn(error.message);}};
  for(const el of root.querySelectorAll("[data-hidden-journal]"))el.onclick=async e=>{e.preventDefault();e.stopPropagation();const j=await fromUuid(el.dataset.hiddenJournal);if(j)assertPrivate(j).sheet?.render(true);};
 });
}
