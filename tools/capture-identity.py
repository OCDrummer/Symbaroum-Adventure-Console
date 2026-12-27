from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,json,re
r=Path.cwd()
cards=(r/'scripts/cards.mjs').read_text()
recovery=(r/'scripts/recovery.mjs').read_text()
model=(r/'scripts/identity-model.mjs').read_text()
clean=lambda s:re.sub(r'^import[^\n]*\n','',s,flags=re.M).replace('export ','')
source='(()=>{'+clean(cards)+';window.cardSection=cardSection;})()\n;'+clean(model)+'\n;'+clean(recovery)
(r/'assets/guide/identity').mkdir(parents=True,exist_ok=True)
entry=json.loads((r/'data/hidden-identities.json').read_text())['entries'][0]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':420,'height':620},device_scale_factor=1.5)
 for identified in (False,True):
  e=entry;img=r/('assets/symbaroum/hidden-identity/ring-'+('identified' if identified else 'unidentified')+'.webp')
  uri='data:image/webp;base64,'+base64.b64encode(img.read_bytes()).decode()
  page.set_content('<style>body{font:14px Arial;background:#ded9ce;padding:12px;color:#302820}details{margin:4px}summary{padding:4px}button{border:1px solid #777;background:#f0e9da;padding:3px 6px}a{color:inherit}img{border-radius:4px}</style><div id="card"></div>')
  page.add_script_tag(content=source)
  page.evaluate("""([e,img,identified])=>{const identity={publicItem:{name:e.publicName,img,description:e.appearance},trueItem:{name:e.trueName,img,classification:e.classification,value:e.value,powers:e.powers,activation:e.activation,corruption:e.corruption,isArtifact:true}};const p=projection(identity,identified?DISCLOSURES:[]);const entry={title:p.name,img,description:p.description,context:p.classification||"Recovered Item",quantity:1,remaining:identified?0:1,assignments:identified?[{name:"Elindra",quantity:1}]:[]};const root=document.querySelector('#card');root.innerHTML=recoveryHTML(entry);const gm={isGM:true,id:"GM",active:true};globalThis.game={user:{isGM:false,id:"PLAYER"},users:[gm],modules:new Map([[AC,{active:true}]]),settings:{get:()=>"approval"},journal:[]};globalThis.Hooks={on(){},once(){}};recovery.register(AC,{roster:()=>[]});recovery.bind({author:gm,getFlag:(ns,k)=>k===KEY?{id:"R1"}:null},root);}""",[e,uri,identified])
  page.locator('#card').screenshot(path=str(r/('assets/guide/identity/'+('identified' if identified else 'recovered')+'.png')))
 b.close()
