// Managed content field-level review. Never infer that a legacy mismatch is an
// unmodified publisher field. Version signatures describe only the reviewed field.
const ID="symbaroum-adventure-console";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const normalized=v=>v?.toObject?.()??v;
function canonical(v){v=normalized(v);if(Array.isArray(v))return v.map(canonical);if(v&&typeof v==="object")return Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])]));return v;}
export function signature(v){let h=2166136261;const t=JSON.stringify(canonical(v))??"undefined";for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return (h>>>0).toString(16)+":"+t.length;}
const value=(doc,path)=>path.split(".").reduce((v,k)=>v?.[k],doc);
const recordKey=(doc,path)=>doc.uuid+"|"+path;
function baseline(){try{return game.settings.get(ID,"contentBaseline")??{};}catch{return {};}}
export function contentField(doc,path,next,category,name,known=baseline()){
 const before=normalized(value(doc,path)),prev=known[recordKey(doc,path)];
 const current=signature(before),desired=signature(next);
 return {doc,path,before,next,category,name,current,desired,status:current===desired?"Current":prev===current?"Update":"Conflict"};
}
export async function applyContentFields(fields){
 const results={updated:0,conflicts:[],failed:[]};const known={...baseline()};
 for(const f of fields){
  // Recheck immediately before writing; no broad system object overwrite.
  if(signature(value(f.doc,f.path))!==f.current){results.conflicts.push(f.name+" — changed since review");continue;}
  try{
   await f.doc.update({[f.path]:f.next});known[recordKey(f.doc,f.path)]=signature(value(f.doc,f.path));
   results.updated++;
  }catch(e){results.failed.push(f.name+" — "+e.message);}
 }
 if(results.updated)await game.settings.set(ID,"contentBaseline",known);return results;
}
export async function recordCurrentFields(fields){
 // Mark only positively matched values. Never stamp a mismatching legacy field.
 const known={...baseline()};let changed=false;
 for(const f of fields.filter(f=>f.status==="Current")){const key=recordKey(f.doc,f.path);if(signature(value(f.doc,f.path))===f.desired&&known[key]!==f.desired){known[key]=f.desired;changed=true;}}
 if(changed)await game.settings.set(ID,"contentBaseline",known);
}
export async function reviewContentFields(fields,{validateOnly=false,missing=[]}={}){
 const groups=[...new Set(fields.map(f=>f.category))];
 const rows=groups.map((g,i)=>{const fs=fields.filter(f=>f.category===g),updates=fs.filter(f=>f.status==="Update").length,conflicts=fs.filter(f=>f.status==="Conflict").length;return '<tr><td><input type="checkbox" name="cat'+i+'" '+(updates&&!validateOnly?'checked':'')+' '+(!updates||validateOnly?'disabled':'')+'></td><td>'+esc(g)+'</td><td>'+updates+'</td><td>'+conflicts+'</td></tr>';}).join("");
 const conflicts=fields.filter(f=>f.status==="Conflict");
 const safe=fields.filter(f=>f.status==="Update");
 const content='<p>Review managed content against the packaged catalog. Missing documents: '+missing.length+'.</p><table><thead><tr><th></th><th>Content</th><th>Updates</th><th>Conflicts</th></tr></thead><tbody>'+rows+'</tbody></table>'+(missing.length?'<details><summary>Missing content</summary>'+missing.map(x=>'<div>'+esc(x)+'</div>').join('')+'</details>':'')+'<details><summary>Review conflicts ('+conflicts.length+')</summary><p>Legacy or customized fields are never overwritten by Update All. Select a specific field only after reviewing its current and packaged values. Back up first.</p>'+conflicts.map((f,i)=>'<details><summary>'+esc(f.name+' · '+f.path)+'</summary><label><input name="review'+i+'" type="checkbox" '+(validateOnly?'disabled':'')+'> Replace this field with package value</label><p><b>Installed</b></p><pre style="white-space:pre-wrap;max-height:160px;overflow:auto">'+esc(JSON.stringify(f.before,null,2))+'</pre><p><b>Packaged</b></p><pre style="white-space:pre-wrap;max-height:160px;overflow:auto">'+esc(JSON.stringify(f.next,null,2))+'</pre></details>').join('')+'</details>';
 const selection=await foundry.applications.api.DialogV2.wait({window:{title:validateOnly?"Validate Content":"Content Updates"},position:{width:650},content,buttons:validateOnly?[{action:"close",label:"Close",callback:()=>null}]:[{action:"selected",label:"Update Selected",default:true,callback:(_e,b)=>({fields:safe.filter(f=>b.form.elements["cat"+groups.indexOf(f.category)]?.checked),reviewed:conflicts.filter((_,i)=>b.form.elements["review"+i]?.checked)})},{action:"all",label:"Update All",callback:()=>({fields:safe,reviewed:[]})},{action:"cancel",label:"Cancel",callback:()=>null}],rejectClose:false});
 if(!selection)return null;
 const ok=await foundry.applications.api.DialogV2.confirm({window:{title:"Confirm Content Updates"},content:"<p>Update "+(selection.fields.length+selection.reviewed.length)+" managed fields, including "+selection.reviewed.length+" explicitly selected conflicts? Character inventory and world-document IDs are unchanged.</p>",rejectClose:false});
 if(!ok)return null;
 const result=await applyContentFields([...selection.fields,...selection.reviewed]);
 await recordCurrentFields(fields);
 ui.notifications.info(result.updated+" fields updated; "+(conflicts.length-selection.reviewed.length+result.conflicts.length)+" conflicts retained; "+result.failed.length+" errors.");
 if(result.conflicts.length||result.failed.length)ui.notifications.warn([...result.conflicts,...result.failed].join("; "));
 return result;
}
