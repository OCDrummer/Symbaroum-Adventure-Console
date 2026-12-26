// Native world Actor links for the Enemy / Exp. / Vet. composition tables.
// Match the current world's actors at chat generation time; never import
// actors or use partial-name search. Ambiguous matches stay plain text.
export const normalizeName=name=>String(name??"").normalize("NFKC").replace(/[‘’]/g,"'").replace(/[‐‑–—]/g,"-").replace(/\s+/g," ").trim().toLowerCase();
const validActorUUID=uuid=>/^Actor\.[A-Za-z0-9]+$/.test(uuid??"");
const actorList=actors=>Array.from(actors?.contents??actors??[]);
const aliases=new Map();
// These are spelling/plural variants of the same printed names, not
// substitutions between creature types or threat/strength profiles.
for(const group of [
 ["Spring Elves","Spring Elf"],["Early Summer Elves","Early Summer Elf"],["Late Summer Elves","Late Summer Elf"],
 ["Battle-trained Jakaars","Battle-trained Jakaar"],["Wild Jakaars","Wild Jakaar","Jakaar, Wild"],
 ["Bestiaals, Clawing Fighters","Bestiaal, Clawing Fighter"],["Bestiaals, Winged Hunters","Bestiaal, Winged Hunter"],
 ["Black Cloaks","Black Cloak"],["Blight-Born Humans","Blight-Born Human"],["Blight-Born Fairies","Blight-Born Fairy"],
 ["Cult Followers","Cult Follower"],["Dragouls","Dragoul"],["Fortune-hunters","Fortune-hunter"],
 ["Goblin Warriors","Goblin Warrior"],["Goblin Tribesmen","Goblin Tribesman"],["Infantrymen","Infantryman"],
 ["Pikemen","Pikeman"],["Archers","Archer"],["Flagellants","Flagellant"],["Robbers","Robber"],
 ["Village Warriors","Village Warrior"],["Poisoner Arachs","Poisoner Arach"],["Spites","Spite"],
 ["Violings","Violing"],["Mare Cats","Mare Cat"],["Fray Spiders","Fray Spider"],["Hunting Spiders","Hunting Spider"],
 ["Fey Beasts","Fey Beast"],["Marlits","Marlit"],["Ferbers","Ferber"],["Illgoblins","Illgoblin"],
 ["Pale Crawlers","Pale Crawler"],["Darkling Hunters","Darkling Hunter"],["Glints","Glint"],
 ["Crystal Flies","Crystal Fly"],["Killer Shrubs","Killer Shrub"],["Skullbiter Hatchlings","Skullbiter Hatchling"],
 ["Vengeful Terrain, Gobble Gnome","Gobble Gnome"],["Vengeful Terrain, Ire Sylph","Ire Sylph"],
 ["Vengeful Terrain, Hunger Fury","Hunger Fury"],["Vengeful Terrain, Choking Undine","Choking Undine"],
 ["Thricklesting","Tricklesting"]
]){
 const keys=group.map(normalizeName);
 for(const key of keys)aliases.set(key,keys.filter(k=>k!==key));
}
function actorIndex(actors){
 const index=new Map();index.ids=new Set();
 if(actors===globalThis.game?.actors)index.mappings=getActorMappings();
 for(const actor of actorList(actors)){
  if(!validActorUUID(actor?.uuid)||!actor.name)continue;
  const key=normalizeName(actor.name),found=index.get(key)??new Set();
  index.ids.add(actor.uuid);found.add(actor.uuid);index.set(key,found);
 }
 return index;
}
const NS="symbaroum-adventure-console";
export function getActorMappings(){try{return globalThis.game?.settings?.get(NS,"actorLinkMappings")??{};}catch{return {};}}
function resolve(index,name,{allowAliases=true}={}){
 const key=normalizeName(name),mapping=index.mappings?.[key],exact=index.get(key);
 if(mapping?.ignored)return {uuid:null,ambiguous:false,broken:true};
 if(mapping?.uuid)return {uuid:index.ids.has(mapping.uuid)?mapping.uuid:null,ambiguous:false,broken:!index.ids.has(mapping.uuid)};
 if(exact?.size)return {uuid:exact.size===1?[...exact][0]:null,ambiguous:exact.size>1};
 if(!allowAliases)return {uuid:null,ambiguous:false};
 const ids=new Set((aliases.get(key)??[]).flatMap(k=>[...(index.get(k)??[])]));
 return {uuid:ids.size===1?[...ids][0]:null,ambiguous:ids.size>1};
}
const markup=(uuid,label)=>`<span class="ac-enemy-actor">@UUID[${uuid}]{${label}}</span>`;
// Split lists only on semicolons and standalone "or" outside parentheses.
// Names such as "Bestiaal, Clawing Fighter" retain their commas.
function listParts(text){
 const parts=[];let depth=0,last=0,i=0;
 while(i<text.length){
  if(text[i]==="("){depth++;i++;continue;}
  if(text[i]===")"){depth=Math.max(0,depth-1);i++;continue;}
  const m=depth===0?/^(?:;|\s+or\s+)/i.exec(text.slice(i)):null;
  if(m){parts.push({label:text.slice(last,i)},{separator:m[0]});i+=m[0].length;last=i;}
  else i++;
 }
 parts.push({label:text.slice(last)});
 return parts;
}
// A trailing parenthesis is usually a contextual instruction, not the
// Actor name. Prefer the complete label first (including a specific variant).
function baseAndNote(text){
 let depth=0;
 for(let i=0;i<text.length;i++){
  if(text[i]==="("&&depth++===0&&i>0&&/\s/.test(text[i-1])){
   const before=text.slice(0,i).trimEnd();
   return {base:before,note:text.slice(before.length)};
  }
 }
 return {base:text,note:""};
}
function linkSegment(text,index){
 const trimmed=text.trim();
 if(!trimmed||/^(?:none\b|conditional manifestations\b|corrupted nature\b)/i.test(trimmed)||/[<>&{}]/.test(trimmed)||/@UUID\[/i.test(trimmed))return text;
 const left=text.slice(0,text.indexOf(trimmed)),right=text.slice(left.length+trimmed.length);
 const exact=resolve(index,trimmed);
 if(exact.uuid)return left+markup(exact.uuid,trimmed)+right;
 if(exact.ambiguous||exact.broken)return text;
 const {base,note}=baseAndNote(trimmed);
 const prefix=/^(?:optional\s+|one bound\s+|one\s+)/i.exec(base)?.[0]??"";
 const candidate=base.slice(prefix.length);
 // A missing variant name may fall back to its explicitly named base,
 // but never to a substring or an arbitrarily selected duplicate.
 const matched=resolve(index,candidate);
 if(!matched.uuid)return text;
 return left+prefix+markup(matched.uuid,candidate)+note+right;
}
function linkCell(text,index){
 if(/[<>&{}]/.test(text)||/@UUID\[/i.test(text))return text;
 const complete=resolve(index,text.trim());
 if(complete.uuid||complete.ambiguous||complete.broken)return linkSegment(text,index);
 return listParts(text).map(part=>part.separator??linkSegment(part.label,index)).join("");
}
let worldActorIndex,worldActorCollection,actorRevision=0;
export function invalidateEncounterActors(){worldActorIndex=undefined;actorRevision++;}
export const getEncounterActorRevision=()=>actorRevision;
export function linkEncounterActors(content,actors=globalThis.game?.actors){
 if(typeof content!=="string"||!/<table\b/i.test(content))return content;
 if(actors!==globalThis.game?.actors)return linkWithIndex(content,actorIndex(actors));
 if(!worldActorIndex||worldActorCollection!==actors){worldActorIndex=actorIndex(actors);worldActorCollection=actors;}
 return linkWithIndex(content,worldActorIndex);
}
// One Actor index for all scenes in a preview, rather than one per card.
export function countEncounterActorMatches(cards,actors=globalThis.game?.actors){
 const index=actorIndex(actors);
 return index.size?cards.reduce((n,card)=>n+(linkWithIndex(card.html,index).includes('ac-enemy-actor')?1:0),0):0;
}
function linkWithIndex(content,index){
 if(typeof content!=="string"||!index.size||!/<table\b/i.test(content))return content;
 return content.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi,table=>{
  let first=true,composition=false;
  return table.replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi,row=>{
   if(first){
    first=false;
    const labels=[...row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(m=>m[1].replace(/<[^>]+>/g,"").trim().toLowerCase());
    composition=labels.length===3&&labels[0]==="enemy"&&labels[1]==="exp."&&labels[2]==="vet.";
    return row;
   }
   // Only the first column is eligible; preserve all other text and dice.
   return composition?row.replace(/(<td\b[^>]*>)([\s\S]*?)(<\/td>)/i,(_,open,name,close)=>open+linkCell(name,index)+close):row;
  });
 });
}
// Provide the normal Foundry Actor drag payload, scoped to these generated
// links. Clicking still uses the native content-link handler; token drops
// use the world's usual canvas permissions and Actor prototype token.
export function activateChatActorDrag(html){
 const root=html?.querySelectorAll?html:html?.[0];
 if(!root?.querySelectorAll)return;
 for(const a of root.querySelectorAll(".ac-enemy-actor a[data-uuid]")){
  const uuid=a.dataset.uuid;
  if(!validActorUUID(uuid))continue;
  a.draggable=true;
  const doc=globalThis.game?.actors?.get?.(uuid.slice(6));
  if(doc&&a.ownerDocument&&!a.querySelector("img")){
   a.title="Open Character Sheet: "+doc.name;
   const img=a.ownerDocument.createElement("img");img.src=doc.img||"icons/svg/mystery-man.svg";img.alt="";img.draggable=false;img.style.cssText="width:26px;height:26px;object-fit:cover;vertical-align:middle;margin-right:4px";a.prepend(img);
  }
  if(a.style)for(const [key,value] of Object.entries({"color":"#945522","background":"transparent","border":"0","padding":"0","white-space":"normal","overflow-wrap":"anywhere","font-size":"inherit","text-decoration":"underline","cursor":"grab"}))a.style.setProperty(key,value,"important");
  if(a.dataset.acActorDragBound==="true")continue;
  a.dataset.acActorDragBound="true";
  a.addEventListener("dragstart",event=>{
   if(!event.dataTransfer||!game.user?.isGM)return;
   const actor=game.actors.get?.(uuid.slice(6))??actorList(game.actors).find(a=>a.uuid===uuid);
   if(!actor)return;
   event.dataTransfer.setData("text/plain",JSON.stringify(actor.toDragData?.()??{type:"Actor",uuid}));
   event.dataTransfer.effectAllowed="copy";
   event.stopPropagation();
  });
 }
}

// Audit exactly the same composition-table labels used by card enrichment.
export function encounterActorReferences(content){
 const names=[];
 if(typeof content!=="string")return names;
 for(const m of content.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/gi)){
  const rows=[...m[0].matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)].map(x=>x[0]);
  const header=[...(rows.shift()??"").matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(x=>x[1].replace(/<[^>]+>/g,"").trim().toLowerCase());
  if(header.join("|")!=="enemy|exp.|vet.")continue;
  for(const row of rows){
   const cell=/<td\b[^>]*>([\s\S]*?)<\/td>/i.exec(row)?.[1]??"";
   if(/[<>&{}]/.test(cell)||/@UUID\[/i.test(cell))continue;
   for(const part of listParts(cell)){
    const label=part.label?.trim();
    if(!label||/^(?:none\b|conditional manifestations\b|corrupted nature\b)/i.test(label))continue;
    const {base}=baseAndNote(label);const candidate=base.replace(/^(?:optional\s+|one bound\s+|one\s+)/i,"");
    if(candidate)names.push(candidate);
   }
  }
 }
 return names;
}
const singularKey=name=>normalizeName(name).replace(/[^\p{L}\p{N} ]/gu," ").split(/\s+/).filter(Boolean).map(w=>w.replace(/ies$/,"y").replace(/(?:ches|shes|xes|sses)$/,"$&").replace(/s$/,"")).sort().join(" ");
function distance(a,b){
 let row=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(row[j]+1,next[j-1]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next;}return row[b.length];
}
export function auditActorReferences(sources,actors=globalThis.game?.actors,mappings=getActorMappings()){
 const list=actorList(actors).filter(a=>validActorUUID(a.uuid));const index=actorIndex(actors);index.mappings=mappings;
 const refs=new Map();
 for(const source of sources)for(const name of encounterActorReferences(source.html)){
  const key=normalizeName(name);if(!refs.has(key))refs.set(key,{key,name,references:[]});const entry=refs.get(key);if(!entry.references.some(r=>r.id===source.id))entry.references.push({id:source.id,title:source.title,uuid:source.uuid,cardId:source.cardId});
 }
 return [...refs.values()].map(r=>{
  const m=mappings[r.key],match=resolve(index,r.name);
  const same=singularKey(r.name);
  const candidates=list.filter(a=>normalizeName(a.name)===r.key||singularKey(a.name)===same||(same.length>=5&&Math.abs(same.length-singularKey(a.name).length)<=2&&distance(same,singularKey(a.name))<=2));
  const status=m?.ignored?"Ignored":match.uuid&&m?.auto?"Auto-Linked":match.broken?"Broken":match.uuid?"Linked":m?.ignored?"Ignored":match.ambiguous||candidates.length>1?"Ambiguous":candidates.length?"Possible Match":"Missing";
  return {...r,status,exact:[...(index.get(r.key)??[])].sort(),uuid:match.uuid??m?.uuid??null,candidates:candidates.map(a=>a.uuid)};
 }).sort((a,b)=>a.name.localeCompare(b.name));
}
