// Optional GM-only suggestions. Never change source journals or table weights.
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dicePattern=/\[\[(?:\/roll\s+)?(\d+d\d+(?:[+-]\d+)?)\]\]/gi;
const formulaPattern=/^(\d+)d(\d+)([+-]\d+)?$/i;
export function quantityBounds(formula){
 const m=formulaPattern.exec(formula);
 if(!m)return null;
 const n=Number(m[1]),s=Number(m[2]),bonus=Number(m[3]??0);
 if(!Number.isSafeInteger(n)||!Number.isSafeInteger(s)||n<1||s<1||n>100||s>1000||Math.abs(bonus)>1000)return null;
 return [n+bonus,n*s+bonus];
}
export function scaleQuantity(total,multiplier){return total<=0?0:Math.max(1,Math.round(total*multiplier));}
export function scalingConfig(prefs,partySize){
 const mode=prefs.scaleMode??(prefs.scaleEncounters?'party':'off');
 if(mode==='custom'){
  const multiplier=Number(prefs.scaleMultiplier);
  return Number.isFinite(multiplier)&&multiplier>=0.1&&multiplier<=10?{mode,multiplier,label:'Custom multiplier ×'+multiplier}:null;
 }
 if(mode!=='party')return null;
 const override=Number(prefs.scaleSize),size=Number.isInteger(override)&&override>=1&&override<=30?override:partySize||5;
 return {mode,multiplier:size/5,label:size+' PCs vs. reference party of 5 (×'+Number((size/5).toFixed(2))+')'};
}
const plain=s=>s.replace(/<[^>]*>/g,'').trim();
const ambiguous=/\b(?:optional|only if|if justified|replac\w*|instead|substitut\w*|per fallen|after host|mount|noncombatant|sighting|avoid\w*|conditional|as rolled|zone|manifestations|corrupted nature|nonhostile|escape|dialogue|diplomacy)\b/i;
const groupSuffix=/^\s*(?:followers|guards|fighters|violings|dragouls|jakaars|infantrymen|pikemen\/archers|soldiers|flagellants|black cloaks|escorts|dogs)\b/i;
function parsePure(s){
 const v=plain(s);
 if(/^\d+$/.test(v)){const n=Number(v);return {bounds:[n,n],fixed:n};}
 const m=/^\[\[(?:\/roll\s+)?(\d+d\d+(?:[+-]\d+)?)\]\]$/i.exec(v);
 const bounds=m&&quantityBounds(m[1]);return bounds?{bounds,formula:m[1]}:null;
}
const suggestion=(lo,hi)=>lo===hi?String(lo):lo+'–'+hi;
export function decorateEncounterScaling(content,config){
 if(!config||typeof content!=='string'||!/<table\b/i.test(content))return {html:content,count:0};
 let count=0;
 const badge=(text,key='')=>'<span'+(key?' data-ac-scale-result="'+key+'"':'')+' style="display:block;color:#176139;font-size:11px;font-weight:bold;line-height:1.25">Suggested: '+escape(text)+'</span>';
 const decorateDice=(formula,bounds,name,tier)=>{
  const key='q'+count++,m=config.multiplier;
  const range=suggestion(...bounds.map(n=>scaleQuantity(n,m)));
  return '<a href="#" data-ac-scale-formula="'+escape(formula)+'" data-ac-scale-key="'+key+'" data-ac-scale-multiplier="'+m+'" data-ac-scale-label="'+escape(name+' — '+tier)+'" title="Roll original quantity once; calculate the scaled suggestion"><i class="fas fa-dice-d20" aria-hidden="true"></i> '+escape(formula)+'</a>'+badge(range,key);
 };
 const html=content.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi,(table,offset)=>{
  // The older two-column layout names its potential enemy just above the table.
  const before=content.slice(Math.max(0,offset-350),offset);
  const potential=/<strong\b[^>]*>Potential enemy[^<]*<\/strong>\s*<div\b[^>]*>([^<]+)$/i.exec(before)?.[1];
  let first=true,eligible=false,twoColumn=false;
  return table.replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi,row=>{
   const cells=[...row.matchAll(/(<t[dh]\b[^>]*>)([\s\S]*?)(<\/t[dh]>)/gi)];
   if(first){first=false;const labels=cells.map(c=>plain(c[2]).toLowerCase()).join('|');twoColumn=labels==='exp.|vet.'&&!!potential;eligible=labels==='enemy|exp.|vet.'||twoColumn;return row;}
   if(!eligible||cells.length!==(twoColumn?2:3))return row;
   const name=twoColumn?potential.trim():plain(cells[0][2]);if(!twoColumn&&ambiguous.test(name))return row;
   const parsed=cells.slice(twoColumn?0:1).map(c=>parsePure(c[2]));
   // Fixed counts embedded in a specific narrated scene (e.g. exactly three crows) are not scaled.
   const group=parsed.some(p=>p&&p.bounds[1]>1)&&(!twoColumn||parsed.some(p=>p?.formula));
   let index=0;
   return row.replace(/(<td\b[^>]*>)([\s\S]*?)(<\/td>)/gi,(whole,open,body,close)=>{
    const i=index++-(twoColumn?0:1);if(i<0)return whole;
    const p=parsed[i],tier=i===0?'Experienced':'Veteran';
    if(p&&group&&p.bounds[1]>0){
     if(p.formula)return open+decorateDice(p.formula,p.bounds,name,tier)+close;
     count++;return open+body+badge(scaleQuantity(p.fixed,config.multiplier))+close;
    }
    // Clearly identified unconditional groups in mixed leader/follower cells.
    // Preserve separate named leaders, alternatives and special instructions.
    if(p||ambiguous.test(body)||/\b(?:or|either|if|per|released|initially)\b|;/i.test(body))return whole;
    return open+body.replace(dicePattern,(token,f,offset)=>{
     const bounds=quantityBounds(f);if(!bounds||bounds[1]<=1||!groupSuffix.test(body.slice(offset+token.length)))return token;
     return decorateDice(f,bounds,name,tier);
    })+close;
   });
  });
 });
 return {html,count};
}
const inFlight=new WeakMap();
export function activateScaledQuantityRolls(id,message,html){
 const root=html?.querySelectorAll?html:html?.[0];
 if(!root?.querySelectorAll||!game.user?.isGM)return;
 for(const a of root.querySelectorAll('a[data-ac-scale-formula]')){
  const {acScaleFormula:formula,acScaleKey:key,acScaleLabel:label,acScaleMultiplier:raw}=a.dataset;
  const multiplier=Number(raw);if(!quantityBounds(formula)||!/^q\d+$/.test(key)||!Number.isFinite(multiplier)||multiplier<0.1||multiplier>10)continue;
  const result=root.querySelector('[data-ac-scale-result="'+key+'"]');
  const display=v=>{if(result)result.textContent='Rolled '+v.original+' → Suggested '+v.scaled;};
  const previous=message.getFlag?.(id,'scaledQuantities')?.[key];if(previous)display(previous);
  if(a.dataset.acScaleBound)return;a.dataset.acScaleBound='true';
  a.addEventListener('click',async e=>{
   e.preventDefault();e.stopImmediatePropagation();
   if(inFlight.has(message))return;inFlight.set(message,true);
   try{
    const r=await new Roll(formula).evaluate(),v={original:r.total,scaled:scaleQuantity(r.total,multiplier)};
    await ChatMessage.create({content:'<p><b>'+escape(label??'Enemy Quantity')+'</b></p><p>Original '+escape(v.original)+' · <b style="color:#176139">Suggested '+escape(v.scaled)+'</b> (×'+escape(multiplier)+')</p>',whisper:ChatMessage.getWhisperRecipients('GM').map(u=>u.id),speaker:ChatMessage.getSpeaker(),rolls:[r]});
    display(v);
    try{await message.setFlag?.(id,'scaledQuantities',{...(message.getFlag?.(id,'scaledQuantities')??{}),[key]:v});}
    catch(error){console.warn('Adventure Console: quantity result is in chat, but the original card could not save it.',error);}
   }catch(error){console.error(error);ui.notifications.error('Adventure Console: quantity roll failed.');}
   finally{inFlight.delete(message);}
  });
 }
}
