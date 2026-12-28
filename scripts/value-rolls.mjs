export const diceValue=/^(?:\d+)?d\d+(?:\s*[+-]\s*\d+)?$/i;
export function pairedValueRolls(html){
 if(typeof html!=="string")return html;
 // Process only labelled value/appraisal/condition price lines, not power rolls.
 return html.replace(/<(p|div)\b[^>]*>[\s\S]*?<\/\1>/gi,block=>{
  if(!/(?:estimated value|appraisal|(?:good|poor) condition|value\s*\(thaler\)|>Value\s*[:<])/i.test(block))return block;
  return block.replace(/\[\[\s*\/?roll\s+((?:\d+)?d\d+(?:\s*[+-]\s*\d+)?)\s*\]\](?:\s*\[\[\s*\1\s*\]\])?/gi,(_m,f)=>'[[/roll '+f+']] [['+f+']]')
   .replace(/(>\s*)((?:\d+)?d\d+(?:\s*[+-]\s*\d+)?)(?=\s*(?:<|thaler|shillings?|ortegs?))/gi,(_m,a,f)=>a+'[[/roll '+f+']] [['+f+']]');
 });
}
export async function resolveValue(system,prior){
 const formula=String(system?.cost??"").trim();
 if(!diceValue.test(formula))return null;
 const normalized=formula.replace(/\s/g,"");
 return prior?.formula===normalized?prior:{formula:normalized,amount:(await new Roll(normalized).evaluate()).total};
}
