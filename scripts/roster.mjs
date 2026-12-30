// Shared world-actor roster rules. Tokens resolve to their persistent world actor,
// never a synthetic token actor (health/currency/recovery require durable documents).
export const isWorldActor=a=>!!a&&!a.isToken&&/^Actor\.[^.]+$/.test(a.uuid??'');
export const normalizeName=name=>String(name??'').trim().toLowerCase();
export const excludedActor=(a,exclusions=[])=>exclusions.some(n=>normalizeName(n)===normalizeName(a.name));
export const worldActors=actors=>Array.from(actors?.contents??actors??[]).filter(isWorldActor);
export const sortRoster=actors=>[...actors].sort((a,b)=>a.name.localeCompare(b.name)||a.uuid.localeCompare(b.uuid));
export const automaticActors=(actors,assigned=[],exclusions=[])=>sortRoster(worldActors(actors).filter(a=>!excludedActor(a,exclusions)&&(a.hasPlayerOwner||assigned.includes(a.id))));
export function rosterMatches(actors,query,selected=[],tokens=[]){
 const q=String(query??'').trim().toLowerCase();if(!q)return [];
 const excluded=new Set(selected),aliases=new Map();
 for(const token of tokens){const t=token.document??token,id=t.actorId??t.actor?.id;if(id)aliases.set(id,(aliases.get(id)??'')+' '+(t.name??''));}
 return sortRoster(worldActors(actors).filter(a=>!excluded.has(a.id)&&!excluded.has(a.uuid)&&[a.name,a.uuid,aliases.get(a.id)].join(' ').toLowerCase().includes(q))).slice(0,10);
}
export async function droppedWorldActor(data,actors,resolve){
 const world=worldActors(actors);let id;
 if(data?.type==='Actor'){
  const doc=world.find(a=>a.uuid===data.uuid)|| (data.uuid&&await resolve(data.uuid));
  if(isWorldActor(doc))id=doc.id;
  else if(doc?.isToken)id=doc.token?.actorId;
 }else if(data?.type==='Token'||data?.type==='TokenDocument'){
  const doc=data.uuid&&await resolve(data.uuid);const token=doc?.document??doc;
  if(token?.documentName==='Token')id=token.actorId;
 }
 const actor=world.find(a=>a.id===id);if(!actor)throw Error('Drop a world Actor or a scene Token backed by a world Actor.');return actor;
}
export function editRoster(context,action,id,actors,assigned=[],status){
 const all=worldActors(actors);
 if(action==='auto'){context.party=automaticActors(all,assigned,context.autoExclusions).map(a=>a.id);context.partyMode='automatic';return;}
 if(action==='add'&&!all.some(a=>a.id===id))throw Error('World Actor unavailable.');
 const ids=new Set(context.party??[]);context.partyStatus??={};
 if(action==='add')ids.add(id);
 if(action==='remove')ids.delete(id);
 if(action==='status'){
  if(!ids.has(id)||!['Active','Recovering','Absent','Incapacitated','Abomination','Dead'].includes(status))throw Error('Invalid party status.');
  context.partyStatus[id]=status;
 }
 context.party=[...ids];if(action!=='status')context.partyMode='saved';
}
export function saveStandalone(s){s.standaloneRoster={party:[...s.context.party],partyStatus:{...s.context.partyStatus},partyMode:s.context.partyMode??'saved',autoExclusions:[...(s.context.autoExclusions??[])]};}
export function restoreStandalone(s){if(s.standaloneRoster)Object.assign(s.context,structuredClone(s.standaloneRoster));}

export function exclusionEdit(names,name,remove=false){const v=String(name??'').trim();if(!v)return [...(names??[])];const result=(names??[]).filter(n=>normalizeName(n)!==normalizeName(v));if(!remove)result.push(v);return result;}
export function rosterPreview(actors,assigned,exclusions,current){const all=worldActors(actors),included=automaticActors(all,assigned,exclusions),excluded=sortRoster(all.filter(a=>excludedActor(a,exclusions))),ids=new Set([...included,...excluded].map(a=>a.id));return {included,excluded,removed:sortRoster(all.filter(a=>current.includes(a.id)||current.includes(a.uuid)).filter(a=>!ids.has(a.id)))};}
export function previewHTML(preview,esc){return [['Included',preview.included],['Excluded by GM',preview.excluded],['Removed — Not Player-Owned or Assigned',preview.removed]].filter(([label,rows])=>rows.length||label==='Included').map(([label,rows])=>'<div style="margin:4px 0"><b>'+label+' ('+rows.length+')</b><div>'+esc(rows.map(a=>a.name).join(', ')||'None')+'</div></div>').join('');}
