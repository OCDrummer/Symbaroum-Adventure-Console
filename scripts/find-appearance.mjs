/* The canonical shared Appearance originates in the package Item description.
 * Replace only the labeled appearance field, never the complete card. Keep GM
 * narration, source notes, UUID links, image paths and user-authored sections.
 */
const box=/<div\b[^>]*>\s*<strong\b[^>]*>\s*Appearance\s*:?\s*<\/strong>\s*<div\b[^>]*>((?:(?!<\/?div\b)[\s\S])*?)<\/div>\s*<\/div>/gi;
const para=/<p\b[^>]*>\s*<(?:strong|b)\b[^>]*>\s*Appearance\s*:?\s*<\/(?:strong|b)>\s*:?\s*([\s\S]*?)<\/p>/gi;
const heading=/<h[1-6]\b[^>]*>\s*Appearance\s*:?\s*<\/h[1-6]>\s*<p\b[^>]*>((?:(?!<\/?p\b)[\s\S])*?)<\/p>/gi;
const imageBlock=/<(?:div|p)\b[^>]*>\s*<img\b[^>]*>\s*<\/(?:div|p)>/i;
const escapeHTML=s=>String(s).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const entity={amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" ",rsquo:"’",lsquo:"‘",rdquo:"”",ldquo:"“",ndash:"–",mdash:"—",hellip:"…"};
export function normalizeAppearance(html){
  return String(html??"").replace(/<[^>]*>/g," ").replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi,(m,v)=>{
    if(v[0]!=="#")return entity[v.toLowerCase()]??m;
    const n=v[1]?.toLowerCase()==="x"?parseInt(v.slice(2),16):parseInt(v.slice(1),10);
    return n>=0&&n<=0x10ffff?String.fromCodePoint(n):m;
  }).replace(/\s+/g," ").trim();
}
export function extractCardAppearance(content){
  const matches=Array.from(String(content??"").matchAll(box));
  return matches.length===1?normalizeAppearance(matches[0][1]):null;
}
export function appearanceBox(text){
  return '<div class="symbaroum-find-appearance" style="background:#f6f0e0;border:1px solid #b7a88f;padding:6px;margin:6px 0;overflow-wrap:anywhere;"><strong style="color:#554630;">Appearance</strong><div style="margin-top:4px;line-height:1.35;">'+escapeHTML(text)+'</div></div>';
}
export function patchFindAppearance(content,card){
  const info=card?.findAppearance;
  if(!info?.text||typeof content!=="string"||!content.trim())return content;
  const canonical=appearanceBox(info.text);
  const known=new Set([normalizeAppearance(escapeHTML(info.text)),normalizeAppearance(escapeHTML(info.previousText??""))]);
  let placed=false;
  function replaceBlock(block,body){
    const isStock=known.has(normalizeAppearance(body));
    // An independently edited Appearance is retained verbatim under a GM
    // label. One shared canonical Appearance remains visible; don't silently
    // lose a GM's notes or regenerate them on each upgrade.
    const custom=isStock?"":block.replace(/(<(?:strong|b|h[1-6])\b[^>]*>)\s*Appearance\s*:?\s*(<\/(?:strong|b|h[1-6])>)/i,"$1Additional appearance notes (GM)$2");
    if(placed)return custom;
    placed=true;
    return canonical+custom;
  }
  let next=content.replace(box,replaceBlock);
  // Allow paragraph- or heading-form notes if a GM edited the card in the
  // rich text editor. Do not touch other labeled fields.
  next=next.replace(para,replaceBlock).replace(heading,replaceBlock);
  if(placed)return next;
  const art=imageBlock.exec(next);
  if(art){
    const at=art.index+art[0].length;
    return next.slice(0,at)+canonical+next.slice(at);
  }
  // A fully customized card may have no normal wrapper. Keep it intact,
  // append the new field instead of replacing any existing HTML.
  return next+canonical;
}
