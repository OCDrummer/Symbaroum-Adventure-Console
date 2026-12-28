import {ensureConsoleFolder} from "./console-organization.mjs";
import {variableTemplate,pairedValueRolls} from "./value-rolls.mjs";
import {ensureItemRoot,ensureItemParent} from "./item-hierarchy.mjs";
import {recovery,itemSettingsHTML,bindItemSettings} from "./recovery.mjs";
import {escIdentity as esc} from "./identity-model.mjs";
const ID="symbaroum-adventure-console";
const list=c=>Array.from(c?.contents??c??[]);
const flag=(d,k)=>d?.getFlag(ID,k);
let reading;
export async function identityCatalog(){
 if(!game.user.isGM)throw Error("GM only.");
 return reading??=Promise.all(["identity-associations","hidden-identities","item-catalog"].map(async file=>{
 const r=await fetch("modules/"+ID+"/data/"+file+".json");if(!r.ok)throw Error("Missing "+file);return r.json();
 })).then(([a,h,s])=>({entries:a.entries,legacy:h.entries,items:s.items}));
}
function assertPrivate(d){if(!d?.ownership||Object.entries(d.ownership).some(([k,v])=>v>0&&(k==="default"||!game.users.get(k)?.isGM)))throw Error("Identity source is shared: "+d?.name);return d;}
const plain=(name,desc,cost)=>pairedValueRolls('<p>'+esc(desc)+'</p><p><b>Estimated value (thaler):</b> '+esc(cost)+'</p>');
function nativePlain(type,src,cost,desc){
 const sys={state:"other",number:1,isArtifact:false,power:{},cost:String(cost),description:desc};
 if(type==="weapon")Object.assign(sys,{reference:src.reference??"short",baseDamage:({"short":"1d6","1handed":"1d8","long":"1d8","heavy":"1d10","thrown":"1d6","shield":"1d4","ranged":"1d8","unarmed":"1d4"})[src.reference]??"1d6",bonusDamage:"",attribute:"accurate",qualities:{}});
 if(type==="armor")Object.assign(sys,{reference:src.reference??"light",baseProtection:src.baseProtection==="0"?"0":src.baseProtection==="1d8"||src.baseProtection==="1d10"?"1d8":src.baseProtection==="1d6"?"1d6":"1d4",bonusProtection:"",impeding:src.impeding??0,qualities:{}});
 return variableTemplate(sys);
}
export async function installIdentityContent(){
 const data=await identityCatalog();
 const folder=async(name,role)=>list(game.folders).find(f=>f.type==="Item"&&flag(f,"identityRole")===role)??Folder.create({name,type:"Item",flags:{[ID]:{identityRole:role}}});
 const f={ordinary:await folder("Ordinary Curiosities","ordinary"),treasure:await folder("Unidentified Mystical Treasures","treasure"),artifact:await folder("Unidentified Artifacts","artifact"),revealed:await folder("Revealed Relics","revealed")};
 const all=list(game.items),byCard=new Map(all.filter(x=>flag(x,"kind")==="findItem").map(x=>[flag(x,"cardId"),x])),byRole=new Map(all.filter(x=>flag(x,"identityRole")).map(x=>[flag(x,"identityTemplate")+":"+flag(x,"identityRole"),x]));
 const legacy=new Map(data.legacy.map(x=>["hidden:"+x.id,x]));
 const additions=[];
 const journalRoot=await ensureConsoleFolder(ID,"JournalEntry");
 const journalFolder=list(game.folders).find(f=>f.type==="JournalEntry"&&flag(f,"identityFolder"))??await Folder.create({name:"Hidden-Identity Curiosities",type:"JournalEntry",folder:journalRoot.id,flags:{[ID]:{identityFolder:true}}});
 if((journalFolder.folder?.id??journalFolder.folder)!==journalRoot.id)await journalFolder.update({folder:journalRoot.id});
 // Keep the original GM references, including the genuinely mundane skillet.
 for(const e of data.legacy){
  const key="hidden:"+e.id, existing=list(game.journal).find(j=>flag(j,"identityTemplate")===key);
  if(existing){assertPrivate(existing);continue;}
  const img="modules/"+ID+"/assets/symbaroum/hidden-identity/"+e.id;
  await JournalEntry.create({name:e.publicName+" — "+e.trueName,folder:journalFolder.id,ownership:{default:0},flags:{[ID]:{identityTemplate:key}},pages:[{name:"GM reference",type:"text",text:{format:1,content:'<p><img src="'+esc(img+'-unidentified.webp')+'" width="180"><img src="'+esc(img+'-identified.webp')+'" width="180"></p><h2>'+esc(e.publicName)+'</h2><p>'+esc(e.appearance)+'</p><h2>'+esc(e.trueName)+'</h2><p>'+esc(e.classification)+'</p><p><b>Powers:</b> '+esc(e.powers||"None")+'</p><p><b>Activation:</b> '+esc(e.activation||"None")+'</p><p><b>Corruption:</b> '+esc(e.corruption||"None")+'</p><p><b>Appraised value:</b> '+esc(e.value)+' thaler</p><h3>GM Guidance</h3><p>'+esc(e.guidance)+'</p><h3>Source / Basis</h3><p>Original content for the Adventure Console.</p>'}}]});
 }
 for(const e of data.legacy.filter(e=>e.classification==="Curiosity")){
  const k="hidden:"+e.id,old=all.find(i=>flag(i,"identityTemplate")===k);
  const val=/skillet/i.test(e.publicName)?data.items["Curiosities:7"].system.cost:e.value;
  const item={name:e.publicName,type:"equipment",img:"modules/"+ID+"/assets/symbaroum/hidden-identity/"+e.id+"-unidentified.webp",system:nativePlain("equipment",{},val,plain(e.publicName,e.appearance,val)),folder:f.ordinary.id,ownership:{default:0},flags:{[ID]:{identityTemplate:k,identityRole:"ordinary"}}};
  if(old){assertPrivate(old);const patch={folder:f.ordinary.id,["flags."+ID+".identityRole"]:"ordinary",["flags."+ID+".-=hiddenIdentity"]:null};if(/skillet/i.test(e.publicName)&&String(old.system.cost).trim()==="24")patch.system=item.system;await old.update(patch);}else additions.push(item);
 }
 for(const row of data.entries){
  const k=row.association_id, old=legacy.get(k), spec=data.items[row.card_id], master=row.card_id?byCard.get(row.card_id):all.find(i=>flag(i,"identityTemplate")===k&&!flag(i,"identityRole"))??byRole.get(k+":revealed");
  const trueSystem=spec?.system??{state:"other",number:1,cost:String(old.value),isArtifact:/artifact/i.test(old.classification),description:'<p>'+esc(old.appearance)+'</p>',power:old.powers?{"0":{name:old.trueName,action:/^Active/i.test(old.activation)?"A":"P",corruption:old.corruption,description:"<p>"+esc(old.powers)+"</p><p>"+esc(old.activation)+"</p>"}}:{}};
  const pubSystem=nativePlain(row.native_type,trueSystem,row.apparent_value,plain(row.ordinary_name,row.ordinary_description,row.apparent_value));
  const identity={template:k,type:row.native_type,publicItem:{name:row.ordinary_name,img:row.mundane_art,description:row.ordinary_description,value:row.apparent_value,system:pubSystem},trueItem:{name:row.true_name,img:row.revealed_art,classification:old?.classification??row.category.replace(/s$/,""),value:row.true_value,isArtifact:!!trueSystem.isArtifact,system:variableTemplate(trueSystem),nativePowers:trueSystem.power??{},powers:old?.powers,activation:old?.activation,corruption:old?.corruption},journalCard:row.card_id||null,journalUuid:old?list(game.journal).find(j=>flag(j,"identityTemplate")===k)?.uuid:null};
  if(master){assertPrivate(master);if(JSON.stringify(flag(master,"hiddenIdentity"))!==JSON.stringify(identity))await master.update({["flags."+ID+".hiddenIdentity"]:identity,["flags."+ID+".identityRole"]:"revealed",["flags."+ID+".identityTemplate"]:k});}
  else if(!row.card_id)additions.push({name:row.true_name,img:row.revealed_art,type:row.native_type,system:trueSystem,folder:f.revealed.id,ownership:{default:0},flags:{[ID]:{identityTemplate:k,identityRole:"revealed",hiddenIdentity:identity}}});
  else throw Error("Find Item missing; import the find Items first: "+row.card_id);
  for(const role of ["ordinary","concealed"]){
    const data={name:row.ordinary_name,img:row.mundane_art,type:row.native_type,system:pubSystem,folder:role==="ordinary"?f.ordinary.id:(row.category==="Artifacts"?f.artifact:f.treasure).id,ownership:{default:0},flags:{[ID]:{identityTemplate:k,identityRole:role,...(role==="concealed"?{hiddenIdentity:identity}:{})}}};
    const existing=byRole.get(k+":"+role);if(existing){assertPrivate(existing);if(JSON.stringify(flag(existing,"hiddenIdentity"))!==JSON.stringify(data.flags[ID].hiddenIdentity)||existing.name!==data.name||existing.img!==data.img||existing.system.cost!==pubSystem.cost)await existing.update(data);}else additions.push(data);
  }
 }
 for(let i=0;i<additions.length;i+=30)await Item.createDocuments(additions.slice(i,i+30),{renderSheet:false});
 return data.entries.length;
}
export function identityToolsHTML(){return "";}
export function bindIdentityTools(){}
export function registerIdentityContent(){}

