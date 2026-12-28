import fs from "node:fs";
import {pairedValueRolls} from "../scripts/value-rolls.mjs";
for(const file of ["data/catalog.json","data/item-catalog.json"]){
 const d=JSON.parse(fs.readFileSync(file,"utf8"));
 if(d.cards)for(const c of Object.values(d.cards))if(/^(Curiosities|Mystical Treasures|Artifacts|Books|Debris|Monster Trophies)$/.test(c.sheet??""))c.html=pairedValueRolls(c.html);
 if(d.items)for(const i of Object.values(d.items))i.system.description=pairedValueRolls(i.system.description);
 fs.writeFileSync(file,JSON.stringify(d)+"\n");
}
