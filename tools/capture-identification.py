from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json,os
root=Path.cwd(); dest=root/'assets/guide/identity';dest.mkdir(parents=True,exist_ok=True)
code=(root/'scripts/identification.mjs').read_text()
code=re.sub(r'^import[^\n]*\n','',code,flags=re.M).replace('export ','')
esc='const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",\'"\':"&quot;"}[c]));'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':470,'height':450},device_scale_factor=1.5)
 page.set_content('<style>*{box-sizing:border-box}body{background:#282622;color:#eee;font:14px Arial;padding:12px}#card{background:#242322;border:1px solid #736953;border-radius:8px;padding:12px}select,input,button{background:#36312e;color:#eee;border:1px solid #736953;border-radius:4px;min-height:30px}button{cursor:pointer}h3{font-size:14px;margin:0 0 12px}</style><div id="card"></div>')
 page.add_script_tag(content=esc+'\n'+code)
 page.evaluate("""()=>{const a={items:[{name:"Witchsight",type:"ability",system:{novice:{isActive:true},master:{isActive:true}}},{name:"Loremaster",type:"ability",system:{adept:{isActive:true}}}]};document.querySelector('#card').innerHTML='<h3>Attempt Identification — Worn Steel Ring</h3>'+identificationForm(a,{}).replace('</form>','<div style="text-align:right"><button>Roll</button></div></form>');}""")
 page.locator('#card').screenshot(path=str(dest/'attempt.png'))
 import base64
 imgs=['data:image/webp;base64,'+base64.b64encode((root/('assets/symbaroum/hidden-identity/ring-'+phase+'.webp')).read_bytes()).decode() for phase in ['unidentified','identified']]
 page.evaluate("""([a,b])=>{document.querySelector('#card').innerHTML='<h3>Approve Identification</h3>'+transformPreview({name:'Tarnished Silver Ring',img:a},{name:'Ring of the Hollow King',img:b},'Boru')+'<div style="display:flex;gap:6px"><button style="flex:1">Approve</button><button style="flex:1">Decline</button></div>'}""",imgs)
 page.locator('#card').screenshot(path=str(dest/'transform.png'))
 b.close()
