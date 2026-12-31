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
 page.set_content("""<style>*{box-sizing:border-box}body{background:#282622;color:#eee;font:14px Arial;padding:12px}#card{background:#242322;border:1px solid #736953;border-radius:8px;padding:12px}select,input,button{background:#36312e;color:#eee;border:1px solid #736953;border-radius:4px;min-height:30px}button{cursor:pointer}a[data-ident-doc]{color:#d5c5a7;text-decoration:underline}i.fa-book-open:before{content:'▤';font-style:normal}i.fa-sun:before{content:'☀';font-style:normal}i.fa-moon:before{content:'☾';font-style:normal}i.fa-magnifying-glass:before{content:'⌕';font-style:normal}i.fa-flag-checkered:before{content:'⚑';font-style:normal}i.fa-campground:before{content:'△';font-style:normal}h3{font-size:14px;margin:0 0 12px}</style><div id="card"></div>""")
 page.add_script_tag(content=esc+'\n'+code)
 page.evaluate("""()=>{const a={items:[{name:"Witchsight",type:"ability",system:{novice:{isActive:true},master:{isActive:true}}},{name:"Loremaster",type:"ability",system:{adept:{isActive:true}}}]};document.querySelector('#card').innerHTML='<h3>Attempt Identification — Worn Steel Ring</h3>'+identificationForm(a,{});const row=document.querySelector('[data-attribute-row]');const b=document.createElement('button');b.textContent='Roll';b.style.cssText='min-width:70px;margin-left:auto';row.append(b);}""")
 page.locator('#card').screenshot(path=str(dest/'attempt.png'))
 import base64
 imgs=['data:image/png;base64,'+base64.b64encode((root/part).read_bytes()).decode() for part in ['assets/symbaroum/mundane/e0301ab6e3a0bf894037.png','assets/symbaroum/mystical-treasures/124-squires-ring.png']]
 page.evaluate("""([a,b])=>{document.querySelector('#card').innerHTML='<h3>Approve Identification</h3>'+transformPreview({name:'Worn Steel Ring',img:a},{name:'Squire’s Ring',img:b},'Boru',{from:'Item.sample1',to:'Item.sample2',toJournal:'JournalEntry.example'})+'<div style="display:flex;gap:6px"><button style="flex:1">Approve</button><button style="flex:1">Decline</button></div>'}""",imgs)
 page.locator('#card').screenshot(path=str(dest/'transform.png'))
 page.evaluate("""([a,b])=>{document.querySelector('#card').innerHTML='<h3>Conceal Identity</h3>'+transformPreview({name:'Squire’s Ring',img:b},{name:'Worn Steel Ring',img:a},'Boru',{from:'Item.sample2',to:'Item.sample1',fromJournal:'JournalEntry.example'})+'<div style="display:flex;gap:6px"><button style="flex:1">Conceal</button><button style="flex:1">Cancel</button></div>'}""",imgs)
 page.locator('#card').screenshot(path=str(dest/'conceal.png'))
 cards=(root/'scripts/cards.mjs').read_text()
 cards=re.sub(r'^import[^\n]*\n','',cards,flags=re.M).replace('export ','')
 page.add_script_tag(content=cards)
 page.evaluate("""()=>{document.querySelector('#card').innerHTML='<h3>Day boundaries</h3>'+[['Travel Start','START OF TRAVEL DAY — 1','Expedition Day 1 · Bright Davokar'],['Travel End','END OF TRAVEL DAY — 1','Expedition Day 1 · 2 events'],['Search Start','START OF SITE SEARCH DAY — 2','The Amber Hive · Expedition Day 13 · Search Day 6'],['Search End','END OF SITE SEARCH DAY — 2','The Amber Hive · Expedition Day 13 · Search Day 6 · 2 finds recovered'],['Downtime Start','START OF DOWNTIME DAY — 3','Expedition Day 14 · Daily condition resolution'],['Downtime','END OF DOWNTIME DAY — 3','Expedition Day 14 · 1 condition change']].map(([t,n,b])=>compactCard(t,n,b)).join('')}""")
 page.locator('#card').screenshot(path=str(dest/'day-boundaries.png'))
 recovery=(root/'scripts/recovery.mjs').read_text();start=recovery.index("export function recoveryHTML(");end=recovery.index("export const recovery=registry",start)
 page.add_script_tag(content=recovery[start:end].replace("export ",""))
 page.evaluate("""([a,b])=>{document.querySelector('#card').innerHTML='<h3>Unidentified • player view</h3>'+recoveryHTML({title:'Worn Steel Ring',img:a,description:'A scratched steel band with a shield-shaped engraving and a worn ridge along the face.',concealed:true,context:'Curiosity',value:'1d10+10',quantity:1,remaining:1,discoverer:'Boru'})+'<h3 style="margin-top:12px">Identified • player view</h3>'+recoveryHTML({title:'Squire’s Ring',img:b,description:'A steel band with a shield-shaped engraving.',powers:'<p><b>Shield counterattack</b> — When dodging an attack, the wearer may counter with a shield bash.</p>',concealed:false,context:'Mystical Treasure',value:'1d100+100',quantity:1,remaining:1,discoverer:'Boru'});}""",imgs)
 page.locator('#card').screenshot(path=str(dest/'recovery-states.png'))
 b.close()
