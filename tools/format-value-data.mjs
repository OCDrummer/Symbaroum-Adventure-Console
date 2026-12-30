import fs from "node:fs";
import {pairedValueRolls} from "../scripts/value-rolls.mjs";
for(const file of ["data/catalog.json","data/item-catalog.json"]){
 const d=JSON.parse(fs.readFileSync(file,"utf8"));
 if(d.cards)for(const [id,c] of Object.entries(d.cards)){
  if(id.startsWith("Books:")&&!/estimated value/i.test(c.html))c.html+='<p><strong>Estimated Value (thaler, original appraisal):</strong> [[/roll 1d10+10]] [[1d10+10]]</p>';
 }
 if(d.cards)for(const c of Object.values(d.cards))if(/^(Curiosities|Mystical Treasures|Artifacts|Books|Debris|Monster Trophies)$/.test(c.sheet??""))c.html=pairedValueRolls(c.html);
 if(d.items)for(const [id,i] of Object.entries(d.items)){
  if(id.startsWith("Books:")&&!String(i.system.cost??"").trim()&&!/estimated value/i.test(i.system.description)){i.system.cost="1d10+10";i.system.description+='<p><strong>Estimated Value (thaler, original appraisal):</strong> [[/roll 1d10+10]] [[1d10+10]]</p>';}
  i.system.description=pairedValueRolls(i.system.description);
 }
 fs.writeFileSync(file,JSON.stringify(d)+"\n");
}
