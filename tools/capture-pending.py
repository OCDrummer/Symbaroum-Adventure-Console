"""Generate a walkthrough screenshot from the actual pending-actions renderer."""
from pathlib import Path
import json, subprocess, os
from playwright.sync_api import sync_playwright
module=json.loads(Path("module.json").read_text())
ac=module["id"]=="symbaroum-adventure-console"
source="AC" if ac else "EC"
script=f'''
import {{AC,EC,pendingHTML,pendingMount}} from "./scripts/pending-actions.mjs";
globalThis.game={{user:{{id:"GM",isGM:true}},users:{{contents:[{{id:"GM",isGM:true,active:true}},{{id:"P",isGM:false,active:true}}],get:id=>({{id,active:true,isGM:id==="GM"}})}},settings:{{get:()=>({{}})}}}};
const noop=()=>{{}};
const rows=[
{{id:"a",source:AC,wait:"gm",category:"Item Claims",label:"Brackish — Claim Minor Hymnal to Prios",actions:{{approve:noop,deny:noop}}}},
{{id:"b",source:EC,wait:"gm",category:"Item Claims",label:"Arastor — Claim Silver Brooch",actions:{{approve:noop,deny:noop}}}},
{{id:"c",source:EC,wait:"gm",category:"Encounter Events",label:"Party — Air Supply Running Low",actions:{{review:noop}}}},
{{id:"d",source:AC,wait:"player",category:"Death Tests",label:"Idogai — Death Test",skulls:1,users:["P"],actions:{{roll:noop,cancel:noop,open:noop}},remind:noop}},
{{id:"e",source:EC,wait:"player",category:"Identification Tests",label:"Fenja — Identification: Weathered Decorative Object",users:["P"],actions:{{roll:noop,cancel:noop,open:noop}},remind:noop}}];
const panel=pendingMount().replace('<div data-pa-content></div>','<div data-pa-content>'+pendingHTML({source},rows,{{root:true,gm:true,player:true}})+'</div>');
console.log(panel);
'''
panel=subprocess.check_output(["node","--input-type=module","-e",script],text=True)
style="""body {font:13px Arial,sans-serif;background:#e7e5da;color:#302d24;margin:0;padding:12px} .frame{width:600px;border:1px solid #77776b;padding:6px;background:#e4e3d8} button{background:#f6f5e9;color:#34362e;border:1px solid #a6a79c;border-radius:3px} .ac-help,.sec-help{width:21px;height:21px;padding:0;font-weight:bold} .fas{font-style:normal} .fa-check:before{content:'✓'} .fa-xmark:before{content:'✕'} .fa-skull:before{content:'☠'} .fa-dice-d20:before{content:'⚄'} .fa-ban:before{content:'⊘'} .fa-up-right-from-square:before{content:'↗'} .fa-bell:before{content:'♢'}"""
out=Path("assets/guide/Compact_Pending_Actions.png" if ac else "docs/wiki/images/pending-actions.png")
out.parent.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,args=["--no-sandbox"],executable_path=os.environ.get("CHROMIUM_PATH"))
 page=browser.new_page(viewport={"width":660,"height":500},device_scale_factor=1)
 page.set_content(f'<style>{style}</style><div class="frame">{panel}</div>')
 assert page.locator(".pa-row").count()==5
 assert page.locator(".pa-root > summary").is_visible()
 page.locator(".frame").screenshot(path=str(out))
 browser.close()
print("Verified pending-action example:",out)
