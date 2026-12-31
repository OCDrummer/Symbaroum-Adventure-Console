import {privateRecordsFolder} from "./private-records.mjs";
import {UI_AC,UI_EC,readUI,writeUI} from "./unified-ui.mjs";
const noteEscape=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const noteList=x=>Array.from(x?.contents??(x instanceof Map?x.values():x)??[]);
const notesShared=globalThis[Symbol.for("symbaroum.session-notes.v1")]??={queue:Promise.resolve(),mounts:new Set(),hooks:false};
globalThis[Symbol.for("symbaroum.session-notes.v1")]=notesShared;
export function notesScope(source,linked){return linked?UI_AC:source;}
const isPrimary=()=>game.user?.isGM&&(!game.users.activeGM||game.users.activeGM.id===game.user.id);
const safeJournal=j=>!!j?.ownership&&Object.entries(j.ownership).every(([id,v])=>!v||id!=="default"&&game.users.get(id)?.isGM);
const key="sessionNotesV1";
export function sessionJournal(scope){return noteList(game.journal).find(j=>j.getFlag?.(scope,key)?.active===true&&safeJournal(j));}
function ensureAuthorized(scope){if(!isPrimary())throw Error("Only the active GM may change Session Notes.");if(noteList(game.journal).some(j=>j.getFlag?.(scope,key)?.active===true&&!safeJournal(j)))throw Error("Session Notes journal must remain GM-only. Correct its permissions first.");}
const serial=fn=>{const task=notesShared.queue.catch(()=>{}).then(fn);notesShared.queue=task.catch(()=>{});return task;};
async function ensureJournal(scope){
 ensureAuthorized(scope);let j=sessionJournal(scope);if(j)return j;
 const folder=await privateRecordsFolder(scope);
 return JournalEntry.create({name:"Expedition Session Notes",folder:folder?.id??null,ownership:{default:0},flags:{[scope]:{[key]:{active:true,created:Date.now()}}}});
}
export function plainNote(html){if(typeof DOMParser!=="undefined"){const doc=new DOMParser().parseFromString(String(html??""),"text/html");for(const br of doc.querySelectorAll("br"))br.replaceWith("\n");for(const p of doc.querySelectorAll("p,div,li"))p.append("\n");return doc.body.textContent.trimEnd();}return String(html??"").replace(/<br\s*\/?\s*>/gi,"\n").replace(/<[^>]*>/g,"").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,"&");}
export function noteRows(j,scope){return noteList(j?.pages).map(p=>({page:p,meta:p.getFlag?.(scope,key)})).filter(x=>x.meta).map(({page,meta})=>({id:page.id,day:meta.day,created:meta.created,edited:Math.max(meta.edited??meta.created,page._stats?.modifiedTime??0),text:plainNote(page.text?.content)})).sort((a,b)=>b.created-a.created);}
const dateOnly=t=>new Date(t).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"});
const stamp=t=>new Date(t).toLocaleString();
const pageText=t=>'<p>'+noteEscape(t).replace(/\r?\n/g,"<br>")+'</p>';
export function sessionNotesHTML(rows,source,open=false){const help=source===UI_AC?"ac-help":"sec-help";return '<details class="sym-session-notes" '+(open?"open":"")+'><summary><b>Session Notes</b><span class="sym-section-status">'+rows.length+' '+(rows.length===1?"Entry":"Entries")+'</span><button type="button" class="'+help+'" data-note-act="help" title="Open Session Notes in the User Manual" aria-label="Session Notes Help">?</button></summary><div class="sym-notes-body"><button type="button" data-note-act="add" title="Add a multiline GM-only note">+ Add Note</button>'+rows.map(r=>'<div class="sym-note"><div class="sym-note-head"><span title="'+noteEscape("Created: "+stamp(r.created)+" · Last edited: "+stamp(r.edited??r.created))+'">Expedition Day '+noteEscape(r.day)+' · '+noteEscape(dateOnly(r.created)+" · "+new Date(r.created).toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"}))+'</span><button type="button" data-note-act="edit" data-note-id="'+noteEscape(r.id)+'" title="Edit Note" aria-label="Edit Note"><i class="fas fa-pencil"></i></button><button type="button" data-note-act="delete" data-note-id="'+noteEscape(r.id)+'" title="Delete Note" aria-label="Delete Note"><i class="fas fa-trash-can"></i></button></div><div class="sym-note-text">'+noteEscape(r.text)+'</div></div>').join("")+'<button type="button" data-note-act="journal" title="Open the native GM-only Session Journal"><i class="fas fa-book-open"></i> Open Session Journal</button></div></details>';}
export const notesMount=()=>'<div data-session-notes></div>';
async function editText(row){return foundry.applications.api.DialogV2.wait({window:{title:row?"Edit Session Note":"Add Session Note"},position:{width:480},content:'<textarea name="note" aria-label="Session Note" rows="6" style="width:100%;resize:vertical">'+noteEscape(row?.text??"")+'</textarea>',buttons:[{action:"save",label:"Save Note",default:true,callback:(_e,b)=>b.form.elements.note.value},{action:"cancel",label:"Cancel",callback:()=>null}],rejectClose:false});}
export async function saveSessionNote(scope,day,text,id=null){if(typeof text!=="string"||!text.trim())return false;return serial(async()=>{
 const j=await ensureJournal(scope);const now=Date.now();
 if(id){const p=j.pages.get(id),old=p?.getFlag(scope,key);if(!old)throw Error("Session note no longer exists.");await p.update({"text.content":pageText(text),["flags."+scope+"."+key]:{...old,edited:now}});}
 else await j.createEmbeddedDocuments("JournalEntryPage",[{name:"Expedition Day "+day+" · "+dateOnly(now),type:"text",text:{format:1,content:pageText(text)},flags:{[scope]:{[key]:{day,created:now,edited:now}}}}]);
 refreshSessionNotes();return true;
});}
export async function archiveSessionNotes(scope){return serial(async()=>{ensureAuthorized(scope);const j=sessionJournal(scope);if(j){await j.update({name:"Expedition Session Notes — Archived "+dateOnly(Date.now()),["flags."+scope+"."+key+".active"]:false,["flags."+scope+"."+key+".archived"]:Date.now()});refreshSessionNotes();}});}
export function refreshSessionNotes(){for(const m of notesShared.mounts){if(!m.node.isConnected){notesShared.mounts.delete(m);continue;}const scope=m.scope(),rows=noteRows(sessionJournal(scope),scope),html=sessionNotesHTML(rows,m.source,readUI(m.source,"notesOpen")===true);if(html!==m.html){m.node.innerHTML=html;m.html=html;}}}
export function bindSessionNotes(root,source,{scope,day,help}){const node=root.querySelector?.("[data-session-notes]");if(!node||node.dataset.bound)return;node.dataset.bound="1";notesShared.mounts.add({node,source,scope});refreshSessionNotes();
 node.addEventListener("toggle",e=>{if(e.target.matches?.(".sym-session-notes"))writeUI(source,"notesOpen",e.target.open);},true);
 node.addEventListener("click",async e=>{const b=e.target.closest?.("[data-note-act]");if(!b)return;e.preventDefault();e.stopPropagation();const a=b.dataset.noteAct,id=b.dataset.noteId,s=scope();try{if(a==="help"){await help();return;}ensureAuthorized(s);if(a==="journal"){(await serial(()=>ensureJournal(s))).sheet.render(true);return;}const row=noteRows(sessionJournal(s),s).find(r=>r.id===id);
 if(a==="delete"){if(!row)return;if(await foundry.applications.api.DialogV2.confirm({window:{title:"Delete Session Note?"},content:"<p>Permanently delete this note?</p>",rejectClose:false}))await serial(async()=>{ensureAuthorized(s);await sessionJournal(s)?.pages.get(id)?.delete();refreshSessionNotes();});return;}
 if(a==="edit"&&!row)return;const text=await editText(row);if(scope()!==s)throw Error("Integration changed; reopen the note.");if(text!=null){if(!String(text).trim()){ui.notifications.warn("Enter a note before saving.");return;}await saveSessionNote(s,day(),text,id);}
 }catch(error){ui.notifications.warn(error.message);}});
 if(!notesShared.hooks){notesShared.hooks=true;for(const ev of ["createJournalEntry","updateJournalEntry","deleteJournalEntry","createJournalEntryPage","updateJournalEntryPage","deleteJournalEntryPage","symbaroumIntegrationChanged"])globalThis.Hooks?.on?.(ev,refreshSessionNotes);}
}
