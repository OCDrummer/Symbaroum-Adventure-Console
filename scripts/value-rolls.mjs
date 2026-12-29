// Shared valuation: only a labeled price formula is realized, not power rolls.
export const diceValue=/^(?:\d+)?d\d+(?:\s*[+-]\s*\d+)?$/i;
const fpat="((?:\\d+)?d\\d+(?:\\s*[+-]\\s*\\d+)?)";
const pair=new RegExp("\\[\\[\\s*/roll\\s+"+fpat+"\\s*\\]\\]\\s*\\[\\[\\s*"+fpat+"\\s*\\]\\]","i");
const clickable=new RegExp("\\[\\[\\s*/roll\\s+"+fpat+"\\s*\\]\\]","i");
const normalize=f=>String(f).replace(/\s/g,"").toLowerCase();
const priceBlock=/(?:<p\b[^>]*>[\s\S]*?<\/p>|<div\b[^>]*>[^<>]*(?:<[^>]+>[^<>]*)*?<\/div>)/gi;
const labeled=s=>/(?:estimated\s+value|appraised\s+value|appraisal|value\s*\(thaler\))/i.test(s);
function priceMatch(desc){return [...String(desc??"").matchAll(priceBlock)].find(m=>labeled(m[0])&&pair.test(m[0]));}
export function priceFormula(system){
 const b=priceMatch(system?.description); if(!b)return null;
 const m=b[0].match(pair);return normalize(m[1])===normalize(m[2])?normalize(m[1]):null;
}
export function variableTemplate(system,formula=system?.cost){
 if(!diceValue.test(String(formula??"").trim()))return system;
 const f=normalize(formula),value="[[/roll "+f+"]] [["+f+"]]";
 let desc=String(system.description??""),found=false;
 desc=desc.replace(priceBlock,b=>{if(found||!labeled(b))return b;const m=b.match(pair)||b.match(clickable);if(m){found=true;return b.replace(m[0],value);}const text=b.replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();if(/^(?:estimated value|appraised value|appraisal|value\s*\(thaler\))/i.test(text)){found=true;return "<p><strong>Estimated Value (thaler):</strong> "+value+"</p>";}return b;});
 if(!found)desc+="<p><strong>Estimated Value (thaler):</strong> "+value+"</p>";
 return {...system,cost:"",description:desc};
}
export function realizedSystem(system,amount){
 const f=priceFormula(system);if(!f||String(system.cost??"").trim()&&!diceValue.test(String(system.cost).trim()))return system;
 if(!Number.isFinite(amount))throw Error("Item valuation could not be realized.");
 return {...system,cost:amount+" each",description:String(system.description).replace(priceBlock,b=>labeled(b)?b.replace(pair,(m,a,c)=>normalize(a)===f&&normalize(c)===f?"[[/roll "+a+"]] "+amount:m):b)};
}
// Read only the realized, labeled valuation whose numeric result agrees
// with the native Cost field. Never mistake a power's inline roll for price.
export function realizedValuation(system){
 const cost=String(system?.cost??"").trim(),m=cost.match(/^(-?\d+(?:\.\d+)?) each$/i);if(!m)return null;
 const re=new RegExp("\\[\\[\\s*/roll\\s+"+fpat+"\\s*\\]\\]\\s*(-?\\d+(?:\\.\\d+)?)","i");
 for(const b of String(system?.description??"").matchAll(priceBlock)){
   if(!labeled(b[0]))continue;const hit=b[0].match(re);
   if(hit&&Number(hit[2])===Number(m[1]))return {formula:normalize(hit[1]),amount:Number(m[1])};
 }
 return null;
}
export function preserveRealized(system,existing){
 const value=realizedValuation(existing);
 return value&&priceFormula(system)===value.formula?realizedSystem(system,value.amount):system;
}
export function registerValuation(){
 if(globalThis[Symbol.for("symbaroum.valuation.v1")])return;globalThis[Symbol.for("symbaroum.valuation.v1")]=true;
 Hooks.on("preCreateItem",(item,data)=>{
  if(item.parent?.documentName!=="Actor")return;const system=data.system??item.system?.toObject?.()??item.system;
  if(!system)return;const normalized=diceValue.test(String(system.cost??"").trim())?variableTemplate(system):system;
  const f=priceFormula(normalized);if(!f||String(normalized.cost??"").trim())return;
  const roll=new Roll(f).evaluateSync();const result=realizedSystem(normalized,roll.total);
  item.updateSource({"system.cost":result.cost,"system.description":result.description});
 });
}

export function pairedValueRolls(html){
 if(typeof html!=="string")return html;
 // Process only labelled value/appraisal/condition price lines, not power rolls.
 return html.replace(/<(p|div)\b[^>]*>[\s\S]*?<\/\1>/gi,block=>{
  if(!/(?:estimated value|appraisal|(?:good|poor) condition|value\s*\(thaler\)|>Value\s*[:<])/i.test(block))return block;
  return block.replace(/\[\[\s*\/?roll\s+((?:\d+)?d\d+(?:\s*[+-]\s*\d+)?)\s*\]\](?:\s*\[\[\s*\1\s*\]\])?/gi,(_m,f)=>'[[/roll '+f+']] [['+f+']]')
   .replace(/(>\s*)((?:\d+)?d\d+(?:\s*[+-]\s*\d+)?)(?=\s*(?:<|thaler|shillings?|ortegs?))/gi,(_m,a,f)=>a+'[[/roll '+f+']] [['+f+']]');
 });
}
