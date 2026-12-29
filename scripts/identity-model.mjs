import {variableTemplate,diceValue} from "./value-rolls.mjs";
/** Only explicitly disclosed fields may cross from the private recovery record to an embedded Item. */
export const DISCLOSURES = ["name","classification","artwork","powers","activation","corruption","value"];
export const DISCLOSURE_LABELS = {name:"True name",classification:"Classification",artwork:"Identified artwork",powers:"Powers",activation:"Activation and requirements",corruption:"Corruption costs",value:"Appraised value"};
export const escIdentity=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const normalizeDisclosure=values=>DISCLOSURES.filter(k=>Array.isArray(values)&&values.includes(k));
export const mergeDisclosure=(a,b)=>normalizeDisclosure([...(a??[]),...(b??[])]);
const marker=/<!--sym-identity-start-->[\s\S]*?<!--sym-identity-end-->/g;
const part=(label,value)=>value?'<p><strong>'+escIdentity(label)+':</strong> '+escIdentity(value)+'</p>':'';
export function projection(i,disclosed=[],existing=null) {
 const d=new Set(normalizeDisclosure(disclosed)), t=i.trueItem, p=i.publicItem;
 const description='<p>'+escIdentity(p.description)+'</p>'
   +(d.has("classification")?part("Classification",t.classification):"")
   +(d.has("powers")?part("Powers",t.powers):"")
   +(d.has("activation")?part("Activation",t.activation):"")
   +(d.has("corruption")?part("Corruption",t.corruption):"")
   +(d.has("value")?part("Appraised value (thaler)",t.value):"");
 const managed='<!--sym-identity-start-->'+description+'<!--sym-identity-end-->';
 const old=String(existing?.system?.description??"");
 const notes=old.includes("<!--sym-identity-start-->")?old.replace(marker,""):"";
 const completePower=d.has("powers")&&d.has("activation")&&d.has("corruption");
 return {name:d.has("name")?t.name:p.name,img:d.has("artwork")?t.img:p.img,
   classification:d.has("classification")?t.classification:"",description,
   system:{description:managed+notes,cost:d.has("value")?String(t.value??""):"",isArtifact:d.has("classification")&&Boolean(t.isArtifact),
     power:completePower?structuredClone(t.nativePowers??{}):{} }};
}
export function hiddenItemData(identity,disclosed,quantity,flags) {
 const p=projection(identity,disclosed);
 return {name:p.name,img:p.img,type:"equipment",system:{state:"other",number:quantity,...p.system},flags};
}
export function identityUpdate(identity,disclosed,owned,previous=[]) {
 const p=projection(identity,disclosed,owned);
 const newly=new Set(normalizeDisclosure(disclosed).filter(k=>!normalizeDisclosure(previous).includes(k)));
 const update={"system.description":p.system.description};
 if(newly.has("name"))update.name=p.name;
 if(newly.has("artwork"))update.img=p.img;
 if(newly.has("classification"))update["system.isArtifact"]=p.system.isArtifact;
 if(newly.has("value"))update["system.cost"]=p.system.cost;
 if(["powers","activation","corruption"].some(k=>newly.has(k))&&["powers","activation","corruption"].every(k=>disclosed.includes(k))) {
   // Do not overwrite custom power entries already present on the individual Item.
   const current=owned.system?.power??{}, existingNames=new Set(Object.values(current).map(v=>v.name));
   let next=0;for(const v of Object.values(p.system.power)){if(existingNames.has(v.name))continue;while(String(next) in current)next++;update["system.power."+next]=v;next++;}
 }
 return update;
}

/** Binary projection. The native system data is copied in full, never a partially enabled artifact. */
export function binaryItemData(identity,revealed=false,existing=null){
 const part=revealed?identity.trueItem:identity.publicItem;
 const p=projection(identity,revealed?DISCLOSURES:[]);
 let system=structuredClone(part.system??{...p.system,cost:String(part.value??p.system.cost??"")});
 if(!revealed){system.isArtifact=false;system.power={};if(!part.system)system.description='<p>'+escIdentity(part.description)+'</p>';}
 if(diceValue.test(String(system.cost??"").trim()))system=variableTemplate(system);
 // Existing physical item supplies state/type, never the other identity’s price.
 system.number=1;
 if(existing?.system?.state!==undefined)system.state=existing.system.state;
 return {name:part.name,img:part.img,type:identity.type??existing?.type??"equipment",system};
}

