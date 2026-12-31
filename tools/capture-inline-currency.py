"""Render the shared inline currency planner and verify whole-party remainder reconciliation."""
import os,re
from pathlib import Path
from playwright.sync_api import sync_playwright
adv=Path('scripts/death-cards.mjs').exists()
out=Path('assets/guide/Compact_Inline_Currency.png' if adv else 'docs/wiki/images/inline-currency.png')
js=re.sub(r'^import[^\n]*\n','',Path('scripts/party-currency.mjs').read_text(),flags=re.M).replace('export ','')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':760,'height':620},device_scale_factor=1.5)
 page.set_content('<style>*{box-sizing:border-box}body{font:12px Arial;background:#e8e7da;color:#30352c;margin:0;padding:8px}main{padding:5px;border:1px solid #999b8c;background:#e8e7da;border-radius:4px}button,input,select{font:12px Arial;color:#30352c;border:1px solid #aaa99d;background:#f4f3eb;border-radius:3px;height:25px}table{border-collapse:collapse}td,th{padding:2px;border-bottom:1px solid #bbb9a9}i.fa-coins:before{content:"◉"}input[type=number]{appearance:textfield}input::-webkit-inner-spin-button{appearance:none}summary{font-weight:bold;padding:4px;cursor:pointer}input[type=checkbox],input[type=radio]{height:13px;vertical-align:middle}</style><main></main>')
 page.add_style_tag(content=Path('styles/unified-console.css').read_text())
 page.add_script_tag(content='const DENOMS=["Orteg","Shilling","Thaler"];const isPC=()=>true;'+js)
 page.evaluate('''()=>{window.actors=["Arastor [Joe1]","Boru [Tristan1]","Brackish [Matt1]","Fenya [Tristan1]","Hugly [Tristan1]","Idogai [Dave1]","Kverula [Dave1]","Orlan Chaderson [Jason1]","Test"].map((name,i)=>({name,uuid:"Actor."+i,items:DENOMS.map((d,j)=>({name:"Currency - "+d,type:"equipment",system:{number:(i+1)*(j+2)}}))}));const root=document.querySelector("main");root.innerHTML=inlineCurrencyHTML();bindInlineCurrency(root,"example",()=>actors,async()=>true);}''')
 page.locator('summary').click()
 page.locator('[data-cfield="total-Thaler"]').fill('10')
 page.locator('[data-cequal]').click()
 assert page.locator('[data-cremaining="Thaler"]').inner_text()=='1'
 assert 'Remaining: 1 Thaler' in page.locator('[data-cwarning]').inner_text()
 page.locator('main').screenshot(path=str(out))
 page.locator('[data-crow="0"] [data-cfield="0-Thaler"] + button').click()
 assert page.locator('[data-cremaining="Thaler"]').inner_text()=='0'
 assert page.locator('[data-cwarning]').inner_text()==''
 b.close()
