/* Native world Item document links for all installed finds.
 * Link by the immutable card ID, never by name, and do not change permissions.
 */
const LABEL="Drag Item to Character Sheet";
const CLASS="symbaroum-find-item-link";
export function itemIndex(id){
  const out=new Map();
  for(const item of game.items ?? []){
    if(item.getFlag(id,"kind")!=="findItem")continue;
    const cid=item.getFlag(id,"cardId");
    if(cid && !out.has(cid))out.set(cid,item);
  }
  return out;
}
export function itemLinkMarkup(item){
  if(!item?.uuid || !/^Item\.[A-Za-z0-9]+$/.test(item.uuid))return "";
  // Enriched by Foundry into its native clickable document link.
  return `<p class="${CLASS}" style="margin:5px 0;text-align:center;font-size:12px;font-weight:bold;line-height:1.3;"><strong>@UUID[${item.uuid}]{${LABEL}}</strong></p>`;
}
const managedParagraph=/<p\b[^>]*>\s*(?:<strong>\s*)?(?:@UUID\[Item\.[A-Za-z0-9]+\]\{Drag Item to Character Sheet\}|<a\b[^>]*data-uuid=["']Item\.[A-Za-z0-9]+["'][^>]*>(?:<i\b[^>]*>\s*<\/i>\s*)?Drag Item to Character Sheet<\/a>)(?:\s*<\/strong>)?\s*<\/p>/gi;
const markerParagraph=/<p\b[^>]*\bclass=["'][^"']*\bsymbaroum-find-item-link\b[^"']*["'][^>]*>[\s\S]*?<\/p>/gi;
// Original cards have a root div and a colored first-child div. The
// header contains a category, title, and optionally a subtitle/appraisal.
// Restrict the pattern to these flat label divs; if custom HTML has changed,
// retain the link outside the header rather than risking a destructive edit.
const headerPattern=/^(\s*<div\b[^>]*>\s*<div\b[^>]*background(?:-color)?\s*:[^>]*>\s*)(<div\b[^>]*>(?:(?!<\/?div\b)[\s\S])*?<\/div>\s*)(<div\b[^>]*>)(?:(?!<\/?div\b)[\s\S])*?(<\/div>\s*)((?:<div\b[^>]*>(?:(?!<\/?div\b)[\s\S])*?<\/div>\s*)?)(<\/div>)/i;
export function placeItemLinkInHeader(content,markup,titleMarkup){
  if(!markup || typeof content!=="string")return {html:content,placed:false};
  let placed=false;
  const html=content.replace(headerPattern,(whole,start,category,titleOpen,titleClose,subtitle,end)=>{
    placed=true;
    // Preserve original title text unless the console passes a native journal link.
    const title=titleMarkup===undefined
      ? whole.slice(start.length+category.length+titleOpen.length,whole.length-titleClose.length-subtitle.length-end.length)
      : titleMarkup;
    return start+category+titleOpen+title+titleClose+subtitle+markup+end;
  });
  return {html,placed};
}
export function patchFindItemLink(content,item){
  if(typeof content!=="string" || !content.trim())return content;
  // Remove earlier versions of this exact marker first so upgrades relocate
  // the link from the bottom of the card without duplicating it or GM notes.
  const cleaned=content.replace(markerParagraph,"").replace(managedParagraph,"");
  const next=itemLinkMarkup(item);
  if(!next)return cleaned;
  const patched=placeItemLinkInHeader(cleaned,next);
  return patched.placed?patched.html:cleaned+next;
}
export async function syncFindItemLinks({id,d}){
  const allowed=new Set(["Curiosities","Mystical Treasures","Artifacts","Books","Monster Trophies","Debris"].flatMap(c=>d.sheets[c]??[]));
  const index=itemIndex(id);
  let pageCount=0,resultCount=0;
  async function patchCollection(parent,type,collection,field,read){
    const updates=[];
    for(const child of collection){
      const cid=child.getFlag(id,"cardId");
      if(!allowed.has(cid))continue;
      const before=read(child),after=patchFindItemLink(before,index.get(cid));
      if(typeof after==="string"&&after!==before)updates.push({_id:child.id,[field]:after});
    }
    for(let i=0;i<updates.length;i+=30)await parent.updateEmbeddedDocuments(type,updates.slice(i,i+30));
    return updates.length;
  }
  for(const j of game.journal)if(j.getFlag(id,"kind")==="journal")
    pageCount+=await patchCollection(j,"JournalEntryPage",j.pages,"text.content",p=>p.text?.content);
  for(const t of game.tables)if(t.getFlag(id,"kind")==="table")
    resultCount+=await patchCollection(t,"TableResult",t.results,"description",r=>r.description);
  return {pages:pageCount,results:resultCount};
}
// Native links are draggable in Foundry. Ensure that our rendered chat link
// supplies a native Item drag payload even if a chat theme changes anchor attributes.
// This does not create the Item or bypass Actor permissions; the system's
// normal sheet drop handler resolves the UUID and embeds a copy.
export function activateChatItemDrag(id,html){
  const root=html?.querySelectorAll?html:html?.[0];
  if(!root?.querySelectorAll)return;
  for(const a of root.querySelectorAll("."+CLASS+" a[data-uuid], [data-ac-item-handle]")){
    const uuid=a.dataset.uuid??a.dataset.acItemHandle;
    if(!/^Item\.[A-Za-z0-9]+$/.test(uuid??""))continue;
    a.draggable=true;
    // Override the core link's neutral button background so it fits the
    // colored card header. In a custom non-header fallback it inherits
    // the surrounding text color rather than assuming white.
    if(a.style){
      for(const [prop,val] of Object.entries({"color":"inherit","background":"rgba(128,128,128,.18)","border":"1px solid currentColor","border-radius":"4px","padding":"3px 5px","white-space":"normal","overflow-wrap":"anywhere","font-size":"12px","display":"inline-block","cursor":"grab"}))
        a.style.setProperty(prop,val,"important");
    }
    const marker=a.closest?.("."+CLASS), header=marker?.parentElement;
    if(header && /background(?:-color)?\s*:/i.test(header.getAttribute("style")||"")){
      for(const link of header.querySelectorAll('a[data-uuid^="JournalEntry."]')){
        for(const [prop,val] of Object.entries({"color":"inherit","background":"transparent","border":"0","white-space":"normal","font-size":"14px","font-weight":"bold","padding":"0"}))
          link.style.setProperty(prop,val,"important");
      }
    }
    if(a.dataset.symbaroumDragBound==="true")continue;
    a.dataset.symbaroumDragBound="true";
    a.addEventListener("dragstart",event=>{
      if(!event.dataTransfer)return;
      const item=game.items.get?.(uuid.slice(5))??Array.from(game.items).find(i=>i.uuid===uuid);
      if(!item||item.getFlag(id,"kind")!=="findItem")return;
      const payload=item.toDragData?.()??{type:"Item",uuid:item.uuid};
      event.dataTransfer.setData("text/plain",JSON.stringify(payload));
      event.dataTransfer.effectAllowed="copy";
      // Our payload is the normal Foundry document drag data, not a journal link.
      event.stopPropagation();
    });
  }
}
