"""Browser-render the real recovery card and its controls against mock Foundry data."""
from pathlib import Path
import base64
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
out=root/('assets/guide/recovery' if (root/'data/catalog.json').exists() else 'docs/wiki/images')
out.mkdir(exist_ok=True,parents=True)
cards=(root/'scripts/cards.mjs').read_text().replace('export function ','function ').replace('export const ','const ')
source='(()=>{'+cards+';window.cardSection=cardSection;})()\n;'+(root/'scripts/recovery.mjs').read_text().replace('import {cardSection} from "./cards.mjs";','').replace('export function ','function ').replace('export const ','const ').replace('export {validQty,privateDoc};','')
base_css='''*{box-sizing:border-box}body{font:14px Arial;background:#ddd9ce;color:#312d28;margin:0;width:420px;padding:12px}h2{font-size:15px;margin:0 0 10px}p{margin:5px 0}button{border:1px solid #8b887f;border-radius:4px;background:#f2eee6;cursor:pointer;color:#302c25;height:28px} .fa-user-plus:before{content:"＋♙";font-style:normal}.fa-gear:before{content:"⚙";font-style:normal}.fa-check:before{content:"✓";font-style:normal}.fa-xmark:before{content:"×";font-style:normal}.message-content{padding:8px;background:#f5f1e7;border:1px solid #a39f94;border-radius:5px} small{color:#635e52}'''
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':420,'height':380},device_scale_factor=1.5)
 for kind,title,remaining,assigned in [('available','Available — GM view',3,False),('assigned','Partially distributed — GM view',1,True),('approval','Player claim — GM approval',1,False)]:
  page.goto('about:blank')
  page.set_content(f'<style>{base_css}</style><h2>{title}</h2><div class="message-content" id="card"></div>')
  page.add_script_tag(content=source)
  page.evaluate("""([kind,remaining,assigned])=>{
   const user={isGM:true,id:"GM",active:true};globalThis.game={user,users:[user],modules:new Map([[AC,{active:true}]]),settings:{get:()=>"approval"}};globalThis.Hooks={once(){},on(){}};registerRecovery(AC,{roster:()=>[]});
   const root=document.querySelector('#card'),r={title:"Herbal Cure",context:"Expedition Day 12 · Ruin Search",discoverer:"Alaric",quantity:3,remaining,assignments:assigned?[{name:"Elindra",quantity:2}]:[]};
   if(kind==="approval"){root.innerHTML="<p><b>Item Claim Request — Herbal Cure × 1</b><br>Elindra</p>";recovery.bind({author:user,getFlag:(ns,k)=>k==="recoveryApproval"?{id:"r",request:"q"}:null},root);}
   else {root.innerHTML=recoveryHTML(r);recovery.bind({author:user,getFlag:(ns,k)=>k===KEY?{id:"r"}:null},root);}
  }""",[kind,remaining,assigned])
  page.locator('body').screenshot(path=str(out/(kind+'.png')))
 browser.close()
